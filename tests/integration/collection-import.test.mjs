/** Import distant : autorisation indépendante des salles, filtrage et accusé durable. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readdir,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,createHash} from 'node:crypto';
import {once} from 'node:events';
import {createMockServer} from '../../apps/server-node/mock-server.mjs';
test('import : clé dédiée, origine refusée, filtre, doublon et plafonds',async t=>{
  const root=await mkdtemp(join(tmpdir(),'kuikuiz-import-')),key=randomBytes(32).toString('hex');
  const app=await createMockServer({filename:join(root,'game.sqlite'),archiveDirectory:join(root,'archives'),collectionImportKeyHash:createHash('sha256').update(key).digest('hex')});
  app.server.listen(0,'127.0.0.1');await once(app.server,'listening');
  t.after(async()=>{await app.stop();await rm(root,{recursive:true,force:true});});
  const url=`http://127.0.0.1:${app.server.address().port}/api/collections/import`;
  const roomId='a'.repeat(48),event={seq:1,at:Date.now(),elapsedMs:1,event:'connection.restored',details:{roomId,token:'secret',correctOption:'secret'}};
  const report={events:[event],metadata:{platform:'Android',token:'secret'}};
  const value={schema:2,roomId,collectionId:'test-collection',session:{label:'Essai',password:'secret'},server:report,animateur:report,
    participants:[{id:'b'.repeat(48),name:'Essai',received:true,...report}],token:'secret'};
  const post=(body=value,extra={},authorization='Bearer '+key)=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:authorization,...extra},body:JSON.stringify(body)});
  assert.equal((await post(value,{},'')).status,403);
  assert.equal((await post(value,{},'Bearer '+'0'.repeat(64))).status,403);
  assert.equal((await post(value,{Origin:'http://192.168.1.21:8080'})).status,403);
  assert.equal((await post({...value,participants:Array(31).fill(value.participants[0])})).status,400);
  assert.equal((await post({...value,animateur:{events:Array(301).fill(event)}})).status,400);
  assert.equal((await post({...value,padding:'x'.repeat(5*1024*1024)})).status,413);
  const first=await post();assert.equal(first.status,201);const receipt=await first.json();assert.equal(receipt.received,1);
  const duplicate=await post();assert.equal(duplicate.status,201);assert.equal((await duplicate.json()).duplicate,true);
  const files=await readdir(join(root,'archives'));assert.equal(files.length,1);
  const saved=await readFile(join(root,'archives',files[0]),'utf8');assert.equal(/secret|password|correctOption|token/.test(saved),false);
  const output=JSON.parse(saved);assert.equal(output.animateur.events.length,1);assert.equal(output.participants[0].received,true);
});
