/** Format de données du paquet hôte, sans API d'environnement ni code téléchargé. */
(function(root){
  function normalize(value){
    function fail(){throw Error('host-package-invalid');}
    function text(v,max){return typeof v==='string'&&v.length>0&&v.length<=max;}
    if(!value||value.schema!==1||!text(value.id,64)||!text(value.title,100)||!Array.isArray(value.questions)||!value.questions.length||value.questions.length>30)fail();
    var ids=[];
    var questions=value.questions.map(function(q){
      if(!q||!text(q.id,32)||ids.includes(q.id)||!text(q.text,300)||!Array.isArray(q.choices)||q.choices.length<2||q.choices.length>6||!Number.isFinite(q.durationMs)||q.durationMs<1000||q.durationMs>600000||!Number.isFinite(q.maxPoints)||q.maxPoints<0||q.maxPoints>100000||!['fixed','speed'].includes(q.scoring))fail();
      ids.push(q.id);var options=[];
      var choices=q.choices.map(function(c){if(!c||!text(c.id,32)||options.includes(c.id)||!text(c.text,200))fail();options.push(c.id);return {id:c.id,text:c.text};});
      if(!options.includes(q.correctOption))fail();
      return {id:q.id,text:q.text,choices:choices,correctOption:q.correctOption,durationMs:q.durationMs,maxPoints:q.maxPoints,scoring:q.scoring};
    });
    // Premier lot : une illustration connue, aucun chemin arbitraire ou fichier exécutable.
    if(!Array.isArray(value.resources)||value.resources.length!==1)fail();var image=value.resources[0];
    if(!image||image.path!=='media/preparation.svg'||image.mime!=='image/svg+xml'||!Number.isSafeInteger(image.bytes)||image.bytes<1||image.bytes>524288||!/^[a-f0-9]{64}$/.test(image.sha256)||!text(image.data,699052)||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(image.data))fail();
    return {schema:1,id:value.id,title:value.title,questions:questions,resources:[{path:image.path,mime:image.mime,bytes:image.bytes,sha256:image.sha256,data:image.data}]};
  }
  root.KuikuizHostPackage={normalize:normalize};
})(globalThis);
