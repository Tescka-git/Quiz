/** Diagnostic du chemin : navigateur réel ; hôte Android simulé par défaut, réel via KUIKUIZ_ORIGIN. */
import {confirmSelectedAnswer} from './browser-test-answer.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir,networkInterfaces} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
import {isPrivateIPv4} from '../apps/web/mock/route-audit.js';
const directory=await mkdtemp(join(tmpdir(),'kuikuiz-route-')),live=process.env.KUIKUIZ_ORIGIN;
const app=live?null:await createMockServer({filename:join(directory,'game.sqlite'),localHttpPreparation:true});let browser;
try{
  if(app){app.server.listen(0,'0.0.0.0');await once(app.server,'listening');}
  const address=Object.values(networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal&&isPrivateIPv4(n.address)).sort((a,b)=>Number(b.address.startsWith('192.168.1.'))-Number(a.address.startsWith('192.168.1.')))[0]?.address;
  if(!live&&!address)throw Error('Une IPv4 LAN est requise pour le test simulé.');
  const origin=live||`http://${address}:${app.server.address().port}`,instance='android-simulated-instance-001';
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const errors=[];
  async function client(){
    const context=await browser.newContext();
    await context.addInitScript(simulated=>{
      const Native=window.WebSocket,descriptor=Object.getOwnPropertyDescriptor(Native.prototype,'onmessage');
      window.WebSocket=class extends Native{
        constructor(...args){super(...args);window.testRouteSocket=this;
          if(simulated)Object.defineProperty(this,'onmessage',{set(handler){descriptor.set.call(this,event=>{
            const value=JSON.parse(event.data);if(value.type==='state')value.hostIdentity={platform:'Android',mode:'local',instanceId:window.testRouteMismatch?'wrong-instance-002':'android-simulated-instance-001'};
            handler(new MessageEvent('message',{data:JSON.stringify(value)}));
          });}});
        }
      };
    },!live);
    const page=await context.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
    if(!live)await page.route('**/connection.json',async route=>{
      const response=await route.fetch(),value=await response.json();
      await route.fulfill({json:{...value,hostPlatform:'Android',hostMode:'local',hostInstanceId:instance,preparationMode:'local-http'}});
    });
    return page;
  }
  const host=await client(),player=await client();
  await host.goto(origin+'/animateur?new=1');await host.locator('#create').click();await host.locator('#game').waitFor({state:'visible'});
  const code=await host.locator('#room-code').textContent();
  await player.goto(origin+'/joueur?code='+code);await player.locator('#name').fill('Joueur local');await player.locator('#join-form button').click();
  const verified=page=>page.waitForFunction(()=>document.getElementById('route-status').dataset.verified==='true');
  await Promise.all([verified(host),verified(player)]);
  assert.equal(await host.locator('#join-help summary').isVisible(),true);
  assert.equal(await player.locator('#join-help').isVisible(),false);
  await host.locator('#join-help summary').click();
  assert.equal(await host.locator('#join-help p').filter({hasText:'Appareils à proximité'}).isVisible(),true);
  await host.locator('#join-help summary').click();
  await host.locator('#diagnostics').evaluate(el=>el.open=true);
  await host.locator('#lab-mode').check();
  assert.equal(await host.locator('#update-interface').isEnabled(),false);
  assert.match(await host.locator('#update-interface-hint').innerText(),/téléphone hôte/);
  await host.locator('#lab-mode').uncheck();
  await host.locator('#diagnostics').evaluate(el=>el.open=false);
  await host.locator('#start').click();await player.locator('.choice').filter({hasText:'Mars'}).click();await confirmSelectedAnswer(player);
  await player.waitForFunction(()=>document.getElementById('receipt').textContent.includes('confirmée'));
  await player.evaluate(()=>window.testRouteSocket.close());
  await player.waitForFunction(()=>document.getElementById('route-status').dataset.verified==='false');await verified(player);
  // Recharge hors lobby : la vérification diagnostique ne dépend pas d’un nouvel acquitté métier.
  await player.reload();await verified(player);
  if(!live){
    await player.evaluate(()=>{window.testRouteMismatch=true;window.testRouteSocket.send(JSON.stringify({v:1,type:'sync'}));});
    await player.waitForFunction(()=>document.getElementById('route-status').textContent.includes('non concordantes'));
    await player.evaluate(()=>{window.testRouteMismatch=false;window.testRouteSocket.send(JSON.stringify({v:1,type:'sync'}));});await verified(player);
  }
  // Requête extérieure simulée sans contacter Internet : le témoin doit rester dégradé pour ce chargement.
  await player.route('https://outside.kuikuiz.invalid/test',route=>route.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*'},body:'test'}));
  await player.evaluate(()=>fetch('https://outside.kuikuiz.invalid/test').catch(()=>null));
  await player.waitForFunction(()=>document.getElementById('route-status').textContent.includes('extérieure observée'));
  await player.reload();await verified(player);
  let followed=false;
  await player.route('https://outside.kuikuiz.invalid/media',route=>{followed=true;return route.fulfill({status:200,body:'invalid'});});
  await player.route('**/media/preparation.svg',route=>route.fulfill({status:302,headers:{Location:'https://outside.kuikuiz.invalid/media'}}));
  await player.reload();await player.waitForFunction(()=>document.getElementById('route-status').textContent.includes('ressources à vérifier'));
  assert.equal(followed,false);
  await player.unroute('**/media/preparation.svg');await player.reload();await verified(player);
  if(!live){
    const wrong=await client(),sockets=[];wrong.on('websocket',socket=>sockets.push(socket.url()));
    await wrong.route('**/connection.json',route=>route.fulfill({json:{hostPlatform:'Android',hostMode:'local',hostInstanceId:instance,socketPath:'ws://outside.kuikuiz.invalid/socket',preparationMode:'local-http'}}));
    await wrong.goto(origin+'/animateur?new=1');await wrong.locator('#create').click();
    await wrong.waitForFunction(()=>document.getElementById('host-status').textContent.includes('injoignable'));
    assert.equal(sockets.length,0);assert.equal(await wrong.locator('#route-status').getAttribute('data-verified'),'false');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS : '+(live?'hôte Android réel':'hôte Android simulé sur Node')+', animateur/joueur vérifiés, reconnexion et recharge, provenance et redirections contrôlées ; aucune coupure Internet requise.');
}catch(error){
  for(const context of browser?.contexts()||[])for(const page of context.pages()){
    console.error(await page.evaluate(()=>({status:document.getElementById('route-status')?.textContent,error:document.getElementById('error')?.textContent,host:document.getElementById('host-status')?.textContent})).catch(()=>({status:'page indisponible'})));
  }
  throw error;
}finally{await browser?.close();await app?.stop();await rm(directory,{recursive:true,force:true});}
