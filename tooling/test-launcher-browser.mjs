/** Parcours du lanceur : choix transmis, création unique, reprise et échec récupérable. */
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const directory=await mkdtemp(join(tmpdir(),'kuikuiz-launcher-'));
const live=process.env.KUIKUIZ_ORIGIN,app=live?null:await createMockServer({filename:join(directory,'game.sqlite')});let browser;
try{
  if(app){app.server.listen(0,'127.0.0.1');await once(app.server,'listening');}
  const origin=live||`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  let requests=0,fail=false;
  await page.route('**/api/rooms?*',async route=>{
    requests++;
    if(fail)return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'storage-failed'})});
    return route.continue();
  });
  await page.goto(origin+'/animateur?new=1&launch=1&mode=quiz&quiz=music2&laboratory=1&label=Essai%20lanceur&scenario=Reprise&network=Point%20d%E2%80%99acc%C3%A8s%20de%20l%E2%80%99animateur');
  await page.locator('#game').waitFor({state:'visible'});
  assert.equal(await page.locator('#quiz-theme').inputValue(),'music2');
  await page.waitForFunction(()=>document.getElementById('trial-summary').textContent.includes('Essai lanceur'));
  const code=await page.locator('#room-code').textContent();assert.equal(requests,1);
  assert.equal(new URL(page.url()).searchParams.has('launch'),false);
  await page.reload();await page.locator('#game').waitFor({state:'visible'});
  assert.equal(await page.locator('#room-code').textContent(),code);assert.equal(requests,1);
  const participant=await browser.newPage();
  await participant.goto(origin+'/joueur?code='+code);await participant.locator('#name').fill('Reprise');await participant.locator('#join-form button').click();
  await page.waitForFunction(()=>!document.getElementById('start').disabled);await page.locator('#start').click();
  await page.locator('#pause').click();await page.locator('#resume').waitFor({state:'visible'});
  // La reprise l’emporte sur des paramètres de création et ne modifie pas le laboratoire existant.
  await page.goto(origin+'/animateur?resume=1&new=1&launch=1&mode=buzzer&quiz=classic&laboratory=0');
  await page.locator('#game').waitFor({state:'visible'});
  assert.equal(await page.locator('#room-code').textContent(),code);assert.equal(requests,1);
  await page.locator('#resume').waitFor({state:'visible'}); // Retrouver l’accès ne relance pas le chronomètre.
  assert.equal(await page.locator('#lab-mode').isChecked(),true);
  assert.equal(new URL(page.url()).searchParams.has('resume'),false);
  const missing=await browser.newPage();
  missing.on('request',request=>{if(request.method()==='POST'&&request.url().includes('/api/rooms'))requests++;});
  await missing.goto(origin+'/animateur?resume=1');
  await missing.waitForFunction(()=>document.getElementById('error').textContent.includes('Aucun accès animateur retrouvé'));
  assert.equal(requests,1);assert.equal(await missing.locator('#create').isVisible(),true);await missing.close();
  // Le lanceur peut désactiver une préférence labo conservée sur cette origine.
  if(live)await new Promise(resolve=>setTimeout(resolve,2100)); // Respecter la limite publique de création.
  await page.goto(origin+'/animateur?new=1&launch=1&mode=buzzer&quiz=classic&laboratory=0');
  await page.locator('#game').waitFor({state:'visible'});
  assert.equal(await page.locator('#room-mode').inputValue(),'buzzer');assert.equal(await page.locator('#lab-mode').isChecked(),false);assert.equal(requests,2);
  if(live)await new Promise(resolve=>setTimeout(resolve,2100));
  fail=true;
  await page.goto(origin+'/animateur?new=1&launch=1&mode=quiz&quiz=classic');
  await page.locator('#setup').waitFor({state:'visible'});
  await page.waitForFunction(()=>!document.getElementById('create').disabled);
  assert.equal(requests,3);assert.equal(await page.locator('#restoring').isVisible(),false);
  await page.reload();await page.locator('#create').waitFor({state:'visible'});assert.equal(requests,3);
  fail=false;await page.locator('#create').click();await page.locator('#game').waitFor({state:'visible'});assert.equal(requests,4);
  assert.deepEqual(errors,[]);
  console.log('PASS : choix conservés, création directe, reprise de la même salle sans création ni modification du laboratoire, accès absent explicite et échec récupérable.');
}finally{await browser?.close();await app?.stop();await rm(directory,{recursive:true,force:true});}
