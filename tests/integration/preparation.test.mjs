import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {verifyResources} from '../../apps/web/mock/preparation.js';
const manifest=JSON.parse(await readFile(new URL('../../apps/web/mock/preparation-manifest.json',import.meta.url),'utf8'));
manifest.resources=manifest.resources.filter(r=>r.url==='/media/preparation.svg');
const image=await readFile(new URL('../../apps/web/mock/media/preparation.svg',import.meta.url));
const url=manifest.resources[0].url;
function storage(){const items=new Map();return {items,async match(key){return items.get(key)?.clone();},async put(key,value){items.set(key,value.clone());},async delete(key){return items.delete(key);}};}
const valid=()=>new Response(image,{headers:{'Content-Type':'image/svg+xml'}});

test('préparation : des octets corrects ne suffisent pas si la provenance est refusée',async()=>{
  const cache=storage();await cache.put(url,valid());let reads=0;
  await assert.rejects(verifyResources(manifest,{cache,acceptResponse:()=>false,fetcher:async()=>{reads++;return valid();}}),/resource-invalid/);
  assert.equal(reads,1);assert.equal(cache.items.size,0);
});

test('préparation : ressource valide relue depuis le cache puis disponible sans réseau',async()=>{
  const cache=storage();let calls=0;
  assert.equal((await verifyResources(manifest,{cache,fetcher:async()=>{calls++;return valid();}})).ready,true);
  assert.equal((await verifyResources(manifest,{cache,fetcher:async()=>{throw Error('offline');}})).ready,true);
  assert.equal(calls,1);
});
test('préparation : image absente refuse le prêt, puis réparation explicite',async()=>{
  const cache=storage();
  await assert.rejects(verifyResources(manifest,{cache,fetcher:async()=>new Response('absent',{status:404})}),/resource-invalid/);
  assert.equal(cache.items.size,0);
  assert.equal((await verifyResources(manifest,{cache,fetcher:valid})).ready,true);
});
test('préparation : contenu corrompu de même taille détecté, cache invalidé puis réparé',async()=>{
  const cache=storage(),corrupted=Buffer.from(image);corrupted[0]^=1;await cache.put(url,new Response(corrupted));
  await assert.rejects(verifyResources(manifest,{cache,fetcher:async()=>new Response(corrupted)}),/resource-invalid/);
  assert.equal(cache.items.size,0);
  assert.equal((await verifyResources(manifest,{cache,fetcher:valid})).ready,true);
});
test('préparation : stockage qui échoue ou perd la ressource ne donne pas prêt',async()=>{
  const cache=storage();cache.put=async()=>{};
  await assert.rejects(verifyResources(manifest,{cache,fetcher:valid}),/cache-incomplete/);
  cache.put=async()=>{throw Error('quota');};
  await assert.rejects(verifyResources(manifest,{cache,fetcher:valid}),/quota/);
});
test('préparation : annulation après téléchargement empêche la validation',async()=>{
  const cache=storage(),controller=new AbortController();
  await assert.rejects(verifyResources(manifest,{cache,signal:controller.signal,fetcher:async()=>{controller.abort();return valid();}}),/preparation-aborted/);
  assert.equal(cache.items.size,0);
});
test('préparation : manifeste vide, chemins externes et doublons refusés avant tout téléchargement',async()=>{
  const fetcher=()=>{throw Error('unexpected-network');},cache=storage();
  for(const resources of [[],[{...manifest.resources[0],url:'//autre.invalid/a.svg'}],[...manifest.resources,...manifest.resources]])
    await assert.rejects(verifyResources({...manifest,resources},{cache,fetcher}),/invalid-manifest/);
});
