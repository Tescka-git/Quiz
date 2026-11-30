/** Synchronisation laboratoire, effacement global consenti et expiration des accès locaux. */
import {disableTestLaboratory} from './browser-test-laboratory.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const directory=await mkdtemp(join(tmpdir(),'kuikuiz-cleanup-'));let browser;
const app=process.env.KUIKUIZ_ORIGIN?null:await createMockServer({filename:join(directory,'game.sqlite')});
try{
  if(app){app.server.listen(0,'127.0.0.1');await once(app.server,'listening');}const origin=process.env.KUIKUIZ_ORIGIN||`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const hostContext=await browser.newContext(),host=await hostContext.newPage(),player=await(await browser.newContext()).newPage();
  host.on('dialog',dialog=>dialog.accept());
  await host.goto(origin+'/animateur');await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#lab-mode').check();await host.locator('#diagnostics').evaluate(el=>el.open=false);
  await host.locator('#create').click();await host.locator('#game').waitFor({state:'visible'});const code=await host.locator('#room-code').textContent();
  await player.goto(origin+'/joueur?code='+code);await player.locator('#name').fill('Joueur');await player.locator('#join-form button').click();
  await player.waitForFunction(()=>document.getElementById('lab-mode').checked);
  assert.equal(await player.locator('#lab-mode').isDisabled(),true);assert.equal(await player.locator('#update-interface').isDisabled(),false);
  await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#lab-mode').uncheck();
  await player.waitForFunction(()=>!document.getElementById('lab-mode').checked);assert.equal(await player.locator('#update-interface').isDisabled(),true);
  await host.locator('#lab-mode').check();await player.waitForFunction(()=>document.getElementById('lab-mode').checked);
  const access=await host.evaluate(()=>JSON.parse(localStorage.getItem('kuikuiz.mock.host')));
  for(const page of [host,player])await page.evaluate(async roomId=>{const {journal}=await import('/diagnostic.js');journal.record('test.before-clear',{roomId});journal.record('test.other-room',{roomId:'another-room'});journal.record('test.general');journal.flush();},access.roomId);
  await host.locator('#open-journal').click();await host.locator('#collect-logs').click();
  await host.waitForFunction(()=>document.getElementById('collection-status').textContent.includes('Joueur — reçu'));
  await host.locator('#clear-room-journals').click();
  await host.waitForFunction(()=>document.getElementById('cleanup-status').textContent.includes('Animateur : effacé')&&document.getElementById('cleanup-status').textContent.includes('Joueur : effacé'));
  for(const page of [host,player]){
    const events=await page.evaluate(async()=>{const {journal}=await import('/diagnostic.js');return journal.reports().flatMap(r=>r.events);});
    assert.ok(!events.some(e=>e.event==='test.before-clear'));assert.ok(!events.some(e=>e.event==='test.other-room'));assert.ok(!events.some(e=>e.event==='test.general'));
  }
  await host.reload();await host.locator('#game').waitFor({state:'visible'});
  await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#open-journal').click();
  const download=host.waitForEvent('download');await host.locator('#export-collection').click();const stream=await(await download).createReadStream();let body='';for await(const chunk of stream)body+=chunk.toString();
  const collected=JSON.parse(body);assert.ok(collected.participants[0].events.some(e=>e.event==='test.before-clear'));
  assert.ok(collected.animateur.events.some(e=>e.event==='test.before-clear'));
  const other=await hostContext.newPage();await other.goto(origin+'/joueur?new=1');
  await other.evaluate(async()=>{const {journal}=await import('/diagnostic.js');journal.record('test.other-tab');journal.flush();});
  await host.locator('#clear-local-journal').click();
  await other.waitForFunction(async()=>!(await import('/diagnostic.js')).journal.reports().flatMap(r=>r.events).some(e=>e.event==='test.other-tab'));
  assert.ok(await host.evaluate(()=>localStorage.getItem('kuikuiz.mock.host')));
  await host.evaluate(value=>localStorage.setItem('kuikuiz.mock.host',JSON.stringify({...value,lastUsedAt:Date.now()-24*60*60*1000})),access);
  await host.goto(origin+'/');assert.equal(await host.locator('#saved-games').isHidden(),true);
  await host.goto(origin+'/animateur');await host.locator('#setup').waitFor({state:'visible'});assert.equal(await host.locator('#game').isHidden(),true);
  await host.evaluate(value=>localStorage.setItem('kuikuiz.mock.host',JSON.stringify({...value,lastUsedAt:Date.now()})),access);
  await host.goto(origin+'/');await host.getByRole('button',{name:'Oublier l’accès animateur',exact:true}).click();
  assert.equal(await host.evaluate(()=>localStorage.getItem('kuikuiz.mock.host')),null);assert.equal(await host.locator('#saved-games').isHidden(),true);
  await disableTestLaboratory(host,access);
  console.log('PASS : laboratoire synchronisé, effacement global confirmé, collecte conservée, nettoyage local inter-onglets et accès expirés/oubliés.');
}finally{await browser?.close();await app?.stop();await rm(directory,{recursive:true,force:true});}
