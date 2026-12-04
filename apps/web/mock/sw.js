/**
 * Service worker : cache des écrans et ressources publiques explicitement autorisés.
 * Ne cache ni réponses ni API de partie ; attend avant de remplacer une interface active.
 * La préparation de session doit accéder directement aux octets fournis par l’hôte.
 */
// Changer cette version à chaque modification des ressources de l'interface.
const CACHE='kuikuiz-mock-shell-v66';
const FILES=['/','/app.js','/hosting.js','/route-audit.js','/route-audit-ui.js','/latency.js','/latency-ui.js','/local-preparation.js','/join-card.js','/qr-generator.js','/offline.js','/journal.js','/diagnostic.js','/buzzer-ui.js','/collection.js','/laboratory.js','/saved-access.js','/log-collection.js','/preparation.js','/style.css','/manifest.webmanifest','/icon.svg','/connection.json'];
const PAGES=['/','/animateur','/joueur'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new Request(path,{cache:'reload'})))));
  // Pas de skipWaiting : ne pas remplacer l'interface d'une partie en cours.
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('kuikuiz-mock-shell-')&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  if(request.headers.get('X-Kuikuiz-Preparation')==='1'){event.respondWith(fetch(request));return;}
  if(url.pathname==='/connection.json'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE),controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),1500);
      try{
        const response=await fetch(request,{cache:'no-store',signal:controller.signal});
        if(!response.ok)throw new Error('Configuration indisponible');
        const config=await response.clone().json();
        if(typeof config.socketPath!=='string')throw new Error('Configuration invalide');
        await cache.put('/connection.json',response.clone());return response;
      }catch{return await cache.match('/connection.json')||Response.error();}
      finally{clearTimeout(timeout);}
    })());return;
  }
  const path=request.mode==='navigate'&&PAGES.includes(url.pathname)?'/':url.pathname;
  if(!FILES.includes(path)||path==='/connection.json'){
    if(path==='/media/preparation.svg')event.respondWith((async()=>{
      for(const name of await caches.keys())if(name.startsWith('kuikuiz-session-resources-')){
        const cached=await (await caches.open(name)).match(path);if(cached)return cached;
      }
      return fetch(request);
    })());
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE),cached=await cache.match(path);
    if(cached)return cached;
    const response=await fetch(path,{cache:'no-store'});
    if(response.ok)await cache.put(path,response.clone());return response;
  })());
});

// L’activation immédiate est réservée au bouton explicite de récupération.
self.addEventListener('message',event=>{if(event.data?.type==='activate-update')event.waitUntil(self.skipWaiting());});
self.addEventListener('message',event=>{if(event.data?.type==='query-version')event.ports[0]?.postMessage({cache:CACHE});});
