/**
 * Tests en VM du protocole pur de collecte partagé avec les hôtes.
 * Vérifient droits, filtrage, limites, retransmissions, photographie et purge.
 * Ne prouvent ni transport Android ni durabilité des collectes.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
import {parseClientMessage} from '../../packages/protocol/mock.mjs';
const context=createContext({});runInContext(await readFile(new URL('../../packages/protocol/log-collection.js',import.meta.url),'utf8'),context);
const api=context.KuikuizLogs,roomId='room',host={role:'host',roomId},player={role:'player',roomId,playerId:'p'};
const roster=[{id:'p',name:'Camille'}],event={seq:1,at:1,elapsedMs:0,event:'command.sent',details:{roomId,type:'answer',token:'SECRET',option:'mars'}};
function started(){const state=api.create();api.command(state,host,{type:'lab-mode',enabled:true},roster,['p'],'closed','');api.command(state,host,{type:'logs-request'},roster,['p'],'closed','collection');return state;}

test('lecture par lots : bornes, droits, photographie et compatibilité unitaire',()=>{
  const state=started(),invoke=(identity,message)=>api.command(state,identity,{collectionId:'collection',...message},roster,['p'],'closed','');
  for(let i=0;i<37;i++)api.record(state,host,'command.completed',{confirmed:true},i,i);
  api.command(state,host,{type:'logs-request'},roster,['p'],'closed','collection');
  api.record(state,host,'connection.closed',{},99,99);
  const common={type:'logs-server-read',index:0,count:20};
  assert.equal(invoke(host,{type:'logs-summary'}).readBatchSize,20);
  const first=invoke(host,common).events,last=invoke(host,{...common,index:20}).events;
  assert.equal(first.length,20);assert.equal(last.length,17);
  assert.deepEqual([...first,...last].map(e=>e.seq),Array.from({length:37},(_,i)=>i+1));
  assert.equal(invoke(host,{type:'logs-server-read',index:0}).event.seq,1);
  for(const count of [0,21,1.5,null]){
    assert.throws(()=>invoke(host,{...common,count}),/logs-invalid/);
    assert.throws(()=>parseClientMessage(JSON.stringify({v:1,...common,count,collectionId:'collection'})),/invalid-message/);
  }
  assert.throws(()=>invoke(player,common),/logs-forbidden/);
  assert.throws(()=>invoke(host,{...common,collectionId:'old'}),/logs-stale/);
  assert.throws(()=>invoke(host,{...common,index:37}),/logs-invalid/);
  const read={type:'logs-read',playerId:'p',index:0,count:20};
  assert.throws(()=>invoke(host,read),/logs-invalid/); // Aucun journal partiel présenté comme reçu.
  invoke(player,{type:'logs-begin',transferId:'t',count:1});
  invoke(player,{type:'logs-item',transferId:'t',index:0,event});
  invoke(player,{type:'logs-end',transferId:'t'});
  assert.equal(invoke(host,read).events.length,1);
  assert.throws(()=>invoke(player,read),/logs-forbidden/);
  for(const index of [-1,0.5,300])assert.throws(()=>invoke(host,{...read,index}),/logs-invalid/);
  for(const type of ['logs-read','logs-server-read']){
    const wire={v:1,type,collectionId:'collection',playerId:'p',index:0,count:20};
    assert.equal(parseClientMessage(JSON.stringify(wire)).count,20);
    delete wire.count;assert.equal(parseClientMessage(JSON.stringify(wire)).count,undefined);
  }
});

test('diagnostic serveur : laboratoire seulement, journal borné, secrets filtrés et fiche figée',()=>{
  const state=api.create();api.record(state,host,'command.received',{token:'SECRET'},1,0);assert.equal(state.server.events.length,0);
  api.command(state,host,{type:'lab-mode',enabled:true},roster,['p'],'closed','');
  api.configure(state,{version:'test',platform:'Android',token:'SECRET'});
  assert.throws(()=>api.command(state,player,{type:'logs-session',session:{}},roster,['p'],'closed',''),/logs-forbidden/);
  api.command(state,host,{type:'logs-session',session:{label:'Essai',scenario:'Coupure Wi-Fi',network:'Local',password:'SECRET'}},roster,['p'],'closed','');
  for(let i=0;i<350;i++)api.record(state,player,'command.completed',{type:'answer',confirmed:true,token:'SECRET',option:'mars',playerId:'p'},i,i);
  assert.equal(state.server.events.length,300);assert.equal(state.server.dropped,50);
  api.command(state,host,{type:'logs-request'},roster,['p'],'closed','c');
  api.record(state,host,'connection.closed',{},400,400);
  api.command(state,host,{type:'logs-session',session:{label:'Autre'}},roster,['p'],'closed','');
  const summary=api.command(state,host,{type:'logs-summary',collectionId:'c'},roster,['p'],'closed','');
  assert.equal(summary.session.label,'Essai');assert.equal(summary.session.expectedPlayers,1);assert.equal(summary.server.dropped,50);assert.equal(summary.server.count,300);
  const last=api.command(state,host,{type:'logs-server-read',collectionId:'c',index:299},roster,['p'],'closed','');
  assert.equal(last.event.event,'command.completed');assert.equal(last.event.details.playerId,'p');
  for(const type of ['logs-summary','logs-server-read'])assert.throws(()=>api.command(state,player,{type,collectionId:'c',index:0},roster,['p'],'closed',''),/logs-forbidden/);
  assert.throws(()=>api.command(state,host,{type:'logs-server-read',collectionId:'c',index:-1},roster,['p'],'closed',''),/logs-invalid/);
  assert.equal(/SECRET|mars|password/.test(JSON.stringify(state)),false);
  api.command(state,host,{type:'lab-mode',enabled:false},roster,['p'],'closed','');assert.equal(state.server.events.length,0);assert.equal(state.collection,null);assert.equal(Object.keys(state.session).length,0);
});

test('contexte appareil : seules les métadonnées prévues sont collectées',()=>{
  const packed=api.pack([{metadata:{version:'v',platform:'Android',browser:'Firefox',language:'fr',deviceLabel:'Redmi',token:'SECRET'},events:[]}],roomId);
  assert.equal(packed.metadata.deviceLabel,'Redmi');assert.equal(packed.metadata.platform,'Android');assert.equal(packed.metadata.language,'fr');assert.equal(packed.metadata.token,undefined);
});
test('collecte : autorisation laboratoire, rôles et jeu actif',()=>{
  assert.throws(()=>api.command(api.create(),host,{type:'logs-request'},roster,['p'],'closed','c'),/logs-disabled/);
  assert.throws(()=>api.command(api.create(),player,{type:'lab-mode',enabled:true},roster,['p'],'closed','c'),/logs-forbidden/);
  const state=started();assert.throws(()=>api.command(state,host,{type:'logs-request'},roster,['p'],'open','new'),/logs-busy/);
});
test('collecte : filtrage de salle et secrets, limite de messages',()=>{
  const reports=[{runId:'run',metadata:{version:'v',token:'SECRET'},events:[event,{...event,details:{roomId:'other'}}]}];
  const packed=api.pack(reports,roomId);assert.equal(packed.events.length,1);assert.equal(JSON.stringify(packed).includes('SECRET'),false);assert.equal(JSON.stringify(packed).includes('mars'),false);
  const wire={v:1,type:'logs-item',collectionId:'c'.repeat(24),transferId:'t'.repeat(24),index:0,event:packed.events[0]};assert.ok(Buffer.byteLength(JSON.stringify(wire))<4096);
  assert.equal(api.size({value:'É🙂'}),Buffer.byteLength(JSON.stringify({value:'É🙂'})));
});
test('collecte : accusés, doublons, transfert incomplet et lecture animateur seulement',()=>{
  const state=started(),common={collectionId:'collection',transferId:'transfer'};
  api.command(state,player,{type:'logs-begin',...common,count:1,metadata:{token:'SECRET'}},roster,['p'],'closed','');
  assert.throws(()=>api.command(state,player,{type:'logs-end',...common},roster,['p'],'closed',''),/logs-incomplete/);
  for(let i=0;i<2;i++)assert.equal(api.command(state,player,{type:'logs-item',...common,index:0,event},roster,['p'],'closed','').next,1);
  assert.equal(api.command(state,player,{type:'logs-end',...common},roster,['p'],'closed','').received,true);
  assert.equal(api.view(state,host,[],false).players[0].status,'reçu');
  assert.throws(()=>api.command(state,player,{type:'logs-read',collectionId:'collection',playerId:'p',index:0},roster,['p'],'closed',''),/logs-forbidden/);
  const output=api.command(state,host,{type:'logs-read',collectionId:'collection',playerId:'p',index:0},roster,['p'],'closed','');assert.equal(output.event.details.token,undefined);
});
test('envoi par lots : maintien des bornes, rejets atomiques et réémission idempotente',()=>{
  const state=started(),common={collectionId:'collection',transferId:'transfer'};
  const invoke=(identity,message)=>api.command(state,identity,{...common,...message},roster,['p'],'closed','');
  const batch={type:'logs-batch',index:0,events:[event,{...event,seq:2}]};
  assert.equal(api.view(state,player,['p'],true).uploadBatchSize,10);
  invoke(player,{type:'logs-begin',count:3});
  assert.equal(parseClientMessage(JSON.stringify({v:1,...common,...batch})).events.length,2);
  assert.throws(()=>parseClientMessage(JSON.stringify({v:1,...common,...batch,events:Array(11).fill(event)})),/invalid-message/);
  assert.throws(()=>invoke(host,batch),/logs-forbidden/);
  assert.throws(()=>invoke(player,{...batch,events:[event,{...event,details:{roomId:'another'}}]}),/logs-invalid/);
  assert.equal(state.collection.players[0].events.length,0);
  assert.throws(()=>invoke(player,{...batch,events:[event,{...event,details:{roomId,code:'à'.repeat(2200)}}]}),/logs-limit/);
  assert.equal(invoke(player,batch).next,2);
  assert.equal(invoke(player,batch).next,2);
  assert.throws(()=>invoke(player,{...batch,index:1,events:[event,{...event,seq:3}]}),/logs-conflict/);
  assert.throws(()=>invoke(player,{type:'logs-end'}),/logs-incomplete/);
  assert.equal(invoke(player,{...batch,index:1,events:[{...event,seq:2},{...event,seq:3}]}).next,3);
  assert.equal(invoke(player,{type:'logs-end'}).received,true);
  assert.deepEqual(Array.from(invoke(host,{type:'logs-read',playerId:'p',index:0,count:3}).events,e=>e.seq),[1,2,3]);
});
test('collecte : transfert neuf remplace un partiel, collecte périmée refusée, désactivation purge',()=>{
  const state=started();api.command(state,player,{type:'logs-begin',collectionId:'collection',transferId:'one',count:2},roster,['p'],'closed','');
  api.command(state,player,{type:'logs-item',collectionId:'collection',transferId:'one',index:0,event},roster,['p'],'closed','');
  api.command(state,player,{type:'logs-begin',collectionId:'collection',transferId:'two',count:0},roster,['p'],'closed','');assert.equal(state.collection.players[0].events.length,0);
  assert.throws(()=>api.command(state,player,{type:'logs-end',collectionId:'old',transferId:'two'},roster,['p'],'closed',''),/logs-stale/);
  api.command(state,host,{type:'lab-mode',enabled:false},roster,['p'],'closed','');assert.equal(state.collection,null);
});
test('collecte : participant déconnecté ne devient pas reçu et volume borné',()=>{
  const state=started();assert.equal(api.view(state,host,[],false).players[0].status,'déconnecté');
  assert.throws(()=>api.command(state,player,{type:'logs-begin',collectionId:'collection',transferId:'t',count:301},roster,['p'],'closed',''),/logs-limit/);
  const reports=[{events:Array.from({length:450},(_,i)=>({...event,seq:i+1}))}];assert.equal(api.pack(reports,roomId).events.length,300);assert.equal(api.pack(reports,roomId).truncated,true);
});
test('collecte : trente journaux simulés indépendants sans mélange de participants',()=>{
  const players=Array.from({length:30},(_,i)=>({id:'p'+i,name:'Joueur '+i})),online=players.map(p=>p.id),state=api.create();
  api.command(state,host,{type:'lab-mode',enabled:true},players,online,'closed','');api.command(state,host,{type:'logs-request'},players,online,'closed','group');
  for(const p of players){const identity={...player,playerId:p.id},common={collectionId:'group',transferId:p.id};
    api.command(state,identity,{type:'logs-begin',...common,count:1},players,online,'closed','');
    api.command(state,identity,{type:'logs-item',...common,index:0,event:{...event,details:{roomId,source:p.id}}},players,online,'closed','');
    api.command(state,identity,{type:'logs-end',...common},players,online,'closed','');
  }
  assert.equal(api.view(state,host,online,false).players.filter(p=>p.received).length,30);
  for(const p of players)assert.equal(api.command(state,host,{type:'logs-read',collectionId:'group',playerId:p.id,index:0},players,online,'closed','').event.details.source,p.id);
});
