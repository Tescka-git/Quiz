/** Quiz familial et préparation laboratoire, avec trois joueurs Chrome simulés. */
import {disableTestLaboratory} from './browser-test-laboratory.mjs';
import {confirmSelectedAnswer} from './browser-test-answer.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const secondQuiz=process.env.KUIKUIZ_TEST_QUIZ==='music2';
const answers=secondQuiz?[1,3,2,0,1]:[2,1,0,3,2,1,0,3,2,1];
const directory=await mkdtemp(join(tmpdir(),'kuikuiz-family-'));let browser;
const app=process.env.KUIKUIZ_ORIGIN?null:await createMockServer({filename:join(directory,'game.sqlite')});
try{
  if(app){app.server.listen(0,'127.0.0.1');await once(app.server,'listening');}
  const origin=process.env.KUIKUIZ_ORIGIN||`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const context=await browser.newContext({viewport:{width:390,height:844}}),host=await context.newPage();
  const errors=[];host.on('pageerror',error=>errors.push(error.message));
  await host.goto(origin+'/animateur?new=1');
  assert.equal(await host.locator('#update-interface').isDisabled(),true);assert.equal(await host.locator('#check-offline').isDisabled(),true);
  await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#lab-mode').check();
  assert.equal(await host.locator('#update-interface').isDisabled(),false);
  await host.locator('#diagnostics').evaluate(el=>el.open=false);
  await host.locator('#setup-trial-label').fill('Famille musique');await host.locator('#setup-trial-scenario').fill('Trois joueurs simulés');
  await host.locator('#setup-trial-network').selectOption({label:'Réseaux mixtes'});await host.locator('#quiz-theme').selectOption(secondQuiz?'music2':'music');
  await host.locator('#create').click();await host.locator('#game').waitFor({state:'visible'});
  await host.waitForFunction(()=>document.getElementById('trial-summary').textContent.includes('Famille musique'));
  assert.equal(await host.locator('#lobby-title').textContent(),secondQuiz?'Musique — encore un tour':'Musique — tous les âges');
  const code=await host.locator('#room-code').textContent(),players=[];
  const firstAccess=await host.evaluate(()=>JSON.parse(localStorage.getItem('kuikuiz.mock.host')));
  for(let i=1;i<=3;i++){
    const player=await(await browser.newContext({viewport:{width:390,height:844}})).newPage();player.on('pageerror',error=>errors.push(error.message));players.push(player);
    await player.goto(origin+'/joueur?code='+code);await player.locator('#name').fill('Famille'+i);await player.locator('#join-form button').click();
    await player.waitForFunction(()=>document.getElementById('lobby-readiness').textContent==='Prêt à jouer');
  }
  await host.waitForFunction(()=>!document.getElementById('start').disabled);await host.locator('#start').click();
  for(const [index,answer] of answers.entries()){
    for(const player of players){
      await player.waitForFunction(text=>document.getElementById('question-number').textContent===text,'Question '+(index+1)+' / '+answers.length);
      await player.locator('#choices input').nth(answer).check();
      await confirmSelectedAnswer(player);
    }
    await host.waitForFunction(points=>document.getElementById('ranking').textContent.replace(/\s/g,'').includes(String(points)),(index+1)*1000);
    if(index<answers.length-1){await host.locator('#show-ranking').click();await host.locator('#next').click();}
  }
  await players[0].reload();await players[0].waitForFunction(points=>document.getElementById('ranking').textContent.replace(/\s/g,'').includes(points),String(answers.length*1000));
  await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#open-journal').click();await host.locator('#collect-logs').click();
  await host.waitForFunction(()=>[1,2,3].every(n=>document.getElementById('collection-status').textContent.includes('Famille'+n+' — reçu')),null,{timeout:60000});
  const exportStarted=Date.now();const downloaded=host.waitForEvent('download',{timeout:120000});await host.locator('#export-collection').click();const stream=await(await downloaded).createReadStream();let text='';for await(const chunk of stream)text+=chunk.toString();
  console.log('Export groupé terminé en '+Math.round((Date.now()-exportStarted)/1000)+' s.');
  const group=JSON.parse(text);assert.equal(group.session.label,'Famille musique');assert.equal(group.session.network,'Réseaux mixtes');assert.equal(group.participants.length,3);assert.ok(group.participants.every(p=>p.received&&p.events.length>0));
  await mkdir('artifacts/family',{recursive:true});await writeFile('artifacts/family/collection.json',text);
  await host.locator('#close-journal').click();await host.goto(origin+'/animateur?new=1');
  assert.equal(await host.locator('#lab-mode').isChecked(),true);await host.locator('#setup-trial-label').fill('Deuxième essai');
  await host.locator('#create').click();await host.waitForFunction(()=>document.getElementById('trial-summary').textContent.includes('Deuxième essai'));
  await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#lab-mode').uncheck();
  assert.equal(await host.locator('#update-interface').isDisabled(),true);assert.equal(await host.locator('#check-offline').isDisabled(),true);
  await host.waitForFunction(()=>document.getElementById('lab-controls').hidden);
  assert.equal(await host.locator('#export-journal').isDisabled(),false);
  await disableTestLaboratory(host,firstAccess);
  assert.deepEqual(errors,[]);
  console.log('PASS : musique '+answers.length+' questions, trois joueurs à '+answers.length*1000+' points, reprise, collecte et nouvelle salle.');
}finally{await browser?.close();await app?.stop();await rm(directory,{recursive:true,force:true});}
