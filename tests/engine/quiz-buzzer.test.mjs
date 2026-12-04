import test from 'node:test';
import assert from 'node:assert/strict';
import { createContext, runInContext } from 'node:vm';
import { normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { checkSource } from '../../tooling/engine-build.mjs';

const sources = ['../../packages/engine/src/engine.ts', '../../experiments/quiz-buzzer/mixed-question.ts']
  .map(path => fileURLToPath(new URL(path, import.meta.url)));
const program = ts.createProgram(sources, {
  strict: true, types: [], lib: ['lib.es2017.d.ts'], target: ts.ScriptTarget.ES2017,
  module: ts.ModuleKind.ES2020,
});
assert.deepEqual(ts.getPreEmitDiagnostics(program), []);
for (const path of sources) checkSource(program.getSourceFile(path).text, path);
const context = createContext({});
const scripts = new Map();
const emission = program.emit(undefined, (name, compiled, _bom, _onError, sourceFiles) => {
  checkSource(compiled, name);
  scripts.set(normalize(sourceFiles[0].fileName), compiled);
});
assert.equal(emission.emitSkipped, false);
for (const path of sources) {
  const compiled = scripts.get(normalize(path));
  assert.ok(compiled, 'Compilation manquante pour '+path);
  runInContext(compiled, context);
}
const engine = runInContext('KuikuizQuizBuzzer', context);
const create = (scoring, players = ['a', 'b', 'c']) => engine.create({
  id: 'metal-3', options: ['correct', 'incorrect'], correctOption: 'correct',
  durationMs: 30000, maxPoints: 1000, scoring,
}, players, 0);
const arm = (state, now, clearExclusions = false) => engine.apply(state, { type: 'arm', clearExclusions }, now);
const buzz = (state, playerId, submissionId, now, round = state.round) =>
  engine.apply(state, { type: 'buzz', round, playerId, submissionId }, now);
const judge = (state, submissionId, correct, now) => engine.apply(state, { type: 'judge', submissionId, correct }, now);

test('buzzer de quiz : premier buzz, temps figé et verdict rejouable sans nouveaux points', () => {
  for (const [scoring, expected] of [['fixed', 1000], ['speed', 650]]) {
    const armed = arm(create(scoring), 1000).state;
    const first = buzz(armed, 'a', 'first', 16000);
    assert.equal(first.status, 'speaker-selected');
    assert.equal(first.state.question.elapsedMs, 15000);
    assert.equal(armed.phase, 'armed');
    assert.equal(buzz(first.state, 'a', 'first', 16000).status, 'duplicate-buzz');
    assert.equal(buzz(first.state, 'b', 'second', 16000).status, 'invalid-phase');
    const recovered = engine.recover(JSON.parse(JSON.stringify(first.state)), 1);
    const accepted = judge(recovered, 'first', true, 60000);
    assert.equal(accepted.answer.points, expected);
    assert.equal(accepted.state.phase, 'closed');
    const repeated = judge(accepted.state, 'first', true, 60001);
    assert.equal(repeated.status, 'duplicate-verdict');
    assert.equal(repeated.state.question.answers.length, 1);
    assert.equal(judge(repeated.state, 'first', false, 60001).status, 'verdict-conflict');
  }
});

test('buzzer de quiz : exclusion jusqu’à une autre proposition et reprise manuelle', () => {
  const first = buzz(arm(create('fixed'), 0).state, 'a', 'first', 100).state;
  const rejected = judge(first, 'first', false, 200);
  assert.equal(rejected.state.phase, 'waiting');
  assert.equal(rejected.state.question.answers.length, 0);
  const rearmed = arm(engine.recover(rejected.state, 10), 100000).state;
  assert.equal(buzz(rearmed, 'a', 'old', 100010, first.round).status, 'stale-round');
  assert.equal(buzz(rearmed, 'a', 'again', 100010).status, 'excluded');
  const second = buzz(rearmed, 'b', 'second', 100020).state;
  assert.ok(second.excluded.includes('a'));
  const thirdRound = arm(judge(second, 'second', false, 100030).state, 100040).state;
  assert.equal(buzz(thirdRound, 'a', 'new', 100050).status, 'speaker-selected');
  assert.equal(buzz(thirdRound, 'b', 'new', 100050).status, 'excluded');
});

test('buzzer de quiz : déblocage explicite, échéance et redémarrage en attente', () => {
  const armed = arm(create('fixed', ['a']), 0).state;
  const rejected = judge(buzz(armed, 'a', 'first', 100).state, 'first', false, 500).state;
  assert.equal(arm(rejected, 600).status, 'no-eligible-player');
  const manuallyCleared = arm(rejected, 600, true).state;
  const waiting = engine.recover(manuallyCleared, 1);
  assert.equal(waiting.phase, 'waiting');
  assert.equal(waiting.question.elapsedMs, 100);
  const restarted = arm(waiting, 1000).state;
  const expired = buzz(restarted, 'a', 'late', 30900);
  assert.equal(expired.state.phase, 'closed');
  assert.equal(expired.state.question.answers.length, 0);
});
