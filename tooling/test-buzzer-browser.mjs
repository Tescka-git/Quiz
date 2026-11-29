/** Recette PC du buzzer intégré : mêmes salles, tactile, réarmement et reprise navigateur. */
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import {buildEngine} from './engine-build.mjs';
import {buildBuzzer} from './buzzer-build.mjs';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
await buildEngine();await buildBuzzer();
const directory=await mkdtemp(join(tmpdir(),'kuikuiz-buzzer-'));let app,browser;
try{
  app=await createMockServer({filename:join(directory,'game.sqlite')});app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true});
  const errors=[],contexts=await Promise.all([1,2,3].map(()=>browser.newContext({viewport:{width:390,height:844}}))),[host,a,b]=await Promise.all(contexts.map(c=>c.newPage()));
  for(const page of [host,a,b])page.on('pageerror',error=>errors.push(error.message));
  await host.goto(origin+'/animateur');await host.locator('#room-mode').selectOption('buzzer');await host.locator('#create').click();await host.locator('#room-code').waitFor({state:'visible'});const code=await host.locator('#room-code').innerText();
  for(const [page,name] of [[a,'Camille'],[b,'Alex']]){await page.goto(origin+'/joueur');await page.locator('#code').fill(code);await page.locator('#name').fill(name);await page.locator('#join-form button').click();await page.locator('#game').waitFor({state:'visible'});}
  await host.waitForFunction(()=>!document.getElementById('start').disabled);await host.locator('#start').click();await a.waitForFunction(()=>!document.getElementById('buzz').disabled);
  assert.equal(await host.locator('#ranking-panel').isHidden(),true);assert.equal(await a.locator('#question-content').isHidden(),true);
  await Promise.all([a.locator('#buzz').click(),b.locator('#buzz').click()]);await host.waitForFunction(()=>document.getElementById('buzzer-order').children.length===2);
  assert.equal(await a.locator('#buzz').isDisabled(),true);assert.equal(await b.locator('#buzz').isDisabled(),true);
  const order=await host.locator('#buzzer-order').innerText();assert.match(order,/Camille/);assert.match(order,/Alex/);
  const playerBounds=await a.locator('#buzz').boundingBox();assert.ok(playerBounds&&playerBounds.y+playerBounds.height<=844);assert.ok(playerBounds.width>=120);
  await a.reload();await a.waitForFunction(()=>document.getElementById('buzzer-hint').textContent.includes('Buzz enregistré'));
  await host.waitForFunction(()=>!document.getElementById('buzzer-arm').disabled);await host.locator('#buzzer-arm').click();await a.waitForFunction(()=>document.getElementById('buzzer-round').textContent==='Séquence 2'&&!document.getElementById('buzz').disabled);
  await a.locator('#buzz').click();await a.waitForFunction(()=>document.getElementById('buzzer-hint').textContent.includes('Buzz enregistré'));
  await contexts[1].setOffline(true);await contexts[1].setOffline(false);await a.waitForFunction(()=>document.getElementById('connection').dataset.state==='connected');
  assert.match(await a.locator('#buzzer-hint').innerText(),/Buzz enregistré/);
  await host.waitForFunction(()=>!document.getElementById('buzzer-arm').disabled);assert.equal(await host.locator('#buzzer-round').innerText(),'Séquence 2');
  await mkdir('artifacts/mock-preview',{recursive:true});await a.screenshot({path:'artifacts/mock-preview/buzzer-joueur-mobile.png'});await host.screenshot({path:'artifacts/mock-preview/buzzer-animateur-mobile.png'});
  assert.deepEqual(errors,[]);await writeFile('artifacts/mock-preview/buzzer-browser-report.json',JSON.stringify({date:new Date().toISOString(),result:'PASS',scope:'Chrome PC, profils mobiles simulés',order,checks:['Salle partagée et préparation','Deux buzz rapprochés, un par joueur','Réarmement manuel','Recharge sans perdre le buzz','Cible tactile visible'],limits:['Pas de recette tactile Android/iPhone','Coupure très brève simulée, délai de reconnexion non mesuré']},null,2));
  console.log('PASS : Buzzer intégré, deux joueurs, ordre, réarmement, recharge et interface mobile.');
}finally{
  if(browser)await browser.close();if(app)await app.stop();const target=resolve(directory);assert.ok(target.startsWith(resolve(tmpdir())+'\\kuikuiz-buzzer-')||target.startsWith(resolve(tmpdir())+'/kuikuiz-buzzer-'));await rm(target,{recursive:true,force:true});
}
