/** Vrai/faux dans une salle réelle Node/SQLite, avec confirmation et reprise. */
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
const app=await createMockServer({filename});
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

  await player.locator('.choice').filter({hasText:'Six'}).click();
  assert.equal(await player.locator('#submit-answer').isVisible(),true);
  await player.locator('#submit-answer').click();
  await host.locator('#show-ranking').click();
  await host.locator('#next').click();

  for(const [index,answer] of ['Vrai','Faux'].entries()){
    await player.waitForFunction(number=>document.getElementById('question-number').textContent===`Question ${number} / 3`,index+2);
    assert.deepEqual(await player.locator('#choices .choice span:not(.choice-mark)').allTextContents(),['Vrai','Faux']);
    assert.equal(await player.locator('#submit-answer').isVisible(),false);
    await player.locator('.choice').filter({hasText:answer}).click();
    await host.locator('#show-ranking').waitFor();
    assert.match(await player.locator('#choices .choice.correct').innerText(),new RegExp(answer));
    if(index===0){
      await player.reload();
      await player.locator('#game').waitFor();
      assert.equal(await player.locator('#choices input:checked').inputValue(),'true');
      await host.locator('#show-ranking').click();
      await host.locator('#next').click();
    }
  }
  await host.locator('#show-ranking').click();
  await player.locator('#podium').waitFor();
  assert.match(await player.locator('#ranking').innerText(),/3\s*000/);
  const db=new DatabaseSync(filename,{readOnly:true});
  try{
    assert.equal(db.prepare('SELECT count(*) AS total FROM quiz_answers').get().total,3);
  }finally{db.close();}
  console.log('PASS : QCM fixe et deux vrai/faux, 3 000 points, reprise et trois réponses durables.');
}finally{
  await browser?.close();
  await app.stop();
  await rm(directory,{recursive:true,force:true});
}
