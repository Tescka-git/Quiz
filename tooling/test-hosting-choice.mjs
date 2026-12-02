/** Recette de l’interface après sélection native ; métadonnées Android simulées. */
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const dir=await mkdtemp(join(tmpdir(),'kuikuiz-hosting-'));let browser;
const app=await createMockServer({filename:join(dir,'game.sqlite')});
try{
  app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));let creations=0;
  page.on('request',r=>{if(r.method()==='POST'&&new URL(r.url()).pathname==='/api/rooms')creations++;});
  await page.goto(origin+'/animateur?new=1&quiz=music2&local=1&laboratory=1');await page.locator('#create:enabled').waitFor();
  assert.equal(await page.locator('#hosting-mode').count(),0,'Le choix du mode appartient à l’application');
  assert.equal(await page.locator('#lab-mode').isChecked(),false,'Un paramètre local ne transforme pas Node en Android');
  assert.equal(creations,0,'La sélection native ne crée pas implicitement de salle');
  await page.locator('#create').click();await page.locator('#game').waitFor({state:'visible'});
  assert.equal(creations,1);assert.equal(await page.locator('#lobby-title').textContent(),'Musique — encore un tour');
  assert.equal(new URL(await page.locator('#join-address').getAttribute('href')).origin,origin);

  // Simulation limitée aux métadonnées Android : API/SQLite réels restent ceux du serveur Node de test.
  const localContext=await browser.newContext({serviceWorkers:'block'}),local=await localContext.newPage();local.on('pageerror',e=>errors.push(e.message));
  await local.route('**/connection.json',async route=>{
    const response=await route.fetch(),config=await response.json();config.hostPlatform='Android';
    await route.fulfill({response,json:config});
  });
  await local.goto(origin+'/animateur?new=1&mode=quiz&quiz=music2&laboratory=1&label=Famille');
  await local.locator('#create:enabled').waitFor();
  assert.equal(await local.locator('#hosting-mode').count(),0);
  assert.equal(await local.locator('#quiz-theme').inputValue(),'music2');assert.equal(await local.locator('#setup-trial-label').inputValue(),'Famille');
  assert.equal(await local.locator('#lab-mode').isChecked(),true);
  assert.ok(!local.url().includes('label='),'Métadonnées retirées de l’URL après reprise');
  await local.locator('#create').click();await local.locator('#game').waitFor({state:'visible'});
  const link=await local.locator('#join-address').getAttribute('href');assert.equal(new URL(link).origin,origin);
  assert.equal(await local.locator('#join-qr').getAttribute('href'),link);assert.equal(await local.locator('#join-qr svg').count(),1);
  const unavailable=await context.newPage();
  await unavailable.route('**/connection.json',route=>route.fulfill({status:503,body:'indisponible'}));
  await unavailable.goto(origin+'/animateur?new=1');await unavailable.locator('#error').filter({hasText:'Impossible de vérifier'}).waitFor();
  assert.equal(await unavailable.locator('#create').isDisabled(),true,'Aucune création sur un hôte non vérifié');
  assert.deepEqual(errors,[]);
  console.log('PASS : choix absent de la page web, création explicite sur l’hôte ouvert, paramètres natifs conservés, QR de l’origine locale simulée et échec fermé si hôte indisponible.');
}finally{await browser?.close();await app.stop();await rm(dir,{recursive:true,force:true});}
