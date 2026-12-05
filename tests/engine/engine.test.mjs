/**
 * Tests Node du moteur compilé et de ses garde-fous de portabilité.
 * Déterminisme, invariants métier et refus des imports/API interdits.
 * Exécution Android et confirmations durables vérifiées séparément.
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createContext, runInContext } from 'node:vm';
import { buildEngine, checkSource } from '../../tooling/engine-build.mjs';

let engine;
let artifact;
before(async () => {
  artifact = await buildEngine();
  const context = createContext(Object.create(null));
  runInContext(await readFile(artifact.output, 'utf8'), context);
  engine = context.KuikuizEngine;
});
const question = { id: 'q1', options: ['a', 'b'], correctOption: 'a', durationMs: 10000,
  maxPoints: 1000, scoring: 'speed' };
const answer = (playerId = 'p1', submissionId = 's1', option = 'a') => ({ type: 'answer', playerId, submissionId, option });
const fresh = (q = question) => engine.create(q, ['p1', 'p2', 'p3'], 1000);

test('QCM multiple : crédit, pièges, rapidité et retransmission indépendante de l’ordre', () => {
  const {correctOption,...settings}=question;
  const q={...settings,options:['a','b','c','d'],correctOptions:['a','b']};
  const multiple=options=>({type:'answer',playerId:'p1',submissionId:'multi',options});
  for(const [options,credit] of [[['a','b'],1],[['a'],.5],[['a','c'],0],[['a','b','c'],.5],[['a','b','c','d'],0]]){
    const result=engine.apply(fresh(q),multiple(options),6000);
    assert.equal(result.answer.credit,credit);
    assert.equal(result.answer.points,credit*650);
  }
  for(const options of [[],['a','a'],['unknown']]){
    assert.equal(engine.apply(fresh(q),multiple(options),1000).status,'invalid-answer');
  }
  assert.equal(engine.apply(fresh(q),answer(),1000).status,'invalid-answer');
  assert.equal(engine.apply(fresh(),multiple(['a']),1000).status,'invalid-answer');
  const allCorrect={...q,correctOptions:q.options,scoring:'fixed'};
  assert.equal(engine.apply(fresh(allCorrect),multiple(['a']),1000).answer.points,250);
  assert.equal(engine.apply(fresh(allCorrect),multiple(q.options),1000).answer.points,1000);
  const first=engine.apply(fresh(q),multiple(['b','a']),1000);
  assert.deepEqual(Array.from(first.answer.options),['a','b']);
  const paused=engine.recover(JSON.parse(JSON.stringify(first.state)),0);
  assert.equal(engine.apply(paused,multiple(['a','b']),0).status,'duplicate');
  assert.equal(engine.apply(paused,multiple(['a','a']),0).status,'submission-conflict');
  assert.equal(engine.apply(paused,answer('p1','multi'),0).status,'submission-conflict');
});

test('ordre et associations : réponse complète, unique par choix et sensible à la position', () => {
  const {correctOption,...settings}=question;
  for(const sequence of ['order','pairs']){
    const q={...settings,scoring:'fixed',sequence,options:sequence==='order'?['a','b','c']:['a','b','c','d'],correctOptions:['b','c','a']};
    const command=options=>({type:'answer',playerId:'p1',submissionId:'ordered',options});
    const correct=engine.apply(fresh(q),command(['b','c','a']),1000);
    assert.equal(correct.answer.points,1000);
    assert.equal(engine.apply(fresh(q),command(['c','b','a']),1000).answer.points,0);
    assert.equal(engine.apply(fresh(q),command(['b','c']),1000).status,'invalid-answer');
    assert.equal(engine.apply(fresh(q),command(['b','b','a']),1000).status,'invalid-answer');
    assert.equal(engine.apply(correct.state,command(['c','b','a']),1000).status,'submission-conflict');
    assert.equal(engine.apply(correct.state,command(['b','c','a']),1000).status,'duplicate');
  }
});

test('texte et repère : normalisation, précision et réémission de la même valeur', () => {
  const {correctOption,...settings}=question;
  const textQuestion={...settings,options:[],acceptedTexts:['Île de France'],scoring:'fixed'};
  const written={type:'answer',playerId:'p1',submissionId:'written',text:' îLE-DE  FRANCE '};
  const graded=engine.apply(fresh(textQuestion),written,1000);
  assert.equal(graded.answer.points,1000);
  assert.equal(engine.apply(graded.state,written,1000).status,'duplicate');
  assert.equal(engine.apply(graded.state,{...written,text:'Île de France'},1000).status,'submission-conflict');
  assert.equal(engine.apply(fresh(textQuestion),{...written,text:' ‐ '},1000).status,'invalid-answer');
  assert.equal(engine.apply(fresh(textQuestion),{...written,text:'Lyon'},1000).answer.points,0);
  const pinQuestion={...settings,options:[],target:[.5,.5],scoring:'fixed'};
  const pin=position=>({type:'answer',playerId:'p1',submissionId:'pin',position});
  const result=engine.apply(fresh(pinQuestion),pin([.625,.5]),1000);
  assert.equal(result.answer.points,500);
  assert.equal(engine.apply(fresh(pinQuestion),pin([.75,.5]),1000).answer.points,0);
  assert.equal(engine.apply(fresh(pinQuestion),pin([1.1,.5]),1000).status,'invalid-answer');
  assert.equal(engine.apply(result.state,pin([.625,.5]),1000).status,'duplicate');
  assert.equal(engine.apply(result.state,pin([.5,.625]),1000).status,'submission-conflict');
});

test('quiz : progression immuable, questions distinctes, cumul et fin sans réouverture', () => {
  const questions=['q1','q2','q3'].map(id=>({...question,id,scoring:'fixed'}));
  assert.throws(()=>engine.createQuiz([],['p1'],0));
  assert.throws(()=>engine.createQuiz([questions[0],questions[0]],['p1'],0));
  let state=engine.createQuiz(questions,['p1','p2','p3'],0);
  const input=state;
  const original=JSON.stringify(state);
  assert.equal(engine.applyQuiz(state,{type:'next'},0,'q1').status,'invalid-phase');
  for(let i=0;i<3;i++){
    const id=questions[i].id;
    const stale=engine.applyQuiz(state,answer(),i,'previous');assert.equal(stale.status,'stale-question');assert.equal(stale.state,state);
    state=engine.applyQuiz(state,answer('p1','same-id'),i,id).state;
    state=engine.applyQuiz(state,answer('p2','tie-id'),i,id).state;
    state=engine.applyQuiz(state,{type:'close'},i,id).state;
    const ranking=JSON.parse(JSON.stringify(engine.quizRanking(state)));
    assert.deepEqual(ranking.map(row=>[row.rank,row.points]),[[1,(i+1)*1000],[1,(i+1)*1000],[3,0]]);
    if(i<2)state=engine.applyQuiz(state,{type:'next'},i,id).state;
  }
  assert.equal(engine.applyQuiz(state,{type:'next'},3,'q3').status,'invalid-phase');
  const recovered=engine.recoverQuiz(JSON.parse(JSON.stringify(state)),0);assert.equal(recovered.current.phase,'closed');assert.equal(recovered.completed.length,2);
  assert.equal(JSON.stringify(input),original);
  assert.equal(questions[0].options.length,2);
});

test('quiz : clôture automatique uniquement après toutes les réponses initiales, même incorrectes', () => {
  let state=engine.createQuiz([question,{...question,id:'q2'}],['p1','p2'],0);
  const initial=JSON.stringify(state);
  let result=engine.applyQuiz(state,answer(),100,'q1');
  assert.equal(result.state.current.phase,'open');
  assert.equal(JSON.stringify(state),initial);
  state=JSON.parse(JSON.stringify(result.state));
  for(const command of [answer(),answer('p1','other'),answer('absent','unknown'),answer('p2','invalid','unknown')]){
    result=engine.applyQuiz(state,command,100,'q1');
    assert.equal(result.state.current.phase,'open');
    assert.equal(result.state.current.answers.length,1);
  }
  result=engine.applyQuiz(state,answer('p2','s2','b'),200,'q1');
  assert.equal(result.status,'accepted-in-memory');
  assert.equal(result.state.current.phase,'closed');
  assert.equal(result.state.current.answers[1].points,0);
  state=engine.recoverQuiz(JSON.parse(JSON.stringify(result.state)),0);
  assert.equal(state.current.phase,'closed');
  assert.equal(engine.applyQuiz(state,answer('p2','s2','b'),0,'q1').status,'duplicate');
  state=engine.applyQuiz(state,{type:'next'},0,'q1').state;
  assert.deepEqual(Array.from(state.current.players),['p1','p2']);
  assert.equal(state.current.phase,'open');
  assert.equal(state.current.answers.length,0);
  const late=engine.applyQuiz(state,answer(),10000,'q2');
  assert.equal(late.status,'late');assert.equal(late.state.current.phase,'closed');
});

test('quiz : échéance autoritaire, pause gelée et retransmission après clôture automatique', () => {
  let state=engine.createQuiz([question],['p1','p2'],0);
  state=engine.applyQuiz(state,answer(),1000,'q1').state;
  const paused=engine.applyQuiz(state,{type:'pause'},2000,'q1').state;
  assert.equal(engine.applyQuiz(paused,{type:'checkpoint'},20000,'q1').state.current.phase,'paused');
  state=engine.applyQuiz(paused,{type:'resume'},20000,'q1').state;
  state=engine.applyQuiz(state,{type:'checkpoint'},27999,'q1').state;
  assert.equal(state.current.phase,'open');
  const result=engine.applyQuiz(state,{type:'checkpoint'},28000,'q1');
  assert.equal(result.state.current.phase,'closed');
  assert.equal(result.state.current.answers.length,1);
  assert.equal(engine.applyQuiz(result.state,answer(),29000,'q1').status,'duplicate');
  assert.equal(engine.recoverQuiz(result.state,0).current.phase,'closed');
  assert.equal(engine.applyQuiz(engine.createQuiz([question],['p1'],0),{type:'pause'},10000,'q1').state.current.phase,'closed');
});

test('artefact autonome : score attendu, aucun effet sur les entrées', () => {
  const input = fresh(); const snapshot = JSON.stringify(input);
  const result = engine.apply(input, answer(), 6000);
  assert.equal(result.status, 'accepted-in-memory');
  assert.equal(result.answer.points, 650);
  assert.equal(JSON.stringify(input), snapshot);
  assert.match(artifact.sha256, /^[a-f0-9]{64}$/);
});
test('pause : temps gelé et réponses refusées ; reprise sans bonus de pause', () => {
  const paused = engine.apply(fresh(), { type: 'pause' }, 3000).state;
  assert.equal(engine.apply(paused, answer(), 8000).status, 'paused');
  const resumed = engine.apply(paused, { type: 'resume' }, 9000).state;
  const result = engine.apply(resumed, answer(), 10000);
  assert.equal(result.answer.elapsedMs, 3000);
  assert.equal(result.answer.points, 790);
});
test('réponse définitive et retransmission idempotente après clôture et sérialisation', () => {
  const first = engine.apply(fresh(), answer(), 2000);
  assert.equal(engine.apply(first.state, answer('p1', 's2', 'b'), 2100).status, 'already-answered');
  const closed = engine.apply(first.state, { type: 'close' }, 2500).state;
  const restored = JSON.parse(JSON.stringify(closed));
  const replay = engine.apply(restored, answer(), 20000);
  assert.equal(replay.status, 'duplicate'); assert.equal(replay.state.answers.length, 1);
  assert.ok(Math.abs(replay.answer.points - 930) < 1e-10);
  assert.equal(engine.apply(restored, answer('p2'), 20000).status, 'submission-conflict');
});
test('échéance exacte refusée ; instant précédent accepté', () => {
  assert.equal(engine.apply(fresh(), answer(), 11000).status, 'late');
  assert.equal(engine.apply(fresh(), answer(), 10999).status, 'accepted-in-memory');
});
test('temps invalide et configurations incohérentes refusés', () => {
  for (const time of [NaN, Infinity, -1, 999]) assert.throws(() => engine.apply(fresh(), answer(), time));
  for (const q of [{...question,durationMs:0},{...question,maxPoints:-1},{...question,options:['a','a']}])
    assert.throws(() => fresh(q));
});
test('joueur inconnu, mauvaise option et mauvaise réponse', () => {
  assert.equal(engine.apply(fresh(), answer('absent'), 2000).status, 'unknown-player');
  assert.equal(engine.apply(fresh(), answer('p1','s1','absent'), 2000).status, 'invalid-answer');
  assert.equal(engine.apply(fresh(), answer('p1','s1','b'), 2000).answer.points, 0);
});
test('points fixes, zéro point et classement de compétition', () => {
  let state = fresh({...question,scoring:'fixed'});
  state = engine.apply(state, answer(), 2000).state;
  state = engine.apply(state, answer('p2','s2'), 3000).state;
  const ranks = JSON.parse(JSON.stringify(engine.ranking(state)));
  assert.deepEqual(ranks.map(r=>r.rank), [1,1,3]);
  assert.equal(engine.apply(fresh({...question,maxPoints:0}),answer(),2000).answer.points,0);
});
test('contrôles négatifs : imports, réexportations, API directes et alias interdits', () => {
  for (const source of ["import x from './helper'", "export * from './helper'", "import('node:fs')",
    'const x = Date.now', 'const clock = globalThis', 'const random = Math.random',
    'const x = process', 'fetch("/")', 'const x = window', 'const x = new Function("return 1")']) {
    assert.throws(() => checkSource(source), undefined, source);
  }
});

test('scénario JSON transférable vers Android avec résultats métier attendus', async () => {
  const fixture = JSON.parse(await readFile(new URL('../fixtures/engine-portability.json', import.meta.url), 'utf8'));
  let state = engine.create(fixture.question, fixture.players, fixture.startNowMs);
  for (const step of fixture.steps) {
    if (step.restoreBefore) state = JSON.parse(JSON.stringify(state));
    const result = engine.apply(state, step.command, step.nowMs);
    assert.equal(result.status, step.expectedStatus);
    assert.equal(result.state.elapsedMs, step.expectedElapsedMs);
    if (step.expectedPoints !== undefined) assert.ok(Math.abs(result.answer.points - step.expectedPoints) < 1e-10);
    state = result.state;
  }
  assert.equal(state.answers.length, fixture.expectedAnswerCount);
  assert.deepEqual(Array.from(engine.ranking(state), e => e.rank), fixture.expectedRanks);
});

test('harnais commun : scénario de restauration avec temps recalé et échéance conservée', async () => {
  const context = createContext(Object.create(null));
  runInContext(await readFile(artifact.output, 'utf8'), context);
  runInContext(await readFile(new URL('../../experiments/engine-portability/scenario.js', import.meta.url), 'utf8'), context);
  const fixture = JSON.parse(await readFile(new URL('../fixtures/engine-recovery-portability.json', import.meta.url), 'utf8'));
  const result = JSON.parse(context.runKuikuizScenario(fixture));
  assert.equal(result.trace.length,9);
  assert.equal(result.trace[2].state.phase,'paused');
  assert.deepEqual(result.ranking.map(r=>r.points),[860,650,0]);
});
