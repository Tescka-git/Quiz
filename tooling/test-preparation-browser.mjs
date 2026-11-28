import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const base=new URL('../apps/web/mock/',import.meta.url);
let mode='valid',browser;
const server=createServer(async(req,res)=>{
  const route=new Map([['/preparation.js','text/javascript'],['/preparation-manifest.json','application/json'],['/media/preparation.svg','image/svg+xml']]);
  if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Préparation isolée</title>');return;}
  if(!route.has(req.url)){res.writeHead(404).end();return;}
  if(req.url==='/media/preparation.svg'&&mode==='missing'){res.writeHead(404).end();return;}
  const bytes=await readFile(new URL(req.url.slice(1),base));
  if(req.url==='/media/preparation.svg'&&mode==='corrupt')bytes[0]^=1;
  res.writeHead(200,{'Content-Type':route.get(req.url),'Cache-Control':'no-store'}).end(bytes);
});
try{
  server.listen(0,'127.0.0.1');await once(server,'listening');
  browser=await chromium.launch({executablePath:process.env.KUIKUIZ_CHROME||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true});
  const context=await browser.newContext(),page=await context.newPage();await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.evaluate(async()=>{
    window.verify=(await import('/preparation.js')).verifyResources;
    window.manifest=await (await fetch('/preparation-manifest.json')).json();window.manifest.resources=window.manifest.resources.filter(r=>r.url==='/media/preparation.svg');
    window.resourceCache=await caches.open('kuikuiz-preparation-isolated-test');
  });
  const prepare=()=>page.evaluate(async()=>{try{return await window.verify(window.manifest,{cache:window.resourceCache});}catch(error){return {ready:false,error:error.message};}});
  mode='missing';assert.equal((await prepare()).ready,false);
  mode='corrupt';assert.equal((await prepare()).ready,false);
  mode='valid';assert.equal((await prepare()).ready,true);
  await context.setOffline(true);assert.equal((await prepare()).ready,true);
  const rendered=await page.evaluate(async()=>{
    const response=await window.resourceCache.match('/media/preparation.svg');
    const blob=URL.createObjectURL(await response.blob());
    const image=new Image();image.src=blob;await image.decode();URL.revokeObjectURL(blob);
    return {width:image.naturalWidth,height:image.naturalHeight};
  });
  assert.deepEqual(rendered,{width:640,height:240});
  await page.evaluate(()=>window.resourceCache.delete('/media/preparation.svg'));
  assert.equal((await prepare()).ready,false);
  console.log(JSON.stringify({result:'PASS',browser:browser.version(),checks:['404 refusé','corruption refusée','réparation','vrai CacheStorage relu sans réseau','image décodée hors réseau','ressource supprimée hors réseau refusée'],limits:['Sonde Chrome PC loopback, aucune recette mobile','Sonde isolée ; intégration et verrou testés séparément par test:mock:browser']}));
}finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));}
