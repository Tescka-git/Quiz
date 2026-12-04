/** Rejouer sur PC le volume de la collecte terrain, avec Chrome et un hôte Node temporaire. */
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright-core';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
import {confirmSelectedAnswer} from './browser-test-answer.mjs';

const directory=await mkdtemp(join(tmpdir(),'kuikuiz-collection-four-'));
const archives=join(directory,'archives');
const app=await createMockServer({filename:join(directory,'game.sqlite'),archiveDirectory:archives});
const counts=[175,169,159,137];
let browser;
try{
  app.server.listen(0,'127.0.0.1');
  await once(app.server,'listening');
  const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const host=await browser.newPage();
  await host.goto(origin+'/animateur?new=1');
  await host.locator('#create').click();
  await host.locator('#game').waitFor();
  await host.locator('#diagnostics').evaluate(details=>details.open=true);
  await host.locator('#lab-mode').check();
  await host.locator('#diagnostics').evaluate(details=>details.open=false);
  const code=(await host.locator('#room-code').textContent()).trim();

  const players=await Promise.all(counts.map(async(count,index)=>{
    const page=await browser.newPage();
    const name='Joueur '+(index+1);
    await page.goto(origin+'/joueur?code='+encodeURIComponent(code));
    await page.locator('#name').fill(name);
    await page.locator('#join-form button').click();
    await page.waitForFunction(()=>document.getElementById('lobby-readiness').textContent==='Prêt à jouer');
    await page.evaluate(async count=>{
      const {journal}=await import('/diagnostic.js');
      const {roomId}=JSON.parse(localStorage.getItem('kuikuiz.mock.player'));
      for(let index=0;index<count;index++)journal.record('collection.test',{roomId,source:'Événement simulé '+index});
    },count);
    return {page,name,count};
  }));
  await host.locator('#start').click();
  await Promise.all(players.map(async({page})=>{
    await page.locator('.choice').filter({hasText:'Mars'}).click();
    await confirmSelectedAnswer(page);
    await page.waitForFunction(()=>document.getElementById('receipt').textContent.includes('confirmée'));
  }));
  await host.locator('#show-ranking').waitFor();
  await host.locator('#diagnostics').evaluate(details=>details.open=true);
  await host.locator('#open-journal').click();
  const collectStart=performance.now();
  await host.locator('#collect-logs').click();
  await host.waitForFunction(names=>{
    const status=document.getElementById('collection-status').textContent;
    return names.every(name=>status.includes(name+' — reçu'));
  },players.map(({name})=>name));
  const collectionMs=Math.round(performance.now()-collectStart);

  const exportStart=performance.now();
  const [download]=await Promise.all([host.waitForEvent('download'),host.locator('#export-collection').click()]);
  const body=await readFile(await download.path(),'utf8');
  const exportMs=Math.round(performance.now()-exportStart);
  const group=JSON.parse(body);
  assert.equal(group.schema,2);
  assert.equal(group.participants.length,players.length);
  assert.ok(group.animateur.events.length>0&&group.server.events.length>0);
  for(const {name,count} of players){
    const report=group.participants.find(participant=>participant.name===name);
    assert.ok(report?.received);
    const synthetic=report.events.filter(event=>event.event==='collection.test');
    assert.deepEqual(synthetic.map(event=>event.details.source),Array.from({length:count},(_,index)=>'Événement simulé '+index));
  }

  const archiveStart=performance.now();
  const [response]=await Promise.all([
    host.waitForResponse(response=>new URL(response.url()).pathname==='/api/collections/archive'),
    host.locator('#archive-collection').click(),
  ]);
  assert.equal(response.status(),201);
  const receipt=await response.json();
  const archiveMs=Math.round(performance.now()-archiveStart);
  assert.equal(receipt.received,players.length);
  assert.equal(receipt.total,players.length);
  const archive=JSON.parse(await readFile(join(archives,receipt.name),'utf8'));
  for(const key of ['collectionId','animateur','participants','measurements'])assert.deepEqual(archive[key],group[key]);
  assert.deepEqual(archive.server.events,group.server.events);

  console.log(JSON.stringify({
    players:players.length,syntheticEvents:counts.reduce((sum,count)=>sum+count,0),
    playerEvents:group.participants.map(participant=>participant.events.length),
    exportBytes:Buffer.byteLength(body),collectionMs,exportMs,archiveMs,
  }));
  console.log('PASS : quatre journaux complets, export et archive Node identiques pour les journaux et mesures.');
}finally{
  await browser?.close();
  await app.stop();
  await rm(directory,{recursive:true,force:true});
}
