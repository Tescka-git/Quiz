package fr.kuikuiz.probe;

import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.database.Cursor;
import android.util.Base64;
import org.json.JSONObject;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.io.ByteArrayOutputStream;

/** Téléchargement de données uniquement, vérification puis activation SQLite atomique en stockage privé. */
final class HostPreparation {
    private static final String DB="kuikuiz-host-packages.db";
    interface Progress {void update(int percent,String message);}
    static boolean hasSource(Context context){return new java.io.File(context.getFilesDir(),"host-source.json").isFile();}
    static String quizAsset(String quiz){
        switch(quiz){
            case "classic":return "mock-quiz.json";
            case "music":return "music-quiz.json";
            case "music2":return "music-quiz-2.json";
            case "colleagues":return "colleagues-quiz.json";
            case "metal":return "metal-quiz.json";
            case "formats":return "formats-quiz.json";
            default:throw new IllegalArgumentException("invalid-message");
        }
    }

    static String quizTitle(String quiz){
        switch(quiz){
            case "music":return "Musique — tous les âges";
            case "music2":return "Musique — encore un tour";
            case "colleagues":return "Culture générale — entre collègues";
            case "metal":return "Metal en live";
            case "formats":return "Répétition — les formats";
            default:return "Culture générale";
        }
    }

    static String embeddedQuiz(String questionId){
        for(String quiz:new String[]{"music","music2","colleagues","metal","formats"})if(questionId.startsWith(quiz+"-"))return quiz;
        return "classic";
    }

    /** Relit les octets réellement servis : APK et éventuel paquet durable, sans accès réseau. */
    static JSONObject inspect(Context context,String quiz,Progress progress) throws Exception {
        try(EngineBridge engine=new EngineBridge(context)){
            return inspect(context,engine,quiz,progress);
        }
    }
    static JSONObject inspect(Context context,EngineBridge engine,String quiz,Progress progress) throws Exception {
            engine.evaluate(new String(EngineBridge.asset(context,"host-package.js"),StandardCharsets.UTF_8));
            JSONObject stored=read(context,engine);
            String filename=quizAsset(quiz);
            String title=quizTitle(quiz);
            byte[] image=EngineBridge.asset(context,"media/preparation.svg");
            JSONObject packet="classic".equals(quiz)&&stored!=null?stored:new JSONObject().put("schema",1).put("id",quiz).put("title",title)
                .put("questions",new org.json.JSONArray(new String(EngineBridge.asset(context,filename),StandardCharsets.UTF_8)))
                .put("resources",new org.json.JSONArray().put(new JSONObject().put("path","media/preparation.svg").put("mime","image/svg+xml")
                    .put("bytes",image.length).put("sha256",sha(image)).put("data",Base64.encodeToString(image,Base64.NO_WRAP))));
            packet=engine.json("KuikuizHostPackage.normalize("+packet+")");
            org.json.JSONArray resources=new JSONObject(new String(EngineBridge.asset(context,"preparation-manifest.json"),StandardCharsets.UTF_8)).getJSONArray("resources");
            for(int i=0;i<resources.length();i++){
                JSONObject resource=resources.getJSONObject(i);String path=resource.getString("url");
                byte[] bytes=stored!=null&&"/media/preparation.svg".equals(path)?image(stored):EngineBridge.asset(context,"/".equals(path)?"index.html":path.substring(1));
                if(bytes.length!=resource.getInt("bytes")||!sha(bytes).equals(resource.getString("sha256")))throw new Exception("Ressource incomplète");
                progress.update(10+(i+1)*85/resources.length(),"Vérification des ressources : "+(i+1)+" / "+resources.length());
            }
            return new JSONObject().put("title",packet.getString("title")).put("count",packet.getJSONArray("questions").length())
                .put("source","classic".equals(quiz)&&stored!=null?"Copie téléchargée sur le téléphone":"Inclus dans l’application");
    }
    static String sha(byte[] bytes) throws Exception {
        StringBuilder value=new StringBuilder();for(byte b:MessageDigest.getInstance("SHA-256").digest(bytes))value.append(String.format(java.util.Locale.ROOT,"%02x",b&255));return value.toString();
    }
    private static JSONObject verify(Context context,EngineBridge engine,String payload,String checksum) throws Exception {
        if(payload.getBytes(StandardCharsets.UTF_8).length>1048576||!sha(payload.getBytes(StandardCharsets.UTF_8)).equals(checksum))throw new Exception("Paquet incomplet ou corrompu");
        JSONObject result=engine.json("KuikuizHostPackage.normalize(JSON.parse("+JSONObject.quote(payload)+"))");
        JSONObject image=result.getJSONArray("resources").getJSONObject(0);byte[] bytes=Base64.decode(image.getString("data"),Base64.NO_WRAP);
        if(bytes.length!=image.getInt("bytes")||!sha(bytes).equals(image.getString("sha256")))throw new Exception("Illustration corrompue");
        // Le premier lot importe l'illustration existante ; aucune modification de code ou de cache d'interface.
        if(!sha(EngineBridge.asset(context,"media/preparation.svg")).equals(image.getString("sha256")))throw new Exception("Illustration incompatible avec cette version de laboratoire");
        return result;
    }
    static JSONObject read(Context context,EngineBridge engine) throws Exception {
        if(!context.getDatabasePath(DB).exists())return null;
        try(SQLiteDatabase db=context.openOrCreateDatabase(DB,Context.MODE_PRIVATE,null);Cursor cursor=db.rawQuery("SELECT payload,checksum FROM active_package WHERE id=1",null)){
            if(!cursor.moveToFirst())return null;return verify(context,engine,cursor.getString(0),cursor.getString(1));
        }
    }
    static void download(Context context) throws Exception {
        download(context,(percent,message)->{});
    }
    static void download(Context context,Progress progress) throws Exception {
        JSONObject config;
        try(java.io.InputStream in=context.openFileInput("host-source.json");ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] chunk=new byte[512];int count;while((count=in.read(chunk))!=-1){if(out.size()+count>4096)throw new Exception("Configuration source invalide");out.write(chunk,0,count);}config=new JSONObject(new String(out.toByteArray(),StandardCharsets.UTF_8));}
        URL url=new URL(config.getString("url"));if(!"http".equals(url.getProtocol())&&!"https".equals(url.getProtocol()))throw new Exception("Adresse source invalide");
        if("http".equals(url.getProtocol())&&(!"192.168.1.34".equals(url.getHost())||url.getPort()!=4191||!"/host-package.json".equals(url.getPath())))throw new Exception("HTTP réservé à la source de laboratoire");
        HttpURLConnection connection=(HttpURLConnection)url.openConnection();connection.setInstanceFollowRedirects(false);connection.setConnectTimeout(5000);connection.setReadTimeout(15000);connection.setRequestProperty("Authorization","Bearer "+config.getString("token"));
        byte[] body;
        QuizService.write("Préparation : téléchargement du paquet hôte…");
        progress.update(-1,"Téléchargement depuis le serveur…");
        try{
            if(connection.getResponseCode()!=200)throw new Exception("Source inaccessible ou accès refusé");
            try(java.io.InputStream in=connection.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
                int total=connection.getContentLength();byte[] chunk=new byte[4096];int count;while((count=in.read(chunk))!=-1){if(out.size()+count>1100000)throw new Exception("Paquet trop volumineux");out.write(chunk,0,count);progress.update(total>0?Math.min(90,out.size()*90/total):-1,"Téléchargement : "+out.size()+" octets reçus");}body=out.toByteArray();
            }
        }finally{connection.disconnect();}
        JSONObject envelope=new JSONObject(new String(body,StandardCharsets.UTF_8));String payload=envelope.getString("payload"),checksum=envelope.getString("sha256");
        try(EngineBridge engine=new EngineBridge(context)){
            engine.evaluate(new String(EngineBridge.asset(context,"host-package.js"),StandardCharsets.UTF_8));JSONObject packet=verify(context,engine,payload,checksum);
            try(SQLiteDatabase db=context.openOrCreateDatabase(DB,Context.MODE_PRIVATE,null)){
                db.execSQL("PRAGMA synchronous=EXTRA");db.execSQL("CREATE TABLE IF NOT EXISTS active_package(id INTEGER PRIMARY KEY CHECK(id=1),payload TEXT NOT NULL,checksum TEXT NOT NULL)");
                db.beginTransaction();try{db.execSQL("INSERT OR REPLACE INTO active_package VALUES (1,?,?)",new Object[]{payload,checksum});db.setTransactionSuccessful();}finally{db.endTransaction();}
            }
            read(context,engine); // Relire la copie durable avant de signaler la réussite.
            QuizService.write("Préparation terminée : "+packet.getString("title")+" · "+packet.getJSONArray("questions").length()+" questions et illustration conservées sur le téléphone.");
        }
    }
    static byte[] image(JSONObject packet) throws Exception {return Base64.decode(packet.getJSONArray("resources").getJSONObject(0).getString("data"),Base64.NO_WRAP);}
}
