/** Série de répétition Node/SQLite, correction et reprise durable du QCM multiple. */
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {chromium} from 'playwright-core';
import {createMockServer} from '../apps/server-node/mock-server.mjs';

const directory=await mkdtemp(join(tmpdir(),'kuikuiz-formats-'));
const filename=join(directory,'game.sqlite');
const localHttpPreparation=process.argv.includes('--local-http');
let app=await createMockServer({filename,localHttpPreparation});
let browser;
try{
  app.server.listen(0,'127.0.0.1');
  await once(app.server,'listening');
  const origin=`http://127.0.0.1:${app.server.address().port}`;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const host=await browser.newPage(),player=await browser.newPage({viewport:{width:390,height:844}});
  await host.goto(origin+'/animateur');
  await host.locator('#quiz-theme').selectOption('formats');
  await host.locator('#create').click();
  await host.locator('#room-code').waitFor();
  const code=(await host.locator('#room-code').textContent()).trim();
  await player.goto(origin+'/joueur?code='+encodeURIComponent(code));
  await player.locator('#name').fill('Joueur essai');
  await player.locator('#join-form button').click();
  await host.locator('#start').click();
  // Les médias devront provenir de la préparation déjà terminée.
  await player.route('**/media/**',route=>route.abort());
  await host.route('**/media/**',route=>route.abort());

  await player.locator('.choice').filter({hasText:'Six'}).click();
  assert.equal(await player.locator('#submit-answer').isVisible(),true);
  await player.setViewportSize({width:320,height:640});
  const dock=await player.locator('#player-dock').boundingBox();
  await player.locator('#play').evaluate(el=>{
    const title=el.querySelector('#question-title');
    title.textContent=title.textContent.repeat(80);
    el.scrollTop=el.scrollHeight;
  });
  assert.ok(await player.locator('#play').evaluate(el=>el.scrollTop>0));
  assert.deepEqual(await player.locator('#player-dock').boundingBox(),dock);
  await player.locator('#submit-answer').click();
  await player.setViewportSize({width:390,height:844});
  await host.locator('#show-ranking').click();
  await host.locator('#next').click();

  for(const [index,answer] of ['Vrai','Faux'].entries()){
    await player.waitForFunction(number=>document.getElementById('question-number').textContent===`Question ${number} / 11`,index+2);
    assert.deepEqual(await player.locator('#choices .choice span:not(.choice-mark)').allTextContents(),['Vrai','Faux']);
    assert.equal(await player.locator('#submit-answer').isVisible(),false);
    await player.locator('.choice').filter({hasText:answer}).click();
    await host.locator('#show-ranking').waitFor();
    assert.match(await player.locator('#choices .choice.correct').innerText(),new RegExp(answer));
    if(index===0&&!localHttpPreparation){
      await player.reload();
      await player.locator('#game').waitFor();
      assert.equal(await player.locator('#choices input:checked').inputValue(),'true');
    }
    await host.locator('#show-ranking').click();
    await host.locator('#next').click();
  }
  const mercury=player.getByRole('checkbox',{name:'Mercure',exact:true});
  const venus=player.getByRole('checkbox',{name:'Vénus',exact:true});
  await mercury.check();
  await venus.check();
  await venus.uncheck();
  assert.equal(await mercury.isChecked(),true);
  assert.equal(await player.locator('#choices .correct').count(),0);
  await host.locator('#pause').click();
  await player.locator('#question-body[inert]').waitFor();
  await host.locator('#resume').click();
  await player.locator('#game[data-phase="open"]').waitFor();
  assert.equal(await mercury.isChecked(),true);
  await player.locator('#submit-answer').click();
  await player.getByText('Partiellement correct',{exact:true}).waitFor();
  assert.match(await player.locator('#feedback-points').innerText(),/500 points/);
  assert.equal(await player.locator('#choices .correct').count(),2);
  if(!localHttpPreparation){
    const port=app.server.address().port;
    await app.stop();
    app=await createMockServer({filename});
    app.server.listen(port,'127.0.0.1');
    await once(app.server,'listening');
    await player.reload();
    await player.locator('#game[data-phase="closed"]').waitFor();
  }
  assert.equal(await mercury.isChecked(),true);
  assert.equal(await venus.isChecked(),false);
  await host.locator('#show-ranking').click();
  await host.locator('#next').click();

  await player.getByRole('button',{name:'Descendre Une journée'}).click();
  await player.getByRole('button',{name:'Descendre Une journée'}).click();
  await player.locator('#submit-answer').click();
  await player.getByText('Ordre attendu',{exact:true}).waitFor();
  assert.deepEqual(await player.locator('.sequence-list strong').allTextContents(),['Une minute','Une heure','Une journée']);
  await host.locator('#show-ranking').click();
  await host.locator('#next').click();

  await player.getByRole('combobox',{name:'Requin'}).selectOption('ocean');
  assert.equal(await player.locator('#submit-answer').isDisabled(),true);
  assert.equal(await player.locator('#pair-1 option[value="ocean"]').isDisabled(),true);
  await player.getByRole('combobox',{name:'Chameau'}).selectOption('desert');
  await player.getByRole('combobox',{name:'Grenouille'}).selectOption('mare');
  await player.locator('#submit-answer').click();
  await player.getByText('Associations attendues',{exact:true}).waitFor();
  assert.deepEqual(await player.locator('.sequence-list span').allTextContents(),['Océan','Désert','Mare']);
  await host.locator('#show-ranking').click();
  await host.locator('#next').click();

  const text=player.getByRole('textbox',{name:'Votre réponse'});
  await text.fill('  LÍSBOA  ');
  await host.locator('#pause').click();
  await player.locator('#question-body[inert]').waitFor();
  assert.equal(await player.locator('#answer-text').evaluate(el=>el.readOnly),true);
  await host.locator('#resume').click();
  await player.locator('#game[data-phase="open"]').waitFor();
  assert.equal(await text.inputValue(),'  LÍSBOA  ');
  await player.locator('#submit-answer').click();
  await player.getByText('Réponse attendue : Lisbonne',{exact:false}).waitFor();
  await host.locator('#show-ranking').click();
  await host.locator('#next').click();

  await player.waitForFunction(()=>document.querySelector('#question-media img')?.naturalWidth===540);
  assert.equal(await player.locator('#pin-target').isHidden(),true);
  const control=player.locator('#pin-control'),bounds=await control.boundingBox();
  await control.press('ArrowRight');
  assert.equal(await player.locator('#pin-player').isVisible(),true);
  await control.click({position:{x:bounds.width*.57,y:bounds.height*.43}});
  await player.locator('#submit-answer').click();
  await player.locator('#pin-target').waitFor();
  await host.locator('#show-ranking').click();
  await host.locator('#next').click();

  await player.waitForFunction(()=>document.querySelector('#question-media img')?.naturalWidth===540);
  await player.getByRole('radio',{name:'Afrique',exact:true}).check();
  await player.locator('#submit-answer').click();
  await host.locator('#show-ranking').click();
  await host.locator('#next').click();

  for(const [tag,answer] of [['audio','Trois'],['video','Quatre']]){
    const media=player.locator('#question-media '+tag);
    await media.waitFor();
    await player.waitForFunction(kind=>document.querySelector('#question-media '+kind)?.readyState>=2,tag);
    await media.evaluate(async el=>{el.muted=true;await el.play();});
    await player.waitForFunction(kind=>document.querySelector('#question-media '+kind)?.currentTime>.15,tag);
    await host.locator('#pause').click();
    await player.locator('#question-body[inert]').waitFor();
    const pausedAt=await media.evaluate(el=>el.currentTime);
    assert.equal(await media.evaluate(el=>el.paused&&!el.controls),true);
    await host.locator('#resume').click();
    await player.waitForFunction(({tag,pausedAt})=>{
      const el=document.querySelector('#question-media '+tag);
      return el.controls&&el.currentTime>pausedAt+.08;
    },{tag,pausedAt});
    await media.evaluate(el=>el.pause());
    await host.locator('#pause').click();
    await player.locator('#question-body[inert]').waitFor();
    await host.locator('#resume').click();
    await player.locator('#game[data-phase="open"]').waitFor();
    assert.equal(await media.evaluate(el=>el.paused&&el.controls),true);
    await player.getByRole('radio',{name:answer,exact:true}).check();
    await player.locator('#submit-answer').click();
    if(tag==='audio'){await host.locator('#show-ranking').click();await host.locator('#next').click();}
  }
  await host.locator('#show-ranking').click();
  await player.locator('#podium').waitFor();
  const db=new DatabaseSync(filename,{readOnly:true});
  try{
    assert.equal(db.prepare('SELECT count(*) AS total FROM quiz_answers').get().total,11);
    const stored=JSON.parse(db.prepare('SELECT answer_json FROM quiz_answers WHERE question_id=?').get('formats-4').answer_json);
    assert.deepEqual(stored.options,['mercure']);
    assert.equal(stored.points,500);
    const score=id=>JSON.parse(db.prepare('SELECT answer_json FROM quiz_answers WHERE question_id=?').get(id).answer_json).points;
    assert.equal(score('formats-7'),1000);
    assert.ok(score('formats-8')>970);
    for(const id of ['formats-9','formats-10','formats-11'])assert.equal(score(id),1000);
  }finally{db.close();}
  console.log(`PASS : onze questions, texte normalisé, repère et médias préparés, pause/reprise et réponses durables (${localHttpPreparation?'mémoire HTTP locale':'cache navigateur et redémarrage serveur'}).`);
}finally{
  await browser?.close();
  await app.stop();
  await rm(directory,{recursive:true,force:true});
}
