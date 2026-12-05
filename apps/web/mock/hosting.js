/**
 * Adaptateur navigateur du contexte d’hébergement réellement ouvert.
 * Le choix Serveur/Local appartient au lanceur natif ; la page ne change pas d’hôte.
 */
export function readHostContext({params,notice}){
  let known=false;
  document.getElementById('create').disabled=true;
  for(const [id,key,values] of [['room-mode','mode',['quiz','buzzer']],['quiz-theme','quiz',['classic','music','music2']]]){
    if(values.includes(params.get(key)))document.getElementById(id).value=params.get(key);
  }
  // Un paramètre d’URL ne suffit jamais à déclarer un serveur Android local.
  const ready=fetch('/connection.json',{cache:'no-store',signal:AbortSignal.timeout(5000)}).then(async response=>{
    if(!response.ok)throw Error();
    const config=await response.json();
    if(!['Android','Node.js'].includes(config.hostPlatform)||typeof config.socketPath!=='string')throw Error();
    if(params.get('quiz')==='colleagues'&&config.colleaguesQuiz!==true)throw Error();
    if(config.colleaguesQuiz===true){
      const themes=document.getElementById('quiz-theme');
      themes.add(new Option('Culture générale — entre collègues · 10 questions','colleagues'));
      if(params.get('quiz')==='colleagues')themes.value='colleagues';
    }
    if(params.get('quiz')==='metal'&&config.mixedQuiz!==true)throw Error();
    if(config.mixedQuiz===true){
      const themes=document.getElementById('quiz-theme');
      themes.add(new Option('Metal en live · 10 questions','metal'));
      if(params.get('quiz')==='metal')themes.value='metal';
    }
    if(params.get('quiz')==='formats'&&config.formatsQuiz!==true)throw Error();
    if(config.formatsQuiz===true){
      const themes=document.getElementById('quiz-theme');
      themes.add(new Option('Répétition — les formats · 11 questions','formats'));
      if(params.get('quiz')==='formats')themes.value='formats';
    }
    known=true;return config.hostPlatform==='Android';
  }).catch(()=>{notice('Impossible de vérifier l’hôte. Vérifiez le réseau puis rechargez cette page.');return null;})
    .finally(()=>{document.getElementById('create').disabled=!known;});
  return {ready,async canCreate(){await ready;return known;}};
}
