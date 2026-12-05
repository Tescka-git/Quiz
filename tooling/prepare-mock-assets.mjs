/**
 * Préparation Node des ressources communes chargées par l’hôte Android.
 * Copie protocole, projection, diagnostic et contenu avec empreintes de contrôle.
 * Modifier les sources puis régénérer les artefacts, jamais l’inverse.
 */
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {buildBuzzer} from './buzzer-build.mjs';
import {musicQuestions,musicQuestions2} from '../apps/server-node/music-quiz.mjs';
import {colleaguesQuestions} from '../apps/server-node/colleagues-quiz.mjs';
import {metalQuestions} from '../apps/server-node/metal-quiz.mjs';
import {formatsQuestions} from '../apps/server-node/formats-quiz.mjs';
import {compileQuizBuzzer} from './build-quiz-buzzer.mjs';
import {questions} from '../apps/server-node/mock-rooms.mjs';
import {createHash} from 'node:crypto';
const target=new URL('../artifacts/mock-assets/',import.meta.url);
await mkdir(target,{recursive:true});
await buildBuzzer();
await copyFile(new URL('../artifacts/buzzer/buzzer.js',import.meta.url),new URL('buzzer.js',target));
await copyFile(new URL('../artifacts/buzzer/manifest.json',import.meta.url),new URL('buzzer-manifest.json',target));
await copyFile(new URL('../packages/protocol/host-package.js',import.meta.url),new URL('host-package.js',target));
await writeFile(new URL('mock-quiz.json',target),JSON.stringify(questions));
await writeFile(new URL('music-quiz.json',target),JSON.stringify(musicQuestions));
await writeFile(new URL('music-quiz-2.json',target),JSON.stringify(musicQuestions2));
await writeFile(new URL('colleagues-quiz.json',target),JSON.stringify(colleaguesQuestions));
await writeFile(new URL('metal-quiz.json',target),JSON.stringify(metalQuestions));
await writeFile(new URL('formats-quiz.json',target),JSON.stringify(formatsQuestions));
await writeFile(new URL('quiz-buzzer.js',target),compileQuizBuzzer());
await copyFile(new URL('../packages/protocol/mock-presentation.js',import.meta.url),new URL('mock-presentation.js',target));
await copyFile(new URL('../packages/protocol/log-collection.js',import.meta.url),new URL('log-collection.js',target));
const protocol=await readFile(new URL('../packages/protocol/mock.mjs',import.meta.url),'utf8');
await writeFile(new URL('mock-protocol.js',target),protocol.replace('export function parseClientMessage','function parseClientMessage'));
const sources={};
for(const path of ['apps/server-node/mock-rooms.mjs','apps/server-node/music-quiz.mjs','apps/server-node/colleagues-quiz.mjs','apps/server-node/metal-quiz.mjs','apps/server-node/formats-quiz.mjs','experiments/quiz-buzzer/mixed-question.ts','packages/protocol/host-package.js','packages/protocol/mock.mjs','packages/protocol/mock-presentation.js','packages/protocol/log-collection.js','packages/buzzer/src/buzzer.ts','packages/buzzer/tsconfig.json','packages/buzzer/package.json'])
  sources[path]=createHash('sha256').update(await readFile(new URL('../'+path,import.meta.url))).digest('hex');
const outputs={};
for(const name of ['host-package.js','mock-quiz.json','music-quiz.json','music-quiz-2.json','colleagues-quiz.json','metal-quiz.json','formats-quiz.json','quiz-buzzer.js','mock-protocol.js','mock-presentation.js','buzzer.js','buzzer-manifest.json'])
  outputs[name]=createHash('sha256').update(await readFile(new URL(name,target))).digest('hex');
await writeFile(new URL('mock-assets-manifest.json',target),JSON.stringify({sources,outputs},null,2));
console.log('Contrat, contenu fictif et projection communs préparés pour Android.');
