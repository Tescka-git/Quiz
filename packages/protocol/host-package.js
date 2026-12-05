/** Format de données du paquet hôte, sans API d'environnement ni code téléchargé. */
(function(root){
  function normalize(value){
    function fail(){throw Error('host-package-invalid');}
    function text(v,max){return typeof v==='string'&&v.length>0&&v.length<=max;}
    if(!value||value.schema!==1||!text(value.id,64)||!text(value.title,100)||!Array.isArray(value.questions)||!value.questions.length||value.questions.length>30)fail();
    var ids=[];
    var questions=value.questions.map(function(q){
      if(!q||!text(q.id,32)||ids.includes(q.id)||!text(q.text,300)||!Array.isArray(q.choices)||q.choices.length>6||!Number.isFinite(q.durationMs)||q.durationMs<1000||q.durationMs>600000||!Number.isFinite(q.maxPoints)||q.maxPoints<0||q.maxPoints>100000||!['fixed','speed'].includes(q.scoring))fail();
      ids.push(q.id);var options=[];
      var choices=q.choices.map(function(c){if(!c||!text(c.id,32)||options.includes(c.id)||!text(c.text,200))fail();options.push(c.id);return {id:c.id,text:c.text};});
      if([q.correctOption,q.correctOptions,q.acceptedTexts,q.target].filter(function(entry){return entry!==undefined;}).length!==1)fail();
      var media;
      if(q.media!==undefined){
        var m=q.media;
        if(m?.kind==='image'&&m.url==='/media/apollo17.jpg'&&text(m.alt,160))media={kind:m.kind,url:m.url,alt:m.alt};
        else if(m?.kind==='audio'&&m.url==='/media/three-notes.wav'||m?.kind==='video'&&m.url==='/media/four-circles.mp4')media={kind:m.kind,url:m.url};
        else fail();
      }
      var correction={correctOption:q.correctOption};
      if(q.acceptedTexts!==undefined){
        if(choices.length||q.sequence!==undefined||q.prompts!==undefined||
          !Array.isArray(q.acceptedTexts)||!q.acceptedTexts.length||q.acceptedTexts.length>8||
          !q.acceptedTexts.every(function(answer){return text(answer,160)&&answer.trim();}))fail();
        correction={acceptedTexts:q.acceptedTexts.slice()};
      }else if(q.target!==undefined){
        if(choices.length||q.sequence!==undefined||q.prompts!==undefined||media?.kind!=='image'||
          !Array.isArray(q.target)||q.target.length!==2||!q.target.every(function(n){return Number.isFinite(n)&&n>=0&&n<=1;}))fail();
        correction={target:q.target.slice()};
      }else if(choices.length<2)fail();
      else if(q.correctOptions!==undefined){
        if(q.correctOption!==undefined||!Array.isArray(q.correctOptions)||!q.correctOptions.length||
          !q.correctOptions.every(function(id,index){return options.includes(id)&&q.correctOptions.indexOf(id)===index;}))fail();
        correction={correctOptions:q.correctOptions.slice()};
        if(q.sequence==='order'&&q.correctOptions.length===options.length&&q.prompts===undefined)correction.sequence='order';
        else if(q.sequence==='pairs'&&Array.isArray(q.prompts)&&q.prompts.length===q.correctOptions.length&&q.prompts.every(function(label){return text(label,200);})){
          correction.sequence='pairs';correction.prompts=q.prompts.slice();
        }else if(q.sequence!==undefined||q.prompts!==undefined)fail();
      }else if(!options.includes(q.correctOption)||q.sequence!==undefined||q.prompts!==undefined)fail();
      return {id:q.id,text:q.text,choices:choices,...correction,...(media?{media}:{}),durationMs:q.durationMs,maxPoints:q.maxPoints,scoring:q.scoring};
    });
    // Premier lot : une illustration connue, aucun chemin arbitraire ou fichier exécutable.
    if(!Array.isArray(value.resources)||value.resources.length!==1)fail();var image=value.resources[0];
    if(!image||image.path!=='media/preparation.svg'||image.mime!=='image/svg+xml'||!Number.isSafeInteger(image.bytes)||image.bytes<1||image.bytes>524288||!/^[a-f0-9]{64}$/.test(image.sha256)||!text(image.data,699052)||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(image.data))fail();
    return {schema:1,id:value.id,title:value.title,questions:questions,resources:[{path:image.path,mime:image.mime,bytes:image.bytes,sha256:image.sha256,data:image.data}]};
  }
  root.KuikuizHostPackage={normalize:normalize};
})(globalThis);
