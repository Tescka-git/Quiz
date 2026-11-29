/** Vérifie la surface de la sonde et d'HTTP-01 sur loopback ; ne valide pas un certificat public. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {request} from 'node:http';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import WebSocket from 'ws';
import {createPublicProbe,createAcmeChallengeServer} from '../../tooling/public-https-probe.mjs';
const hostname='quiz.example.test',origin='https://'+hostname;
function get(server,path,host=hostname){return new Promise((resolve,reject)=>{const req=request({host:'127.0.0.1',port:server.address().port,path,headers:{Host:host}},res=>{let body='';res.setEncoding('utf8');res.on('data',x=>body+=x);res.on('end',()=>resolve({status:res.statusCode,body}));});req.on('error',reject);req.end();});}
test('sonde publique : routes strictes, origine WSS et refus des messages arbitraires',async t=>{
  const app=await createPublicProbe({origin});app.server.listen(0,'127.0.0.1');await once(app.server,'listening');t.after(()=>app.stop());
  assert.equal((await get(app.server,'/')).status,200);assert.equal((await get(app.server,'/app.js')).status,200);
  for(const path of ['/api/rooms','/private-config.json','/privkey.pem','/docs/SPECIFICATIONS.md'])assert.equal((await get(app.server,path)).status,404);
  assert.equal((await get(app.server,'/','other.example.test')).status,404);
  const url=`ws://127.0.0.1:${app.server.address().port}/socket`,socket=new WebSocket(url,{origin,headers:{Host:hostname}});socket.on('error',()=>{});t.after(()=>socket.terminate());await once(socket,'open');
  socket.send(JSON.stringify({type:'ping',id:'test'}));assert.deepEqual(JSON.parse((await once(socket,'message'))[0]),{type:'pong',id:'test'});
  socket.send(JSON.stringify({type:'answer',option:'mars'}));assert.equal((await once(socket,'close'))[0],1008);
  const bad=new WebSocket(url,{origin:'https://other.example.test',headers:{Host:hostname}});bad.on('error',()=>{});t.after(()=>bad.terminate());const [,response]=await once(bad,'unexpected-response');assert.equal(response.statusCode,403);response.resume();bad.terminate();
});
test('HTTP-01 : seul le fichier de preuve et le nom configuré sont accessibles',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'kuikuiz-acme-'));const challenges=join(directory,'.well-known','acme-challenge');await mkdir(challenges,{recursive:true});await writeFile(join(challenges,'proof'),'validation-only');await writeFile(join(directory,'private.key'),'PRIVATE');
  const server=createAcmeChallengeServer({hostname,webroot:directory});server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(async()=>{await new Promise(r=>{server.close(r);server.closeAllConnections();});assert.ok(resolve(directory).startsWith(resolve(tmpdir())+requireSeparator()));await rm(directory,{recursive:true,force:true});});
  assert.equal((await get(server,'/.well-known/acme-challenge/proof')).body,'validation-only');
  for(const path of ['/','/private.key','/.well-known/acme-challenge/../../private.key','/.well-known/acme-challenge/proof?x=1'])assert.equal((await get(server,path)).status,404);
  assert.equal((await get(server,'/.well-known/acme-challenge/proof','other.example.test')).status,404);
});
function requireSeparator(){return process.platform==='win32'?'\\':'/';}
