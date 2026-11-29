/** Sonde jouable HTTP sur IPv4 privée réelle, sans exception navigateur. */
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
 const code=await host.locator('#room-code').textContent();await player.goto(origin+'/joueur');
 assert.equal(await player.evaluate(()=>isSecureContext),false);
 await player.locator('#code').fill(code);await player.locator('#name').fill('HTTP');await player.locator('#join-form button').click();
 await player.waitForFunction(()=>document.getElementById('lobby-readiness').textContent==='Prêt à jouer');
 await host.locator('#start').click();
 for(let i=1;i<=3;i++){
   await player.waitForFunction(number=>document.getElementById('question-number').textContent==='Question '+number+' / 3',i);
   await player.locator('#choices input').first().check();
   await player.waitForFunction(points=>document.getElementById('ranking').textContent.replace(/\s/g,'').includes(String(points)),i*1000);
   if(i<3){await host.locator('#show-ranking').click();await host.locator('#next').click();}
 }
 await player.reload();await player.locator('#game').waitFor({state:'visible'});
 await player.waitForFunction(()=>document.getElementById('ranking').textContent.replace(/\s/g,'').includes('3000'));
 assert.deepEqual(external,[]);
 const report={at:new Date().toISOString(),origin,result:'PASS',scope:'Chrome PC HTTP : préparation, trois questions, confirmations, 3000 points, recharge ; hôte '+(app?'Node local':'externe')+' ; pas de validation Safari ni de coupure physique Internet par cet outil.'};
 await mkdir('artifacts/local-http',{recursive:true});await writeFile('artifacts/local-http/browser.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser?.close();await app?.stop();await rm(dir,{recursive:true,force:true});}
