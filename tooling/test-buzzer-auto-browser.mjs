/** Série de buzz automatiques par le parcours réel du jeu, avec contrôle du journal groupé. */
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright-core';
import {createMockServer} from '../apps/server-node/mock-server.mjs';

const directory=await mkdtemp(join(tmpdir(),'kuikuiz-auto-buzz-'));
const app=await createMockServer({filename:join(directory,'game.sqlite')});
const rounds=process.argv.includes('--full')?20:3;
let browser;
try{
  app.server.listen(0,'127.0.0.1');
  await once(app.server,'listening');
  const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const host=await browser.newPage();
  await host.addInitScript(()=>localStorage.setItem('kuikuiz.debug.laboratory','1'));
  await host.goto(origin+'/animateur');
  await host.locator('#room-mode').selectOption('buzzer');
  await host.locator('#create').click();
  await host.locator('#room-code').waitFor();
  const code=(await host.locator('#room-code').textContent()).trim();
  const players=await Promise.all(Array.from({length:5},async(_,index)=>{
    const player=await browser.newPage();
    await player.goto(origin+'/joueur?code='+encodeURIComponent(code));
    await player.locator('#name').fill('Joueur '+(index+1));
    await player.locator('#join-form button').click();
    await player.waitForFunction(()=>document.getElementById('lobby-readiness').textContent==='Prêt à jouer');
    return player;
  }));
  await host.locator('#start').click();
  await host.locator('#buzzer-auto-count').selectOption(String(rounds));
  await host.locator('#buzzer-auto-start').click();
  await host.waitForFunction(()=>document.getElementById('buzzer-auto-status').textContent.includes('Série terminée'),null,{timeout:rounds*6000+10000});
  assert.equal(await host.locator('#buzzer-round').innerText(),'Séquence '+rounds);
  assert.equal(await host.locator('#buzzer-order li').count(),players.length);
  await host.locator('#diagnostics').evaluate(details=>details.open=true);
  await host.locator('#open-journal').click();
  await host.locator('#collect-logs').click();
  await host.waitForFunction(total=>(document.getElementById('collection-status').textContent.match(/ — reçu/g)||[]).length===total,players.length);
  const [download]=await Promise.all([host.waitForEvent('download'),host.locator('#export-collection').click()]);
  const group=JSON.parse(await readFile(await download.path(),'utf8'));
  const launches=group.participants.flatMap(player=>player.events.filter(event=>event.event==='buzzer-test.launch'));
  if(launches.length!==players.length*rounds){
    console.log(JSON.stringify(group.participants.map(player=>({
      count:player.events.length,first:player.events[0]?.seq,
      launches:player.events.filter(event=>event.event==='buzzer-test.launch').map(event=>event.details.round),
      skipped:player.events.filter(event=>event.event==='buzzer-test.skipped').map(event=>[event.details.round,event.details.code,event.details.durationMs]),
    }))));
  }
  assert.equal(group.participants.length,players.length);
  assert.equal(launches.length,players.length*rounds);
  for(const player of group.participants){
    const confirmations=player.events.filter(event=>event.event==='buzzer.receipt'&&event.details.confirmed);
    assert.deepEqual(confirmations.map(event=>event.details.round),Array.from({length:rounds},(_,index)=>index+1));
  }
  const received=group.server.events.filter(event=>event.event==='command.received'&&event.details.type==='buzz');
  const planned=group.server.events.filter(event=>event.event==='buzzer-test.scheduled');
  assert.equal(planned.length,rounds);
  assert.equal(received.length,launches.length);
  for(const launch of launches){
    const d=launch.details;
    assert.ok(Number.isFinite(d.uncertaintyMs)&&d.uncertaintyMs>=0);
    assert.ok(Number.isFinite(d.durationMs)&&d.durationMs<=250);
    const target=planned.find(event=>event.details.round===d.round)?.details.targetMs;
    assert.equal(d.targetMs,target);
    assert.ok(received.some(event=>event.details.submissionId===d.submissionId&&Number.isFinite(event.details.clockMs)));
  }
  console.log(`PASS : ${rounds} séquences, ${launches.length} départs automatiques, tous reliés aux arrivées du buzzer dans le journal groupé.`);
}finally{
  await browser?.close();
  await app.stop();
  await rm(directory,{recursive:true,force:true});
}
