/**
 * Diagnostic pur partagé par navigateur, VM Node et pont JavaScript Android.
 * Filtre, borne et fige journaux et fiche ; contrôle les droits sans API d’environnement.
 * État mémoire distinct du moteur et du registre des réponses durables.
 */
/* Protocole de diagnostic pur partagé : aucune API Node, DOM ou Android. */
(function(root){
  var fields=['roomId','round','playerId','questionId','submissionId','type','status','code','ready','revision','check','count','phase','role','action','source','confirmed','attempt','durationMs','visibility','online','closeCode','clean','cause'];
  function size(value){var text=JSON.stringify(value),bytes=0;for(var i=0;i<text.length;i++){var n=text.charCodeAt(i);if(n<128)bytes++;else if(n<2048)bytes+=2;else if(n>=55296&&n<=56319&&i+1<text.length&&text.charCodeAt(i+1)>=56320&&text.charCodeAt(i+1)<=57343){bytes+=4;i++;}else bytes+=3;}return bytes;}
  // Double filtrage : à l’export client et à réception serveur ; aucune confiance dans le JSON reçu.
  function event(value,roomId){
    if(!value||typeof value.event!=='string'||!/^[a-z][a-z0-9.-]{0,63}$/.test(value.event)||value.details?.roomId!==roomId||!Number.isSafeInteger(value.seq)||value.seq<1||!Number.isFinite(value.at)||!Number.isFinite(value.elapsedMs))return null;
    var details={};fields.forEach(function(key){var v=value.details[key];if(typeof v==='string')details[key]=v.slice(0,key==='roomId'?128:64);else if(typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))details[key]=v;});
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
      if(message.type==='logs-summary')return {type:'logs-summary',collectionId:collection.id,session:collection.session,server:{metadata:collection.server.metadata,count:collection.server.events.length,dropped:collection.server.dropped}};
      if(!Number.isSafeInteger(message.index)||message.index<0||message.index>=collection.server.events.length)fail('logs-invalid');
      return {type:'logs-server-data',collectionId:collection.id,index:message.index,event:collection.server.events[message.index]};
    }
    if(message.type==='logs-read'){
      if(identity.role!=='host')fail('logs-forbidden');var found=collection.players.find(function(p){return p.id===message.playerId;});
      if(!found||!found.done||message.index>=found.events.length)fail('logs-invalid');
      return {type:'logs-data',collectionId:collection.id,playerId:found.id,index:message.index,event:found.events[message.index]};
    }
    if(identity.role!=='player')fail('logs-forbidden');var player=collection.players.find(function(p){return p.id===identity.playerId;});if(!player)fail('logs-forbidden');
    if(message.type==='logs-begin'){
      if(!Number.isSafeInteger(message.count)||message.count<0||message.count>300)fail('logs-limit');
      // Un transfert neuf remplace un partiel ; une réception complète n’est jamais écrasée.
      if(player.transferId!==message.transferId){if(player.done)fail('logs-complete');player.events=[];player.bytes=0;player.transferId=message.transferId;player.count=message.count;player.metadata=metadata(message.metadata);player.truncated=message.truncated===true;player.error=false;}
      else if(player.count!==message.count)fail('logs-invalid');
    }else{
      if(player.transferId!==message.transferId)fail('logs-stale');
      if(message.type==='logs-item'){
        var clean=event(message.event,identity.roomId);if(!clean)fail('logs-invalid');
        if(message.index<player.events.length){if(JSON.stringify(player.events[message.index])!==JSON.stringify(clean))fail('logs-conflict');}
        else{if(player.done||message.index!==player.events.length||player.events.length>=player.count)fail('logs-invalid');var bytes=size(clean);if(player.bytes+bytes>131072)fail('logs-limit');player.events.push(clean);player.bytes+=bytes;}
      }else if(message.type==='logs-fail'){if(!player.done)player.error=true;
      // Seule la fin acquittée après réception de tous les événements autorise le statut reçu.
      }else if(message.type==='logs-end'){if(player.events.length!==player.count)fail('logs-incomplete');player.done=true;}
      else fail('logs-invalid');
    }
    return {type:'logs-ack',kind:message.type,collectionId:collection.id,transferId:message.transferId,next:player.events.length,received:player.done};
  }
  function view(state,identity,online,selected){
    var collection=state.collection,out={enabled:state.enabled,cleanupScope:'all-local',inMemory:true,collectionId:collection?.id||null};if(state.enabled&&identity.role==='host')out.session=state.session;if(state.enabled&&state.cleanup){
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
  root.KuikuizLogs={create:create,command:command,view:view,pack:pack,cleanEvent:event,size:size,configure:configure,record:record};
})(globalThis);
