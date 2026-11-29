/** Vérifie que les événements réseau/cycle de page survivent au filtrage de la collecte. */
import {chromium} from 'playwright-core';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const dir=await mkdtemp(join(tmpdir(),'kuikuiz-connection-log-'));
const app=await createMockServer({filename:join(dir,'game.sqlite')});let browser;
try{
  const access=app.rooms.create();app.server.listen(0,'127.0.0.1');await once(app.server,'listening');
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const context=await browser.newContext({serviceWorkers:'block'});
  await context.addInitScript(()=>{const Native=window.WebSocket;window.WebSocket=class extends Native{constructor(...args){super(...args);window.testSocket=this;}};});
  const page=await context.newPage();await page.goto(`http://127.0.0.1:${app.server.address().port}/joueur?new=1`);
  await page.locator('#code').fill(access.code);await page.locator('#name').fill('Réseau');await page.locator('#join-form button').click();
  await page.locator('#game').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('connection').textContent.includes('Connecté'));
  await context.setOffline(true);await page.evaluate(()=>window.testSocket.close(1000));
  await page.waitForFunction(async()=>{const {journal}=await import('/diagnostic.js');return journal.snapshot().events.some(e=>e.event==='connection.closed');});
  await context.setOffline(false);await page.waitForFunction(async()=>{const {journal}=await import('/diagnostic.js');return journal.snapshot().events.some(e=>e.event==='connection.restored');});
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.reload();await page.locator('#game').waitFor({state:'visible'});
  const packed=await page.evaluate(async roomId=>{const {journal}=await import('/diagnostic.js');return globalThis.KuikuizLogs.pack(journal.reports(),roomId);},access.roomId);
  const names=packed.events.map(e=>e.event);
  for(const name of ['network.offline','network.online','connection.closed','connection.opened','connection.identified','connection.restored','page.visibility','session.restored'])assert.ok(names.includes(name),name);
  assert.ok(packed.events.every(e=>e.details.roomId===access.roomId&&Number.isFinite(e.at)&&Number.isFinite(e.elapsedMs)));
  assert.equal(packed.events.find(e=>e.event==='connection.closed').details.closeCode,1000);
  assert.ok(packed.events.find(e=>e.event==='connection.restored').details.durationMs>=0);
  assert.ok(['hidden','visible'].includes(packed.events.find(e=>e.event==='page.visibility').details.visibility));
  console.log('PASS : coupure/retour, réidentification, restauration et visibilité horodatés présents dans la collecte filtrée.');
}finally{await browser?.close();await app.stop();await rm(dir,{recursive:true,force:true});}
