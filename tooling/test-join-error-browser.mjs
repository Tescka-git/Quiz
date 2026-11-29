/** Refus d’un code inconnu distinct d’une panne réseau, puis nouvelle tentative possible. */
import {chromium} from 'playwright-core';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const dir=await mkdtemp(join(tmpdir(),'kuikuiz-join-error-'));
const app=await createMockServer({filename:join(dir,'game.sqlite')});let browser;
try{
  const access=app.rooms.create();app.server.listen(0,'127.0.0.1');await once(app.server,'listening');
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const page=await browser.newPage({serviceWorkers:'block'});await page.goto(`http://127.0.0.1:${app.server.address().port}/joueur?new=1`);
  await page.locator('#code').fill('0000');await page.locator('#name').fill('Essai');await page.locator('#join-form button').click();
  await page.waitForFunction(()=>document.getElementById('error').textContent.includes('Cette partie n’existe pas'));
  await page.waitForTimeout(4500);assert.equal(await page.locator('#error').isVisible(),true);
  assert.match(await page.locator('#error').textContent(),/Cette partie n’existe pas/);
  await page.route('**/connection.json',route=>route.abort());await page.locator('#join-form button').click();
  await page.waitForFunction(()=>document.getElementById('error').textContent&&!document.getElementById('error').textContent.includes('Cette partie n’existe pas'));
  await page.unroute('**/connection.json');await page.locator('#code').fill(access.code);await page.locator('#join-form button').click();
  await page.locator('#game').waitFor({state:'visible'});assert.equal(await page.locator('#room-code').textContent(),access.code);
  console.log('PASS : code inconnu explicite, refus conservé après fermeture, panne réseau distincte et nouvelle tentative réussie.');
}finally{await browser?.close();await app.stop();await rm(dir,{recursive:true,force:true});}
