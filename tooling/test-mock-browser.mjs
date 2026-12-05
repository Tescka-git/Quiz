import {confirmSelectedAnswer} from './browser-test-answer.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdtemp,rm,mkdir,writeFile,readFile,readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
import { once } from 'node:events';
import { buildEngine } from './engine-build.mjs';
import { createMockServer } from '../apps/server-node/mock-server.mjs';

await buildEngine();
let clockOffset=0;
const directory=await mkdtemp(join(tmpdir(),'kuikuiz-browser-'));
const app=process.env.KUIKUIZ_ORIGIN?null:await createMockServer({filename:join(directory,'game.sqlite'),archiveDirectory:join(directory,'archives'),clock:()=>performance.now()+clockOffset});
let browser;
try{
  if(app){app.server.listen(0,'127.0.0.1');await once(app.server,'listening');}
  const origin=process.env.KUIKUIZ_ORIGIN||`http://127.0.0.1:${app.server.address().port}`;
  const labTlsException=process.env.KUIKUIZ_LAB_IGNORE_HTTPS_ERRORS==='1';
  if(labTlsException&&!origin.startsWith('https:'))throw new Error('Exception de laboratoire réservée à une origine HTTPS explicite.');
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true});
  const hostContext=await browser.newContext({viewport:{width:1280,height:900},ignoreHTTPSErrors:labTlsException});
  const playerContext=await browser.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:labTlsException});
  const otherContext=await browser.newContext({viewport:{width:900,height:800},ignoreHTTPSErrors:labTlsException});
  await hostContext.addInitScript(()=>{const NativeWebSocket=window.WebSocket;window.WebSocket=class extends NativeWebSocket{constructor(...args){super(...args);window.testSocket=this;const descriptor=Object.getOwnPropertyDescriptor(NativeWebSocket.prototype,'onmessage');Object.defineProperty(this,'onmessage',{set(handler){descriptor.set.call(this,event=>{if(!window.dropIncomingMessages)handler(event);});}});}};});
  await playerContext.addInitScript(()=>{
    const NativeWebSocket=window.WebSocket;
    window.WebSocket=class extends NativeWebSocket {
      constructor(...args){super(...args);window.testSocket=this;}
      send(data){window.sentMessages??=[];try{window.sentMessages.push(JSON.parse(data));}catch{}return super.send(data);}
    };
  });
  const host=await hostContext.newPage(),player=await playerContext.newPage(),other=await otherContext.newPage();
  const errors=[];for(const page of [host,player,other])page.on('pageerror',e=>errors.push(e.message));
  const outsideRequests=[];
  for(const context of [hostContext,playerContext,otherContext])context.on('request',request=>{
    if(!request.url().startsWith(origin+'/'))outsideRequests.push(request.url());
  });
  await host.goto(origin+'/animateur');
  assert.equal(await host.locator('a.family-guide').count(),1);
  assert.equal(await host.locator('#diagnostics #host-guide').count(),1);
  if(process.env.KUIKUIZ_PUBLIC_TLS!=='1'||process.env.KUIKUIZ_PUBLIC_COLLECTION==='1'){
    await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#lab-mode').check();await host.locator('#diagnostics').evaluate(el=>el.open=false);
    await host.locator('#setup-trial-label').fill('Essai navigateur');await host.locator('#setup-trial-scenario').fill('Collecte après quiz');await host.locator('#setup-trial-network').selectOption({label:'Wi-Fi local du serveur'});
  }
  await host.getByRole('button',{name:'Créer une partie',exact:true}).click();
  await host.locator('#room-code').waitFor({state:'visible'});const code=await host.locator('#room-code').innerText();
  if(app)assert.equal(await host.locator('#join-help').isVisible(),false);
  if(app)assert.equal(await host.locator('#join-help').isVisible(),false);
  assert.match(code,process.env.KUIKUIZ_PUBLIC_TLS==='1'?/^[0-9]{6}$/:/^[0-9]{4}$/);
  let missingPreparation=true;
  await playerContext.route('**/media/preparation.svg',route=>missingPreparation?route.fulfill({status:404,body:'missing'}):route.continue());
  for(const [page,name] of [[player,'Camille'],[other,'Alex']]){
    await page.goto(origin+'/joueur');await page.locator('#code').fill(code);await page.locator('#name').fill(name);
    await page.getByRole('button',{name:'Rejoindre la salle'}).click();await page.locator('#game').waitFor({state:'visible'});
  }
  await host.waitForFunction(()=>document.getElementById('participant-count').textContent==='(2)');
  await player.waitForFunction(()=>document.getElementById('preparation-state').textContent.includes('incomplète'));
  assert.equal(await host.locator('#start').isDisabled(),true);
  assert.equal(await player.locator('#lobby-instruction').isHidden(),true);
  assert.equal(await player.evaluate(async()=>{const {journal}=await import('/diagnostic.js');return journal.snapshot().events.some(event=>event.event==='preparation.failed');}),true);
  await host.evaluate(()=>window.testSocket.send(JSON.stringify({v:1,type:'start'})));
  await host.waitForFunction(()=>document.getElementById('error').textContent.includes('préparation'));
  missingPreparation=false;await player.locator('#prepare-resources').click();
  await player.waitForFunction(()=>document.getElementById('preparation-state').textContent.includes('prêt'));
  assert.equal(await player.locator('#preparation-image').count(),0);
  assert.equal(await player.locator('#lobby-readiness').textContent(),'Prêt à jouer');
  assert.equal(await player.locator('#lobby-instruction').isVisible(),true);
  assert.ok(await player.locator('#lobby-readiness').evaluate(e=>parseFloat(getComputedStyle(e).fontSize))>=22);
  assert.equal(await host.locator('#lobby-readiness').textContent(),'Prêt à accueillir les joueurs');
  assert.match(await host.locator('#players-summary').innerText(),/Tous les joueurs sont connectés/);
  await player.evaluate(async()=>{for(const name of await caches.keys())if(name.startsWith('kuikuiz-session-resources-'))await (await caches.open(name)).delete('/media/preparation.svg');});
  missingPreparation=true;
  await host.getByRole('button',{name:'Lancer la question'}).click();
  await player.waitForFunction(()=>document.getElementById('preparation-state').textContent.includes('incomplète'));
  assert.equal(await host.locator('#question-content').isHidden(),true);
  assert.equal(await host.locator('#start').isDisabled(),true);
  missingPreparation=false;await player.locator('#prepare-resources').click();
  for(const page of [host,player]){
    for(const viewport of [{width:390,height:844},{width:320,height:640}]){
      await page.setViewportSize(viewport);
      const fit=await page.evaluate(()=>{
        const rect=id=>document.getElementById(id).getBoundingClientRect();
        return {overflow:document.documentElement.scrollWidth>innerWidth,choices:rect('choices').bottom,limit:rect('play').bottom,dock:rect('host-dock').bottom};
      });
      assert.equal(fit.overflow,false);assert.ok(fit.choices<=fit.limit+1,JSON.stringify(fit));
      if(page===host)assert.ok(fit.dock<=viewport.height,JSON.stringify(fit));
    }
  }
  await host.setViewportSize({width:1280,height:900});await player.setViewportSize({width:390,height:844});
  await player.locator('#question-title').waitFor({state:'visible'});
  assert.equal(await player.locator('#answer-count').isHidden(),true);
  assert.equal(await host.locator('#answer-count').isVisible(),true);
  assert.equal(await player.locator('#results').isHidden(),true);
  const beforePause=await player.locator('#choices').boundingBox();
  await host.getByRole('button',{name:'Mettre en pause'}).click();
  await player.locator('#phase-title[data-active="true"]').waitFor({state:'visible'});
  assert.equal(await player.locator('#phase-title').innerText(),'Jeu en pause');
  for(const page of [host,player]){
    assert.equal(await page.locator('#question-body').evaluate(el=>el.inert&&getComputedStyle(el).filter==='blur(6px)'),true);
    assert.equal(await page.locator('#phase-title').evaluate(el=>{
      const style=getComputedStyle(el);
      return style.backgroundColor==='rgb(255, 240, 205)'&&style.fontSize===getComputedStyle(document.getElementById('timer')).fontSize;
    }),true);
  }
  assert.deepEqual(await player.locator('#choices').boundingBox(),beforePause);
  assert.equal(await player.locator('#choices input').first().isDisabled(),true);
  if(app){
    const guestContext=await browser.newContext();
    try {
      const guest=await guestContext.newPage();
      await guest.goto(origin+'/joueur');await guest.locator('#name').fill('Invité');
      for(const [roomCode,expected] of [['9'.repeat(code.length)===code?'8'.repeat(code.length):'9'.repeat(code.length),'Cette partie n’existe pas'],[code,'La partie a déjà commencé']]){
        await guest.locator('#code').fill(roomCode);
        await guest.getByRole('button',{name:'Rejoindre la salle'}).click();
        const notice=guest.locator('#error');
        await notice.waitFor({state:'visible'});
        assert.ok((await notice.innerText()).includes(expected));
        await notice.waitFor({state:'hidden',timeout:6500});
      }
    } finally {await guestContext.close();}
  }
  await host.getByRole('button',{name:'Reprendre',exact:true}).click();
  await player.locator('#game[data-phase="open"]').waitFor();
  assert.equal(await player.locator('#question-body').evaluate(el=>el.inert),false);
  await mkdir('artifacts/mock-preview',{recursive:true});
  await host.screenshot({path:'artifacts/mock-preview/animateur-question.png',fullPage:true});
  if(app){
    const confirm=player.getByRole('button',{name:'Valider ma réponse',exact:true});
    assert.equal(await confirm.isDisabled(),true);
    await player.getByRole('radio',{name:'Vénus',exact:true}).check();
    assert.equal(await confirm.isEnabled(),true);
    assert.equal(await player.evaluate(()=>window.sentMessages.some(m=>m.type==='answer')),false);
  }
  await player.getByRole('radio',{name:'Mars',exact:true}).check();
  await confirmSelectedAnswer(player);
  await player.waitForFunction(()=>document.getElementById('receipt').textContent==='Réponse confirmée et enregistrée.');
  assert.equal(await player.locator('#question-kind').innerText(),'Réponse envoyée');
  await player.reload();await player.waitForFunction(()=>document.getElementById('receipt').textContent==='Réponse confirmée et enregistrée.');
  assert.equal(await player.locator('#answer-count').isHidden(),true);
  assert.equal(await player.getByRole('radio',{name:'Mars',exact:true}).isChecked(),true);
  assert.equal(await player.getByRole('radio',{name:'Mars',exact:true}).isDisabled(),true);
  await other.getByRole('radio',{name:'Vénus',exact:true}).check();
  await confirmSelectedAnswer(other);
  await host.waitForFunction(()=>document.getElementById('answer-count').textContent==='2 / 2 réponses confirmées');
  await host.locator('#show-ranking').waitFor({state:'visible',timeout:2000});
  assert.equal(await player.locator('#results').isHidden(),true);
  await player.locator('#results').waitFor({state:'visible'});
  assert.equal(await player.locator('#ranking tr').count(),2);
  assert.match(await player.locator('#ranking tr').first().innerText(),/Camille/);
  assert.match(await player.locator('.choice.correct').first().innerText(),/Mars/);
  assert.equal(await player.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await player.screenshot({path:'artifacts/mock-preview/joueur-resultats.png',fullPage:true});
  for(const [number,choice] of [[2,'Pacifique'],[3,'Six']]){
    await host.getByRole('button',{name:'Question suivante',exact:true}).click();
    await player.waitForFunction(n=>document.getElementById('question-number').textContent===`Question ${n} / 3`,number);
    assert.equal(await player.locator('#results').isHidden(),true);
    await player.getByRole('radio',{name:choice,exact:true}).check();
    await confirmSelectedAnswer(player);

    await host.waitForFunction(()=>document.getElementById('answer-count').textContent==='1 / 2 réponses confirmées');
    await host.getByRole('button',{name:'Révéler les résultats'}).click();
    if(number===3){await host.locator('#show-ranking').click();await player.waitForFunction(()=>document.getElementById('podium').hidden===false);}
    await player.locator('#results').waitFor({state:'visible'});
    assert.match(await player.locator('#ranking tr').first().innerText(),new RegExp(`${number}[\\s\\u202f\\u00a0]?000`));
  }
  await player.waitForFunction(()=>document.getElementById('phase-title').textContent==='Partie terminée');
  // Garder le même écran : une alerte réseau doit disparaître après un état serveur frais.
  await playerContext.setOffline(true);
  await player.evaluate(()=>window.testSocket.close());
  await player.waitForFunction(()=>!document.getElementById('error').hidden);
  await player.waitForTimeout(6500);
  assert.equal(await player.locator('#error').isHidden(),true);
  assert.equal(await player.locator('#connection').isVisible(),true);
  await playerContext.setOffline(false);
  await player.waitForFunction(()=>document.getElementById('host-status').textContent==='Connecté à la partie.'&&document.getElementById('error').hidden);
  assert.equal(await player.locator('#answer-count').isHidden(),true);
  assert.match(await player.locator('#ranking tr').first().innerText(),/3[\s\u202f\u00a0]?000/);
  // Une erreur métier ne doit pas disparaître au prochain simple rafraîchissement d'état.
  await player.evaluate(()=>window.testSocket.send(JSON.stringify({v:1,type:'start'})));
  await player.waitForFunction(()=>document.getElementById('error').textContent==='Cette action est réservée à l’animateur.');
  await player.evaluate(()=>new Promise(resolve=>{
    const ws=window.testSocket;
    const receive=event=>{if(JSON.parse(event.data).type==='state'){ws.removeEventListener('message',receive);resolve();}};
    ws.addEventListener('message',receive);ws.send(JSON.stringify({v:1,type:'sync'}));
  }));
  await player.waitForFunction(()=>document.getElementById('host-status').textContent==='Connecté à la partie.');
  assert.equal(await player.locator('#error').isVisible(),true);
  await player.reload();
  await player.waitForFunction(()=>document.getElementById('phase-title').textContent==='Partie terminée');
  assert.equal(await host.locator('#next').isHidden(),true);
  await player.screenshot({path:'artifacts/mock-preview/joueur-final.png',fullPage:true});
  await host.setViewportSize({width:320,height:640});
  await host.locator('#show-ranking').click();
  await host.locator('#full-ranking').waitFor({state:'visible'});
  await player.locator('#full-ranking').waitFor({state:'visible'});
  assert.equal(await player.locator('#podium').isVisible(),true);
  await player.waitForFunction(()=>Math.abs(document.getElementById('ranking-panel').getBoundingClientRect().top-document.getElementById('game').getBoundingClientRect().top)<3);
  assert.match(await player.locator('#interface-version').textContent(),/^Kuikuiz [0-9]+\.[0-9]+$/);
  await player.reload();await player.locator('#podium').waitFor({state:'visible'});
  assert.equal(await host.locator('#podium').isVisible(),true);
  await host.waitForFunction(()=>Math.abs(document.getElementById('ranking-panel').getBoundingClientRect().top-document.getElementById('game').getBoundingClientRect().top)<3);
  const podiumFit=await host.evaluate(()=>{
    const p=document.getElementById('podium').getBoundingClientRect(),b=document.getElementById('full-ranking').getBoundingClientRect();
    return {bottom:p.bottom,button:b.bottom,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth};
  });
  assert.equal(podiumFit.overflow,false);assert.ok(podiumFit.bottom<=podiumFit.height&&podiumFit.button<=podiumFit.height,JSON.stringify(podiumFit));
  await host.screenshot({path:'artifacts/mock-preview/animateur-podium-mobile.png',fullPage:true});
  await host.locator('#full-ranking').click();
  await host.setViewportSize({width:1280,height:900});
  await host.locator('#diagnostics').evaluate(el=>el.open=true);await host.locator('#open-journal').click();
  if(process.env.KUIKUIZ_PUBLIC_TLS!=='1'||process.env.KUIKUIZ_PUBLIC_COLLECTION==='1'){
  await player.locator('#diagnostics').evaluate(el=>el.open=true);await player.locator('#open-journal').click();await player.locator('#device-label').fill('Téléphone simulé');await player.locator('#device-label').dispatchEvent('change');await player.locator('#close-journal').click();
  await host.locator('#collect-logs').click();
  await host.waitForFunction(()=>document.getElementById('collection-status').textContent.includes('en transfert'));
  await host.locator('#collect-logs').click();
  await host.waitForFunction(()=>{const text=document.getElementById('collection-status').textContent;return text.includes('Camille — reçu')&&text.includes('Alex — reçu');},null,{timeout:30000});
  const groupedDownload=host.waitForEvent('download');await host.locator('#export-collection').click();
  const grouped=await groupedDownload,groupedStream=await grouped.createReadStream();let groupText='';for await(const chunk of groupedStream)groupText+=chunk.toString();
  const group=JSON.parse(groupText);assert.equal(group.participants.length,2);assert.ok(group.participants.every(p=>p.received&&p.events.length>0));
  assert.equal(group.schema,2);assert.equal(group.session.label,'Essai navigateur');assert.equal(group.session.expectedPlayers,2);assert.equal(group.server.metadata.platform.startsWith('Node.js'),true);
  assert.ok(group.server.events.some(e=>e.event==='laboratory.enabled'));assert.ok(group.participants.some(p=>p.metadata.deviceLabel==='Téléphone simulé'));assert.ok(group.participants.every(p=>p.metadata.browser&&p.metadata.platform));
  assert.ok(group.participants.every(p=>p.events.every(e=>e.details.roomId===group.roomId)));
  assert.equal(/"token"|"password"|"option"|"correctOption"/.test(groupText),false);
  assert.match(grouped.suggestedFilename(),/^kuikuiz-journaux-animateur-/);
  if(app){await host.locator('#archive-collection').click();await host.waitForFunction(()=>document.getElementById('archive-notice').textContent.includes('Collecte enregistrée sur le serveur'));
    const files=await readdir(join(directory,'archives'));assert.equal(files.length,1);const saved=JSON.parse(await readFile(join(directory,'archives',files[0]),'utf8'));assert.equal(saved.participants.length,2);assert.ok(saved.participants.every(p=>p.received));assert.ok(saved.animateur.events.length>0);}
  }else{assert.equal(await host.locator('#lab-controls').isHidden(),true);}
  await host.locator('#close-journal').click();await host.locator('#diagnostics').evaluate(el=>el.open=false);
  await host.getByRole('button',{name:'Créer une nouvelle partie'}).click();
  await host.getByRole('button',{name:'Créer une partie',exact:true}).click();
  await host.locator('#room-code').waitFor({state:'visible'});const nextCode=await host.locator('#room-code').innerText();
  assert.notEqual(nextCode,code);
  await player.goto(origin+'/joueur?code='+nextCode);
  await player.locator('#join-form').waitFor({state:'visible'});
  await player.locator('#name').fill('Camille');await player.getByRole('button',{name:'Rejoindre la salle'}).click();
  await player.locator('#game').waitFor({state:'visible'});assert.equal(await player.locator('#room-code').innerText(),nextCode);
  // Quitter une question en pause pour une autre salle doit préserver l'ancienne.
  await host.locator('#start').click();
  await player.locator('#game[data-phase="open"]').waitFor();
  await player.getByRole('radio',{name:'Mars',exact:true}).check();
  await confirmSelectedAnswer(player);
  await player.locator('#results').waitFor({state:'visible'});
  await host.locator('#next').click();
  await host.locator('#pause').click();
  await player.waitForFunction(()=>document.getElementById('phase-title').textContent==='Jeu en pause');
  assert.equal(await player.locator('#new-room').isHidden(),true);
  await host.locator('#new-room').click();
  await host.locator('#create').click();await host.locator('#room-code').waitFor({state:'visible'});
  assert.notEqual(await host.locator('#room-code').innerText(),nextCode);
  await player.reload();
  await player.waitForFunction(()=>document.getElementById('phase-title').textContent==='Jeu en pause');
  assert.equal(await player.locator('#room-code').innerText(),nextCode);
  assert.equal(await player.locator('#question-number').innerText(),'Question 2 / 3');
  const thirdCode=await host.locator('#room-code').innerText();
  const savedAccess=await player.evaluate(()=>localStorage.getItem('kuikuiz.mock.player'));
  await player.locator('#forget').click();await player.locator('.player-entry').click();
  await player.locator('#join-form').waitFor({state:'visible'});
  assert.equal(await player.locator('#error').isHidden(),true);
  assert.equal(await player.evaluate(()=>localStorage.getItem('kuikuiz.mock.player')),savedAccess);
  await player.reload();await player.locator('#join-form').waitFor({state:'visible'});
  await player.locator('#code').fill(thirdCode);await player.locator('#name').fill('Camille');await player.locator('#join-form button').click();
  await player.locator('#game').waitFor({state:'visible'});
  assert.equal(new URL(player.url()).searchParams.has('new'),false);
  await player.reload();await player.locator('#game').waitFor({state:'visible'});
  assert.equal(await player.locator('#room-code').innerText(),thirdCode);
  await other.goto(origin+'/joueur?code='+thirdCode);await other.locator('#name').fill('Sans réponse');await other.locator('#join-form button').click();
  await host.waitForFunction(()=>document.getElementById('participant-count').textContent==='(2)');
  await host.locator('#start').click();
  if(app)app.rooms.db.exec("CREATE TRIGGER fail_ui BEFORE UPDATE ON quiz_sessions BEGIN SELECT RAISE(ABORT,'injected'); END");
  await player.getByRole('radio',{name:'Mars',exact:true}).check();
  await confirmSelectedAnswer(player);
  if(app){
    await player.waitForFunction(()=>document.getElementById('error').textContent.includes('sauvegarde'));
    assert.equal(await player.getByRole('radio',{name:'Vénus',exact:true}).isDisabled(),true);
    assert.equal(await player.locator('#submit-answer').isVisible(),true);
    const before=await player.evaluate(()=>window.sentMessages.filter(m=>m.type==='answer'));
    await player.waitForTimeout(2100);
    assert.equal((await player.evaluate(()=>window.sentMessages.filter(m=>m.type==='answer'))).length,before.length);
    app.rooms.db.exec('DROP TRIGGER fail_ui');await player.locator('#submit-answer').click();
    await player.waitForFunction(()=>document.getElementById('receipt').textContent==='Réponse confirmée et enregistrée.');
    const attempts=await player.evaluate(()=>window.sentMessages.filter(m=>m.type==='answer'));
    assert.equal(attempts.at(-1).submissionId,attempts.at(-2).submissionId);
    assert.equal(attempts.at(-1).option,'mars');
  }
  await player.waitForFunction(()=>document.getElementById('question-kind').textContent==='Réponse envoyée');
  if(app)clockOffset+=31000;
  await player.locator('#results').waitFor({state:'visible',timeout:45000});
  assert.equal(await player.locator('#question-kind').isHidden(),true);
  assert.match(await player.locator('#ranking tr').first().innerText(),/1[\s\u202f\u00a0]?000/);
  await player.evaluate(()=>localStorage.setItem('kuikuiz.mock.player',JSON.stringify({roomId:'inexistante',token:'ancien-acces',code:'00000000'})));
  await player.goto(origin+'/');await player.locator('.player-entry').click();
  await player.locator('#join-form').waitFor({state:'visible'});
  assert.equal(await player.locator('#error').isHidden(),true);
  await player.locator('#diagnostics').evaluate(el=>el.open=true);
  await player.locator('#open-journal').click();
  await player.locator('#journal-dialog').waitFor({state:'visible'});
  const downloaded=player.waitForEvent('download');await player.locator('#export-journal').click();
  const download=await downloaded;const stream=await download.createReadStream();let journalText='';for await(const chunk of stream)journalText+=chunk.toString();
  const exported=JSON.parse(journalText);assert.ok(exported.reports.length>=2);
  assert.ok(exported.reports.some(report=>report.events.some(event=>event.event==='answer.receipt'&&event.details.confirmed===true)));

  assert.equal(/"token"|"password"|"option"|"correctOption"/.test(journalText),false);
  await player.locator('#close-journal').click();
  assert.deepEqual(errors,[]);
  assert.deepEqual(outsideRequests,[]);
  await writeFile('artifacts/mock-preview/browser-report.json',JSON.stringify({date:new Date().toISOString(),origin,result:'PASS',
    scenario:'3 questions, 2 joueurs, pause/reprise, rechargement, cumul et nouvelle salle',score:3000,outsideRequests,
    tlsVerification:labTlsException?'Exception TLS limitée aux contextes Playwright PC ; ne valide pas la confiance normale du navigateur':'Vérifications normales du navigateur'},null,2));
  console.log('PASS : trois questions, score cumulé 3000 points, deux joueurs, pause/reprise, rechargement et nouvelle partie.');
}finally{
  if(browser)await browser.close();if(app)await app.stop();
  const path=resolve(directory);assert.ok(path.startsWith(resolve(tmpdir())+'\\kuikuiz-browser-')||path.startsWith(resolve(tmpdir())+'/kuikuiz-browser-'));
  await rm(directory,{recursive:true,force:true});
}
