/**
 * Diagnostic pur partagé par navigateur, VM Node et pont JavaScript Android.
 * Filtre, borne et fige journaux et fiche ; contrôle les droits sans API d’environnement.
 * État mémoire distinct du moteur et du registre des réponses durables.
 */
/* Protocole de diagnostic pur partagé : aucune API Node, DOM ou Android. */
(function(root){
  var uploadBatchSize=10;
  var fields=['roomId','round','playerId','questionId','submissionId','type','status','code','ready','revision','check','count','phase','role','action','source','confirmed','attempt','durationMs','visibility','online','closeCode','clean','cause','hostPlatform','hostInstanceId','hostVersion','hostAuthority','transport','network','metric','stage','attempted','received','failed','rejected','p50Ms','p95Ms','maxMs','limit','pending','clockMs','targetMs','uncertaintyMs'];
  function size(value){var text=JSON.stringify(value),bytes=0;for(var i=0;i<text.length;i++){var n=text.charCodeAt(i);if(n<128)bytes++;else if(n<2048)bytes+=2;else if(n>=55296&&n<=56319&&i+1<text.length&&text.charCodeAt(i+1)>=56320&&text.charCodeAt(i+1)<=57343){bytes+=4;i++;}else bytes+=3;}return bytes;}
  // Double filtrage : à l’export client et à réception serveur ; aucune confiance dans le JSON reçu.
  function event(value,roomId){
    if(!value||typeof value.event!=='string'||!/^[a-z][a-z0-9.-]{0,63}$/.test(value.event)||value.details?.roomId!==roomId||!Number.isSafeInteger(value.seq)||value.seq<1||!Number.isFinite(value.at)||!Number.isFinite(value.elapsedMs))return null;
    var details={};fields.forEach(function(key){var v=value.details[key];if(typeof v==='string')details[key]=v.slice(0,['roomId','hostAuthority'].includes(key)?128:64);else if(typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))details[key]=v;});
    if(Array.isArray(value.details.samplesMs))details.samplesMs=value.details.samplesMs.filter(function(v){return Number.isFinite(v)&&v>=0&&v<=5000;}).slice(-20);
    var out={runId:typeof value.runId==='string'?value.runId.slice(0,64):'',seq:value.seq,at:value.at,elapsedMs:Math.max(0,value.elapsedMs),event:value.event,details:details};
    if(JSON.stringify(out).length>900)out.details={roomId:roomId,code:'details-truncated'};
    return out;
  }
  function metadata(value){value=value||{};var out={};['version','clientId','browser','platform','language','deviceLabel'].forEach(function(key){if(typeof value[key]==='string')out[key]=value[key].slice(0,key==='browser'?256:64);});return out;}
  function session(value){var out={};value=value||{};['label','scenario','network'].forEach(function(key){if(typeof value[key]==='string')out[key]=value[key].slice(0,120);});return out;}
  function pack(reports,roomId){
    var events=[];reports.slice(-5).forEach(function(report){(report.events||[]).forEach(function(e){var clean=event(Object.assign({},e,{runId:report.runId}),roomId);if(clean)events.push(clean);});});
    var selected=[],bytes=0;for(var i=events.length-1;i>=0&&selected.length<300;i--){var next=size(events[i]);if(bytes+next>131072)break;selected.push(events[i]);bytes+=next;}
    return {events:selected.reverse(),truncated:selected.length<events.length,metadata:metadata(reports[reports.length-1]?.metadata)};
  }
  function create(){return {enabled:false,collection:null,cleanup:null,session:{},server:{seq:0,dropped:0,events:[],metadata:{}}};}
  function configure(state,value){if(state.enabled)state.server.metadata=metadata(value);}
  function record(state,identity,name,details,at,elapsedMs){
    try{
      if(!state?.enabled)return;
      var server=state.server,clean=event({seq:server.seq+1,at:at,elapsedMs:elapsedMs,event:name,details:Object.assign({},details,{roomId:identity.roomId,role:identity.role})},identity.roomId);
      if(!clean)return;server.seq++;server.events.push(clean);if(server.events.length>300){server.events.shift();server.dropped++;}
    }catch(_){} // Le diagnostic ne doit pas modifier le résultat métier.
  }
  // Au plus vingt événements filtrés par réponse, sur la photographie de collecte.
  function readEvents(events,message){
    if(message.count===undefined)return {event:events[message.index]};
    if(!Number.isSafeInteger(message.count)||message.count<1||message.count>20)throw Error('logs-invalid');
    return {events:events.slice(message.index,message.index+message.count)};
  }
  function appendEvents(player,index,events,roomId){
    if(!Number.isSafeInteger(index)||index<0||index>player.events.length||
      !Array.isArray(events)||!events.length||events.length>uploadBatchSize||index+events.length>player.count)
      throw Error('logs-invalid');
    var appended=[],bytes=player.bytes;
    for(var i=0;i<events.length;i++){
      var clean=event(events[i],roomId);if(!clean)throw Error('logs-invalid');
      var position=index+i;
      if(position<player.events.length){
        if(JSON.stringify(player.events[position])!==JSON.stringify(clean))throw Error('logs-conflict');
      }else{
        if(player.done)throw Error('logs-invalid');
        bytes+=size(clean);if(bytes>131072)throw Error('logs-limit');
        appended.push(clean);
      }
    }
    // Un rejet au milieu d’un lot ne doit pas laisser son préfixe enregistré.
    player.events.push(...appended);player.bytes=bytes;
  }
  function command(state,identity,message,roster,online,phase,id){
    function fail(code){throw Error(code);}
    if(message.type==='lab-mode'){
      if(identity.role!=='host')fail('logs-forbidden');state.enabled=message.enabled;if(!state.enabled){state.collection=null;state.cleanup=null;state.session={};state.server={seq:0,dropped:0,events:[],metadata:{}};}return null;
    }
    if(!state.enabled)fail('logs-disabled');
    if(message.type==='logs-clear-request'){
      if(identity.role!=='host')fail('logs-forbidden');
      if(['open','expired','armed','collecting'].includes(phase))fail('logs-busy');if(roster.length>30)fail('logs-limit');
      if(state.collection?.players.some(function(p){return online.includes(p.id)&&p.transferId&&!p.done&&!p.error;}))fail('logs-busy');
      state.cleanup={id:id,scope:message.scope==='all-local'?'all-local':'room',host:false,players:roster.map(function(p){return {id:p.id,name:p.name,done:false,eligible:online.includes(p.id)};})};
      state.server={seq:state.server.seq,dropped:0,events:[],metadata:state.server.metadata};return null;
    }
    if(message.type==='logs-clear-ack'){
      if(!state.cleanup||state.cleanup.id!==message.cleanupId)fail('logs-stale');
      if(state.cleanup.scope==='all-local'&&message.scope!=='all-local'){
        if(identity.role==='host')state.cleanup.hostUpgrade=true;
        else{var older=state.cleanup.players.find(function(p){return p.id===identity.playerId;});if(!older||!older.eligible)fail('logs-forbidden');older.needsUpdate=true;}
        return {type:'logs-error',code:'logs-update-required'};
      }
      if(identity.role==='host')state.cleanup.host=true;
      else{var cleared=state.cleanup.players.find(function(p){return p.id===identity.playerId;});if(!cleared||!cleared.eligible)fail('logs-forbidden');cleared.done=true;}
      return {type:'logs-cleared',cleanupId:state.cleanup.id};
    }
    if(message.type==='logs-session'){
      if(identity.role!=='host')fail('logs-forbidden');state.session=session(message.session);return {type:'logs-session-saved',session:state.session};
    }
    if(message.type==='logs-request'){
      if(identity.role!=='host')fail('logs-forbidden');if(['open','expired','armed','collecting'].includes(phase))fail('logs-busy');if(roster.length>30)fail('logs-limit');
      // Copier le journal serveur et la fiche : les lectures paginées doivent rester cohérentes.
      state.collection={id:id,session:Object.assign({id:id,roomId:identity.roomId,expectedPlayers:roster.length},state.session),server:JSON.parse(JSON.stringify(state.server)),players:roster.map(function(p){return {id:p.id,name:p.name,events:[],bytes:0,transferId:null,count:0,done:false,truncated:false,metadata:{}};})};return null;
    }
    var collection=state.collection;if(!collection||message.collectionId!==collection.id)fail('logs-stale');
    if(message.type==='logs-summary'||message.type==='logs-server-read'){
      if(identity.role!=='host')fail('logs-forbidden');
      if(message.type==='logs-summary')return {type:'logs-summary',collectionId:collection.id,session:collection.session,readBatchSize:20,server:{metadata:collection.server.metadata,count:collection.server.events.length,dropped:collection.server.dropped}};
      if(!Number.isSafeInteger(message.index)||message.index<0||message.index>=collection.server.events.length)fail('logs-invalid');
      return {type:'logs-server-data',collectionId:collection.id,index:message.index,...readEvents(collection.server.events,message)};
    }
    if(message.type==='logs-read'){
      if(identity.role!=='host')fail('logs-forbidden');var found=collection.players.find(function(p){return p.id===message.playerId;});
      if(!found||!found.done||!Number.isSafeInteger(message.index)||message.index<0||message.index>=found.events.length)fail('logs-invalid');
      return {type:'logs-data',collectionId:collection.id,playerId:found.id,index:message.index,...readEvents(found.events,message)};
    }
    if(identity.role!=='player')fail('logs-forbidden');var player=collection.players.find(function(p){return p.id===identity.playerId;});if(!player)fail('logs-forbidden');
    if(message.type==='logs-begin'){
      if(!Number.isSafeInteger(message.count)||message.count<0||message.count>300)fail('logs-limit');
      // Un transfert neuf remplace un partiel ; une réception complète n’est jamais écrasée.
      if(player.transferId!==message.transferId){if(player.done)fail('logs-complete');player.events=[];player.bytes=0;player.transferId=message.transferId;player.count=message.count;player.metadata=metadata(message.metadata);player.truncated=message.truncated===true;player.error=false;}
      else if(player.count!==message.count)fail('logs-invalid');
    }else{
      if(player.transferId!==message.transferId)fail('logs-stale');
      if(message.type==='logs-item'||message.type==='logs-batch'){
        if(message.type==='logs-batch'&&size(message)>4096)fail('logs-limit');
        appendEvents(player,message.index,message.type==='logs-item'?[message.event]:message.events,identity.roomId);
      }else if(message.type==='logs-fail'){if(!player.done)player.error=true;
      // Seule la fin acquittée après réception de tous les événements autorise le statut reçu.
      }else if(message.type==='logs-end'){if(player.events.length!==player.count)fail('logs-incomplete');player.done=true;}
      else fail('logs-invalid');
    }
    return {type:'logs-ack',kind:message.type,collectionId:collection.id,transferId:message.transferId,next:player.events.length,received:player.done};
  }
  function view(state,identity,online,selected){
    var collection=state.collection,out={enabled:state.enabled,cleanupScope:'all-local',inMemory:true,uploadBatchSize:uploadBatchSize,collectionId:collection?.id||null};if(state.enabled&&identity.role==='host')out.session=state.session;if(state.enabled&&state.cleanup){
      var cleanup=state.cleanup,actor=identity.role==='host'?null:cleanup.players.find(function(p){return p.id===identity.playerId;});
      out.cleanup={id:cleanup.id,scope:cleanup.scope||'room',requested:identity.role==='host'?!cleanup.host:Boolean(actor&&actor.eligible&&!actor.done&&selected)};
      if(identity.role==='host')out.cleanup.players=[{name:'Animateur',done:cleanup.host,online:true,needsUpdate:Boolean(cleanup.hostUpgrade)}].concat(cleanup.players.map(function(p){return {name:p.name,done:p.done,needsUpdate:Boolean(p.needsUpdate),online:p.eligible&&online.includes(p.id)};}));
    }
    if(!state.enabled||!collection)return out;
    function status(p){return p.done?'reçu':p.error?'échec':!online.includes(p.id)?'déconnecté':p.transferId?'en transfert':'demandé';}
    if(identity.role==='host')out.players=collection.players.map(function(p){return {id:p.id,name:p.name,status:status(p),count:p.events.length,received:p.done,truncated:p.truncated,metadata:p.metadata};});
    else{var p=collection.players.find(function(p){return p.id===identity.playerId;});out.requested=Boolean(p&&!p.done&&selected);out.received=Boolean(p?.done);}
    return out;
  }
  // Bilan dérivé des traces filtrées ; dernière synthèse par chargement et contexte, sans double comptage.
  function measurements(reports){return reports.map(function(report,index){
    var latest=new Map();(report.events||[]).forEach(function(e){
      var d=e.details;if(e.event!=='latency.summary'||!d||!['probe','answer'].includes(d.metric)||!['before','during'].includes(d.stage)||!Array.isArray(d.samplesMs))return;
      if(!['attempted','failed','rejected'].every(function(k){return Number.isInteger(d[k])&&d[k]>=0&&d[k]<=20;})||d.samplesMs.length+d.failed+d.rejected>d.attempted)return;
      var context=[d.metric,d.stage,d.network,d.hostPlatform,d.hostVersion,d.hostAuthority,d.transport];
      var key=JSON.stringify([e.runId||'',context]),previous=latest.get(key);
      if(!previous||e.seq>previous.seq)latest.set(key,{seq:e.seq,context:context,details:d});
    });
    var groups=new Map();latest.forEach(function(item){var key=JSON.stringify(item.context),g=groups.get(key);
      if(!g){g={metric:item.context[0],stage:item.context[1],network:item.context[2],hostPlatform:item.context[3],hostVersion:item.context[4],hostAuthority:item.context[5],transport:item.context[6],attempted:0,failed:0,rejected:0,samples:[]};groups.set(key,g);}
      g.attempted+=item.details.attempted;g.failed+=item.details.failed;g.rejected+=item.details.rejected;g.samples=g.samples.concat(item.details.samplesMs.filter(function(n){return Number.isFinite(n)&&n>=0&&n<=5000;}));
    });
    return {role:index===0?'host':'player',id:report.id||report.metadata?.clientId||'',name:report.name||'',deviceLabel:report.metadata?.deviceLabel||'',available:index===0||report.received!==false,groups:Array.from(groups.values()).map(function(g){
      g.samples.sort(function(a,b){return a-b;});var n=g.samples.length;g.received=n;g.pending=Math.max(0,g.attempted-n-g.failed-g.rejected);
      if(n){g.p50Ms=(g.samples[Math.floor((n-1)/2)]+g.samples[Math.floor(n/2)])/2;g.p95Ms=g.samples[Math.ceil(n*.95)-1];g.maxMs=g.samples[n-1];}delete g.samples;return g;
    })};
  });}
  root.KuikuizLogs={create:create,command:command,view:view,pack:pack,cleanEvent:event,size:size,configure:configure,record:record,measurements:measurements};
})(globalThis);
