/** Contrat du moteur buzzer compilé : horloge imposée, ordre hôte, aucune API d'environnement. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
import {buildBuzzer} from '../../tooling/buzzer-build.mjs';
await buildBuzzer();const bytes=await readFile(new URL('../../artifacts/buzzer/buzzer.js',import.meta.url),'utf8');
const context=createContext({});runInContext(bytes,context);const engine=context.KuikuizBuzzer;
const roster=['a','b','c'];const arm=()=>engine.apply(engine.create(),{type:'buzzer-arm',round:0},roster,0).state;
const buzz=(state,playerId,submissionId,now)=>engine.apply(state,{type:'buzz',round:state.round,playerId,submissionId},roster,now);
test('buzzer : immutabilité, premier et suivants ordonnés à la réception, égalité de temps conservée',()=>{
  const state=arm(),before=JSON.stringify(state),a=buzz(state,'b','one',100).state,b=buzz(a,'a','two',100).state;
  assert.equal(JSON.stringify(state),before);assert.deepEqual(Array.from(b.entries,e=>e.playerId),['b','a']);assert.equal(b.entries[1].offsetMs,0);
  const view=engine.view(b,roster.map(id=>({id,name:id})),{role:'player',playerId:'a'});assert.equal(view.winner,'b');assert.equal(view.ownBuzz.position,2);assert.equal(view.entries.length,0);
});
test('buzzer : fenêtre exacte, doublon après fermeture, double appui et conflits',()=>{
  let state=buzz(arm(),'a','one',100).state;
  assert.equal(buzz(state,'a','one',200).status,'duplicate');assert.equal(buzz(state,'a','other',200).status,'already-buzzed');assert.equal(buzz(state,'b','one',200).status,'submission-conflict');
  state=buzz(state,'b','two',1599).state;const late=buzz(state,'c','three',1600);assert.equal(late.status,'closed');assert.equal(late.state.entries.length,2);
  assert.equal(buzz(late.state,'a','one',2000).status,'duplicate');
});
test('buzzer : réarmement exclusivement manuel, ancienne séquence refusée et reprise fermée',()=>{
  const state=buzz(arm(),'a','one',100).state,closed=engine.apply(state,{type:'buzzer-tick',round:1},[],2000).state;
  assert.equal(closed.round,1);assert.equal(closed.phase,'closed');
  const next=engine.apply(closed,{type:'buzzer-arm',round:1},roster,3000).state;assert.equal(next.round,2);assert.equal(next.entries.length,0);
  assert.equal(engine.apply(next,{type:'buzz',round:1,playerId:'b',submissionId:'delayed'},roster,3001).status,'stale-round');
  const recovered=engine.recover(state);assert.equal(recovered.phase,'closed');assert.equal(recovered.entries.length,1);assert.equal(recovered.firstAtMs,null);
});
test('buzzer : effectif figé, aucun joueur tardif et pas de démarrage vide',()=>{
  assert.equal(engine.apply(engine.create(),{type:'buzzer-arm',round:0},[],0).status,'no-players');
  assert.equal(buzz(arm(),'unknown','one',100).status,'forbidden');
  assert.equal(engine.apply(arm(),{type:'buzzer-arm',round:1},roster,100).status,'invalid-phase');
});
test('buzzer : mêmes octets et scénario déterministe dans deux contextes indépendants',()=>{
  const second=createContext({});runInContext(bytes,second);
  const scenario=api=>{let state=api.create();for(const command of [{type:'buzzer-arm',round:0},{type:'buzz',round:1,playerId:'a',submissionId:'one'},{type:'buzzer-close',round:1}])state=api.apply(state,command,roster,100).state;return JSON.stringify(state);};
  assert.equal(scenario(engine),scenario(second.KuikuizBuzzer));
});
