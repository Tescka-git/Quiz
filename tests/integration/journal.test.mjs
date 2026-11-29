/**
 * Tests du journal client avec stockage et contexte simulés.
 * Vérifient rotation, conservation, filtrage, noms d’exports et contexte appareil.
 * Les erreurs de quota doivent préserver un export en mémoire.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createJournal,journalFilename} from '../../apps/web/mock/journal.js';
test('journal : nom export animateur ou pseudo joueur nettoyé, sans chemin',()=>{
  const date=new Date('2026-11-28T15:00:00Z');
  assert.match(journalFilename('host','Ignoré',date),/^kuikuiz-journal-animateur-/);
  assert.match(journalFilename('player','Éloïse Dupont',date),/^kuikuiz-journal-joueur-Éloïse-Dupont-/);
  assert.match(journalFilename('player','',date),/^kuikuiz-journal-joueur-2026/);
  const filename=journalFilename('player','../../x\\y:!*',date);assert.equal(/[\\/:!*]/.test(filename),false);
});
function storage(){const map=new Map();return {get length(){return map.size;},key:i=>[...map.keys()][i],getItem:key=>map.get(key)||null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};}

test('journal : contexte appareil borné conservé entre chargements, libellé modifiable',()=>{
  const store=storage(),first=createJournal({storage:store,id:'device',metadata:{platform:'Android',browser:'Chrome',language:'fr-FR',deviceLabel:'Ancien',token:'SECRET'}});
  first.setDeviceLabel('Redmi Note 11');first.record('page.loaded');first.flush();
  const second=createJournal({storage:store,id:'next'}),saved=second.reports().find(report=>report.runId==='device');
  assert.equal(saved.metadata.deviceLabel,'Redmi Note 11');assert.equal(saved.metadata.platform,'Android');assert.equal(saved.metadata.language,'fr-FR');assert.equal(saved.metadata.token,undefined);
  first.setDeviceLabel('x'.repeat(100));assert.equal(first.snapshot().metadata.deviceLabel.length,64);
});
test('journal : conservation entre chargements, secrets et réponses exclus',()=>{
  const store=storage(),first=createJournal({storage:store,id:'one',metadata:{role:'host',token:'SECRET'}});
  first.record('command.sent',{type:'answer',submissionId:'id',token:'SECRET',option:'mars',name:'PRIVATE',password:'SECRET'});first.flush();
  const second=createJournal({storage:store,id:'two'});second.record('page.loaded');second.flush();
  const exported=JSON.stringify(second.reports());assert.equal(second.reports().length,2);
  for(const forbidden of ['SECRET','PRIVATE','mars','password','token'])assert.equal(exported.includes(forbidden),false);
});
test('journal : mémoire bornée et comptes des événements éliminés',()=>{
  const log=createJournal({storage:storage(),id:'bounded'});
  for(let i=0;i<450;i++)log.record('state.changed',{check:i});log.flush();
  assert.equal(log.snapshot().events.length,300);assert.equal(log.snapshot().dropped,150);assert.equal(log.snapshot().events[0].seq,151);
});
test('journal : quota refusé ne bloque pas le jeu et laisse un export en mémoire',()=>{
  const store=storage();store.setItem=()=>{throw Error('quota');};const log=createJournal({storage:store,id:'quota'});
  assert.doesNotThrow(()=>{log.record('server.error',{code:'storage-failed'});log.flush();});
  assert.equal(log.snapshot().persistent,false);assert.equal(log.reports().at(-1).events.length,1);
});
test('journal : cinq chargements conservés sans toucher aux accès de partie',()=>{
  const store=storage();store.setItem('kuikuiz.mock.player','access');
  for(let i=0;i<8;i++){const log=createJournal({storage:store,id:String(i),now:()=>i});log.record('page.loaded');log.flush();}
  assert.equal(store.length,6);assert.equal(store.getItem('kuikuiz.mock.player'),'access');
});
