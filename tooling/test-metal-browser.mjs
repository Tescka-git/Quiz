/** Partie mixte dans Chrome avec redémarrage de Node au milieu d’une prise de parole. */
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm,writeFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {chromium} from 'playwright-core';
import {compileQuizBuzzer,quizBuzzerArtifact} from './build-quiz-buzzer.mjs';
import {createMockServer} from '../apps/server-node/mock-server.mjs';

await mkdir(new URL('.',quizBuzzerArtifact),{recursive:true});
await writeFile(quizBuzzerArtifact,compileQuizBuzzer());
const dir=await mkdtemp(join(tmpdir(),'kuikuiz-metal-'));
const filename=join(dir,'quiz.sqlite');
let app,browser;
async function start(port=0){
  app=await createMockServer({filename,mixedQuiz:true,archiveDirectory:join(dir,'archives')});
  app.server.listen(port,'127.0.0.1');
  await once(app.server,'listening');
  return app.server.address().port;
}
async function player(name,origin,code){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  await page.goto(origin+'/joueur?code='+code);
  await page.locator('#name').fill(name);
  await page.locator('#join-form button').click();
  await page.getByText('Prêt à jouer',{exact:true}).waitFor();
  return page;
}
const answers=[0,1,null,2,3,null,2,0,null,0];
try{
  const port=await start(),origin='http://127.0.0.1:'+port;
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const host=await browser.newPage({viewport:{width:390,height:844}});
  await host.addInitScript(()=>localStorage.setItem('kuikuiz.debug.laboratory','1'));
  await host.goto(origin+'/animateur?new=1&launch=1&mode=quiz&quiz=metal&laboratory=1');
  await host.locator('#room-code').waitFor();
  const code=await host.locator('#room-code').innerText();
  assert.equal(await host.locator('#lobby-title').textContent(),'Metal en live');
  const a=await player('Camille',origin,code),b=await player('Alex',origin,code);
  await host.locator('#start').click();
  for(const [index,answer] of answers.entries()){
    const number='Question '+(index+1)+' / 10';
    await Promise.all([a,b].map(page=>page.getByText(number,{exact:true}).waitFor()));
    if(answer!==null){
      assert.equal(await a.locator('#submit-answer').isHidden(),true);
      for(const page of [a,b])await page.locator('#choices input').nth(answer).check();
    }else{
      assert.equal(await a.locator('#choices').isHidden(),true);
      assert.equal(await a.locator('#oral-correction').textContent(),'');
      await a.locator('#question-title.oral-obscured').waitFor();
      assert.equal(await a.locator('#question-title').textContent(),'Question au buzzer');
      const actualQuestion=await host.locator('#question-title').textContent();
      assert.notEqual(actualQuestion,'Question au buzzer');
      for(const id of ['oral-rearm-all','oral-clear','oral-correct','oral-incorrect','oral-block-preview']){
        assert.equal(await host.locator('#'+id).isVisible(),true);
        assert.equal(await host.locator('#'+id).isDisabled(),true);
      }
      await host.locator('#oral-arm').click();
      await a.getByText(actualQuestion,{exact:true}).waitFor();
      assert.equal(await a.locator('#question-title').evaluate(el=>getComputedStyle(el).filter),'none');
      const centered=await a.locator('#oral-buzz').evaluate(el=>{
        const button=el.getBoundingClientRect(),parent=el.parentElement.getBoundingClientRect();
        return Math.abs(button.left+button.width/2-parent.left-parent.width/2)<2&&
          Math.abs(button.width-button.height)<2&&getComputedStyle(el).borderRadius==='50%';
      });
      assert.equal(centered,true);
      await a.locator('#oral-buzz').click();
      await a.getByText('À toi de répondre à l’oral !',{exact:true}).waitFor();
      await b.getByText('Camille a la parole.',{exact:true}).waitFor();
      assert.equal(await b.locator('#oral-buzz').isDisabled(),true);
      assert.equal(await host.locator('#oral-host-answer').evaluate(el=>el.open),false);
      if(index===2){
        const access=await a.evaluate(()=>JSON.parse(localStorage.getItem('kuikuiz.mock.player')));
        const identity=app.rooms.authenticate('player',access.roomId,access.token);
        const speaking=app.rooms.state(access.roomId).oralTurn;
        const verdict={type:'quiz-buzzer-judge',questionId:'metal-3',submissionId:speaking.turn.submissionId,correct:true};
        assert.throws(()=>app.rooms.command(identity,verdict),/forbidden/);
        await app.stop();
        await start(port);
        await a.reload();
        await a.getByText('À toi de répondre à l’oral !',{exact:true}).waitFor();
        await host.locator('#oral-incorrect').click();
        await host.locator('#oral-arm').click();
        await a.getByText('En attente d’une autre proposition.',{exact:true}).waitFor();
        assert.equal(await a.locator('#oral-buzz').isDisabled(),true);
        await host.getByRole('button',{name:'Débloquer Camille',exact:true}).click();
        await a.waitForFunction(()=>!document.getElementById('oral-buzz').disabled);
        await b.locator('#oral-buzz').click();
        await b.getByText('À toi de répondre à l’oral !',{exact:true}).waitFor();
      }
      if(index===5){
        await host.locator('#oral-incorrect').click();
        await host.locator('#oral-rearm-all').click();
        await a.locator('#oral-buzz:enabled').waitFor();
        await a.locator('#oral-buzz').click();
        await a.getByText('À toi de répondre à l’oral !',{exact:true}).waitFor();
      }
      const access=await host.evaluate(()=>JSON.parse(localStorage.getItem('kuikuiz.mock.host')));
      const identity=app.rooms.authenticate('host',access.roomId,access.token);
      const active=app.rooms.state(access.roomId);
      await host.locator('#oral-correct').click();
      await a.locator('#oral-correction').waitFor({state:'visible'});
      const repeated=app.rooms.command(identity,{type:'quiz-buzzer-judge',questionId:active.current.question.id,
        submissionId:active.oralTurn.turn.submissionId,correct:true});
      assert.equal(repeated.confirmed,true);
      assert.equal(repeated.status,'duplicate-verdict');
    }
    await host.locator('#show-ranking').waitFor({state:'visible'});
    if(index<answers.length-1){
      await host.locator('#show-ranking').click();
      if(index===0){
        const selected='#panel-nav button[data-panel="ranking-panel"][aria-current="true"]';
        await Promise.all([a,b].map(page=>page.locator(selected).waitFor()));
        await a.getByRole('button',{name:'Question',exact:true}).click();
        await a.locator('#panel-nav button[data-panel="play-panel"][aria-current="true"]').waitFor();
        await host.getByRole('button',{name:'Classement',exact:true}).click();
        await a.locator(selected).waitFor();
      }
      await host.locator('#next').click();
    }
  }
  await host.locator('#show-ranking').click();
  await host.locator('#podium').waitFor();
  const db=new DatabaseSync(filename,{readOnly:true});
  try{
    const saved=db.prepare('SELECT question_id,answer_json FROM quiz_answers ORDER BY question_id').all();
    assert.equal(saved.length,17);
    for(const id of ['metal-3','metal-6','metal-9']){
      const audible=saved.filter(row=>row.question_id===id);
      assert.equal(audible.length,1);
      const {elapsedMs,points}=JSON.parse(audible[0].answer_json);
      assert.equal(points,1000*(1-0.7*elapsedMs/30000));
    }
  }finally{db.close();}
  console.log('PASS : 7 QCM, 3 questions orales, exclusion, redémarrage, podium et 17 réponses durables.');
}finally{
  await browser?.close();
  await app?.stop();
  await rm(dir,{recursive:true,force:true});
}
