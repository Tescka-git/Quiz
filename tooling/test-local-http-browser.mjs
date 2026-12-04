/** Sonde jouable HTTP sur IPv4 privée réelle, sans exception navigateur. */
import {confirmSelectedAnswer} from './browser-test-answer.mjs';
import {networkInterfaces,tmpdir} from 'node:os';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {once} from 'node:events';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const address=Object.values(networkInterfaces()).flat().find(x=>x.family==='IPv4'&&!x.internal&&/^192\.168\./.test(x.address))?.address;
if(!address&&!process.env.KUIKUIZ_ORIGIN)throw Error('IPv4 LAN nécessaire ; localhost ne valide pas ce test');
const dir=await mkdtemp(join(tmpdir(),'kuikuiz-http-'));let browser;
const app=process.env.KUIKUIZ_ORIGIN?null:await createMockServer({filename:join(dir,'game.sqlite'),localHttpPreparation:true});
try{
 if(app){app.server.listen(0,address);await once(app.server,'listening');}
 const origin=process.env.KUIKUIZ_ORIGIN||`http://${address}:${app.server.address().port}`;
 assert.equal(new URL(origin).protocol,'http:');
 browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const contexts=await Promise.all([browser.newContext(),browser.newContext()]);const external=[];
 for(const context of contexts)context.on('request',r=>{if(!r.url().startsWith(origin+'/'))external.push(r.url());});
 const host=await contexts[0].newPage(),player=await contexts[1].newPage();
 await host.goto(origin+'/animateur');await host.locator('#create').click();await host.locator('#game').waitFor({state:'visible'});
 const code=await host.locator('#room-code').textContent();
 const joinUrl=origin+'/joueur?code='+encodeURIComponent(code);
 assert.equal(await host.locator('#join-address').getAttribute('href'),joinUrl);
 assert.equal(await host.locator('#join-qr').getAttribute('href'),joinUrl);
 assert.equal(await host.locator('#join-qr svg').count(),1);
 await player.goto(joinUrl);assert.equal(await player.locator('#code').inputValue(),code);
 assert.equal(await player.evaluate(()=>isSecureContext),false);
 await player.locator('#code').fill(code);await player.locator('#name').fill('HTTP');await player.locator('#join-form button').click();
 await player.waitForFunction(()=>document.getElementById('lobby-readiness').textContent==='Prêt à jouer');
 await host.locator('#start').click();
 for(let i=1;i<=3;i++){
   await player.waitForFunction(number=>document.getElementById('question-number').textContent==='Question '+number+' / 3',i);
   await player.locator('#choices input').first().check();await confirmSelectedAnswer(player);
   await player.waitForFunction(points=>document.getElementById('ranking').textContent.replace(/\s/g,'').includes(String(points)),i*1000);
   if(i<3){await host.locator('#show-ranking').click();await host.locator('#next').click();}
 }
 await player.reload();await player.locator('#game').waitFor({state:'visible'});
 await player.waitForFunction(()=>document.getElementById('ranking').textContent.replace(/\s/g,'').includes('3000'));
 // La collecte passe par ws, sans API de contexte sécurisé ni serveur d’archives.
 await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#lab-mode').check();await host.locator('#open-journal').click();await host.locator('#collect-logs').waitFor({state:'visible'});
 await host.waitForFunction(()=>!document.getElementById('collect-logs').disabled);
 await host.locator('#collect-logs').click();
 await host.waitForFunction(()=>document.getElementById('collection-status').textContent.includes('HTTP — reçu'),null,{timeout:30000});
 const downloadPromise=host.waitForEvent('download');await host.locator('#export-collection').click();
 const download=await downloadPromise,stream=await download.createReadStream();let text='';for await(const chunk of stream)text+=chunk.toString();
 const group=JSON.parse(text);assert.equal(group.schema,2);assert.equal(group.participants.length,1);
 assert.ok(group.participants[0].received&&group.participants[0].events.length>0);
 assert.ok(group.animateur.events.length>0);assert.ok(group.server.events.length>0);
 assert.ok(group.participants[0].events.some(event=>event.event==='session.restored'));
 assert.equal(/"token"|"password"|"correctOption"/.test(text),false);
 await mkdir('artifacts/local-http',{recursive:true});
 if(process.env.KUIKUIZ_TEST_REMOTE_ARCHIVE==='1'){
   assert.equal(await host.locator('#archive-collection').isVisible(),true);
   const sendArchive=async()=>{
     const responsePromise=host.waitForResponse(r=>r.url()===origin+'/api/collections/archive');
     await host.locator('#archive-collection').click();const response=await responsePromise;
     assert.equal(response.status(),201);return response.json();
   };
   const first=await sendArchive();assert.equal(first.received,1);assert.equal(first.total,1);
   await host.waitForFunction(()=>document.getElementById('archive-notice').textContent.includes('Collecte enregistrée sur le serveur'));
   const second=await sendArchive();assert.equal(second.name,first.name);assert.equal(second.duplicate,true);
   await writeFile('artifacts/local-http/remote-archive.json',JSON.stringify({at:new Date().toISOString(),origin,...second},null,2));
 }else assert.equal(await host.locator('#archive-collection').isHidden(),true);
 await mkdir('artifacts/local-http',{recursive:true});await writeFile('artifacts/local-http/collection.json',text);
 assert.deepEqual(external,[]);
 const report={at:new Date().toISOString(),origin,result:'PASS',scope:'Chrome PC HTTP : lien et SVG QR, préparation, trois questions, confirmations, 3000 points, recharge, collecte groupée et export JSON ; hôte '+(app?'Node local':'externe')+' ; scan caméra, Safari et coupure physique Internet non validés par cet outil.'};
 await mkdir('artifacts/local-http',{recursive:true});await writeFile('artifacts/local-http/browser.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser?.close();await app?.stop();await rm(dir,{recursive:true,force:true});}
