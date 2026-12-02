/** Adaptateur navigateur du choix d’hôte : aucune règle métier ni accès Android direct. */
export function androidLaunchUrl({mode,quiz,laboratory,trial={}}){
  const url=new URL('kuikuiz://host');
  url.searchParams.set('mode',mode==='buzzer'?'buzzer':'quiz');
  url.searchParams.set('quiz',['classic','music','music2'].includes(quiz)?quiz:'classic');
  if(laboratory){
    url.searchParams.set('laboratory','1');
    for(const key of ['label','scenario','network'])url.searchParams.set(key,String(trial[key]||'').slice(0,120));
  }
  return url.href;
}

export function createHostingChoice({params,notice}){
  const select=document.getElementById('hosting-mode'),hint=document.getElementById('hosting-description');
  let localHost=false,known=false;
  select.disabled=true;document.getElementById('create').disabled=true;
  for(const [id,key,values] of [['room-mode','mode',['quiz','buzzer']],['quiz-theme','quiz',['classic','music','music2']]]){
    if(values.includes(params.get(key)))document.getElementById(id).value=params.get(key);
  }
  function render(){
    document.getElementById('create').textContent=select.value==='local'&&!localHost?'Ouvrir l’hébergement Android':'Créer une partie';
    hint.textContent=select.value==='local'?
      (localHost?'Cette partie reste sur l’hôte Android. Les joueurs doivent rejoindre son réseau local.':'L’application Kuikuiz doit être installée sur le téléphone Android hôte. Elle démarrera le serveur local ; connectez les joueurs à son point d’accès.'):
      'La partie utilise le serveur Internet. Le point d’accès d’un téléphone ne déplace pas le serveur.';
  }
  select.onchange=render;
  // La page publique ne décide jamais qu’elle est devenue locale à partir d’un paramètre d’URL.
  const ready=fetch('/connection.json',{cache:'no-store',signal:AbortSignal.timeout(5000)}).then(async response=>{
    if(!response.ok)throw Error();
    const config=await response.json();localHost=config.hostPlatform==='Android';known=true;
    select.value=localHost?'local':'server';
    select.querySelector('[value="server"]').disabled=localHost;
    render();return localHost;
  }).catch(()=>{notice('Impossible de vérifier l’hôte. Vérifiez le réseau puis réessayez.');return null;})
    .finally(()=>{select.disabled=false;document.getElementById('create').disabled=false;});
  render();
  return {
    ready,
    async canCreate(){await ready;if(!known){notice('Hôte non vérifié. Rechargez la page lorsque le réseau est disponible.');return false;}return select.value==='server'||localHost;},
    get wantsLocal(){return known&&select.value==='local';},
    launch(options){
      const url=androidLaunchUrl(options);
      notice('Ouvrez Kuikuiz sur le téléphone Android hôte pour démarrer la partie locale. Si l’application ne s’ouvre pas, ouvrez-la depuis son icône.');
      // Déclenché par un toucher : aucune tentative HTTPS → ws local depuis cette page.
      location.href=url;
    }
  };
}
