/** Page de récupération non mise en cache : activation uniquement sur action explicite. */
const button=document.getElementById('install'),status=document.getElementById('status');
function waitFor(predicate){return new Promise((resolve,reject)=>{const start=Date.now();const timer=setInterval(()=>{if(predicate()){clearInterval(timer);resolve();}else if(Date.now()-start>60000){clearInterval(timer);reject(Error('timeout'));}},100);});}
button.onclick=async()=>{
  button.disabled=true;status.textContent='Téléchargement de la nouvelle interface…';
  try{
    const registration=await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'});
    await registration.update();
    await waitFor(()=>!registration.installing);
    const waiting=registration.waiting;
    if(waiting){waiting.postMessage({type:'activate-update'});await waitFor(()=>registration.active===waiting&&waiting.state==='activated');}
    else await waitFor(()=>registration.active?.state==='activated');
    const channel=new MessageChannel();
    await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{channel.port1.close();reject(Error('version'));},5000);channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();event.data?.cache==='kuikuiz-mock-shell-v77'?resolve():reject(Error('version'));};registration.active.postMessage({type:'query-version'},[channel.port2]);});
    status.textContent='Mise à jour installée. Retour à l’accueil…';location.replace('/');
  }catch{status.textContent='La mise à jour n’a pas pu être terminée. Vérifiez la connexion puis réessayez. Vos accès sont conservés.';button.disabled=false;}
};

// Le clic dans Diagnostic est déjà l’action explicite d’installation.
button.click();
