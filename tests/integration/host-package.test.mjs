/** Paquet privé de l'hôte : format partagé, intégrité et droits sur le service source. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createHostEnvelope,verifyHostEnvelope,createHostPublisher,digest} from '../../apps/server-node/host-package.mjs';
import {formatsQuestions} from '../../apps/server-node/formats-quiz.mjs';

test('paquet hôte : quiz complet, illustration vérifiée, aucun code téléchargé',async()=>{
  const envelope=await createHostEnvelope(),packet=verifyHostEnvelope(envelope);
  assert.equal(packet.questions.length,3);assert.equal(packet.questions[0].correctOption,'mars');assert.equal(packet.resources[0].path,'media/preparation.svg');
  assert.equal(packet.title,'Culture générale');assert.equal(packet.resources.length,1);
});
test('paquet hôte : contenu incomplet, corruption binaire et chemins arbitraires refusés',async()=>{
  const envelope=await createHostEnvelope();assert.throws(()=>verifyHostEnvelope({...envelope,payload:envelope.payload.slice(0,-1)}),/integrity/);
  const change=fn=>{const packet=JSON.parse(envelope.payload);fn(packet);const payload=JSON.stringify(packet);return {payload,sha256:digest(payload)};};
  assert.throws(()=>verifyHostEnvelope(change(p=>p.resources[0].sha256='0'.repeat(64))),/resource-integrity/);
  assert.throws(()=>verifyHostEnvelope(change(p=>p.resources[0].path='../secret.js')),/invalid/);
  assert.throws(()=>verifyHostEnvelope(change(p=>p.questions[0].correctOption='absente')),/invalid/);
  assert.throws(()=>verifyHostEnvelope(change(p=>p.questions.push(p.questions[0]))),/invalid/);
  assert.throws(()=>verifyHostEnvelope(change(p=>p.questions[0].durationMs=0)),/invalid/);
});
test('paquet hôte : le QCM multiple, l’ordre et les associations conservent leurs données',async()=>{
  const {payload}=await createHostEnvelope();
  const packet=JSON.parse(payload);
  const verify=questions=>{
    const body=JSON.stringify({...packet,questions});
    return verifyHostEnvelope({payload:body,sha256:digest(body)});
  };
  const newFormats=formatsQuestions.slice(3);
  assert.deepEqual(verify(newFormats).questions,newFormats);
  assert.throws(()=>verify([{...newFormats[0],correctOptions:['mercure','mercure']}]),/invalid/);
  assert.throws(()=>verify([{...newFormats[1],correctOptions:['minute','jour']}]),/invalid/);
  assert.throws(()=>verify([{...newFormats[2],prompts:['Requin']}]),/invalid/);
});
test('source hôte : aucune correction sans accès, pas de redirection ni route publique',async t=>{
  const envelope=await createHostEnvelope(),token='x'.repeat(48),server=createHostPublisher({envelope,token});server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));const base=`http://127.0.0.1:${server.address().port}`;
  for(const headers of [{},{Authorization:'Bearer '+'y'.repeat(48)}]){const response=await fetch(base+'/host-package.json',{headers});assert.equal(response.status,401);assert.equal((await response.text()).includes('correctOption'),false);}
  const response=await fetch(base+'/host-package.json',{headers:{Authorization:'Bearer '+token}});assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(verifyHostEnvelope(await response.json()).questions.length,3);
  for(const path of ['/','/config.json','/host-package.json?token='+token,'/media/preparation.svg'])assert.equal((await fetch(base+path)).status,404);
});
