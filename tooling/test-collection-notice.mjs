/** Échec d’archivage : message persistant et visible dans le dialogue téléphone. */
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const directory=await mkdtemp(join(tmpdir(),'kuikuiz-notice-'));let browser;
const app=await createMockServer({filename:join(directory,'game.sqlite'),archiveDirectory:join(directory,'archives')});
try{
  app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  let socketLost=false;
  await page.routeWebSocket('**/socket',socket=>{if(socketLost)socket.close();else socket.connectToServer();});
  await page.addInitScript(()=>{
    const Native=window.WebSocket;
    window.WebSocket=class extends Native{constructor(...args){super(...args);window.testCollectionSocket=this;}};
  });
  await page.route('**/connection.json',async route=>{
    const response=await route.fetch();
    await route.fulfill({json:{...await response.json(),journalExport:true}});
  });
  await page.goto(origin+'/animateur');await page.locator('#create').click();await page.locator('#game').waitFor({state:'visible'});
  await page.locator('#diagnostics').evaluate(el=>el.open=true);await page.locator('#lab-mode').check();await page.locator('#open-journal').click();await page.waitForFunction(()=>!document.getElementById('collect-logs').disabled);
  await page.locator('#collect-logs').click();await page.waitForFunction(()=>!document.getElementById('archive-collection').disabled);
  assert.match(await page.locator('#archive-target').innerText(),/jeu\.ddns\.net via Internet/);
  const pendingArchive=Promise.withResolvers();
  await page.route('**/api/collections/archive',pendingArchive.resolve);
  const [,archiveRoute]=await Promise.all([
    page.waitForRequest('**/api/collections/archive'),
    pendingArchive.promise,
    page.locator('#archive-collection').click(),
  ]);
  assert.equal(await page.locator('#export-collection').isEnabled(),true);
  socketLost=true;await page.evaluate(()=>window.testCollectionSocket.close());
  await page.waitForFunction(()=>window.testCollectionSocket.readyState===WebSocket.CLOSED);
  await archiveRoute.fulfill({status:503,json:{error:'tls'}});
  await page.waitForFunction(()=>document.getElementById('archive-notice').dataset.status==='error');
  const message=await page.locator('#archive-notice').textContent();assert.match(message,/Envoi non confirmé/);
  assert.match(message,/connexion HTTPS/);
  assert.equal(await page.locator('#export-collection').isEnabled(),true);
  await page.waitForTimeout(2200); // Plusieurs publications d’état ne doivent pas effacer l’erreur.
  assert.equal(await page.locator('#archive-notice').textContent(),message);
  const box=await page.locator('#archive-notice').boundingBox();assert.ok(box&&box.y>=0&&box.y+box.height<=844);
  await page.locator('#close-journal').click();await page.locator('#open-journal').click();
  assert.equal(await page.locator('#archive-notice').textContent(),message);
  await mkdir('artifacts/local-http',{recursive:true});await page.screenshot({path:'artifacts/local-http/archive-failure-mobile.png'});
  await page.route('**/api/collections/export',async route=>{
    const request=route.request(),headers=request.headers(),data=request.postDataJSON();
    assert.match(headers.authorization,/^Bearer [a-f0-9]{48}$/);
    assert.equal(data.collectionId,archiveRoute.request().postDataJSON().collectionId);
    await route.fulfill({json:{schema:2,roomId:headers['x-kuikuiz-room'],collectionId:data.collectionId,animateur:data.animateur,participants:[{received:true,name:'Joueur test',events:[]},{received:false,name:'Absent',events:[]}]}});
  });
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#export-collection').click()]);
  const backup=JSON.parse(await readFile(await download.path(),'utf8'));
  assert.equal(backup.schema,2);assert.ok(backup.animateur.events.length>0);
  assert.deepEqual(backup.participants.map(player=>player.received),[true,false]);
  console.log('PASS : échec HTTPS et coupure du WebSocket simulés, collecte sauvegardée en JSON par HTTP local.');
}finally{await browser?.close();await app.stop();await rm(directory,{recursive:true,force:true});}
