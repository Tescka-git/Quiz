import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {sha256,createMemoryResources} from '../../apps/web/mock/local-preparation.js';
import {verifyResources} from '../../apps/web/mock/preparation.js';
test('SHA-256 local : vecteurs connus, blocs et octets aléatoires identiques à Node',()=>{
  for(const size of [0,1,3,55,56,63,64,65,127,1024,1000000]){const bytes=randomBytes(size);assert.equal(sha256(bytes),createHash('sha256').update(bytes).digest('hex'));}
  assert.equal(sha256(new TextEncoder().encode('abc')),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});
test('préparation mémoire : intégrité, relecture et quota sans faux prêt',async()=>{
  const bytes=new TextEncoder().encode('test'),manifest={version:'local',resources:[{url:'/file.svg',bytes:4,sha256:sha256(bytes)}]};
  const cache=createMemoryResources(4);let fetched=0;
  const fetcher=async()=>{fetched++;return new Response(bytes);};
  await verifyResources(manifest,{cache,digest:sha256,fetcher});await verifyResources(manifest,{cache,digest:sha256,fetcher});assert.equal(fetched,1);
  await cache.put('/file.svg',new Response('bad!'));await verifyResources(manifest,{cache,digest:sha256,fetcher});assert.equal(fetched,2);
  await assert.rejects(cache.put('/other.svg',new Response('x')),/memory-limit/);
  await assert.rejects(verifyResources(manifest,{cache:createMemoryResources(),digest:sha256,fetcher:async()=>new Response('bad!')}),/resource-invalid/);
});
