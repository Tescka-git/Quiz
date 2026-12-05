/**
 * Hôte Android jouable : HTTP(S), WebSocket et SQLite natifs.
 * Même moteur JavaScript que Node via EngineBridge, protocole et projection partagés.
 * Worker unique pour le pont et la base ; confirmations après transaction.
 */
package fr.kuikuiz.probe;

import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.os.SystemClock;
import fi.iki.elonen.NanoHTTPD;
import org.java_websocket.WebSocket;
import org.java_websocket.handshake.ClientHandshake;
import org.java_websocket.server.WebSocketServer;
import org.json.JSONArray;
import org.json.JSONObject;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/** Adaptateur expérimental : réseau et SQLite natifs, règles et projection JavaScript communes. */
final class QuizHost implements AutoCloseable {
    private final Context context;
    private final boolean secure;
    private final int httpPort,socketPort;
    private final String httpScheme,socketScheme;
    private final ScheduledThreadPoolExecutor worker = new ScheduledThreadPoolExecutor(1);
    private final Map<WebSocket,JSONObject> identities = new HashMap<>();
    private final Map<WebSocket,long[]> limits = new HashMap<>();
    private final Map<WebSocket,long[]> latencyLimits = new HashMap<>();
    private final Map<WebSocket,long[]> buzzerTestClocks = new HashMap<>();
    private final Map<String,Double> reveals = new HashMap<>();
    private final Map<WebSocket,String> prepared = new HashMap<>();
    private final Map<String,Integer> preparationChecks = new HashMap<>();
    private final Map<String,WebSocket> pendingStarts = new HashMap<>();
    private final Map<WebSocket,Long> authenticationOrders = new HashMap<>();
    private long authenticationOrder=0;
    private final long diagnosticStart=SystemClock.elapsedRealtime();
    private final String diagnosticId=java.util.UUID.randomUUID().toString();
    private final Map<String,JSONObject> labRooms = new HashMap<>();
    private String buzzerHash;
    private JSONObject preparedPacket;
    private JSONObject resourceManifest;
    private boolean hostFilesReady;
    private final SecureRandom random = new SecureRandom();
    private EngineBridge engine;
    private SQLiteDatabase db;
    private WebSocketServer sockets;
    private NanoHTTPD http;
    private JSONArray questions;
    private volatile boolean closing;
    /** Réutiliser la VM active, sur son worker, plutôt que créer un deuxième sandbox Android. */
    JSONObject inspectPackage(String quiz,HostPreparation.Progress progress) throws Exception {
        java.util.concurrent.CompletableFuture<JSONObject> result=new java.util.concurrent.CompletableFuture<>();
        worker.execute(()->{try{if(closing)throw new Exception("Hôte arrêté");result.complete(HostPreparation.inspect(context,engine,quiz,progress));}catch(Exception e){result.completeExceptionally(e);}});
        return result.get(90,TimeUnit.SECONDS);
    }
    QuizHost(Context context,boolean secure) {
        this.context=context.getApplicationContext();this.secure=secure;
        httpPort=secure?8443:8080;socketPort=secure?8789:8788;
        httpScheme=secure?"https://":"http://";socketScheme=secure?"wss://":"ws://";
    }
    private String hostVersion() throws Exception {return context.getPackageManager().getPackageInfo(context.getPackageName(),0).versionName;}
    private String socketAuthority(String host){return host.replaceFirst(":"+httpPort+"$",":"+socketPort);}
    private static JSONObject object(String text) throws Exception { return new JSONObject(text); }
    private static double now() { return SystemClock.elapsedRealtime(); }
    private byte[] resourceBytes(String name) throws Exception {return preparedPacket!=null&&"media/preparation.svg".equals(name)?HostPreparation.image(preparedPacket):EngineBridge.asset(context,name);}
    private String textAsset(String name) throws Exception { return new String(resourceBytes(name),StandardCharsets.UTF_8); }
    private String token(int count) { byte[] bytes=new byte[count];random.nextBytes(bytes);StringBuilder out=new StringBuilder();for(byte b:bytes)out.append(String.format(java.util.Locale.ROOT,"%02x",b&255));return out.toString(); }
    private static String hash(String value) throws Exception {StringBuilder out=new StringBuilder();for(byte b:MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)))out.append(String.format(java.util.Locale.ROOT,"%02x",b&255));return out.toString();}
    private JSONObject row(String sql,String... args) throws Exception {
        try(Cursor cursor=db.rawQuery(sql,args)){
            if(!cursor.moveToFirst())return null;JSONObject row=new JSONObject();
            for(int i=0;i<cursor.getColumnCount();i++)row.put(cursor.getColumnName(i),cursor.getString(i));return row;
        }
    }
    private JSONArray players(String id) throws Exception {
        JSONArray result=new JSONArray();try(Cursor c=db.rawQuery("SELECT id,name FROM mock_players WHERE room_id=? ORDER BY rowid",new String[]{id})){
            while(c.moveToNext())result.put(new JSONObject().put("id",c.getString(0)).put("name",c.getString(1)));}return result;
    }
    private JSONObject room(String id) throws Exception {JSONObject r=row("SELECT * FROM mock_rooms WHERE id=?",id);if(r==null)throw new Exception("unknown-room");return r;}
    private JSONObject state(String id) throws Exception {JSONObject r=row("SELECT state_json FROM quiz_sessions WHERE id=?",id);return r==null?null:object(r.getString("state_json"));}
    private void save(String id,JSONObject state) { db.execSQL("UPDATE quiz_sessions SET state_json=? WHERE id=?",new Object[]{state.toString(),id}); }
    private JSONObject authenticate(String role,String id,String secret) throws Exception {
        JSONObject room=room(id),identity=new JSONObject().put("role",role).put("roomId",id);
        if("host".equals(role)){if(!hash(secret).equals(room.getString("host_hash")))throw new Exception("unauthorized");return identity;}
        JSONObject player=row("SELECT id FROM mock_players WHERE room_id=? AND token_hash=?",id,hash(secret));
        if(player==null)throw new Exception("unauthorized");return identity.put("playerId",player.getString("id"));
    }
    private JSONObject buzzerState(String id) throws Exception {JSONObject row=row("SELECT state_json FROM mock_buzzer WHERE room_id=?",id);return row==null?null:object(row.getString("state_json"));}
    private void saveBuzzer(String id,JSONObject value){db.execSQL("UPDATE mock_buzzer SET state_json=? WHERE room_id=?",new Object[]{value.toString(),id});}
    private JSONObject dispatchBuzzer(JSONObject identity,JSONObject message,boolean launchVerified) throws Exception {
        String type=message.getString("type"),id=identity.getString("roomId");
        if("buzz".equals(type)?!"player".equals(identity.getString("role")):!"host".equals(identity.getString("role")))throw new Exception("forbidden");
        if("buzzer-arm".equals(type)&&buzzerState(id).getInt("round")==0&&!launchVerified)throw new Exception("preparation-incomplete");
        JSONObject command=new JSONObject(message.toString());command.put("playerId",identity.optString("playerId",""));
        JSONArray roster=players(id),ids=new JSONArray();for(int i=0;i<roster.length();i++)ids.put(roster.getJSONObject(i).getString("id"));
        JSONObject result;db.beginTransaction();try{
            result=engine.json("KuikuizBuzzer.apply("+buzzerState(id)+","+command+","+ids+","+now()+")");
            if("no-players".equals(result.getString("status")))throw new Exception("no-players");
            saveBuzzer(id,result.getJSONObject("state"));String status=result.getString("status");result.put("confirmed","accepted-in-memory".equals(status)||"duplicate".equals(status));db.setTransactionSuccessful();
        }finally{db.endTransaction();}return result;
    }
    private void beginBuzzer(String id) throws Exception {dispatchBuzzer(new JSONObject().put("role","host").put("roomId",id),new JSONObject().put("type","buzzer-arm").put("round",0),true);}
    private JSONObject create(String mode,String quiz) throws Exception {
        // Maquette de laboratoire : conserver l'unicité même pour les anciennes salles.
        String code=null;
        for(int attempt=0;attempt<10000;attempt++){
            String candidate=String.format(java.util.Locale.ROOT,"%04d",(1234+attempt)%10000);
            if(row("SELECT id FROM mock_rooms WHERE code=?",candidate)==null){code=candidate;break;}
        }
        if(code==null)throw new Exception("Laboratory room codes exhausted");
        String id=token(24),secret=token(24);
        db.beginTransaction();try{
            String content="classic".equals(quiz)?questions.toString():textAsset(HostPreparation.quizAsset(quiz));
            db.execSQL("INSERT INTO mock_rooms VALUES (?,?,?,?,?)",new Object[]{id,code,hash(secret),engine.sha256,content});
            if("buzzer".equals(mode))db.execSQL("INSERT INTO mock_buzzer VALUES (?,?,?)",new Object[]{id,engine.json("KuikuizBuzzer.create()").toString(),buzzerHash});
            if(preparedPacket!=null&&"quiz".equals(mode)&&"classic".equals(quiz))db.execSQL("INSERT INTO mock_room_sources VALUES (?,?)",new Object[]{id,preparedPacket.getString("title")});
            db.setTransactionSuccessful();
        }finally{db.endTransaction();}
        return new JSONObject().put("role","host").put("roomId",id).put("token",secret).put("code",code);
    }
    private JSONObject join(JSONObject message) throws Exception {
        JSONObject room=row("SELECT * FROM mock_rooms WHERE code=?",message.getString("code"));if(room==null)throw new Exception("unknown-room");
        String roomId=room.getString("id");JSONObject admission=engine.json("kuikuizAdmission("+(state(roomId)!=null||buzzerState(roomId)!=null&&buzzerState(roomId).getInt("round")>0)+")");if(admission.has("error"))throw new Exception(admission.getString("error"));
        String id=token(24),secret=token(24);db.execSQL("INSERT INTO mock_players VALUES (?,?,?,?)",new Object[]{id,roomId,message.getString("name"),hash(secret)});
        return new JSONObject().put("v",1).put("type","credentials").put("role","player").put("roomId",roomId).put("playerId",id).put("token",secret).put("code",room.getString("code"));
    }
    private boolean podiumShown(String id){try(Cursor c=db.rawQuery("SELECT room_id FROM mock_podium WHERE room_id=?",new String[]{id})){return c.moveToFirst();}}
    private void checkHostResources(){
        try{
            JSONArray resources=resourceManifest.getJSONArray("resources");
            for(int i=0;i<resources.length();i++){
                JSONObject resource=resources.getJSONObject(i);String path=resource.getString("url");
                byte[] bytes=resourceBytes("/".equals(path)?"index.html":path.substring(1));
                StringBuilder digest=new StringBuilder();for(byte b:MessageDigest.getInstance("SHA-256").digest(bytes))digest.append(String.format(java.util.Locale.ROOT,"%02x",b&255));
                if(bytes.length!=resource.getInt("bytes")||!digest.toString().equals(resource.getString("sha256")))throw new Exception("resource-invalid");
            }
            hostFilesReady=true;
        }catch(Exception e){hostFilesReady=false;}
    }
    private JSONObject preparation(JSONObject identity,WebSocket requester) throws Exception {
        JSONArray readyPlayers=new JSONArray();boolean hostPrepared=false;String id=identity.getString("roomId"),revision=resourceManifest.getString("version");
        for(Map.Entry<WebSocket,JSONObject> entry:identities.entrySet()){
            JSONObject peer=entry.getValue();if(!entry.getKey().isOpen()||!id.equals(peer.optString("roomId"))||!revision.equals(prepared.get(entry.getKey())))continue;
            if("player".equals(peer.getString("role")))readyPlayers.put(peer.getString("playerId"));else hostPrepared=true;
        }
        boolean selfReady=revision.equals(prepared.get(requester));
        JSONObject result=engine.json("kuikuizPreparation("+resourceManifest+","+hostFilesReady+","+players(id)+","+readyPlayers+","+("host".equals(identity.getString("role"))?selfReady:hostPrepared)+","+selfReady+")");
        String firstQuestion=new JSONArray(room(id).getString("question_json")).getJSONObject(0).getString("id");
        JSONObject source=row("SELECT title FROM mock_room_sources WHERE room_id=?",id);
        result.put("quizTitle",source==null?HostPreparation.quizTitle(HostPreparation.embeddedQuiz(firstQuestion)):source.getString("title"))
            .put("origin",source==null?"Quiz embarqué":"Quiz préparé sur cet hôte");
        result.put("check",preparationChecks.containsKey(id)?preparationChecks.get(id):0).put("launchPending",pendingStarts.containsKey(id));return result;
    }
    private JSONArray onlinePlayers(String id) throws Exception {
        JSONArray online=new JSONArray();for(Map.Entry<WebSocket,JSONObject> entry:identities.entrySet())if(entry.getKey().isOpen()&&id.equals(entry.getValue().optString("roomId"))&&"player".equals(entry.getValue().optString("role")))online.put(entry.getValue().getString("playerId"));return online;
    }
    // Une socket ancienne peut rester ouverte : départager les connexions par ordre d’authentification.
    private boolean selectedPlayer(JSONObject identity,WebSocket socket){
        WebSocket selected=null;long latest=-1;
        for(Map.Entry<WebSocket,JSONObject> entry:identities.entrySet())if(entry.getKey().isOpen()&&identity.optString("roomId").equals(entry.getValue().optString("roomId"))&&"player".equals(entry.getValue().optString("role"))&&identity.optString("playerId").equals(entry.getValue().optString("playerId"))){long order=authenticationOrders.containsKey(entry.getKey())?authenticationOrders.get(entry.getKey()):0;if(order>latest){latest=order;selected=entry.getKey();}}
        return selected==socket;
    }
    private JSONObject labView(JSONObject identity,WebSocket socket) throws Exception {
        String id=identity.getString("roomId");JSONObject lab=labRooms.get(id);if(lab==null)lab=engine.json("KuikuizLogs.create()");
        return engine.json("KuikuizLogs.view("+lab+","+identity+","+onlinePlayers(id)+","+selectedPlayer(identity,socket)+")");
    }
    // Diagnostic facultatif : copier les détails et absorber son échec sans changer une commande de jeu.
    /** Figer la collecte sur le worker ; le réseau distant reste hors de ce worker. */
    private JSONObject collectionSnapshot(String roomId,JSONObject value) throws Exception {
        JSONObject lab=labRooms.get(roomId);
        if(lab==null||!lab.optBoolean("enabled"))throw new Exception("logs-disabled");
        JSONObject collection=lab.optJSONObject("collection");
        if(collection==null||!collection.getString("id").equals(value.optString("collectionId")))throw new Exception("logs-stale");
        JSONObject identity=new JSONObject().put("role","host").put("roomId",roomId);
        JSONObject view=engine.json("KuikuizLogs.view("+lab+","+identity+","+onlinePlayers(roomId)+",false)");
        JSONArray participants=view.getJSONArray("players"),entries=collection.getJSONArray("players");
        for(int i=0;i<participants.length();i++)participants.getJSONObject(i).put("events",entries.getJSONObject(i).optBoolean("done")?entries.getJSONObject(i).getJSONArray("events"):new JSONArray());
        // Le journal est déjà aplati : conserver les runId en filtrant chaque événement.
        JSONObject clean=engine.json("(function(){var r="+value.getJSONObject("animateur")+",id="+JSONObject.quote(roomId)+";var out=KuikuizLogs.pack([{metadata:r.metadata,events:[]}],id);out.events=(r.events||[]).slice(-300).map(function(e){return KuikuizLogs.cleanEvent(e,id);}).filter(Boolean);out.truncated=r.truncated===true;return out;})()");
        if(clean.toString().getBytes(StandardCharsets.UTF_8).length>131072)throw new Exception("logs-limit");
        return new JSONObject().put("schema",2).put("roomId",roomId).put("collectionId",collection.getString("id"))
            .put("session",collection.getJSONObject("session")).put("server",collection.getJSONObject("server"))
            .put("animateur",clean).put("participants",participants);
    }
    private void record(JSONObject identity,String name,JSONObject details){
        try{if(identity==null)return;String id=identity.getString("roomId");JSONObject lab=labRooms.get(id);if(lab==null||!lab.optBoolean("enabled"))return;
            details=new JSONObject(details.toString()).put("playerId",identity.optString("playerId",""));
            labRooms.put(id,engine.json("(function(){var lab="+lab+";KuikuizLogs.record(lab,"+identity+","+JSONObject.quote(name)+","+details+","+System.currentTimeMillis()+","+(SystemClock.elapsedRealtime()-diagnosticStart)+");return lab;})()"));
        }catch(Exception ignored){}
    }
    private void handleLogs(WebSocket socket,JSONObject identity,JSONObject message){
        try{
            String id=identity.getString("roomId"),type=message.getString("type");
            if(!labRooms.containsKey(id)&&"lab-mode".equals(type)&&message.getBoolean("enabled")&&labRooms.size()>=4)throw new Exception("logs-limit");
            if(java.util.Arrays.asList("logs-begin","logs-item","logs-batch","logs-end").contains(type)&&!selectedPlayer(identity,socket))throw new Exception("logs-forbidden");
            if("logs-request".equals(type))record(identity,"collection.requested",new JSONObject());
            JSONObject lab=labRooms.get(id);if(lab==null)lab=engine.json("KuikuizLogs.create()");
            JSONObject outcome=engine.json("(function(){try{var lab="+lab+";var reply=KuikuizLogs.command(lab,"+identity+","+message+","+players(id)+","+onlinePlayers(id)+","+JSONObject.quote(snapshot(identity,socket).getString("phase"))+","+JSONObject.quote(token(12))+");return {state:lab,reply:reply};}catch(e){return {error:e.message};}})()");
            if(outcome.has("error"))throw new Exception(outcome.getString("error"));
            JSONObject updated=outcome.getJSONObject("state");if(updated.getBoolean("enabled")){
                JSONObject metadata=new JSONObject().put("version",hostVersion()).put("clientId",diagnosticId).put("platform","Android "+android.os.Build.VERSION.RELEASE);
                updated=engine.json("(function(){var lab="+updated+";KuikuizLogs.configure(lab,"+metadata+");return lab;})()");labRooms.put(id,updated);
                if("lab-mode".equals(type))record(identity,"laboratory.enabled",new JSONObject());
            }else labRooms.remove(id);
            if(!outcome.isNull("reply")){JSONObject reply=outcome.getJSONObject("reply");reply.put("v",1);send(socket,reply);}
            if(!java.util.Arrays.asList("logs-item","logs-batch","logs-read","logs-summary","logs-server-read").contains(type))publish();
        }catch(Exception e){try{String code=e.getMessage();send(socket,new JSONObject().put("v",1).put("type","logs-error").put("collectionId",message.optString("collectionId","")).put("code",code!=null&&code.startsWith("logs-")?code:"logs-invalid"));}catch(Exception ignored){}}
    }
    private JSONObject snapshot(JSONObject identity,WebSocket requester) throws Exception {
        String id=identity.getString("roomId");JSONObject r=room(id),quiz=state(id);
        JSONObject view=new JSONObject().put("id",id).put("code",r.getString("code")).put("questions",new JSONArray(r.getString("question_json")));
        JSONObject presence=new JSONObject();
        for(Map.Entry<WebSocket,JSONObject> entry:identities.entrySet()){
            JSONObject peer=entry.getValue();
            if(entry.getKey().isOpen()&&"player".equals(peer.optString("role"))&&id.equals(peer.optString("roomId")))presence.put(peer.getString("playerId"),"connected");
        }
        JSONObject buzzer=buzzerState(id);
        if(buzzer!=null){
            JSONObject next=engine.json("KuikuizBuzzer.apply("+buzzer+",{type:'buzzer-tick',round:"+buzzer.getInt("round")+"},[],"+now()+").state");
            if(!next.getString("phase").equals(buzzer.getString("phase"))){db.beginTransaction();try{saveBuzzer(id,next);db.setTransactionSuccessful();}finally{db.endTransaction();}}
            JSONObject result=engine.json("kuikuizBuzzerSnapshot("+next+","+view+","+players(id)+","+identity+","+presence+")");
            result.put("hostIdentity",new JSONObject().put("platform","Android").put("mode","local").put("instanceId",diagnosticId));result.put("preparation",preparation(identity,requester));result.put("lab",labView(identity,requester));return result;
        }
        Double revealedAt=quiz==null?null:reveals.get(id+":"+quiz.getJSONObject("current").getJSONObject("question").getString("id"));
        JSONObject result=engine.json("kuikuizSnapshot("+(quiz==null?"null":EngineBridge.value(quiz))+","+EngineBridge.value(view)+","+players(id).toString()+","+EngineBridge.value(identity)+","+now()+","+presence+","+(revealedAt==null?"null":revealedAt)+","+podiumShown(id)+")");
        result.put("hostIdentity",new JSONObject().put("platform","Android").put("mode","local").put("instanceId",diagnosticId));result.put("preparation",preparation(identity,requester));result.put("lab",labView(identity,requester));return result;
    }
    private JSONObject dispatch(String id,JSONObject command,String questionId) throws Exception {
        JSONObject output;
        boolean newlyClosed=false;
        db.beginTransaction();
        try {
            JSONObject previous=state(id);
            output=engine.json("KuikuizQuizBuzzer.applyQuiz("+EngineBridge.value(previous)+","+EngineBridge.value(command)+","+now()+","+JSONObject.quote(questionId)+")");
            newlyClosed=!"closed".equals(previous.getJSONObject("current").getString("phase"))&&"closed".equals(output.getJSONObject("state").getJSONObject("current").getString("phase"));
            String status=output.getString("status");
            if("accepted-in-memory".equals(status)||"correct".equals(status)){
                JSONObject answer=output.getJSONObject("answer");
                db.execSQL("INSERT INTO quiz_answers VALUES (?,?,?,?,?)",new Object[]{id,questionId,answer.getString("submissionId"),answer.getString("playerId"),answer.toString()});
            }
            save(id,output.getJSONObject("state"));
            boolean answerConfirmed=output.has("answer")&&java.util.Arrays.asList("accepted-in-memory","duplicate","correct","duplicate-verdict").contains(status);
            if(answerConfirmed){JSONObject answer=output.getJSONObject("answer");JSONObject stored=row("SELECT answer_json FROM quiz_answers WHERE session_id=? AND question_id=? AND submission_id=?",id,questionId,answer.getString("submissionId"));
                if(stored==null||!stored.getString("answer_json").equals(answer.toString()))throw new Exception("Inconsistent stored answer");}
            boolean confirmed=answerConfirmed||java.util.Arrays.asList("speaker-selected","duplicate-buzz","incorrect","duplicate-verdict","unblocked").contains(status);
            output.put("confirmed",confirmed);db.setTransactionSuccessful();
        } finally { db.endTransaction(); }
        if(newlyClosed)reveals.put(id+":"+questionId,now());
        return output; // endTransaction a effectué le COMMIT avant toute confirmation réseau.
    }
    // L’effectif est figé au démarrage ; une déconnexion ultérieure ne le réduit pas.
    private void beginQuiz(String id) throws Exception {
        JSONArray roster=players(id);if(roster.length()==0)throw new Exception("no-players");
            JSONArray ids=new JSONArray();for(int i=0;i<roster.length();i++)ids.put(roster.getJSONObject(i).getString("id"));
            JSONArray content=new JSONArray(room(id).getString("question_json"));
            // Le contenu est projeté vers le contrat métier, sans règle de jeu native.
            JSONArray oralIds=new JSONArray();for(int i=0;i<content.length();i++){
                JSONObject q=content.getJSONObject(i);
                if(q.has("oralAnswer"))oralIds.put(q.getString("id"));
            }
            double time=now();
            JSONObject initial=engine.json("KuikuizQuizBuzzer.enter(KuikuizEngine.createQuiz(JSON.parse("+JSONObject.quote(content.toString())+").map(kuikuizDefinition),"+ids+","+time+"),"+time+","+oralIds+")");
            db.execSQL("INSERT INTO quiz_sessions VALUES (?,?)",new Object[]{id,initial.toString()});
    }
    private JSONObject command(JSONObject identity,JSONObject message,WebSocket socket) throws Exception {
        String id=identity.getString("roomId");JSONObject buzzer=buzzerState(id);
        String incoming=message.getString("type");
        if(buzzer!=null&&java.util.Arrays.asList("buzz","buzzer-arm","buzzer-close").contains(incoming))return dispatchBuzzer(identity,message,false);
        if(buzzer==null&&java.util.Arrays.asList("buzz","buzzer-arm","buzzer-close").contains(incoming))throw new Exception("forbidden");
        if(buzzer!=null&&!java.util.Arrays.asList("prepared","start","sync").contains(incoming))throw new Exception("forbidden");
        if(java.util.Arrays.asList("quiz-buzz","quiz-buzzer-arm","quiz-buzzer-judge","quiz-buzzer-unblock").contains(incoming)){
            JSONObject quiz=state(id);
            JSONObject oral=engine.json("kuikuizOralCommand("+EngineBridge.value(identity)+","+EngineBridge.value(message)+","+(quiz==null?"null":EngineBridge.value(quiz))+")");
            if(oral.has("error"))throw new Exception(oral.getString("error"));
            if(oral.has("status"))return oral.put("confirmed",false);
            return dispatch(id,oral,message.getString("questionId"));
        }
        JSONObject command=engine.json("kuikuizCommand("+EngineBridge.value(identity)+","+EngineBridge.value(message)+","+(state(id)!=null||buzzer!=null&&buzzer.getInt("round")>0)+")");
        if(command.has("error"))throw new Exception(command.getString("error"));
        String type=command.getString("type");
        if("sync".equals(type))return null;
        if("show-ranking".equals(type)){
            JSONObject quiz=state(id);
            JSONObject shown=engine.json("(kuikuizShowRanking("+EngineBridge.value(quiz)+","+JSONObject.quote(message.getString("questionId"))+")||{})");
            if(!shown.has("rankingCue"))throw new Exception("forbidden");
            save(id,shown);return null;
        }
        if("prepared".equals(type)){
            prepared.remove(socket);
            if(!id.equals(message.getString("roomId"))||!resourceManifest.getString("version").equals(message.getString("revision"))||message.optInt("check",0)!=(preparationChecks.containsKey(id)?preparationChecks.get(id):0))throw new Exception("preparation-incomplete");
            checkHostResources();if(message.getBoolean("ready"))prepared.put(socket,resourceManifest.getString("version"));
            WebSocket host=pendingStarts.get(id);
            if(host!=null&&host.isOpen()){
                JSONObject ready=preparation(identities.get(host),host);
                if(ready.getBoolean("allReady")&&ready.getBoolean("ready")){pendingStarts.remove(id);try{if(buzzerState(id)!=null)beginBuzzer(id);else beginQuiz(id);record(identities.get(host),"command.completed",new JSONObject().put("type","start"));}catch(Exception e){error(host,e);}}
            }
            return null;
        }
        if("podium".equals(type)){
            JSONObject quiz=state(id),current=quiz.getJSONObject("current");
            if(!"closed".equals(current.getString("phase"))||quiz.getJSONArray("completed").length()+1!=quiz.getJSONArray("questions").length()||!message.getString("questionId").equals(current.getJSONObject("question").getString("id")))throw new Exception("forbidden");
            db.execSQL("INSERT OR IGNORE INTO mock_podium VALUES (?)",new Object[]{id});return null;
        }
        if("start".equals(type)){
            JSONArray roster=players(id);if(roster.length()==0)throw new Exception("no-players");
            checkHostResources();JSONObject readiness=preparation(identity,socket);if(!readiness.getBoolean("allReady")||!readiness.getBoolean("ready"))throw new Exception("preparation-incomplete");
            int check=(preparationChecks.containsKey(id)?preparationChecks.get(id):0)+1;preparationChecks.put(id,check);
            for(Map.Entry<WebSocket,JSONObject> entry:identities.entrySet())if(id.equals(entry.getValue().optString("roomId")))prepared.remove(entry.getKey());
            pendingStarts.put(id,socket);
            worker.schedule(()->{if(pendingStarts.get(id)!=socket||preparationChecks.get(id)!=check)return;pendingStarts.remove(id);error(socket,new Exception("preparation-incomplete"));publish();},15,TimeUnit.SECONDS);
            return null;
        }
        return dispatch(id,command,message.getString("questionId"));
    }
    private void send(WebSocket socket,JSONObject message){if(socket.isOpen())socket.send(message.toString());}
    private void error(WebSocket socket,Exception error){
        String code=error.getMessage();if(code==null||!java.util.Arrays.asList("invalid-message","unknown-room","unauthorized","already-started","forbidden","no-players","not-started","preparation-incomplete").contains(code))code="storage-failed";
        try{record(identities.get(socket),"command.failed",new JSONObject().put("code",code));send(socket,new JSONObject().put("v",1).put("type","error").put("code",code));}catch(Exception ignored){}
    }
    private void publish(){if(closing)return;for(Map.Entry<WebSocket,JSONObject> entry:identities.entrySet())try{send(entry.getKey(),snapshot(entry.getValue(),entry.getKey()));}catch(Exception e){error(entry.getKey(),e);}}
    private void handleBuzzerTest(WebSocket socket,JSONObject identity,JSONObject message) throws Exception {
        String roomId=identity.getString("roomId");
        JSONObject lab=labRooms.get(roomId);
        if(lab==null||!lab.optBoolean("enabled"))return;
        long round=message.getLong("round");
        if("buzzer-test-clock".equals(message.getString("type"))){
            if(!"player".equals(identity.getString("role"))||lab.optLong("buzzerTestRound")!=round)return;
            long[] probe=buzzerTestClocks.get(socket);
            if(probe==null||probe[0]!=round){probe=new long[]{round,0};buzzerTestClocks.put(socket,probe);}
            if(probe[1]>=3)return;
            probe[1]++;
            send(socket,new JSONObject().put("v",1).put("type","buzzer-test-clock").put("round",round)
                .put("id",message.getString("id")).put("clockMs",now()));
            return;
        }
        JSONObject state="host".equals(identity.getString("role"))?buzzerState(roomId):null;
        if(state==null||!"armed".equals(state.optString("phase"))||state.optLong("round")!=round||lab.optLong("buzzerTestRound")==round){
            send(socket,new JSONObject().put("v",1).put("type","buzzer-test-error").put("round",round));return;
        }
        lab.put("buzzerTestRound",round);
        double targetMs=now()+2400;
        record(identity,"buzzer-test.scheduled",new JSONObject().put("round",round).put("targetMs",targetMs));
        JSONObject result=new JSONObject().put("v",1).put("type","buzzer-test-schedule").put("round",round).put("targetMs",targetMs);
        for(Map.Entry<WebSocket,JSONObject> peer:identities.entrySet())if(roomId.equals(peer.getValue().optString("roomId")))send(peer.getKey(),result);
    }

    // Exécuté sur le worker unique : aucune concurrence entre le pont JavaScript et SQLite.
    private void message(WebSocket socket,String raw){
        if(closing||!socket.isOpen())return;
        try{
            long[] limit=limits.get(socket);if(limit==null)return;
            long time=SystemClock.elapsedRealtime();if(time-limit[0]>1000){limit[0]=time;limit[1]=0;}if(++limit[1]>40||raw.getBytes(StandardCharsets.UTF_8).length>4096){socket.close(1008,"Limite de messages");return;}
            JSONObject parsed;
            try{parsed=engine.json("parseClientMessage("+JSONObject.quote(raw)+")");}catch(Exception e){throw new Exception("invalid-message");}
            String type=parsed.getString("type");JSONObject identity=identities.get(socket);
            if(identity==null){
                if("join".equals(type)){JSONObject credentials=join(parsed);identity=authenticate("player",credentials.getString("roomId"),credentials.getString("token"));send(socket,credentials);}
                else if("host".equals(type)||"player".equals(type))identity=authenticate(type,parsed.getString("roomId"),parsed.getString("token"));
                else throw new Exception("unauthorized");identities.put(socket,identity);authenticationOrders.put(socket,++authenticationOrder);record(identity,"connection.authenticated",new JSONObject());publish();return;
            }
            if(java.util.Arrays.asList("host","player","join").contains(type))throw new Exception("forbidden");
            if("latency-probe".equals(type)){
                JSONObject lab=labRooms.get(identity.getString("roomId"));boolean enabled=lab!=null&&lab.optBoolean("enabled");
                long[] probe=latencyLimits.get(socket);boolean allowed=enabled&&(probe==null||(probe[1]<120&&time-probe[0]>=250));
                if(allowed)latencyLimits.put(socket,new long[]{time,probe==null?1:probe[1]+1});
                send(socket,new JSONObject().put("v",1).put("type","latency-result").put("id",parsed.getString("id")).put("status",allowed?"ok":enabled?"limited":"disabled"));return;
            }
            if("lab-mode".equals(type)||type.startsWith("logs-")){handleLogs(socket,identity,parsed);return;}
            if("buzzer-test-clock".equals(type)||"buzzer-test-schedule".equals(type)){handleBuzzerTest(socket,identity,parsed);return;}
            if(!"sync".equals(type)){
                JSONObject lab=labRooms.get(identity.getString("roomId"));
                if("buzz".equals(type)&&lab!=null&&lab.optLong("buzzerTestRound")==parsed.getLong("round"))parsed.put("clockMs",time);
                record(identity,"command.received",parsed);
            }
            JSONObject result=command(identity,parsed,socket);
            if(!"sync".equals(type)){JSONObject detail=new JSONObject(parsed.toString());if(result!=null&&result.has("confirmed")){detail.put("confirmed",result.getBoolean("confirmed")).put("status",result.optString("status",""));}record(identity,"command.completed",detail);}
            if("buzz".equals(type))send(socket,new JSONObject().put("v",1).put("type","buzz-result").put("round",parsed.getInt("round")).put("submissionId",parsed.getString("submissionId")).put("confirmed",result.getBoolean("confirmed")).put("status",result.getString("status")));
            if(java.util.Arrays.asList("quiz-buzz","quiz-buzzer-arm","quiz-buzzer-judge","quiz-buzzer-unblock").contains(type))
                send(socket,new JSONObject().put("v",1).put("type","quiz-buzzer-result").put("action",type)
                    .put("questionId",parsed.getString("questionId")).put("round",parsed.opt("round")).put("submissionId",parsed.opt("submissionId"))
                    .put("confirmed",result.getBoolean("confirmed")).put("status",result.getString("status")));
            if("answer".equals(type))send(socket,new JSONObject().put("v",1).put("type","answer-result").put("questionId",parsed.getString("questionId"))
                .put("submissionId",parsed.getString("submissionId")).put("confirmed",result.getBoolean("confirmed")).put("status",result.getString("status")));
            if("answer".equals(type))record(identity,"answer.confirmation-sent",new JSONObject().put("questionId",parsed.getString("questionId")).put("submissionId",parsed.getString("submissionId")).put("confirmed",result.getBoolean("confirmed")).put("status",result.getString("status")));
            publish();
        }catch(Exception e){error(socket,e);}
    }
    void start() throws Exception {
        final LocalTls material=secure?LocalTls.load(context):null;
        final javax.net.ssl.SSLContext tls=material==null?null:material.context;
        // Toutes les utilisations du pont et de SQLite se font sur ce même worker.
        worker.submit(()->{try{
            engine=new EngineBridge(context);engine.evaluate(textAsset("host-package.js"));preparedPacket=HostPreparation.read(context,engine);
            String buzzerCode=textAsset("buzzer.js");StringBuilder buzzerDigest=new StringBuilder();for(byte b:MessageDigest.getInstance("SHA-256").digest(buzzerCode.getBytes(StandardCharsets.UTF_8)))buzzerDigest.append(String.format(java.util.Locale.ROOT,"%02x",b&255));
            buzzerHash=object(textAsset("buzzer-manifest.json")).getString("sha256");if(!buzzerHash.equals(buzzerDigest.toString()))throw new Exception("Invalid buzzer hash");engine.evaluate(buzzerCode);
            byte[] mixedCode=EngineBridge.asset(context,"quiz-buzzer.js");
            String mixedHash=object(textAsset("mock-assets-manifest.json")).getJSONObject("outputs").getString("quiz-buzzer.js");
            if(!mixedHash.equals(HostPreparation.sha(mixedCode)))throw new Exception("Invalid quiz buzzer hash");
            engine.evaluate(new String(mixedCode,StandardCharsets.UTF_8));
            engine.evaluate(textAsset("log-collection.js"));engine.evaluate(textAsset("mock-protocol.js"));engine.evaluate(textAsset("mock-presentation.js"));questions=preparedPacket==null?new JSONArray(textAsset("mock-quiz.json")):preparedPacket.getJSONArray("questions");resourceManifest=new JSONObject(textAsset("preparation-manifest.json"));checkHostResources();
            // Conserver les salles existantes et vérifier leur format avant reprise.
            db=context.openOrCreateDatabase("kuikuiz-playable-v4.db",Context.MODE_PRIVATE,null);db.disableWriteAheadLogging();db.setForeignKeyConstraintsEnabled(true);
            try(Cursor journal=db.rawQuery("PRAGMA journal_mode=DELETE",null)){if(!journal.moveToFirst()||!"delete".equalsIgnoreCase(journal.getString(0)))throw new Exception("Mode de journal SQLite indisponible");}
            if(android.os.Build.VERSION.SDK_INT>=30)db.execPerConnectionSQL("PRAGMA synchronous=EXTRA",null);else db.execSQL("PRAGMA synchronous=EXTRA");
            db.execSQL("CREATE TABLE IF NOT EXISTS mock_rooms(id TEXT PRIMARY KEY,code TEXT UNIQUE NOT NULL,host_hash TEXT NOT NULL,engine_hash TEXT NOT NULL,question_json TEXT NOT NULL)");
            db.execSQL("CREATE TABLE IF NOT EXISTS mock_room_sources(room_id TEXT PRIMARY KEY REFERENCES mock_rooms(id),title TEXT NOT NULL)");
            db.execSQL("CREATE TABLE IF NOT EXISTS mock_buzzer(room_id TEXT PRIMARY KEY REFERENCES mock_rooms(id),state_json TEXT NOT NULL,engine_hash TEXT NOT NULL)");
            db.execSQL("CREATE TABLE IF NOT EXISTS mock_podium(room_id TEXT PRIMARY KEY REFERENCES mock_rooms(id))");
            db.execSQL("CREATE TABLE IF NOT EXISTS mock_players(id TEXT PRIMARY KEY,room_id TEXT NOT NULL REFERENCES mock_rooms(id),name TEXT NOT NULL,token_hash TEXT UNIQUE NOT NULL)");
            db.execSQL("CREATE TABLE IF NOT EXISTS quiz_sessions(id TEXT PRIMARY KEY,state_json TEXT NOT NULL)");
            db.execSQL("CREATE TABLE IF NOT EXISTS quiz_answers(session_id TEXT NOT NULL REFERENCES quiz_sessions(id),question_id TEXT NOT NULL,submission_id TEXT NOT NULL,player_id TEXT NOT NULL,answer_json TEXT NOT NULL,PRIMARY KEY(session_id,question_id,submission_id),UNIQUE(session_id,question_id,player_id))");
            db.beginTransaction();try(Cursor c=db.rawQuery("SELECT id,engine_hash,question_json FROM mock_rooms",null)){
                while(c.moveToNext()){
                    if(!engine.sha256.equals(c.getString(1))){
                        String compatible="({allowed:kuikuizCompatibleRoom("+JSONObject.quote(c.getString(1))+","+JSONObject.quote(engine.sha256)+",JSON.parse("+JSONObject.quote(c.getString(2))+"))})";
                        if(!engine.json(compatible).getBoolean("allowed"))throw new Exception("Base liée à un autre moteur : migration requise");
                    }
                    JSONObject buzzerRow=row("SELECT * FROM mock_buzzer WHERE room_id=?",c.getString(0));
                    if(buzzerRow!=null){if(!buzzerHash.equals(buzzerRow.getString("engine_hash")))throw new Exception("Buzzer migration required");saveBuzzer(c.getString(0),engine.json("KuikuizBuzzer.recover("+buzzerRow.getString("state_json")+")"));}
                    JSONObject previous=state(c.getString(0));if(previous!=null)save(c.getString(0),engine.json("KuikuizQuizBuzzer.recoverQuiz("+EngineBridge.value(previous)+","+now()+")"));
                }db.setTransactionSuccessful();
            }finally{db.endTransaction();}
            return null;
        }catch(Exception e){throw new java.util.concurrent.CompletionException(e);}}).get(45,TimeUnit.SECONDS);
        final java.util.concurrent.CompletableFuture<Void> socketReady=new java.util.concurrent.CompletableFuture<>();
        sockets=new WebSocketServer(new InetSocketAddress("0.0.0.0",socketPort)){
            @Override public void onStart(){setConnectionLostTimeout(5);QuizService.write("WebSocket de jeu actif : port "+socketPort+". Moteur "+engine.sha256);socketReady.complete(null);}
            @Override public void onOpen(WebSocket socket,ClientHandshake handshake){
                if(closing){socket.close(1001,"Arrêt en cours");return;}
                String host=handshake.getFieldValue("Host"),origin=handshake.getFieldValue("Origin");
                String expected=httpScheme+host.replaceFirst(":"+socketPort+"$",":"+httpPort);
                if(!"/socket".equals(handshake.getResourceDescriptor())||!expected.equals(origin)){socket.close(1008,"Origine refusée");return;}
                worker.execute(()->limits.put(socket,new long[]{SystemClock.elapsedRealtime(),0}));
                worker.schedule(()->{if(!identities.containsKey(socket))socket.close(1008,"Identification requise");},10,TimeUnit.SECONDS);
            }
            @Override public void onMessage(WebSocket socket,String raw){if(!closing)worker.execute(()->message(socket,raw));}
            @Override public void onClose(WebSocket socket,int code,String reason,boolean remote){if(!closing)worker.execute(()->{record(identities.get(socket),"connection.closed",new JSONObject());identities.remove(socket);authenticationOrders.remove(socket);limits.remove(socket);latencyLimits.remove(socket);buzzerTestClocks.remove(socket);prepared.remove(socket);pendingStarts.values().removeIf(peer->peer==socket);publish();});}
            @Override public void onError(WebSocket socket,Exception e){if(socket==null)socketReady.completeExceptionally(e);QuizService.write("Erreur réseau : "+e.getClass().getSimpleName());}
        };
        sockets.setReuseAddr(true);
        if(tls!=null)sockets.setWebSocketFactory(new org.java_websocket.server.DefaultSSLWebSocketServerFactory(tls));
        sockets.start();
        socketReady.get(10,TimeUnit.SECONDS);
        http=new NanoHTTPD("0.0.0.0",httpPort){
            private Response archiveFailure(String code){
                QuizService.write("Archivage non confirmé : "+code);
                return newFixedLengthResponse(Response.Status.SERVICE_UNAVAILABLE,"application/json","{\"error\":\""+code+"\"}");
            }

            @Override public Response serve(IHTTPSession request){
                try{
                    String path=request.getUri(),host=request.getHeaders().get("host");Response response;
                    if("/connection.json".equals(path)&&request.getMethod()==Method.GET){
                        response=newFixedLengthResponse(Response.Status.OK,"application/json",new JSONObject().put("socketPath",socketScheme+socketAuthority(host)+"/socket").put("latencyProbe",true).put("buzzerAuto",true).put("hostPlatform","Android").put("hostMode","local").put("hostInstanceId",diagnosticId).put("hostVersion",hostVersion()).put("journalArchive",RemoteCollectionArchive.available(context)).put("journalExport",true).put("preparationMode",secure?"secure-cache":"local-http").put("colleaguesQuiz",true).put("formatsQuiz",true).put("mixedQuiz",true).toString());
                    }else if(("/api/collections/archive".equals(path)||"/api/collections/export".equals(path))&&request.getMethod()==Method.POST){
                        boolean export="/api/collections/export".equals(path);
                        if(!(httpScheme+host).equals(request.getHeaders().get("origin")))return newFixedLengthResponse(Response.Status.FORBIDDEN,MIME_PLAINTEXT,"Origine refusée");
                        if(!export&&!RemoteCollectionArchive.available(context))return newFixedLengthResponse(Response.Status.NOT_FOUND,MIME_PLAINTEXT,"Non configuré");
                        final String roomId=request.getHeaders().get("x-kuikuiz-room"),authorization=request.getHeaders().get("authorization");
                        if(authorization==null||!authorization.matches("Bearer [a-f0-9]{48}"))return newFixedLengthResponse(Response.Status.FORBIDDEN,MIME_PLAINTEXT,"Accès refusé");
                        try{worker.submit(()->authenticate("host",roomId,authorization.substring(7))).get(10,TimeUnit.SECONDS);}
                        catch(Exception denied){return newFixedLengthResponse(Response.Status.FORBIDDEN,MIME_PLAINTEXT,"Accès refusé");}
                        if(!"application/json".equals(request.getHeaders().get("content-type")))return newFixedLengthResponse(Response.Status.BAD_REQUEST,MIME_PLAINTEXT,"JSON requis");
                        int length=Integer.parseInt(request.getHeaders().getOrDefault("content-length","-1"));
                        if(length<0||length>160*1024)return newFixedLengthResponse(Response.Status.BAD_REQUEST,MIME_PLAINTEXT,"Taille refusée");
                        byte[] bytes=new byte[length];new java.io.DataInputStream(request.getInputStream()).readFully(bytes);
                        final JSONObject value=new JSONObject(new String(bytes,StandardCharsets.UTF_8));
                        JSONObject collection;
                        try{collection=worker.submit(()->collectionSnapshot(roomId,value)).get(15,TimeUnit.SECONDS);}
                        catch(Exception unavailable){
                            if(export)return newFixedLengthResponse(Response.Status.SERVICE_UNAVAILABLE,MIME_PLAINTEXT,"Collecte indisponible");
                            return archiveFailure("prepare");
                        }
                        if(export){
                            Response download=newFixedLengthResponse(Response.Status.OK,"application/json",collection.toString());
                            download.addHeader("Cache-Control","no-store");
                            return download;
                        }
                        try{
                            JSONObject receipt=RemoteCollectionArchive.send(context,collection);
                            response=newFixedLengthResponse(Response.Status.CREATED,"application/json",receipt.toString());
                        }catch(RemoteCollectionArchive.Rejected rejected){
                            return archiveFailure("server-"+rejected.status);
                        }catch(javax.net.ssl.SSLException invalidTls){
                            return archiveFailure("tls");
                        }catch(java.net.SocketTimeoutException timeout){
                            return archiveFailure("upstream-timeout");
                        }catch(java.net.UnknownHostException|java.net.SocketException unavailable){
                            return archiveFailure("upstream-network");
                        }catch(Exception unavailable){return archiveFailure("upstream");}
                    }else if("/api/rooms".equals(path)&&request.getMethod()==Method.POST){
                        if(!(httpScheme+host).equals(request.getHeaders().get("origin")))return newFixedLengthResponse(Response.Status.FORBIDDEN,MIME_PLAINTEXT,"Origine refusée");
                        String mode=request.getParms().get("mode");final String selectedMode=mode==null?"quiz":mode;
                        if(!"quiz".equals(selectedMode)&&!"buzzer".equals(selectedMode))return newFixedLengthResponse(Response.Status.BAD_REQUEST,MIME_PLAINTEXT,"Mode inconnu");
                        String quiz=request.getParms().get("quiz");final String selectedQuiz=quiz==null?"classic":quiz;
                        try{HostPreparation.quizAsset(selectedQuiz);}catch(IllegalArgumentException unknown){return newFixedLengthResponse(Response.Status.BAD_REQUEST,MIME_PLAINTEXT,"Quiz inconnu");}
                        if("buzzer".equals(selectedMode)&&"metal".equals(selectedQuiz))return newFixedLengthResponse(Response.Status.BAD_REQUEST,MIME_PLAINTEXT,"Quiz incompatible");
                        JSONObject created=worker.submit(()->create(selectedMode,selectedQuiz)).get(25,TimeUnit.SECONDS);response=newFixedLengthResponse(Response.Status.CREATED,"application/json",created.toString());
                    }else if(request.getMethod()==Method.GET&&java.util.Arrays.asList("/media/apollo17.jpg","/media/three-notes.wav","/media/four-circles.mp4").contains(path)){
                        byte[] bytes=resourceBytes(path.substring(1));
                        String mime=path.endsWith(".jpg")?"image/jpeg":path.endsWith(".wav")?"audio/wav":"video/mp4";
                        response=newFixedLengthResponse(Response.Status.OK,mime,new java.io.ByteArrayInputStream(bytes),bytes.length);
                    }else{
                        String name="/".equals(path)||"/animateur".equals(path)||"/joueur".equals(path)?"index.html":
                            java.util.Arrays.asList("/local-preparation.js","/join-card.js","/qr-generator.js","/buzzer-ui.js","/app.js","/hosting.js","/route-audit.js","/route-audit-ui.js","/latency.js","/latency-ui.js","/offline.js","/sw.js","/style.css","/manifest.webmanifest","/icon.svg","/collection.js","/laboratory.js","/saved-access.js","/log-collection.js","/journal.js","/diagnostic.js","/preparation.js","/preparation-manifest.json","/media/preparation.svg").contains(path)?path.substring(1):null;
                        if(request.getMethod()!=Method.GET||name==null)return newFixedLengthResponse(Response.Status.NOT_FOUND,MIME_PLAINTEXT,"Introuvable");
                        response=newFixedLengthResponse(Response.Status.OK,name.endsWith(".js")?"text/javascript; charset=utf-8":name.endsWith(".json")?"application/json":name.endsWith(".css")?"text/css; charset=utf-8":name.endsWith(".webmanifest")?"application/manifest+json":name.endsWith(".svg")?"image/svg+xml":"text/html; charset=utf-8",textAsset(name));
                    }
                    response.addHeader("Cache-Control","no-store");response.addHeader("X-Content-Type-Options","nosniff");response.addHeader("Referrer-Policy","no-referrer");
                    response.addHeader("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; media-src 'self' blob:; connect-src 'self' "+socketScheme+socketAuthority(host)+"; frame-ancestors 'none'; base-uri 'none'");return response;
                }catch(Exception e){return newFixedLengthResponse(Response.Status.INTERNAL_ERROR,MIME_PLAINTEXT,"Service indisponible");}
            }
        };
        if(tls!=null)http.makeSecure(tls.getServerSocketFactory(),null);
        http.start(30000,false);
        worker.scheduleAtFixedRate(()->publish(),500,500,TimeUnit.MILLISECONDS);
        worker.scheduleAtFixedRate(()->{if(closing)return;try(Cursor c=db.rawQuery("SELECT id,state_json FROM quiz_sessions",null)){
            while(c.moveToNext()){JSONObject current=object(c.getString(1)).getJSONObject("current");if("open".equals(current.getString("phase"))&&current.getDouble("elapsedMs")<current.getJSONObject("question").getDouble("durationMs"))
                dispatch(c.getString(0),new JSONObject().put("type","checkpoint"),current.getJSONObject("question").getString("id"));}
        }catch(Exception e){QuizService.write("Checkpoint non sauvegardé : "+e.getClass().getSimpleName());}},1,1,TimeUnit.SECONDS);
        QuizService.write(secure?"HTTPS/WSS de laboratoire actif. L'adresse doit être couverte par le certificat.":"HTTP/ws local actif — réseau de confiance uniquement.");
        for(java.net.NetworkInterface network:java.util.Collections.list(java.net.NetworkInterface.getNetworkInterfaces()))
            for(java.net.InetAddress address:java.util.Collections.list(network.getInetAddresses()))
                if(address instanceof java.net.Inet4Address&&!address.isLoopbackAddress()){
                    if(material==null||material.coversIp(address.getHostAddress()))QuizService.write("Ouvrir "+httpScheme+address.getHostAddress()+":"+httpPort);
                    else QuizService.write("Adresse "+address.getHostAddress()+" hors du certificat TLS de test : ne pas l'utiliser pour cet essai HTTPS.");
                }
    }
    @Override public void close(){
        closing=true;if(http!=null)http.stop();if(sockets!=null)try{sockets.stop(1000);}catch(InterruptedException e){Thread.currentThread().interrupt();}
        worker.setExecuteExistingDelayedTasksAfterShutdownPolicy(false);worker.setContinueExistingPeriodicTasksAfterShutdownPolicy(false);
        // shutdown() peut annuler même une tâche immédiate dans ce ScheduledThreadPoolExecutor.
        // Attendre donc explicitement le nettoyage AVANT d'arrêter l'exécuteur.
        java.util.concurrent.Future<?> cleanup=worker.submit(()->{try{if(db!=null)db.close();}finally{if(engine!=null)engine.close();}});
        try{cleanup.get(30,TimeUnit.SECONDS);}
        catch(InterruptedException e){Thread.currentThread().interrupt();throw new IllegalStateException("Arrêt du moteur interrompu",e);}
        catch(Exception e){throw new IllegalStateException("Arrêt du moteur incomplet ; redémarrer l'application avant un nouvel hébergement",e);}
        finally{worker.shutdown();}
    }
}
