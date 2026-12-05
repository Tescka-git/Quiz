/**
 * Tests Node avec vrais WebSockets, SQLite temporaire et temps de jeu imposé.
 * Vérifient droits, préparation, reprise, collecte et confirmations après commit.
 * Trente clients simulés ne prouvent pas trente téléphones physiques.
 */
import {before,test} from 'node:test';
import {request as httpRequest} from 'node:http';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {readFile,readdir} from 'node:fs/promises';
import WebSocket from 'ws';
import {createConnection} from 'node:net';
import {buildEngine} from '../../tooling/engine-build.mjs';
import {createMockServer} from '../../apps/server-node/mock-server.mjs';
import {MockRooms} from '../../apps/server-node/mock-rooms.mjs';

before(async()=>{await buildEngine();await import('../../tooling/prepare-resource-manifest.mjs');});
async function environment(t){
  const directory=await mkdtemp(join(tmpdir(),'kuikuiz-game-'));
  const filename=join(directory,'game.sqlite');let now=1000;const apps=[];
  t.after(async()=>{for(const app of apps)await app.stop();const path=resolve(directory);
    assert.ok(path.startsWith(resolve(tmpdir())+'\\kuikuiz-game-')||path.startsWith(resolve(tmpdir())+'/kuikuiz-game-'));await rm(directory,{recursive:true,force:true});});
  async function start(options={}){
    const app=await createMockServer({filename,clock:()=>now,timers:false,...options});apps.push(app);
    app.server.listen(0,'127.0.0.1');await once(app.server,'listening');
    app.origin=`http://127.0.0.1:${app.server.address().port}`;return app;
  }
  return{filename,start,setNow:value=>{now=value;}};
}
async function client(t,app,hello,autoPrepare=true,socketOptions={}){
  const ws=new WebSocket(app.origin.replace('http:','ws:')+'/socket',{origin:app.origin,...socketOptions});
  const queue=[],listeners=[];let preparedRevision='';
  ws.on('message',data=>{const message=JSON.parse(data);
    if(autoPrepare&&message.phase==='lobby'&&`${message.preparation?.revision}:${message.preparation?.check}`!==preparedRevision){preparedRevision=`${message.preparation.revision}:${message.preparation.check}`;ws.send(JSON.stringify({v:1,type:'prepared',roomId:message.roomId,revision:message.preparation.revision,check:message.preparation.check,ready:true}));}
    const index=listeners.findIndex(x=>x.predicate(message));
    if(index>=0){const listener=listeners.splice(index,1)[0];clearTimeout(listener.timeout);listener.resolve(message);}else queue.push(message);});
  ws.on('error',()=>{});t.after(()=>ws.terminate());await once(ws,'open');
  const result={ws,send:message=>ws.send(JSON.stringify({v:1,...message})),next(predicate){
    const index=queue.findIndex(predicate);if(index>=0)return Promise.resolve(queue.splice(index,1)[0]);
    return new Promise((resolve,reject)=>{const listener={predicate,resolve};listener.timeout=setTimeout(()=>{
      const index=listeners.indexOf(listener);if(index>=0)listeners.splice(index,1);reject(new Error('Message attendu absent'));},app.messageTimeoutMs??2000);listeners.push(listener);});
  }};
  if(hello)result.send(hello);return result;
}
const state=(phase,answered)=>message=>message.type==='state'&&message.phase===phase&&(answered===undefined||message.answered===answered);

test('reprise : empreinte web75 reconnue, réponse historique intacte et empreinte inconnue refusée',async t=>{
  const env=await environment(t),app=await env.start();
  const previousHash='0bf772f90d20bb846f8b00981a52a5817bb477ffa08fe08a3de84758b3390f10';
  const current=app.rooms;
  const fixture=new MockRooms(env.filename,current.store,current.engine,previousHash,current.clock,current.project,current.buzzer,current.buzzerHash);
  let host,player;
  try{
    host=fixture.create();
    player=fixture.join(host.code,'Ancien joueur');
    fixture.command(host,{type:'start'},{allReady:true,ready:true});
    fixture.command(player,{type:'answer',questionId:'planete',submissionId:'legacy',option:'mars'});
  }finally{fixture.db.close();}
  await app.stop();
  const updated=await env.start();
  const restored=updated.rooms.snapshot(player);
  assert.deepEqual(JSON.parse(JSON.stringify(restored.ownAnswer)),{submissionId:'legacy',option:'mars',points:1000});
  assert.equal(restored.ranking[0].points,1000);
  assert.equal(updated.rooms.room(host.roomId).engine_hash,previousHash);
  await updated.stop();
  const db=new DatabaseSync(env.filename);
  try{
    // Ligne de test indépendante représentant une version de moteur jamais prise en charge.
    db.prepare('INSERT INTO mock_rooms VALUES (?,?,?,?,?)').run('unknown-room','987654','unused','unknown',JSON.stringify([{correctOption:'mars'}]));
  }finally{db.close();}
  await assert.rejects(env.start(),/migration non prise en charge/);
});

test('reprise web76 : la sélection multiple et ses points restent intacts dans la web77',async t=>{
  const env=await environment(t),app=await env.start();
  const hash='29095bd3cf8195f31996302cffa305cb1afebf71a20258b5afb390f840a0be73';
  const current=app.rooms;
  const fixture=new MockRooms(env.filename,current.store,current.engine,hash,current.clock,current.project,current.buzzer,current.buzzerHash);
  let host,player,submission;
  try{
    host=fixture.create('quiz',false,'formats');
    const questions=JSON.parse(fixture.room(host.roomId).question_json).slice(0,6);
    // Reproduire le catalogue qui était figé lors de la création d'une salle web76.
    fixture.db.prepare('UPDATE mock_rooms SET question_json=? WHERE id=?').run(JSON.stringify(questions),host.roomId);
    player=fixture.join(host.code,'Joueur web76');
    fixture.command(host,{type:'start'},{allReady:true,ready:true});
    for(const [questionId,option] of [['formats-1','6'],['formats-2','true'],['formats-3','false']]){
      fixture.command(player,{type:'answer',questionId,submissionId:questionId,option});
      fixture.command(host,{type:'next',questionId});
    }
    submission={type:'answer',questionId:'formats-4',submissionId:'partial',options:['mercure']};
    assert.equal(fixture.command(player,submission).confirmed,true);
  }finally{fixture.db.close();}
  await app.stop();
  const updated=await env.start();
  const restored=updated.rooms.snapshot(player);
  assert.equal(restored.questionCount,6);
  assert.deepEqual(JSON.parse(JSON.stringify(restored.ownAnswer)),
    {submissionId:'partial',options:['mercure'],points:500,credit:.5});
  assert.equal(restored.ranking[0].points,3500);
  assert.equal(updated.rooms.command(player,submission).status,'duplicate');
  assert.equal(updated.rooms.room(host.roomId).engine_hash,hash);
});

test('sonde : identification, laboratoire, corrélation et limitation sans commande métier',async t=>{
  const env=await environment(t),app=await env.start(),access=app.rooms.create();
  const unauthenticated=await client(t,app);unauthenticated.send({type:'latency-probe',id:'a'.repeat(24)});
  assert.equal((await unauthenticated.next(m=>m.type==='error')).code,'unauthorized');
  const host=await client(t,app,{type:'host',...access});await host.next(m=>m.type==='state');
  host.send({type:'latency-probe',id:'a'.repeat(24)});assert.equal((await host.next(m=>m.type==='latency-result')).status,'disabled');
  host.send({type:'lab-mode',enabled:true});await host.next(m=>m.type==='state'&&m.lab.enabled);
  host.send({type:'latency-probe',id:'b'.repeat(24)});const result=await host.next(m=>m.type==='latency-result');assert.equal(result.id,'b'.repeat(24));assert.equal(result.status,'ok');
  host.send({type:'latency-probe',id:'c'.repeat(24)});assert.equal((await host.next(m=>m.type==='latency-result')).status,'limited');
  env.setNow(2000);host.send({type:'latency-probe',id:'d'.repeat(24)});assert.equal((await host.next(m=>m.type==='latency-result')).status,'ok');
  assert.equal(app.rooms.snapshot(app.rooms.authenticate('host',access.roomId,access.token)).phase,'lobby');
});
test('collecte : connexion récente sélectionnée même si la précédente reste ouverte',async t=>{
  const env=await environment(t),app=await env.start(),{host,credentials}=await room(t,app),{connection:old,credentials:access}=await joinPlayer(t,app,credentials.code);
  host.send({type:'lab-mode',enabled:true});await host.next(m=>m.type==='state'&&m.lab.enabled);host.send({type:'logs-request'});
  const request=await old.next(m=>m.type==='state'&&m.lab.requested);
  const fresh=await client(t,app,{type:'player',roomId:access.roomId,token:access.token});await fresh.next(m=>m.type==='state'&&m.lab.requested);
  old.send({type:'logs-begin',collectionId:request.lab.collectionId,transferId:'old',count:0});assert.equal((await old.next(m=>m.type==='logs-error')).code,'logs-forbidden');
  fresh.send({type:'logs-begin',collectionId:request.lab.collectionId,transferId:'fresh',count:0});await fresh.next(m=>m.type==='logs-ack');
  fresh.send({type:'logs-end',collectionId:request.lab.collectionId,transferId:'fresh'});assert.equal((await fresh.next(m=>m.type==='logs-ack')).received,true);
});
test('présence : heartbeat ferme une socket sans pong et conserve un pair réactif',{timeout:4000},async t=>{
  const env=await environment(t),app=await env.start({timers:true,heartbeatMs:50}),{host}=await room(t,app);
  const silent=await client(t,app,undefined,false,{autoPong:false});await once(silent.ws,'close');
  assert.equal(host.ws.readyState,WebSocket.OPEN);
});
test('arrêt explicite : ferme aussi une préconnexion HTTP sans requête', {timeout:5000},async t=>{
  const env=await environment(t),app=await env.start();
  const socket=createConnection({host:'127.0.0.1',port:app.server.address().port});socket.on('error',()=>{});t.after(()=>socket.destroy());
  await once(socket,'connect');const closed=once(socket,'close');await app.stop();await closed;
});
test('collecte réseau : laboratoire explicite, réception bornée, droits et conservation en mémoire',async t=>{
  const env=await environment(t),app=await env.start(),{host,credentials}=await room(t,app);
  const {connection:player}=await joinPlayer(t,app,credentials.code);
  host.send({type:'logs-request'});assert.equal((await host.next(m=>m.type==='logs-error')).code,'logs-disabled');
  player.send({type:'lab-mode',enabled:true});assert.equal((await player.next(m=>m.type==='logs-error')).code,'logs-forbidden');
  host.send({type:'lab-mode',enabled:true});await host.next(m=>m.type==='state'&&m.lab.enabled);
  const absent=await joinPlayer(t,app,credentials.code,'Manquant');absent.connection.ws.terminate();
  host.send({type:'logs-request'});const requested=await player.next(m=>m.type==='state'&&m.lab.requested);
  const common={collectionId:requested.lab.collectionId,transferId:'transfer'};
  player.send({type:'logs-begin',...common,count:1,metadata:{version:'test',token:'SECRET'}});await player.next(m=>m.type==='logs-ack');
  const event={seq:1,at:1,elapsedMs:0,event:'answer.receipt',details:{roomId:credentials.roomId,confirmed:true,token:'SECRET',option:'mars'}};
  player.send({type:'logs-item',...common,index:0,event});assert.equal((await player.next(m=>m.type==='logs-ack')).next,1);
  player.send({type:'logs-item',...common,index:0,event});assert.equal((await player.next(m=>m.type==='logs-ack')).next,1);
  player.send({type:'logs-end',...common});assert.equal((await player.next(m=>m.type==='logs-ack')).received,true);
  await host.next(m=>m.type==='state'&&m.lab.players?.[0]?.received);
  const partial=await host.next(m=>m.type==='state'&&m.lab.players?.some(p=>p.name==='Manquant'&&p.status==='déconnecté'));
  assert.equal(partial.lab.players.find(p=>p.name==='Manquant').received,false);
  player.send({type:'logs-read',collectionId:common.collectionId,playerId:requested.players[0].id,index:0});assert.equal((await player.next(m=>m.type==='logs-error')).code,'logs-forbidden');
  const returning=await client(t,app,{type:'host',roomId:credentials.roomId,token:credentials.token});
  const retained=await returning.next(m=>m.type==='state'&&m.lab.players?.[0].received);assert.equal(retained.lab.inMemory,true);
  returning.send({type:'logs-read',collectionId:common.collectionId,playerId:requested.players[0].id,index:0});const data=await returning.next(m=>m.type==='logs-data');
  assert.equal(data.event.details.token,undefined);assert.equal(data.event.details.option,undefined);
  const other=await room(t,app);other.host.send({type:'logs-read',collectionId:common.collectionId,playerId:requested.players[0].id,index:0});assert.equal((await other.host.next(m=>m.type==='logs-error')).code,'logs-disabled');
  host.send({type:'lab-mode',enabled:false});await host.next(m=>m.type==='state'&&!m.lab.enabled);
});
test('collecte : coupure puis reprise remplace le transfert partiel, redémarrage purge les réceptions mémoire',async t=>{
  const env=await environment(t);let app=await env.start();const {host,credentials}=await room(t,app);
  const {connection:player,credentials:access}=await joinPlayer(t,app,credentials.code);
  host.send({type:'lab-mode',enabled:true});await host.next(m=>m.type==='state'&&m.lab.enabled);
  host.send({type:'logs-request'});const request=await player.next(m=>m.type==='state'&&m.lab.requested),collectionId=request.lab.collectionId;
  player.send({type:'logs-begin',collectionId,transferId:'old',count:2});await player.next(m=>m.type==='logs-ack');
  const event={seq:1,at:1,elapsedMs:0,event:'state.changed',details:{roomId:credentials.roomId}};
  player.send({type:'logs-item',collectionId,transferId:'old',index:0,event});await player.next(m=>m.type==='logs-ack');player.ws.terminate();
  await host.next(m=>m.type==='state'&&m.lab.players?.[0]?.status==='déconnecté');
  const returning=await client(t,app,{type:'player',roomId:access.roomId,token:access.token});await returning.next(m=>m.type==='state'&&m.lab.requested);
  returning.send({type:'logs-begin',collectionId,transferId:'new',count:1});assert.equal((await returning.next(m=>m.type==='logs-ack')).next,0);
  returning.send({type:'logs-item',collectionId,transferId:'new',index:0,event});await returning.next(m=>m.type==='logs-ack');
  returning.send({type:'logs-end',collectionId,transferId:'new'});await returning.next(m=>m.type==='logs-ack');
  const complete=await host.next(m=>m.type==='state'&&m.lab.players?.[0]?.received);assert.equal(complete.lab.players[0].count,1);
  await app.stop();app=await env.start();const restored=await client(t,app,{type:'host',roomId:credentials.roomId,token:credentials.token});
  assert.equal((await restored.next(m=>m.type==='state')).lab.enabled,false);
});
test('préparation : lancement direct refusé, mauvaise session/version refusée et reconnexion invalide le prêt',async t=>{
  const env=await environment(t),app=await env.start(),{host,credentials}=await room(t,app);
  const player=await client(t,app,{type:'join',code:credentials.code,name:'À préparer'},false);
  const access=await player.next(m=>m.type==='credentials'),view=await player.next(state('lobby'));
  const revision=view.preparation.revision;
  host.send({type:'start'});assert.equal((await host.next(m=>m.type==='error')).code,'preparation-incomplete');
  assert.equal(app.rooms.state(credentials.roomId),null);
  player.send({type:'prepared',roomId:credentials.roomId,revision:'ancien',ready:true});
  assert.equal((await player.next(m=>m.type==='error')).code,'preparation-incomplete');
  player.send({type:'prepared',roomId:'autre-salle',revision,ready:true});
  assert.equal((await player.next(m=>m.type==='error')).code,'preparation-incomplete');
  player.send({type:'prepared',roomId:credentials.roomId,revision,ready:true});
  await host.next(m=>m.type==='state'&&m.preparation.allReady);
  player.ws.terminate();
  const returning=await client(t,app,{type:'player',roomId:access.roomId,token:access.token},false);
  const reset=await returning.next(state('lobby'));assert.equal(reset.preparation.ready,false);
  host.send({type:'start'});assert.equal((await host.next(m=>m.type==='error')).code,'preparation-incomplete');
  returning.send({type:'prepared',roomId:credentials.roomId,revision,ready:true});
  await host.next(m=>m.type==='state'&&m.preparation.allReady);
  host.send({type:'start'});const challenge=await returning.next(m=>m.type==='state'&&m.preparation.launchPending);
  returning.send({type:'prepared',roomId:credentials.roomId,revision,ready:true});
  assert.equal((await returning.next(m=>m.type==='error')).code,'preparation-incomplete');
  assert.equal(app.rooms.state(credentials.roomId),null);
  returning.send({type:'prepared',roomId:credentials.roomId,revision,check:challenge.preparation.check,ready:true});
  await returning.next(state('open'));
});
test('préparation : ressource hôte absente bloque la commande start jusqu’à réparation',async t=>{
  let missing=true;const env=await environment(t),app=await env.start({assetReader:async url=>{
    if(missing&&url.pathname.endsWith('/media/preparation.svg'))throw Error('missing');return readFile(url);
  }});
  const {host,credentials}=await room(t,app);await joinPlayer(t,app,credentials.code);
  host.send({type:'start'});assert.equal((await host.next(m=>m.type==='error')).code,'preparation-incomplete');
  assert.equal(app.rooms.state(credentials.roomId),null);
  missing=false;host.send({type:'start'});await host.next(state('open'));
});
async function room(t,app,mode='quiz',quiz='classic'){
  const search=new URLSearchParams({mode,quiz});
  const response=await fetch(app.origin+'/api/rooms?'+search,{method:'POST',headers:{Origin:app.origin}});assert.equal(response.status,201);
  const credentials=await response.json();const host=await client(t,app,{type:'host',...credentials});
  await host.next(state('lobby'));return{credentials,host};
}
async function joinPlayer(t,app,code,name='Camille'){
  const connection=await client(t,app,{type:'join',code,name});
  const credentials=await connection.next(m=>m.type==='credentials');await connection.next(state('lobby'));
  return{connection,credentials};
}

test('buzzer réseau : même salle, préparation, droits, ordre, doublon et réarmement manuel',async t=>{
  const env=await environment(t),app=await env.start(),{host,credentials}=await room(t,app,'buzzer');
  const {connection:a}=await joinPlayer(t,app,credentials.code,'Camille'),{connection:b,credentials:access}=await joinPlayer(t,app,credentials.code,'Alex');
  host.send({type:'buzzer-arm',round:0});assert.equal((await host.next(m=>m.type==='error')).code,'preparation-incomplete');
  a.send({type:'buzzer-arm',round:0});assert.equal((await a.next(m=>m.type==='error')).code,'forbidden');
  host.send({type:'start'});const armed=await a.next(state('armed'));assert.equal(armed.mode,'buzzer');
  b.send({type:'buzz',round:1,submissionId:'alex'});assert.equal((await b.next(m=>m.type==='buzz-result')).confirmed,true);
  env.setNow(1050);a.send({type:'buzz',round:1,submissionId:'camille'});assert.equal((await a.next(m=>m.type==='buzz-result')).confirmed,true);
  const order=await host.next(m=>m.type==='state'&&m.buzzer?.entries.length===2);assert.deepEqual(order.buzzer.entries.map(e=>e.name),['Alex','Camille']);assert.equal(order.buzzer.entries[1].offsetMs,50);
  b.send({type:'buzz',round:1,submissionId:'alex'});assert.equal((await b.next(m=>m.type==='buzz-result')).status,'duplicate');
  const late=await client(t,app,{type:'join',code:credentials.code,name:'Tardif'});assert.equal((await late.next(m=>m.type==='error')).code,'already-started');
  b.ws.terminate();const returning=await client(t,app,{type:'player',roomId:access.roomId,token:access.token});const restored=await returning.next(m=>m.type==='state'&&m.buzzer?.ownBuzz);assert.equal(restored.buzzer.ownBuzz.position,1);assert.equal(restored.buzzer.entries.length,0);
  env.setNow(2500);a.send({type:'sync'});await host.next(state('closed'));
  host.send({type:'buzzer-arm',round:1});await a.next(m=>m.type==='state'&&m.buzzer?.round===2);
  a.send({type:'buzz',round:1,submissionId:'old'});assert.equal((await a.next(m=>m.type==='buzz-result')).status,'stale-round');
  host.send({type:'buzzer-close',round:2});await a.next(state('closed'));
});

test('buzzer durable : rollback sans accusé puis reprise fermée sans perdre les buzz',async t=>{
  const env=await environment(t);let app=await env.start();const {host,credentials}=await room(t,app,'buzzer'),{connection:player,credentials:access}=await joinPlayer(t,app,credentials.code);
  host.send({type:'start'});await player.next(state('armed'));
  const db=new DatabaseSync(env.filename);try{
    db.exec("CREATE TRIGGER fail_buzz BEFORE UPDATE ON mock_buzzer BEGIN SELECT RAISE(ABORT,'injected'); END");
    player.send({type:'buzz',round:1,submissionId:'stable'});assert.equal((await player.next(m=>m.type==='error')).code,'storage-failed');
    assert.equal(JSON.parse(db.prepare('SELECT state_json FROM mock_buzzer').get().state_json).entries.length,0);
    db.exec('DROP TRIGGER fail_buzz');player.send({type:'buzz',round:1,submissionId:'stable'});assert.equal((await player.next(m=>m.type==='buzz-result')).confirmed,true);
  }finally{db.close();}
  await app.stop();env.setNow(0);app=await env.start();
  const returning=await client(t,app,{type:'player',roomId:access.roomId,token:access.token});const restored=await returning.next(state('closed'));assert.equal(restored.buzzer.ownBuzz.position,1);
  returning.send({type:'buzz',round:1,submissionId:'stable'});assert.equal((await returning.next(m=>m.type==='buzz-result')).status,'duplicate');
  assert.equal(restored.ranking,undefined);
});

test('codes laboratoire : 1234 puis 1235, accès distincts et anciennes salles conservées',async t=>{
  const env=await environment(t);let app=await env.start();
  const first=await room(t,app),second=await room(t,app);
  assert.equal(first.credentials.code,'1234');assert.equal(second.credentials.code,'1235');
  assert.notEqual(first.credentials.token,second.credentials.token);
  assert.notEqual(first.credentials.roomId,second.credentials.roomId);
  const {credentials:player}=await joinPlayer(t,app,'1234');
  assert.equal(player.roomId,first.credentials.roomId);
  await app.stop();app=await env.start();
  assert.equal((await room(t,app)).credentials.code,'1236');
  assert.equal((await joinPlayer(t,app,'1234')).credentials.roomId,first.credentials.roomId);
});

test('présence réelle : plusieurs connexions du même joueur et fermeture de la dernière',async t=>{
  const env=await environment(t),app=await env.start(),{host,credentials}=await room(t,app);
  const {connection:player,credentials:identity}=await joinPlayer(t,app,credentials.code);
  const online=await host.next(m=>m.type==='state'&&m.players.some(p=>p.connection==='connected'));
  assert.equal(online.players[0].connection,'connected');
  player.send({type:'sync'});assert.equal((await player.next(m=>m.type==='state'&&m.playerName==='Camille')).players[0].connection,undefined);
  const second=await client(t,app,{type:'player',roomId:identity.roomId,token:identity.token});await second.next(state('lobby'));
  player.ws.terminate();host.send({type:'sync'});
  assert.equal((await host.next(m=>m.type==='state'&&m.players.length===1)).players[0].connection,'connected');
  second.ws.terminate();
  await host.next(m=>m.type==='state'&&m.players[0]?.connection==='disconnected');
});

test('révélation : durée partagée, doublon sans relance, reprise sans animation',async t=>{
  const env=await environment(t);let app=await env.start();const {host,credentials}=await room(t,app);
  const {connection:player,credentials:identity}=await joinPlayer(t,app,credentials.code);
  host.send({type:'start'});await player.next(state('open'));
  env.setNow(2000);player.send({type:'answer',questionId:'planete',submissionId:'one',option:'mars'});
  assert.equal((await player.next(m=>m.type==='answer-result')).confirmed,true);
  const closed=await player.next(state('closed'));assert.equal(closed.revealRemainingMs,3500);assert.equal(closed.ownAnswer.points,1000);
  env.setNow(3000);player.send({type:'answer',questionId:'planete',submissionId:'one',option:'mars'});
  assert.equal((await player.next(m=>m.type==='answer-result')).status,'duplicate');
  assert.equal((await player.next(m=>m.type==='state'&&m.revealRemainingMs===2500)).revealRemainingMs,2500);
  await app.stop();env.setNow(0);app=await env.start();
  const returning=await client(t,app,{type:'player',roomId:identity.roomId,token:identity.token});
  assert.equal((await returning.next(state('closed'))).revealRemainingMs,0);
});

test('partie réseau complète : droits, pause, réponses durables, classement révélé au bon moment',async t=>{
  const env=await environment(t),app=await env.start(),{host,credentials}=await room(t,app);
  const {connection:p1}=await joinPlayer(t,app,credentials.code,'Camille');
  const {connection:p2}=await joinPlayer(t,app,credentials.code,'Alex');
  p1.send({type:'start'});assert.equal((await p1.next(m=>m.type==='error')).code,'forbidden');
  host.send({type:'start'});const opened=await p1.next(state('open'));
  assert.equal(opened.correctOption,undefined);assert.equal(opened.ranking,undefined);assert.equal(opened.ownAnswer,null);
  env.setNow(2000);host.send({type:'pause',questionId:'planete'});await p2.next(state('paused'));
  p2.send({type:'answer',questionId:'planete',submissionId:'p2',option:'venus'});
  assert.equal((await p2.next(m=>m.type==='answer-result')).confirmed,false);
  env.setNow(3000);host.send({type:'resume',questionId:'planete'});await p1.next(state('open'));
  p1.send({type:'answer',questionId:'planete',submissionId:'p1',option:'mars',playerId:'someone-else',points:999999});
  const accepted=await p1.next(m=>m.type==='answer-result');assert.equal(accepted.confirmed,true);assert.equal(accepted.answer,undefined);
  await host.next(state('open',1));
  p1.send({type:'answer',questionId:'planete',submissionId:'p1',option:'mars'});assert.equal((await p1.next(m=>m.type==='answer-result')).status,'duplicate');
  p2.send({type:'answer',questionId:'planete',submissionId:'p2',option:'venus'});assert.equal((await p2.next(m=>m.type==='answer-result')).confirmed,true);
  const revealed=await p1.next(state('closed',2));
  assert.equal(revealed.correctOption,'mars');assert.deepEqual(revealed.ranking.map(r=>r.points),[1000,0]);
  assert.deepEqual(revealed.ranking.map(r=>r.name),['Camille','Alex']);
});

test('reconnexion et redémarrage : réponse retrouvée, pause restaurée et aucun doublon',async t=>{
  const env=await environment(t);let app=await env.start();const {host,credentials}=await room(t,app);
  const {connection:player,credentials:identity}=await joinPlayer(t,app,credentials.code);
  await joinPlayer(t,app,credentials.code,'Second joueur');
  host.send({type:'start'});await player.next(state('open'));
  env.setNow(2500);player.send({type:'answer',questionId:'planete',submissionId:'stable',option:'mars'});
  await host.next(state('open',1));player.ws.terminate();
  await app.stop();env.setNow(10);app=await env.start();
  const returning=await client(t,app,{type:'player',roomId:identity.roomId,token:identity.token});
  const restored=await returning.next(state('paused',1));assert.equal(restored.ownAnswer.submissionId,'stable');
  assert.equal(restored.remainingMs,28500);assert.equal(restored.ranking,undefined);
  returning.send({type:'answer',questionId:'planete',submissionId:'stable',option:'mars'});
  assert.equal((await returning.next(m=>m.type==='answer-result')).status,'duplicate');
  const hostAgain=await client(t,app,{type:'host',roomId:credentials.roomId,token:credentials.token});
  await hostAgain.next(state('paused'));
  hostAgain.send({type:'reveal',questionId:'planete'});const final=await returning.next(state('closed',1));assert.equal(final.ranking[0].points,1000);
});

test('échec transactionnel : aucune confirmation réseau, puis retransmission explicite acceptée',async t=>{
  const env=await environment(t),app=await env.start(),{host,credentials}=await room(t,app);
  const {connection:player}=await joinPlayer(t,app,credentials.code);
  host.send({type:'lab-mode',enabled:true});await host.next(m=>m.type==='state'&&m.lab.enabled);
  host.send({type:'start'});await player.next(state('open'));
  const db=new DatabaseSync(env.filename);
  try {
  db.exec("CREATE TRIGGER fail_mock BEFORE UPDATE ON quiz_sessions BEGIN SELECT RAISE(ABORT,'injected'); END");
  player.send({type:'answer',questionId:'planete',submissionId:'retry',option:'mars'});
  assert.equal((await player.next(m=>m.type==='error')).code,'storage-failed');
  assert.equal(db.prepare('SELECT count(*) AS n FROM quiz_answers').get().n,0);
  assert.equal(JSON.parse(db.prepare('SELECT state_json FROM quiz_sessions').get().state_json).current.phase,'open');
  db.exec('DROP TRIGGER fail_mock');player.send({type:'answer',questionId:'planete',submissionId:'retry',option:'mars'});
  assert.equal((await player.next(m=>m.type==='answer-result')).confirmed,true);
  await player.next(state('closed',1));
  assert.equal(JSON.parse(db.prepare('SELECT state_json FROM quiz_sessions').get().state_json).current.phase,'closed');
  host.send({type:'logs-request'});const collectionId=(await host.next(m=>m.type==='state'&&m.lab.collectionId)).lab.collectionId;
  host.send({type:'logs-summary',collectionId});const summary=await host.next(m=>m.type==='logs-summary');
  const events=[];for(let index=0;index<summary.server.count;index++){host.send({type:'logs-server-read',collectionId,index});events.push((await host.next(m=>m.type==='logs-server-data'&&m.index===index)).event);}
  const failed=events.findIndex(e=>e.event==='command.failed');const committed=events.findIndex(e=>e.event==='command.completed'&&e.details.type==='answer');
  assert.ok(failed>=0&&committed>failed);assert.equal(events[committed].details.confirmed,true);
  assert.equal(events.filter(e=>e.event==='answer.confirmation-sent'&&e.details.confirmed).length,1);
  assert.equal(/"option"|"token"|injected/.test(JSON.stringify(events)),false);
  player.send({type:'logs-summary',collectionId});assert.equal((await player.next(m=>m.type==='logs-error')).code,'logs-forbidden');
  }finally{db.close();}
});

test('protocole et entrées : origine, accès animateur, arrivée tardive et échéance',async t=>{
  const env=await environment(t),app=await env.start();
  assert.equal((await fetch(app.origin+'/api/rooms',{method:'POST'})).status,403);
  assert.equal((await fetch(app.origin+'/.tools/mock/game.sqlite')).status,404);
  assert.equal((await fetch(app.origin+'/animateur')).status,200);
  const crossOrigin=new WebSocket(app.origin.replace('http:','ws:')+'/socket',{origin:'http://autre-origine.invalid'});
  t.after(()=>crossOrigin.terminate());
  const [originError]=await once(crossOrigin,'error');assert.match(originError.message,/403/);
  const {host,credentials}=await room(t,app);
  const thief=await client(t,app,{type:'host',roomId:credentials.roomId,token:'wrong'});
  assert.equal((await thief.next(m=>m.type==='error')).code,'unauthorized');
  const {connection:player}=await joinPlayer(t,app,credentials.code);
  player.ws.send('{');assert.equal((await player.next(m=>m.type==='error')).code,'invalid-message');
  host.send({type:'start'});await player.next(state('open'));
  const late=await client(t,app,{type:'join',code:credentials.code,name:'Tardif'});
  assert.equal((await late.next(m=>m.type==='error')).code,'already-started');
  env.setNow(31000);player.send({type:'answer',questionId:'planete',submissionId:'too-late',option:'mars'});
  const result=await player.next(m=>m.type==='answer-result');assert.equal(result.status,'late');assert.equal(result.confirmed,false);
});

test('trois questions : cumul durable, anciennes commandes refusées et reprise à la deuxième',async t=>{
  const env=await environment(t);let app=await env.start();const {host,credentials}=await room(t,app);
  const {connection:player,credentials:identity}=await joinPlayer(t,app,credentials.code);
  await joinPlayer(t,app,credentials.code,'Second joueur');
  host.send({type:'start'});await player.next(state('open'));
  host.send({type:'next',questionId:'planete'});host.send({type:'sync'});
  assert.equal((await host.next(m=>m.type==='state'&&m.questionId==='planete')).questionNumber,1);
  player.send({type:'answer',questionId:'planete',submissionId:'stable',option:'mars'});
  assert.equal((await player.next(m=>m.type==='answer-result')).confirmed,true);
  host.send({type:'reveal',questionId:'planete'});await player.next(state('closed'));
  host.send({type:'next',questionId:'planete'});await player.next(m=>m.type==='state'&&m.questionId==='ocean');
  player.send({type:'answer',questionId:'planete',submissionId:'delayed',option:'mars'});
  const stale=await player.next(m=>m.type==='answer-result'&&m.submissionId==='delayed');assert.equal(stale.status,'stale-question');assert.equal(stale.confirmed,false);
  player.send({type:'answer',questionId:'ocean',submissionId:'stable',option:'pacifique'});
  assert.equal((await player.next(m=>m.type==='answer-result'&&m.questionId==='ocean')).confirmed,true);
  await app.stop();env.setNow(1);app=await env.start();
  const returning=await client(t,app,{type:'player',roomId:identity.roomId,token:identity.token});
  const restored=await returning.next(state('paused',1));assert.equal(restored.questionNumber,2);assert.equal(restored.ownAnswer.option,'pacifique');
  const hostAgain=await client(t,app,{type:'host',roomId:credentials.roomId,token:credentials.token});await hostAgain.next(state('paused'));
  hostAgain.send({type:'reveal',questionId:'ocean'});assert.equal((await returning.next(state('closed'))).ranking[0].points,2000);
  hostAgain.send({type:'next',questionId:'ocean'});await returning.next(m=>m.type==='state'&&m.questionId==='hexagone');
  returning.send({type:'answer',questionId:'hexagone',submissionId:'stable',option:'six'});
  assert.equal((await returning.next(m=>m.type==='answer-result')).confirmed,true);
  hostAgain.send({type:'reveal',questionId:'hexagone'});const final=await returning.next(state('closed'));assert.equal(final.final,true);assert.equal(final.ranking[0].points,3000);
  const db=new DatabaseSync(env.filename);try{assert.equal(db.prepare('SELECT count(*) AS n FROM quiz_answers').get().n,3);}finally{db.close();}
});

test('déconnexion : effectif initial conservé, dernière réponse clôturée durablement après retour',async t=>{
  const env=await environment(t);let app=await env.start();const {host,credentials}=await room(t,app);
  const {connection:p1}=await joinPlayer(t,app,credentials.code,'Premier');
  const {connection:p2,credentials:identity}=await joinPlayer(t,app,credentials.code,'Second');
  host.send({type:'start'});await p1.next(state('open'));
  p2.ws.terminate();
  p1.send({type:'answer',questionId:'planete',submissionId:'first',option:'mars'});
  assert.equal((await p1.next(m=>m.type==='answer-result')).confirmed,true);
  const pending=await host.next(state('open',1));assert.equal(pending.total,2);
  p1.send({type:'answer',questionId:'planete',submissionId:'first',option:'mars'});
  assert.equal((await p1.next(m=>m.type==='answer-result')).status,'duplicate');
  const returning=await client(t,app,{type:'player',roomId:identity.roomId,token:identity.token});
  await returning.next(state('open',1));
  returning.send({type:'answer',questionId:'planete',submissionId:'last',option:'venus'});
  assert.equal((await returning.next(m=>m.type==='answer-result')).confirmed,true);
  await host.next(state('closed',2));
  await app.stop();env.setNow(0);app=await env.start();
  const restored=await client(t,app,{type:'player',roomId:identity.roomId,token:identity.token});
  const closed=await restored.next(state('closed',2));assert.equal(closed.ownAnswer.option,'venus');
  assert.deepEqual(closed.ranking.map(row=>row.points),[1000,0]);
});

test('échéance : clôture et résultats durables sans réponse de tous, rollback puis reconnexion',async t=>{
  const env=await environment(t);let app=await env.start();const {host,credentials}=await room(t,app);
  const {connection:player,credentials:identity}=await joinPlayer(t,app,credentials.code);
  await joinPlayer(t,app,credentials.code,'Sans réponse');
  host.send({type:'start'});await player.next(state('open'));
  player.send({type:'answer',questionId:'planete',submissionId:'kept',option:'mars'});
  assert.equal((await player.next(m=>m.type==='answer-result')).confirmed,true);
  env.setNow(31000);
  const db=new DatabaseSync(env.filename);
  try{
    db.exec("CREATE TRIGGER fail_expiry BEFORE UPDATE ON quiz_sessions BEGIN SELECT RAISE(ABORT,'injected'); END");
    assert.throws(()=>app.rooms.checkpoint());
    assert.equal(JSON.parse(db.prepare('SELECT state_json FROM quiz_sessions').get().state_json).current.phase,'open');
    db.exec('DROP TRIGGER fail_expiry');app.rooms.checkpoint();
  }finally{db.close();}
  host.send({type:'sync'});const closed=await host.next(state('closed',1));
  assert.deepEqual(closed.ranking.map(row=>row.points),[1000,0]);
  player.send({type:'answer',questionId:'planete',submissionId:'kept',option:'mars'});
  assert.equal((await player.next(m=>m.type==='answer-result')).status,'duplicate');
  await app.stop();env.setNow(0);app=await env.start();
  const returning=await client(t,app,{type:'player',roomId:identity.roomId,token:identity.token});
  assert.equal((await returning.next(state('closed',1))).ownAnswer.option,'mars');
});

const loadPlayers=Number(process.env.KUIKUIZ_LOAD_PLAYERS||30);
const loadQuiz=process.env.KUIKUIZ_LOAD_QUIZ||'classic';
const loadRounds=loadQuiz==='formats'
  ? [['formats-1',{option:'6'}],['formats-2',{option:'true'}],['formats-3',{option:'false'}],
    ['formats-4',{options:['mercure','venus']}],['formats-5',{options:['minute','heure','jour']}],
    ['formats-6',{options:['ocean','desert','mare']}],['formats-7',{text:'Lisboa'}],
    ['formats-8',{position:[.57,.43]}],['formats-9',{option:'afrique'}],['formats-10',{option:'trois'}],['formats-11',{option:'quatre'}]]
  : [['planete',{option:'mars'}],['ocean',{option:'pacifique'}],['hexagone',{option:'six'}]];
test(`${loadPlayers} joueurs simulés : ${loadRounds.length} questions et ${loadPlayers*loadRounds.length} réponses confirmées sans doublon`,async t=>{
  assert.ok(Number.isInteger(loadPlayers)&&loadPlayers>=2&&loadPlayers<=30);
  assert.ok(['classic','formats'].includes(loadQuiz));
  const env=await environment(t),app=await env.start();
  // Budget du harnais pour le fan-out et les commits disque ; aucun seuil produit.
  app.messageTimeoutMs=15000;
  const {host,credentials}=await room(t,app,'quiz',loadQuiz);
  const players=[];for(let i=0;i<loadPlayers;i++)players.push(await joinPlayer(t,app,credentials.code,`Joueur ${i+1}`));
  host.send({type:'start'});await players[0].connection.next(state('open'));
  const durations=[];
  for(const [round,[questionId,selection]] of loadRounds.entries()){
    if(questionId==='formats-2'){
      const last=players.at(-1),closed=once(last.connection.ws,'close');
      last.connection.ws.close();await closed;
      const {roomId,token}=last.credentials;
      last.connection=await client(t,app,{type:'player',roomId,token});
      await last.connection.next(message=>state('open')(message)&&message.questionId===questionId);
    }
    if(selection.options||selection.text||selection.position){
      const {roomId,token}=players[0].credentials;
      const live=app.rooms.snapshot(app.rooms.authenticate('player',roomId,token));
      assert.equal(live.questionId,questionId);
      assert.equal('correctOptions' in live,false);
      assert.equal('expectedText' in live,false);
      assert.equal('target' in live,false);
    }
    await Promise.all(players.map(async({connection:player},i)=>{
      const start=performance.now();player.send({type:'answer',questionId,submissionId:`answer-${i}`,...selection});
      assert.equal((await player.next(m=>m.type==='answer-result'&&m.questionId===questionId)).confirmed,true);
      durations.push(performance.now()-start);
    }));
    const result=await players[0].connection.next(message=>state('closed',loadPlayers)(message)&&message.questionId===questionId);
    assert.equal(result.ranking.length,loadPlayers);assert.ok(result.ranking.every(r=>r.rank===1&&r.points===result.questionNumber*1000));
    if(!result.final){
      host.send({type:'next',questionId});
      await players[0].connection.next(message=>state('open')(message)&&message.questionId===loadRounds[round+1][0]);
    }
  }
  const db=new DatabaseSync(env.filename);try{assert.equal(db.prepare('SELECT count(*) AS n FROM quiz_answers').get().n,loadPlayers*loadRounds.length);}finally{db.close();}
  durations.sort((a,b)=>a-b);
  const median=(durations[Math.floor((durations.length-1)/2)]+durations[Math.floor(durations.length/2)])/2;
  t.diagnostic(`Confirmation boucle locale (${loadQuiz}, ${durations.length} réponses) : médiane ${median.toFixed(1)} ms, p95 ${durations[Math.ceil(.95*durations.length)-1].toFixed(1)} ms, max ${durations.at(-1).toFixed(1)} ms.`);
});

test('échec SQL pendant la progression : question et score précédents conservés',async t=>{
  const env=await environment(t),app=await env.start(),{host,credentials}=await room(t,app);
  const {connection:player}=await joinPlayer(t,app,credentials.code);
  host.send({type:'start'});await player.next(state('open'));
  player.send({type:'answer',questionId:'planete',submissionId:'kept',option:'mars'});assert.equal((await player.next(m=>m.type==='answer-result')).confirmed,true);
  host.send({type:'reveal',questionId:'planete'});await player.next(state('closed'));
  const db=new DatabaseSync(env.filename);
  try{
    db.exec("CREATE TRIGGER fail_next BEFORE UPDATE ON quiz_sessions BEGIN SELECT RAISE(ABORT,'injected'); END");
    host.send({type:'next',questionId:'planete'});assert.equal((await host.next(m=>m.type==='error')).code,'storage-failed');
    const stored=JSON.parse(db.prepare('SELECT state_json FROM quiz_sessions').get().state_json);
    assert.equal(stored.current.question.id,'planete');assert.equal(stored.current.answers[0].points,1000);assert.equal(stored.completed.length,0);
    db.exec('DROP TRIGGER fail_next');host.send({type:'next',questionId:'planete'});
    const next=await player.next(m=>m.type==='state'&&m.questionId==='ocean');assert.equal(next.answered,0);
    host.send({type:'next',questionId:'planete'});host.send({type:'reveal',questionId:'ocean'});
    const revealed=await player.next(m=>m.type==='state'&&m.questionId==='ocean'&&m.phase==='closed');assert.equal(revealed.ranking[0].points,1000);
  }finally{db.close();}
});

test('podium : réservé à l’animateur, final seulement, durable et idempotent',async t=>{
  const env=await environment(t);let app=await env.start();const {host,credentials}=await room(t,app);
  const {connection:player,credentials:identity}=await joinPlayer(t,app,credentials.code);
  host.send({type:'start'});await player.next(state('open'));
  host.send({type:'podium',questionId:'planete'});assert.equal((await host.next(m=>m.type==='error')).code,'forbidden');
  for(const questionId of ['planete','ocean','hexagone']){
    host.send({type:'reveal',questionId});await player.next(m=>m.type==='state'&&m.phase==='closed'&&m.questionId===questionId);
    if(questionId!=='hexagone'){host.send({type:'next',questionId});await player.next(m=>m.type==='state'&&m.phase==='open');}
  }
  player.send({type:'podium',questionId:'hexagone'});assert.equal((await player.next(m=>m.type==='error')).code,'forbidden');
  host.send({type:'podium',questionId:'hexagone'});const first=await player.next(m=>m.type==='state'&&m.podium===true);
  host.send({type:'podium',questionId:'hexagone'});assert.deepEqual((await player.next(m=>m.type==='state'&&m.podium===true)).ranking,first.ranking);
  await app.stop();app=await env.start();
  const returning=await client(t,app,{type:'player',roomId:identity.roomId,token:identity.token});
  assert.equal((await returning.next(m=>m.type==='state')).podium,true);
});

 test('collecte publique autorisée : activation animateur, transfert et droits',async t=>{
 const env=await environment(t),app=await env.start({publicOrigin:'https://jeu.ddns.net',allowPublicCollection:true,archiveDirectory:env.filename+'-archives'});
 const access=app.rooms.create('quiz',true),options={origin:'https://jeu.ddns.net',headers:{Host:'jeu.ddns.net'}};
 const host=await client(t,app,{type:'host',roomId:access.roomId,token:access.token},true,options);
 await host.next(m=>m.type==='state');host.send({type:'logs-request'});
 assert.equal((await host.next(m=>m.type==='logs-error')).code,'logs-disabled');
 const player=await client(t,app,{type:'join',code:access.code,name:'Public'},true,options);
 const playerAccess=await player.next(m=>m.type==='credentials');await player.next(m=>m.type==='state');
 player.send({type:'lab-mode',enabled:true});assert.equal((await player.next(m=>m.type==='logs-error')).code,'logs-forbidden');
 host.send({type:'lab-mode',enabled:true});await host.next(m=>m.type==='state'&&m.lab.enabled);
 host.send({type:'logs-request'});const request=await player.next(m=>m.type==='state'&&m.lab.requested);
 const transfer={collectionId:request.lab.collectionId,transferId:'public-test'};
 player.send({type:'logs-begin',...transfer,count:0});await player.next(m=>m.type==='logs-ack');
 player.send({type:'logs-end',...transfer});assert.equal((await player.next(m=>m.type==='logs-ack')).received,true);
 const received=await host.next(m=>m.type==='state'&&m.lab.players?.some(p=>p.received));assert.equal(received.lab.players[0].received,true);
 player.send({type:'logs-summary',collectionId:transfer.collectionId});assert.equal((await player.next(m=>m.type==='logs-error')).code,'logs-forbidden');
 host.send({type:'logs-summary',collectionId:transfer.collectionId});assert.equal((await host.next(m=>m.type==='logs-summary')).collectionId,transfer.collectionId);
 const postArchive=(token,body,origin='https://jeu.ddns.net')=>new Promise((resolve,reject)=>{const req=httpRequest(app.origin+'/api/collections/archive',{method:'POST',headers:{Host:'jeu.ddns.net',Origin:origin,Authorization:'Bearer '+token,'X-Kuikuiz-Room':access.roomId,'Content-Type':'application/json'}},res=>{let text='';res.on('data',b=>text+=b);res.on('end',()=>resolve({status:res.statusCode,text}));});req.on('error',reject);req.end(JSON.stringify(body));});
 const payload={collectionId:transfer.collectionId,animateur:{metadata:{version:'test',password:'SECRET'},events:[{seq:1,at:1,elapsedMs:1,event:'archive.test',runId:'run',details:{roomId:access.roomId,token:'SECRET',option:'mars'}}]}};
 assert.equal((await postArchive(playerAccess.token,payload)).status,403);
 assert.equal((await postArchive(access.token,payload,'https://evil.invalid')).status,403);
 assert.equal((await postArchive(access.token,{collectionId:'stale'})).status,409);
 assert.equal((await postArchive(access.token,{...payload,padding:'x'.repeat(170000)})).status,413);
 const saved=await postArchive(access.token,payload);assert.equal(saved.status,201);const result=JSON.parse(saved.text);assert.match(result.name,/^collection-[a-f0-9]{24}\.json$/);
 const archived=await readFile(env.filename+'-archives/'+result.name,'utf8');assert.equal(archived.includes('SECRET'),false);assert.equal(archived.includes('"option"'),false);
 const parsed=JSON.parse(archived);assert.equal(parsed.participants[0].received,true);assert.equal(parsed.animateur.events[0].runId,'run');
 const again=await postArchive(access.token,payload);assert.equal(JSON.parse(again.text).duplicate,true);assert.equal((await readdir(env.filename+'-archives')).length,1);
 assert.equal((await fetch(app.origin+'/'+result.name)).status,421);

 });

 test('profil public : Host canonique, codes aléatoires et création bornée',async t=>{
 const env=await environment(t),app=await env.start({publicOrigin:'https://jeu.ddns.net'});
 assert.equal((await fetch(app.origin+'/connection.json')).status,421);
 const headers={Host:'jeu.ddns.net',Origin:'https://jeu.ddns.net'};
 const post=headers=>new Promise((resolve,reject)=>{const req=httpRequest(app.origin+'/api/rooms',{method:'POST',headers},res=>{let body='';res.on('data',b=>body+=b);res.on('end',()=>resolve({status:res.statusCode,json:async()=>JSON.parse(body)}));});req.on('error',reject);req.end();});
 const first=await post(headers);assert.equal(first.status,201);
 const access=await first.json();assert.match(access.code,/^[0-9]{6}$/);
 const host=await client(t,app,{type:'host',roomId:access.roomId,token:access.token},true,{origin:'https://jeu.ddns.net',headers:{Host:'jeu.ddns.net'}});
 await host.next(m=>m.type==='state');host.send({type:'lab-mode',enabled:true});
 assert.equal((await host.next(m=>m.type==='logs-error')).code,'logs-disabled');
 assert.equal((await post(headers)).status,429);
 assert.equal((await post({...headers,Origin:'https://evil.invalid'})).status,403);
 });

 test('profil public : quota configurable, erreur explicite et salles conservées',async t=>{
 const env=await environment(t),app=await env.start({publicOrigin:'https://jeu.ddns.net',publicRoomLimit:1});
 const access=app.rooms.create('quiz',true);
 const reply=await new Promise((resolve,reject)=>{const req=httpRequest(app.origin+'/api/rooms',{method:'POST',headers:{Host:'jeu.ddns.net',Origin:'https://jeu.ddns.net'}},res=>{let text='';res.on('data',b=>text+=b);res.on('end',()=>resolve({status:res.statusCode,body:JSON.parse(text)}));});req.on('error',reject);req.end();});
 assert.equal(reply.status,409);assert.equal(reply.body.code,'room-limit');
 assert.equal(app.rooms.room(access.roomId).code,access.code);assert.equal(app.rooms.db.prepare('SELECT count(*) AS n FROM mock_rooms').get().n,1);
 });
