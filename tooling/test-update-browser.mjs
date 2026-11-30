/** Migration d’un ancien service worker sans effacer les accès locaux. */
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const dir=await mkdtemp(join(tmpdir(),'kuikuiz-update-'));let old=true,browser;
const app=await createMockServer({filename:join(dir,'game.sqlite'),assetReader:async path=>{
  const body=await readFile(path);
  if(old&&String(path).endsWith('/sw.js'))return Buffer.from(body.toString().replace('kuikuiz-mock-shell-v50','kuikuiz-mock-shell-v20').replace(/^self.addEventListener\('message'.*$/gm,''));
  return body;
}});
try{
  app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const page=await browser.newPage();await page.goto(origin);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  assert.ok((await page.evaluate(()=>caches.keys())).includes('kuikuiz-mock-shell-v20'));
  await page.evaluate(()=>localStorage.setItem('kuikuiz.mock.player','saved-access-marker'));
  await page.waitForFunction(()=>document.getElementById('expected-cache-version').textContent.includes('v50')&&document.getElementById('cache-version').textContent.includes('version non identifiée'));
  old=false;await page.goto(origin+'/mise-a-jour');
  await page.waitForURL(origin+'/',{timeout:70000});
  assert.equal(await page.evaluate(()=>localStorage.getItem('kuikuiz.mock.player')),'saved-access-marker');
  assert.deepEqual(await page.evaluate(()=>caches.keys()),['kuikuiz-mock-shell-v50']);
  await page.locator('#welcome').waitFor({state:'visible'});
  assert.equal(await page.evaluate(async()=>{const text=await(await fetch('/diagnostic.js')).text();return text.includes('0.39 (web50)');}),true);
  await page.locator('#diagnostics').evaluate(e=>e.open=true);
  await page.waitForFunction(()=>document.getElementById('interface-version').textContent==='Kuikuiz 0.39'&&document.getElementById('web-version').textContent.includes('web50')&&document.getElementById('expected-cache-version').textContent.includes('v50')&&document.getElementById('cache-version').textContent.includes('v50'));
  assert.equal(await page.locator('#update-interface').isDisabled(),true);
  await page.locator('#lab-mode').check();
  await page.getByRole('button',{name:'Mettre à jour l’interface',exact:true}).click();
  await page.waitForURL(origin+'/mise-a-jour?auto=1');
  await page.waitForURL(origin+'/',{timeout:70000});
  console.log('PASS : ancien cache v20 remplacé par v50 sur action explicite, accès local conservé.');
}finally{await browser?.close();await app.stop();await rm(dir,{recursive:true,force:true});}
