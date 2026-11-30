import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../../packages/protocol/log-collection.js';
import {parseClientMessage} from '../../packages/protocol/mock.mjs';
import {readAccess,accessExpired,ACCESS_MAX_AGE_MS} from '../../apps/web/mock/saved-access.js';
test('effacement : animateur seul, accusés, absents et collecte déjà reçue conservée',()=>{
  const logs=globalThis.KuikuizLogs,state=logs.create(),host={role:'host',roomId:'room'},player={role:'player',roomId:'room',playerId:'p1'};
  const roster=[{id:'p1',name:'Présent'},{id:'p2',name:'Absent'}];
  const command=(identity,message)=>logs.command(state,identity,message,roster,['p1'],'lobby','clear-id');
  command(host,{type:'lab-mode',enabled:true});command(host,{type:'logs-request'});const collection=state.collection;
  assert.throws(()=>command(player,{type:'logs-clear-request'}),/forbidden/);
  command(host,parseClientMessage(JSON.stringify({v:1,type:'logs-clear-request'})));
  assert.equal(state.collection,collection);assert.equal(logs.view(state,player,['p1'],true).cleanup.requested,true);
  assert.equal(logs.view(state,{...player,playerId:'p2'},['p1','p2'],true).cleanup.requested,false);
  assert.throws(()=>command(player,{type:'logs-clear-ack',cleanupId:'stale'}),/stale/);
  command(player,parseClientMessage(JSON.stringify({v:1,type:'logs-clear-ack',cleanupId:'clear-id'})));
  command(host,{type:'logs-clear-ack',cleanupId:'clear-id'});
  const view=logs.view(state,host,['p1'],false);assert.equal(view.cleanup.players.filter(p=>p.done).length,2);
  assert.equal(view.cleanup.players[2].online,false);assert.equal(state.collection,collection);
});
test('accès récents : limite 24 heures et migration unique des anciens accès sans date',()=>{
  const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
  map.set('kuikuiz.mock.player',JSON.stringify({roomId:'room',token:'secret'}));
  const migrated=readAccess(storage,'player',1000);assert.equal(migrated.lastUsedAt,1000);
  assert.equal(readAccess(storage,'player',2000).lastUsedAt,1000);
  assert.equal(accessExpired(migrated,1000+ACCESS_MAX_AGE_MS-1),false);
  assert.equal(accessExpired(migrated,1000+ACCESS_MAX_AGE_MS),true);
  assert.equal(JSON.parse(map.get('kuikuiz.mock.player')).token,'secret');
});

test('nettoyage global : ancien client non confirmé, accusé de portée explicite requis',()=>{
  const logs=globalThis.KuikuizLogs,state=logs.create(),host={role:'host',roomId:'room'},player={role:'player',roomId:'room',playerId:'p1'},roster=[{id:'p1',name:'Joueur'}];
  const command=(identity,message)=>logs.command(state,identity,message,roster,['p1'],'lobby','all-id');
  command(host,{type:'lab-mode',enabled:true});command(host,parseClientMessage(JSON.stringify({v:1,type:'logs-clear-request',scope:'all-local'})));
  assert.equal(logs.view(state,player,['p1'],true).cleanup.scope,'all-local');
  const old=command(player,parseClientMessage(JSON.stringify({v:1,type:'logs-clear-ack',cleanupId:'all-id'})));
  assert.equal(old.code,'logs-update-required');assert.equal(state.cleanup.players[0].done,false);
  assert.equal(logs.view(state,host,['p1'],false).cleanup.players[1].needsUpdate,true);
  command(player,parseClientMessage(JSON.stringify({v:1,type:'logs-clear-ack',cleanupId:'all-id',scope:'all-local'})));
  assert.equal(state.cleanup.players[0].done,true);
});
