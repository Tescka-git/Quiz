/** Sonde et réponse réelles, puis collecte et archive SQLite/WS de test ; aucun appareil simulé comme validé. */
import {confirmSelectedAnswer} from './browser-test-answer.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readdir,readFile,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const dir=await mkdtemp(join(tmpdir(),'kuikuiz-latency-')),archives=join(dir,'archives');let browser;
const live=process.env.KUIKUIZ_ORIGIN;
const app=live?null:await createMockServer({filename:join(dir,'game.sqlite'),archiveDirectory:archives});
try{
 if(app){app.server.listen(0,'127.0.0.1');await once(app.server,'listening');}const origin=live||`http://127.0.0.1:${app.server.address().port}`;
 const hostConfig=await(await fetch(origin+'/connection.json')).json();assert.equal(hostConfig.latencyProbe,true);
 browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const hc=await browser.newContext(),pc=await browser.newContext();
 await hc.addInitScript(()=>{localStorage.setItem('kuikuiz.debug.laboratory','1');localStorage.setItem('kuikuiz.debug.network','wifi');});
 await pc.addInitScript(()=>localStorage.setItem('kuikuiz.debug.network','mobile-lte-5g'));
 const host=await hc.newPage(),player=await pc.newPage(),errors=[];for(const p of [host,player])p.on('pageerror',e=>errors.push(e.message));
 const writes=[];player.on('websocket',socket=>socket.on('framesent',({payload})=>{
   const bytes=Buffer.byteLength(payload),message=JSON.parse(String(payload));
   if(['logs-batch','logs-item'].includes(message.type))writes.push({bytes,message});
 }));
 const reads=[];host.on('websocket',socket=>socket.on('framesent',({payload})=>{const message=JSON.parse(String(payload));if(['logs-read','logs-server-read'].includes(message.type))reads.push(message);}));
 await host.goto(origin+'/animateur?new=1');await host.locator('#create').click();await host.locator('#game').waitFor({state:'visible'});
 const code=await host.locator('#room-code').textContent();await player.goto(origin+'/joueur?code='+code);await player.locator('#name').fill('Sonde LTE déclarée');await player.locator('#join-form button').click();
 assert.equal(await player.locator('#device-network').inputValue(),'mobile');
 if(!live){
   await player.locator('#game').waitFor();
   await player.evaluate(async()=>{
     const {journal}=await import('/diagnostic.js');
     const {roomId}=JSON.parse(localStorage.getItem('kuikuiz.mock.player'));
     for(let i=0;i<250;i++)journal.record('collection.test',{roomId,source:'Événement simulé '+i});
   });
 }
 for(const p of [host,player])await p.waitForFunction(()=>/Sonde aller-retour.*avant.*: [1-9]/.test(document.getElementById('latency-summary').textContent));
 await host.locator('#start').click();
 for(const p of [host,player])await p.waitForFunction(()=>/Sonde aller-retour.*pendant.*: [1-9]/.test(document.getElementById('latency-summary').textContent));
 await player.locator('.choice').filter({hasText:'Mars'}).click();await confirmSelectedAnswer(player);
 await player.waitForFunction(()=>document.getElementById('receipt').textContent==='Réponse confirmée et enregistrée.');
 await host.locator('#diagnostics').evaluate(e=>e.open=true);await host.locator('#open-journal').click();
 const uploadStarted=Date.now();await host.locator('#collect-logs').click();
 await host.waitForFunction(()=>document.getElementById('collection-status').textContent.includes('reçu'));
 const uploadMs=Date.now()-uploadStarted;
 const started=Date.now(),waiting=host.waitForEvent('download');await host.locator('#export-collection').click();const download=await waiting;
 const stream=await download.createReadStream();let body='';for await(const chunk of stream)body+=chunk.toString();const exported=JSON.parse(body),durationMs=Date.now()-started;
 if(!live){
   let next=0;
   for(const {bytes,message} of writes){
     assert.equal(message.type,'logs-batch');assert.ok(bytes<=4096);
     assert.equal(message.index,next);assert.ok(message.events.length>=1&&message.events.length<=10);
     next+=message.events.length;
   }
   assert.equal(next,exported.participants[0].events.length);
   assert.equal(exported.participants[0].events.filter(e=>e.event==='collection.test').length,250);
   assert.ok(writes.length<next);
   console.log(JSON.stringify({uploadMs,dataMessages:writes.length,events:next}));
 }
 const reports=[exported.server,...exported.participants.filter(p=>p.received)];
 assert.equal(reads.length,reports.reduce((n,r)=>n+Math.ceil(r.events.length/20),0));
 assert.ok(reads.every(r=>r.count>=1&&r.count<=20));
 console.log(JSON.stringify({exportMs:durationMs,events:reports.reduce((n,r)=>n+r.events.length,0),readRequests:reads.length}));
 let saved;
 if(live){
   saved=exported;
   await mkdir('artifacts/latency',{recursive:true});await writeFile('artifacts/latency/live-collection.json',body);
   if(process.env.KUIKUIZ_ARCHIVE==='1'){
     await host.locator('#archive-collection').click();await host.waitForFunction(()=>document.getElementById('archive-notice').textContent.includes('Collecte enregistrée'));
     console.log(await host.locator('#archive-notice').textContent());
   }
 }else{
   await host.locator('#archive-collection').click();await host.waitForFunction(()=>document.getElementById('archive-notice').textContent.includes('Collecte enregistrée'));
   const file=(await readdir(archives)).find(n=>n.endsWith('.json'));saved=JSON.parse(await readFile(join(archives,file),'utf8'));
   for(const key of ['animateur','participants','measurements'])assert.deepEqual(exported[key],saved[key]);
   assert.deepEqual(exported.server.events,saved.server.events);
 }
 assert.equal(saved.measurements.length,2);
 for(const [index,entry] of saved.measurements.entries()){
   const probe=entry.groups.find(g=>g.metric==='probe'&&g.stage==='before');assert.ok(probe.received>0);assert.equal(probe.hostAuthority,new URL(hostConfig.socketPath,origin).host);assert.equal(probe.hostPlatform,hostConfig.hostPlatform);assert.equal(probe.transport,origin.startsWith('https:')?'wss':'ws');assert.equal(probe.network,index===0?'wifi':'mobile');
   assert.ok(entry.groups.some(g=>g.metric==='probe'&&g.stage==='during'&&g.received>0));
 }
 assert.equal(saved.measurements[1].groups.find(g=>g.metric==='answer').received,1);
 for(const report of [saved.animateur,...saved.participants]){
   const route=report.events.filter(e=>e.event==='route.snapshot').at(-1)?.details;
   assert.ok(route,'Bilan du chemin manquant dans la collecte');
   assert.equal(route.status,hostConfig.hostPlatform==='Android'?'verified':'server');
   assert.equal(route.hostInstanceId,hostConfig.hostInstanceId);
 }
 assert.equal(await host.locator('#route-status').getAttribute('data-verified'),hostConfig.hostPlatform==='Android'?'true':'false');
 assert.deepEqual(errors,[]);
 console.log('PASS : hôte '+hostConfig.hostPlatform+' '+hostConfig.hostVersion+', sondes avant/pendant, réponse confirmée et bilan groupé conservé. Deux clients Chrome PC ; les réseaux déclarés sont des étiquettes de test, aucune comparaison LTE/Wi-Fi physique.');
}finally{await browser?.close();await app?.stop();await rm(dir,{recursive:true,force:true});}
