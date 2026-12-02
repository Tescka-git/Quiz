/** Recette navigateur du choix d’hôte ; le pont Android est simulé, pas exécuté ici. */
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
import {androidLaunchUrl} from '../apps/web/mock/hosting.js';

const handoff=new URL(androidLaunchUrl({mode:'buzzer',quiz:'music2',laboratory:true,trial:{label:'Famille & amis',scenario:'x'.repeat(200),network:'Point d’accès de l’animateur'}}));
assert.equal(handoff.protocol,'kuikuiz:');assert.equal(handoff.hostname,'host');
assert.equal(handoff.searchParams.get('label'),'Famille & amis');assert.equal(handoff.searchParams.get('scenario').length,120);
assert.equal(new URL(androidLaunchUrl({mode:'bad',quiz:'https://example.test',laboratory:false,trial:{label:'private'}})).search,'?mode=quiz&quiz=classic');
const dir=await mkdtemp(join(tmpdir(),'kuikuiz-hosting-'));let browser;
const app=await createMockServer({filename:join(dir,'game.sqlite')});
try{
  app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));let creations=0;
  page.on('request',r=>{if(r.method()==='POST'&&new URL(r.url()).pathname==='/api/rooms')creations++;});
  await page.goto(origin+'/animateur?new=1');await page.locator('#hosting-mode:enabled').waitFor();
  assert.equal(await page.locator('#hosting-mode').inputValue(),'server');
  await page.locator('#hosting-mode').selectOption('local');await page.locator('#quiz-theme').selectOption('music2');await page.locator('#create').click();
  await page.locator('#error').filter({hasText:'Ouvrez Kuikuiz'}).waitFor();assert.equal(creations,0,'Aucune salle sur Node au choix Local');
  await page.locator('#hosting-mode').selectOption('server');await page.locator('#create').click();await page.locator('#game').waitFor({state:'visible'});
  assert.equal(creations,1);assert.equal(await page.locator('#lobby-title').textContent(),'Musique — encore un tour');
  assert.equal(new URL(await page.locator('#join-address').getAttribute('href')).origin,origin);

  // Simulation limitée aux métadonnées Android : API/SQLite réels restent ceux du serveur Node de test.
  const localContext=await browser.newContext({serviceWorkers:'block'}),local=await localContext.newPage();local.on('pageerror',e=>errors.push(e.message));
  await local.route('**/connection.json',async route=>{
    const response=await route.fetch(),config=await response.json();config.hostPlatform='Android';
    await route.fulfill({response,json:config});
  });
  await local.goto(origin+'/animateur?new=1&mode=quiz&quiz=music2&laboratory=1&label=Famille');
  await local.locator('#hosting-mode:enabled').waitFor();assert.equal(await local.locator('#hosting-mode').inputValue(),'local');
  assert.equal(await local.locator('#hosting-mode option[value="server"]').isDisabled(),true);
  assert.equal(await local.locator('#quiz-theme').inputValue(),'music2');assert.equal(await local.locator('#setup-trial-label').inputValue(),'Famille');
  assert.equal(await local.locator('#lab-mode').isChecked(),true);
  assert.ok(!local.url().includes('label='),'Métadonnées retirées de l’URL après reprise');
  await local.locator('#create').click();await local.locator('#game').waitFor({state:'visible'});
  const link=await local.locator('#join-address').getAttribute('href');assert.equal(new URL(link).origin,origin);
  assert.equal(await local.locator('#join-qr').getAttribute('href'),link);assert.equal(await local.locator('#join-qr svg').count(),1);
  assert.deepEqual(errors,[]);
  console.log('PASS : choix Serveur/Local, aucune création distante lors du transfert, reprise du quiz/laboratoire et QR de l’origine locale simulée. Pont Android physique restant à recetter.');
}finally{await browser?.close();await app.stop();await rm(dir,{recursive:true,force:true});}
