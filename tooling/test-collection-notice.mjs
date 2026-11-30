/** Échec d’archivage : message persistant et visible dans le dialogue téléphone. */
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const directory=await mkdtemp(join(tmpdir(),'kuikuiz-notice-'));let browser;
const app=await createMockServer({filename:join(directory,'game.sqlite'),archiveDirectory:join(directory,'archives')});
try{
  app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(origin+'/animateur');await page.locator('#create').click();await page.locator('#game').waitFor({state:'visible'});
  await page.locator('#diagnostics').evaluate(el=>el.open=true);await page.locator('#lab-mode').check();await page.locator('#open-journal').click();await page.waitForFunction(()=>!document.getElementById('collect-logs').disabled);
  await page.locator('#collect-logs').click();await page.waitForFunction(()=>!document.getElementById('archive-collection').disabled);
  await page.route('**/api/collections/archive',route=>route.fulfill({status:503,body:'Unavailable'}));
  await page.locator('#archive-collection').click();
  await page.waitForFunction(()=>document.getElementById('archive-notice').dataset.status==='error');
  const message=await page.locator('#archive-notice').textContent();assert.match(message,/Envoi non confirmé/);
  await page.waitForTimeout(2200); // Plusieurs publications d’état ne doivent pas effacer l’erreur.
  assert.equal(await page.locator('#archive-notice').textContent(),message);
  const box=await page.locator('#archive-notice').boundingBox();assert.ok(box&&box.y>=0&&box.y+box.height<=844);
  await page.locator('#close-journal').click();await page.locator('#open-journal').click();
  assert.equal(await page.locator('#archive-notice').textContent(),message);
  await mkdir('artifacts/local-http',{recursive:true});await page.screenshot({path:'artifacts/local-http/archive-failure-mobile.png'});
  console.log('PASS : échec simulé, message visible, persistant après les états réseau et réouverture du journal.');
}finally{await browser?.close();await app.stop();await rm(directory,{recursive:true,force:true});}
