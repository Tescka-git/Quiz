/** Revue des nouveaux formats de l’atelier, y compris les ressources locales. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const origin=process.env.KUIKUIZ_LAYOUT_ORIGIN||'http://127.0.0.1:4181';
const browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin);
  const select=type=>page.locator('#type-picker').selectOption(type);
  const validate=()=>page.getByRole('button',{name:'Valider ma réponse'}).click();
  const confirmed=()=>page.waitForFunction(()=>document.querySelector('.receipt')?.textContent.includes('Réponse enregistrée'));
  const reveal=()=>page.locator('#scene-picker').selectOption('reveal');
  await page.getByRole('button',{name:'Joueur',exact:true}).click();

  await select('pair');
  assert.equal(await page.getByRole('button',{name:'Valider ma réponse'}).isDisabled(),true);
  await page.getByLabel('Requin').selectOption({label:'Océan'});
  assert.equal(await page.locator('#pair-0').evaluate(select=>getComputedStyle(select).borderRadius),'12px');
  await page.locator('#scene-picker').selectOption('paused');
  assert.equal(await page.locator('.pause-label').evaluate(label=>getComputedStyle(label).backgroundColor),'rgb(255, 240, 205)');
  assert.equal(await page.locator('#pair-0').isDisabled(),true);
  await page.locator('#scene-picker').selectOption('open');
  assert.equal(await page.locator('#pair-0').inputValue(),'2');
  assert.equal(await page.locator('#pair-1 option').filter({hasText:'Océan'}).isDisabled(),true);
  await page.getByLabel('Chameau').selectOption({label:'Désert'});
  await page.getByLabel('Grenouille').selectOption({label:'Mare'});
  await validate();await confirmed();await reveal();
  assert.match(await page.locator('.feedback').innerText(),/Bien joué/);

  await select('order');
  await page.getByRole('button',{name:'Descendre Une journée'}).click();
  await page.getByRole('button',{name:'Descendre Une journée'}).click();
  await validate();await confirmed();await reveal();
  assert.match(await page.locator('.feedback').innerText(),/Bien joué/);

  await select('pin');
  await page.waitForFunction(()=>document.querySelector('.question-picture')?.naturalWidth===540);
  const image=page.locator('#picture-target'),bounds=await image.boundingBox();
  await image.click({position:{x:bounds.width*.60,y:bounds.height*.46}});
  await image.press('ArrowLeft');
  assert.equal(await page.locator('.picture-marker[data-position=player]').count(),1);
  await validate();await confirmed();await reveal();
  assert.match(await page.locator('.feedback').innerText(),/Partiellement correct/);
  assert.equal(await page.locator('.picture-marker[data-position=expected]').count(),1);

  await select('photo');
  await page.waitForFunction(()=>document.querySelector('.question-picture')?.naturalWidth===540);
  await select('blind');
  await page.waitForFunction(()=>document.querySelector('audio')?.duration===2);
  await select('video');
  await page.waitForFunction(()=>document.querySelector('video')?.videoWidth===360);
  for(const [role,type,tag] of [['Joueur','blind','audio'],['Animateur','video','video']]){
    await page.getByRole('button',{name:role,exact:true}).click();
    await select(type);
    const media=page.locator(tag);
    await media.evaluate(async el=>{window.testMedia=el;await el.play();});
    await page.waitForFunction(()=>window.testMedia.currentTime>.2);
    if(role==='Animateur')await page.getByRole('button',{name:'Mettre en pause'}).click();
    else await page.locator('#scene-picker').selectOption('paused');
    const pausedAt=await media.evaluate(el=>el.currentTime);
    assert.equal(await media.evaluate(el=>el===window.testMedia&&el.paused&&!el.controls),true);
    if(role==='Animateur')await page.getByRole('button',{name:'Reprendre',exact:true}).click();
    else await page.locator('#scene-picker').selectOption('open');
    assert.ok(await media.evaluate((el,time)=>el===window.testMedia&&!el.paused&&el.controls&&el.currentTime>=time-.05,pausedAt));
    await page.waitForFunction(time=>window.testMedia.currentTime>time+.1,pausedAt);
    await media.evaluate(el=>el.pause());
    await page.locator('#scene-picker').selectOption('paused');
    await page.locator('#scene-picker').selectOption('open');
    assert.equal(await media.evaluate(el=>el===window.testMedia&&el.paused&&el.controls),true);
  }
  await page.getByRole('button',{name:'Joueur',exact:true}).click();

  await select('ai');
  await page.locator('#free-answer').fill('Vénus et Mercure');
  await page.locator('#scene-picker').selectOption('paused');
  assert.equal(await page.locator('#free-answer').evaluate(input=>input.readOnly),true);
  assert.equal(await page.getByRole('button',{name:'Valider ma réponse'}).isDisabled(),true);
  await page.locator('#scene-picker').selectOption('open');
  assert.equal(await page.locator('#free-answer').inputValue(),'Vénus et Mercure');
  await validate();await confirmed();await reveal();
  await page.getByRole('button',{name:'Animateur',exact:true}).click();
  assert.match(await page.locator('#play').innerText(),/Vénus et Mercure/);
  assert.match(await page.locator('#play').innerText(),/Verdict IA simulé : correct/);
  await page.getByRole('button',{name:'Joueur',exact:true}).click();

  await select('oral');
  assert.equal(await page.getByRole('button',{name:'Buzzer',exact:true}).isDisabled(),true);
  await page.getByRole('button',{name:'Animateur',exact:true}).click();
  const oralCommand=name=>page.getByRole('button',{name,exact:true});
  const rearmAll=oralCommand('Réarmer pour tous');
  const unblock=oralCommand('Débloquer Camille');
  const block=oralCommand('Bloquer Camille pour la partie');
  for(const action of [rearmAll,unblock,block,oralCommand('Bonne réponse'),oralCommand('Mauvaise réponse')]){
    assert.equal(await action.isVisible(),true);
    assert.equal(await action.isDisabled(),true);
  }
  await page.getByRole('button',{name:'Armer le buzzer'}).click();
  await page.getByRole('button',{name:'Joueur',exact:true}).click();
  assert.equal(await page.locator('.oral-buzz').evaluate(el=>{
    const button=el.getBoundingClientRect(),area=el.parentElement.getBoundingClientRect();
    return getComputedStyle(el).borderRadius==='50%'&&Math.abs(button.width-button.height)<1&&Math.abs(button.x+button.width/2-area.x-area.width/2)<1;
  }),true);
  await page.getByRole('button',{name:'Buzzer',exact:true}).click();
  await page.getByRole('button',{name:'Animateur',exact:true}).click();
  await oralCommand('Mauvaise réponse').click();
  await oralCommand('Réarmer le buzzer').click();
  await page.getByRole('button',{name:'Joueur',exact:true}).click();
  assert.equal(await oralCommand('Buzzer').isDisabled(),true);
  await page.getByRole('button',{name:'Animateur',exact:true}).click();
  await unblock.click();
  await page.getByRole('button',{name:'Joueur',exact:true}).click();
  await oralCommand('Buzzer').click();
  await page.getByRole('button',{name:'Animateur',exact:true}).click();
  await oralCommand('Mauvaise réponse').click();
  await rearmAll.click();
  await page.getByRole('button',{name:'Joueur',exact:true}).click();
  await oralCommand('Buzzer').click();
  await page.getByRole('button',{name:'Animateur',exact:true}).click();
  await page.getByRole('button',{name:'Bonne réponse',exact:true}).click();
  assert.match(await page.locator('.correction').innerText(),/Mercure/);

  await page.getByRole('button',{name:'Jouer tous les formats'}).click();
  const types=['single','boolean','multi','pair','order','pin','text','ai','oral','photo','blind','video'];
  for(const [index,type] of types.entries()){
    assert.equal(await page.locator('#type-picker').inputValue(),type);
    assert.match(await page.locator('.question-number').innerText(),new RegExp(`Question ${index+1} / ${types.length}`));
    if(index===0){
      await page.getByRole('button',{name:'Mars',exact:true}).click();
      await page.locator('#ranking-content .points').waitFor();
      assert.match(await page.locator('#ranking-content .points').innerText(),/1\s000/);
    }else await page.locator('#scene-picker').selectOption('ranking');
    await page.getByRole('button',{name:index===types.length-1?'Afficher le podium':'Question suivante'}).click();
  }
  assert.equal(await page.locator('#scene-picker').inputValue(),'podium');
  assert.deepEqual(errors,[]);
  console.log('PASS : douze exemples enchaînés, associations, tri, repère, verdict simulé, buzzer et médias locaux dans Chrome.');
}finally{await browser.close();}
