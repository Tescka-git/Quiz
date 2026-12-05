/**
 * Hôte Node du prototype : HTTP(S), WebSocket, préparation et collecte laboratoire.
 * Charge l’artefact moteur vérifié en VM ; délègue les transactions à SqliteQuizStore.
 * Sérialise les messages ; n’expose pas l’état moteur brut aux clients.
 */
import { createServer } from 'node:http';
import {createCollectionImport} from './collection-import.mjs';
import {createCollectionArchive} from './collection-archive.mjs';
import { createServer as createHttpsServer } from 'node:https';
import { WebSocketServer, WebSocket } from 'ws';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { createHash,randomBytes } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { SqliteQuizStore } from './persistence/sqlite-quiz-store.mjs';
import { MockRooms } from './mock-rooms.mjs';
import {colleaguesTitle} from './colleagues-quiz.mjs';
import {metalTitle} from './metal-quiz.mjs';
import {formatsTitle} from './formats-quiz.mjs';
import { parseClientMessage } from '../../packages/protocol/mock.mjs';

const HOST_VERSION='0.55';
const mediaTypes=new Map([['media/apollo17.jpg','image/jpeg'],['media/three-notes.wav','audio/wav'],['media/four-circles.mp4','video/mp4']]);
export async function createMockServer({filename,clock=()=>performance.now(),timers=true,heartbeatMs=5000,tls,assetReader=readFile,publicOrigin,allowPublicCollection=false,archiveDirectory,publicRoomLimit=12,localHttpPreparation=false,collectionImportKeyHash,androidLabDownload,mixedQuiz=false}={}) {
  const bytes=await readFile(new URL('../../artifacts/engine/engine.js',import.meta.url));
  const manifest=JSON.parse(await readFile(new URL('../../artifacts/engine/manifest.json',import.meta.url),'utf8'));
  if(createHash('sha256').update(bytes).digest('hex')!==manifest.sha256)throw new Error('Invalid engine hash');
  const buzzerBytes=await readFile(new URL('../../artifacts/buzzer/buzzer.js',import.meta.url));
  const buzzerHash=JSON.parse(await readFile(new URL('../../artifacts/buzzer/manifest.json',import.meta.url),'utf8')).sha256;
  if(createHash('sha256').update(buzzerBytes).digest('hex')!==buzzerHash)throw Error('Invalid buzzer hash');
  const context=createContext(Object.create(null));runInContext(bytes.toString(),context);runInContext(buzzerBytes.toString(),context);
  if(mixedQuiz)runInContext(await readFile(new URL('../../artifacts/quiz-buzzer/quiz-buzzer.js',import.meta.url),'utf8'),context);
  runInContext(await readFile(new URL('../../packages/protocol/mock-presentation.js',import.meta.url),'utf8'),context);
  runInContext(await readFile(new URL('../../packages/protocol/log-collection.js',import.meta.url),'utf8'),context);
  // Le protocole de collecte est servi depuis sa source canonique, pas depuis une copie divergente.
  const assetPath=path=>path==='/log-collection.js'?new URL('../../packages/protocol/log-collection.js',import.meta.url):new URL(`../web/mock/${path==='/'?'index.html':path.slice(1)}`,import.meta.url);
  const preparationManifest=JSON.parse(await readFile(new URL('../web/mock/preparation-manifest.json',import.meta.url),'utf8'));
  let hostFilesReady=false;
  const checkHostResources=async()=>{
    try{
      for(const resource of preparationManifest.resources){
        const body=await assetReader(assetPath(resource.url));
        if(body.length!==resource.bytes||createHash('sha256').update(body).digest('hex')!==resource.sha256)throw Error('resource-invalid');
      }
      hostFilesReady=true;
    }catch{hostFilesReady=false;}
  };
  await checkHostResources();
  const store=new SqliteQuizStore(filename,context.KuikuizEngine,context.KuikuizQuizBuzzer);
  let rooms;
  try {rooms=new MockRooms(filename,store,context.KuikuizEngine,manifest.sha256,clock,
    {snapshot:context.kuikuizSnapshot,showRanking:context.kuikuizShowRanking,command:context.kuikuizCommand,oralCommand:context.kuikuizOralCommand,admission:context.kuikuizAdmission,buzzerSnapshot:context.kuikuizBuzzerSnapshot,definition:context.kuikuizDefinition,compatibleRoom:context.kuikuizCompatibleRoom},context.KuikuizBuzzer,buzzerHash);}catch(error){store.close();throw error;}
  const routes=new Map([['/guide-famille','guide-famille.html'],['/guide-famille.css','guide-famille.css'],['/mise-a-jour','update.html'],['/update.js','update.js'],['/','index.html'],['/animateur','index.html'],['/joueur','index.html'],['/local-preparation.js','local-preparation.js'],['/join-card.js','join-card.js'],['/qr-generator.js','qr-generator.js'],['/app.js','app.js'],['/hosting.js','hosting.js'],['/route-audit.js','route-audit.js'],['/route-audit-ui.js','route-audit-ui.js'],['/latency.js','latency.js'],['/latency-ui.js','latency-ui.js'],['/style.css','style.css'],
    ['/offline.js','offline.js'],['/sw.js','sw.js'],['/manifest.webmanifest','manifest.webmanifest'],['/icon.svg','icon.svg'],
    ['/buzzer-ui.js','buzzer-ui.js'],['/collection.js','collection.js'],['/laboratory.js','laboratory.js'],['/saved-access.js','saved-access.js'],['/log-collection.js','log-collection.js'],['/journal.js','journal.js'],['/diagnostic.js','diagnostic.js'],['/preparation.js','preparation.js'],['/preparation-manifest.json','preparation-manifest.json'],['/media/preparation.svg','media/preparation.svg']]);
  for(const name of mediaTypes.keys())routes.set('/'+name,name);
  const expected=publicOrigin?new URL(publicOrigin):null;
  if(expected&&(expected.protocol!=='https:'||expected.pathname!=='/'||expected.search||expected.hash||expected.username||expected.password))throw Error('Invalid public origin');
  const trustedOrigin=request=>request.headers.origin===(expected?.origin||`${tls?'https':'http'}://${request.headers.host}`);
  if(!Number.isInteger(publicRoomLimit)||publicRoomLimit<1||publicRoomLimit>1000)throw Error('Invalid room limit');
  let lastCreation=0;
  const archive=archiveDirectory?createCollectionArchive(archiveDirectory):null;
  const receiveCollection=collectionImportKeyHash?createCollectionImport({keyHash:collectionImportKeyHash,archive,logs:context.KuikuizLogs}):null;
  const handler=async(request,response)=>{
    try {
      if(expected&&request.headers.host!==expected.host){response.writeHead(421).end();return;}
      const path=new URL(request.url,'http://localhost').pathname;
      const download=androidLabDownload?.get(path);
      if(expected&&tls&&download&&request.method==='GET'){
        const apk=await download.read();
        if(!apk){response.writeHead(404).end();return;}
        response.writeHead(200,{'Content-Type':'application/vnd.android.package-archive','Content-Disposition':`attachment; filename="${download.name}"`,'Content-Length':apk.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(apk);
        return;
      }
      if(path==='/api/collections/import'&&request.method==='POST'){if(!receiveCollection){response.writeHead(404).end();return;}await receiveCollection(request,response);return;}
      if(path==='/connection.json'&&request.method==='GET'){
        response.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify({socketPath:'/socket',latencyProbe:true,buzzerAuto:true,hostPlatform:'Node.js',hostMode:'server',hostInstanceId:diagnosticId,hostVersion:HOST_VERSION,colleaguesQuiz:true,formatsQuiz:true,mixedQuiz,journalArchive:Boolean(archive),preparationMode:localHttpPreparation&&!tls?'local-http':'secure-cache'}));return;
      }
      if(path==='/api/collections/archive'&&request.method==='POST'){
        if(!archive){response.writeHead(404).end();return;}
        if(!trustedOrigin(request)||expected&&!allowPublicCollection){response.writeHead(403).end();return;}
        let identity;
        try{const token=/^Bearer ([a-f0-9]{48})$/.exec(request.headers.authorization||'')?.[1];if(!token)throw Error();identity=rooms.authenticate('host',request.headers['x-kuikuiz-room'],token);}catch{response.writeHead(403).end();return;}
        if(!request.headers['content-type']?.startsWith('application/json')){response.writeHead(415).end();return;}
        let size=0,chunks=[];for await(const chunk of request){size+=chunk.length;if(size>160*1024){response.writeHead(413).end();return;}chunks.push(chunk);}
        let value;try{value=JSON.parse(Buffer.concat(chunks).toString());}catch{response.writeHead(400).end();return;}
        if(!value||typeof value.collectionId!=='string'){response.writeHead(400).end();return;}
        const lab=labRooms.get(identity.roomId),collection=lab?.collection;
        if(!lab?.enabled||!collection||value.collectionId!==collection.id){response.writeHead(409).end();return;}
        const clean=context.KuikuizLogs.pack([{metadata:value.animateur?.metadata,events:[]}],identity.roomId);
        clean.events=(Array.isArray(value.animateur?.events)?value.animateur.events.slice(-300):[]).map(e=>context.KuikuizLogs.cleanEvent(e,identity.roomId)).filter(Boolean);clean.truncated=value.animateur?.truncated===true;
        if(context.KuikuizLogs.size(clean)>131072){response.writeHead(413).end();return;}
        const online=[...wss.clients].filter(p=>p.readyState===WebSocket.OPEN&&p.identity?.roomId===identity.roomId&&p.identity.role==='player').map(p=>p.identity.playerId);
        const view=context.KuikuizLogs.view(lab,identity,online,false);
        const output=JSON.parse(JSON.stringify({schema:2,roomId:identity.roomId,collectionId:collection.id,session:collection.session,server:collection.server,storage:'raspberry-private-archive',animateur:clean,participants:collection.players.map(p=>({...view.players.find(x=>x.id===p.id),events:p.done?p.events:[]}))}));
        output.measurements=context.KuikuizLogs.measurements([output.animateur,...output.participants]);
        try{const result=await archive(output);response.writeHead(201,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify({...result,received:output.participants.filter(p=>p.received).length,total:output.participants.length}));}catch(error){response.writeHead(error.message==='archive-limit'?507:500).end();}return;
      }
      if(path==='/api/rooms'&&request.method==='POST') {
        if(!trustedOrigin(request)){response.writeHead(403).end();return;}
        const mode=new URL(request.url,'http://localhost').searchParams.get('mode')||'quiz';if(!['quiz','buzzer'].includes(mode)){response.writeHead(400).end();return;}
        if(expected&&rooms.db.prepare('SELECT count(*) AS n FROM mock_rooms').get().n>=publicRoomLimit){response.writeHead(409,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify({code:'room-limit'}));return;}
        if(expected&&Date.now()-lastCreation<2000){response.writeHead(429,{'Retry-After':'2','Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify({code:'create-rate-limit'}));return;}
        const quiz=new URL(request.url,'http://localhost').searchParams.get('quiz')||'classic';
        if(!['classic','music','music2','colleagues','formats'].includes(quiz)&&!(mixedQuiz&&mode==='quiz'&&quiz==='metal')){response.writeHead(400).end();return;}
        const created=rooms.create(mode,Boolean(expected),quiz);if(expected)lastCreation=Date.now();response.writeHead(201,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(created));return;
      }
      if(request.method!=='GET'||!routes.has(path)){response.writeHead(404).end();return;}
      const name=routes.get(path);const body=await assetReader(assetPath('/'+name));
      response.writeHead(200,{'Content-Type':mediaTypes.get(name)||(name.endsWith('.js')?'text/javascript; charset=utf-8':name.endsWith('.json')?'application/json':name.endsWith('.css')?'text/css; charset=utf-8':name.endsWith('.webmanifest')?'application/manifest+json':name.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8'),
        'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
        'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"}).end(body);
    }catch{response.writeHead(500).end('Service indisponible');}
  };
  const server=tls?createHttpsServer({...tls,minVersion:'TLSv1.2'},handler):createServer(handler);
  server.maxConnections=expected?80:undefined;server.headersTimeout=5000;server.requestTimeout=10000;
  const wss=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:false});
  server.on('upgrade',(request,socket,head)=>{
    if(request.url!=='/socket'||!trustedOrigin(request)||(expected&&(request.headers.host!==expected.host||wss.clients.size>=64))){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return;}
    wss.handleUpgrade(request,socket,head,ws=>wss.emit('connection',ws,request));
  });
  const send=(socket,data)=>{if(socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify(data));};
  let authenticationOrder=0;
  const checks=new Map(),pendingStarts=new Map(),labRooms=new Map();
  const diagnosticStart=performance.now(),diagnosticId=randomBytes(12).toString('hex');
  const record=(identity,name,details={})=>{try{context.KuikuizLogs.record(labRooms.get(identity?.roomId),identity,name,{playerId:identity?.playerId,...details},Date.now(),performance.now()-diagnosticStart);}catch{}};
  const view=socket=>{
    const presence={},readyPlayers=[];let hostPrepared=false;
    for(const peer of wss.clients)if(peer.readyState===WebSocket.OPEN&&peer.identity?.roomId===socket.identity.roomId){
      if(peer.identity.role==='player'){
        presence[peer.identity.playerId]='connected';
        if(peer.prepared===preparationManifest.version)readyPlayers.push(peer.identity.playerId);
      }else if(peer.prepared===preparationManifest.version)hostPrepared=true;
    }
    const state=rooms.snapshot(socket.identity,presence);
    state.hostIdentity={platform:'Node.js',mode:'server',instanceId:diagnosticId};
    state.preparation=context.kuikuizPreparation(preparationManifest,hostFilesReady,state.players,readyPlayers,
      socket.identity.role==='host'?socket.prepared===preparationManifest.version:hostPrepared,socket.prepared===preparationManifest.version);
    const firstQuestion=JSON.parse(rooms.room(socket.identity.roomId).question_json)[0]?.id||'';
    state.preparation.quizTitle=firstQuestion.startsWith('formats-')?formatsTitle:firstQuestion.startsWith('metal-')?metalTitle:firstQuestion.startsWith('colleagues-')?colleaguesTitle:firstQuestion.startsWith('music2-')?'Musique — encore un tour':firstQuestion.startsWith('music-')?'Musique — tous les âges':'Culture générale';
    state.preparation.check=checks.get(socket.identity.roomId)||0;state.preparation.launchPending=pendingStarts.has(socket.identity.roomId);
    const peers=[...wss.clients].filter(peer=>peer.readyState===WebSocket.OPEN&&peer.identity?.roomId===socket.identity.roomId&&peer.identity.role==='player').sort((a,b)=>b.authOrder-a.authOrder);
    // L’ancienne socket peut survivre à une coupure ; seule la plus récente téléverse le journal.
    const selected=peers.find(peer=>peer.identity.playerId===socket.identity.playerId)===socket;
    state.lab=context.KuikuizLogs.view(labRooms.get(socket.identity.roomId)||context.KuikuizLogs.create(),socket.identity,peers.map(peer=>peer.identity.playerId),selected);
    return state;
  };
  const publish=()=>{
    for(const socket of wss.clients)if(socket.identity) {
      try {
        send(socket,view(socket));
      }catch{send(socket,{v:1,type:'error',code:'storage-failed'});}
    }
  };
  const knownErrors=new Set(['invalid-message','unknown-room','unauthorized','already-started','forbidden','no-players','not-started','preparation-incomplete']);
  // La file inclut les vérifications asynchrones : aucun message ne dépasse une transaction précédente.
  let commands=Promise.resolve();
  wss.on('connection',socket=>{
    socket.alive=true;socket.on('pong',()=>{socket.alive=true;});
    let count=0,windowStart=clock();
    const authenticationTimeout=setTimeout(()=>{if(!socket.identity)socket.close(1008,'Identification requise');},10000);
    socket.on('close',code=>{record(socket.identity,'connection.closed',{closeCode:code,cause:socket.disconnectCause||'peer-closed'});clearTimeout(authenticationTimeout);for(const [id,pending] of pendingStarts)if(pending.socket===socket){clearTimeout(pending.timer);pendingStarts.delete(id);}publish();});
    socket.on('error',()=>{});
    socket.on('message',raw=>{commands=commands.then(async()=>{
      let diagnosticMessage;
      try {
        if(socket.readyState!==WebSocket.OPEN)return;
        const time=clock();if(time-windowStart>1000){windowStart=time;count=0;}
        if(++count>40){socket.close(1008,'Trop de messages');return;}
        const message=parseClientMessage(raw.toString());diagnosticMessage=message;
        if(!socket.identity) {
          if(message.type==='join') {
            if(expected){const room=rooms.db.prepare('SELECT id FROM mock_rooms WHERE code=?').get(message.code);if(room&&rooms.players(room.id).length>=30)throw Error('forbidden');}
            const credentials=rooms.join(message.code,message.name);
            socket.identity=rooms.authenticate('player',credentials.roomId,credentials.token);send(socket,{v:1,type:'credentials',...credentials});
          }else if(message.type==='host'||message.type==='player')socket.identity=rooms.authenticate(message.type,message.roomId,message.token);
          else throw new Error('unauthorized');
          socket.authOrder=++authenticationOrder;record(socket.identity,'connection.authenticated');clearTimeout(authenticationTimeout);publish();return;
        }
        if(['host','player','join'].includes(message.type))throw new Error('forbidden');
        if(message.type==='latency-probe'){
          const enabled=labRooms.get(socket.identity.roomId)?.enabled===true;
          const allowed=enabled&&(socket.latencyCount||0)<120&&(socket.latencyAt===undefined||time-socket.latencyAt>=250);
          if(allowed){socket.latencyAt=time;socket.latencyCount=(socket.latencyCount||0)+1;}
          send(socket,{v:1,type:'latency-result',id:message.id,status:allowed?'ok':enabled?'limited':'disabled'});return;
        }
        if(message.type==='buzzer-test-schedule'||message.type==='buzzer-test-clock'){
          const identity=socket.identity,lab=labRooms.get(identity.roomId),round=message.round;
          if(!lab?.enabled)return;
          if(message.type==='buzzer-test-clock'){
            if(identity.role!=='player'||lab.buzzerTestRound!==round)return;
            if(socket.buzzerTestClock?.round!==round)socket.buzzerTestClock={round,count:0};
            if(socket.buzzerTestClock.count>=3)return;
            socket.buzzerTestClock.count++;
            send(socket,{v:1,type:'buzzer-test-clock',id:message.id,round,clockMs:clock()});return;
          }
          const state=identity.role==='host'?rooms.buzzerState(identity.roomId):null;
          if(state?.phase!=='armed'||state.round!==round||lab.buzzerTestRound===round){
            send(socket,{v:1,type:'buzzer-test-error',round});return;
          }
          lab.buzzerTestRound=round;
          const targetMs=clock()+2400;
          record(identity,'buzzer-test.scheduled',{round,targetMs});
          for(const peer of wss.clients)if(peer.identity?.roomId===identity.roomId)send(peer,{v:1,type:'buzzer-test-schedule',round,targetMs});
          return;
        }
        if(message.type==='lab-mode'||message.type.startsWith('logs-')){
          if(expected&&!allowPublicCollection){send(socket,{v:1,type:'logs-error',code:'logs-disabled'});return;}
          try{
            const id=socket.identity.roomId;
            if(!labRooms.has(id)&&message.type==='lab-mode'&&message.enabled&&labRooms.size>=4)throw Error('logs-limit');
            if(message.type==='logs-request')record(socket.identity,'collection.requested');
            const lab=labRooms.get(id)||context.KuikuizLogs.create();
            const peers=[...wss.clients].filter(peer=>peer.readyState===WebSocket.OPEN&&peer.identity?.roomId===id&&peer.identity.role==='player').sort((a,b)=>b.authOrder-a.authOrder);
            if(['logs-begin','logs-item','logs-batch','logs-end'].includes(message.type)&&peers.find(peer=>peer.identity.playerId===socket.identity.playerId)!==socket)throw Error('logs-forbidden');
            const reply=context.KuikuizLogs.command(lab,socket.identity,message,rooms.players(id),peers.map(peer=>peer.identity.playerId),rooms.snapshot(socket.identity).phase,['logs-request','logs-clear-request'].includes(message.type)?randomBytes(12).toString('hex'):'');
            if(lab.enabled)labRooms.set(id,lab);else labRooms.delete(id);
            context.KuikuizLogs.configure(lab,{version:HOST_VERSION,clientId:diagnosticId,platform:'Node.js '+process.version});
            if(message.type==='lab-mode')record(socket.identity,'laboratory.enabled');
            if(reply)send(socket,{v:1,...reply});
            if(!['logs-item','logs-batch','logs-read','logs-summary','logs-server-read'].includes(message.type))publish();
          }catch(error){send(socket,{v:1,type:'logs-error',collectionId:message.collectionId||null,code:/^logs-/.test(error.message)?error.message:'logs-invalid'});}
          return;
        }
        if(message.type!=='sync')record(socket.identity,'command.received',{type:message.type,round:message.round,questionId:message.questionId,submissionId:message.submissionId,
          ...(message.type==='buzz'&&labRooms.get(socket.identity.roomId)?.buzzerTestRound===message.round?{clockMs:time}:{})});
        if(message.type==='prepared'){
          socket.prepared=null;
          if(message.roomId!==socket.identity.roomId||message.revision!==preparationManifest.version||message.check!==(checks.get(socket.identity.roomId)||0))throw Error('preparation-incomplete');
          await checkHostResources();
          socket.prepared=message.ready?message.revision:null;
          record(socket.identity,'preparation.reported',{ready:message.ready,revision:message.revision,check:message.check});
          const pending=pendingStarts.get(socket.identity.roomId);
          if(pending&&pending.socket.readyState===WebSocket.OPEN){
            const readiness=view(pending.socket).preparation;
            if(readiness.allReady&&readiness.ready){
              clearTimeout(pending.timer);pendingStarts.delete(socket.identity.roomId);
              try{rooms.command(pending.socket.identity,{type:'start'},readiness);record(pending.socket.identity,'command.completed',{type:'start'});}catch(error){send(pending.socket,{v:1,type:'error',code:knownErrors.has(error.message)?error.message:'storage-failed'});}
            }
          }
          publish();return;
        }
        if(message.type==='start'){
          await checkHostResources();const readiness=view(socket).preparation;
          if(readiness.allReady&&readiness.ready){
            const id=socket.identity.roomId;
            if(socket.identity.role!=='host')throw Error('forbidden');
            if(rooms.state(id)||rooms.buzzerState(id)?.round)throw Error('already-started');
            // Invalider les prêts puis demander une relecture : un ancien accusé ne lance pas la partie.
            const check=(checks.get(id)||0)+1;checks.set(id,check);
            for(const peer of wss.clients)if(peer.identity?.roomId===id)peer.prepared=null;
            const previous=pendingStarts.get(id);if(previous)clearTimeout(previous.timer);
            const timer=setTimeout(()=>{if(pendingStarts.get(id)?.timer!==timer)return;pendingStarts.delete(id);send(socket,{v:1,type:'error',code:'preparation-incomplete'});publish();},15000);
            pendingStarts.set(id,{socket,timer});publish();return;
          }
        }
        const result=rooms.command(socket.identity,message,view(socket).preparation);
        if(message.type!=='sync')record(socket.identity,'command.completed',{type:message.type,round:message.round,questionId:message.questionId,submissionId:message.submissionId,confirmed:result?.confirmed,status:result?.status});
        if(message.type==='buzz')send(socket,{v:1,type:'buzz-result',round:message.round,submissionId:message.submissionId,confirmed:result.confirmed,status:result.status});
        if(['quiz-buzz','quiz-buzzer-judge','quiz-buzzer-arm','quiz-buzzer-unblock'].includes(message.type)){
          send(socket,{v:1,type:'quiz-buzzer-result',action:message.type,questionId:message.questionId,round:message.round,submissionId:message.submissionId,confirmed:result.confirmed,status:result.status});
        }
        if(message.type==='answer')send(socket,{v:1,type:'answer-result',round:message.round,questionId:message.questionId,submissionId:message.submissionId,
          confirmed:result.confirmed,status:result.status});
        if(message.type==='answer')record(socket.identity,'answer.confirmation-sent',{round:message.round,questionId:message.questionId,submissionId:message.submissionId,confirmed:result.confirmed,status:result.status});
        publish();
      }catch(error){const code=knownErrors.has(error.message)?error.message:'storage-failed';record(socket.identity,'command.failed',{code,type:diagnosticMessage?.type,questionId:diagnosticMessage?.questionId,submissionId:diagnosticMessage?.submissionId});send(socket,{v:1,type:'error',code});}
    }).catch(()=>send(socket,{v:1,type:'error',code:'storage-failed'}));});
  });
  const intervals=[];
  if(timers) {
    intervals.push(setInterval(()=>{for(const socket of wss.clients)if(socket.readyState===WebSocket.OPEN){if(!socket.alive){socket.disconnectCause='heartbeat-timeout';socket.terminate();}else{socket.alive=false;socket.ping();}}},heartbeatMs));
    intervals.push(setInterval(publish,500));
    intervals.push(setInterval(()=>{try{rooms.checkpoint();}catch{for(const socket of wss.clients)send(socket,{v:1,type:'error',code:'storage-failed'});}},1000));
  }
  let stopping;
  return {server,rooms,stop(){return stopping??=(async()=>{intervals.forEach(clearInterval);for(const pending of pendingStarts.values())clearTimeout(pending.timer);pendingStarts.clear();for(const socket of wss.clients)socket.terminate();await new Promise(r=>wss.close(r));
    if(server.listening)await new Promise((resolve,reject)=>{server.close(error=>error?reject(error):resolve());server.closeAllConnections();});labRooms.clear();rooms.close();store.close();})();}};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const directory=new URL('../../.tools/mock/',import.meta.url);await mkdir(directory,{recursive:true});
  const secure=process.argv.includes('--https');
  const tls=secure?{pfx:await readFile(new URL('../../.tools/tls/pc.p12',import.meta.url)),
    passphrase:(await readFile(new URL('../../.tools/tls/password.txt',import.meta.url),'utf8')).trim()}:undefined;
  const app=await createMockServer({filename:fileURLToPath(new URL('quiz-v4.sqlite',directory)),tls,mixedQuiz:true});
  app.server.listen(4180,secure?'0.0.0.0':'127.0.0.1',()=>console.log(secure?'Kuikuiz HTTPS local : port 4180. Certificat de test existant.':'Kuikuiz : http://localhost:4180'));
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>app.stop().then(()=>process.exit(0)));
}
