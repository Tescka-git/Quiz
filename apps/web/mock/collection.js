/**
 * Interface navigateur de collecte laboratoire, raccordée à diagnostic.js.
 * Transferts acquittés et export groupé ; droits et plafonds sont contrôlés sur l’hôte.
 * Données serveur en mémoire uniquement : exporter avant arrêt.
 */
import {isLaboratory,setLaboratory} from '/laboratory.js';
import {journal,clearJournal} from '/diagnostic.js';
const $=id=>document.getElementById(id),pause=()=>new Promise(resolve=>setTimeout(resolve,70));
function id(){const bytes=new Uint8Array(12);crypto.getRandomValues(bytes);return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
export function createCollectionUI({send,role,generation,available,beforePack=()=>{},canArchive=()=>false,archive,canExportHttp=()=>false,exportHttp,onReady=()=>{}}){
  let state,pending,lastUpload='',downloading=false,sentLab='',trialPending=null,trialSent=false,readProgress='',lastCleanup='',cleanupAckKey='';
  let pendingHostCopy=null,hostCopy=null,archiving=false;
  // Copie de collecte distincte du journal vivant : survivre au rinçage et à une recharge de l’onglet.
  const hostCopyKey='kuikuiz.debug.collection-host';
  try{const saved=JSON.parse(sessionStorage.getItem(hostCopyKey));if(saved&&typeof saved.roomId==='string'&&typeof saved.collectionId==='string'&&Array.isArray(saved.report?.events)&&globalThis.KuikuizLogs.size(saved.report)<=131072)hostCopy=saved;}catch{}
  function hostReport(snapshot){return hostCopy?.roomId===snapshot.roomId&&hostCopy.collectionId===snapshot.lab?.collectionId?hostCopy.report:globalThis.KuikuizLogs.pack(journal.reports(),snapshot.roomId);}
  // Une requête en vol, avec réponse corrélée ; une coupure la rejette sans annoncer de réception.
  function rpc(message,match){return new Promise((resolve,reject)=>{
    if(pending){reject(Error('logs-busy'));return;}
    const timer=setTimeout(()=>{pending=null;reject(Error('logs-timeout'));},8000);
    pending={collectionId:message.collectionId,match,resolve:value=>{clearTimeout(timer);pending=null;resolve(value);},reject:error=>{clearTimeout(timer);pending=null;reject(error);}};
    if(!send(message))pending.reject(Error('logs-disconnected'));
  });}
  function message(value){
    if(value.type==='logs-session-saved'){
      trialPending=null;trialSent=false;onReady();
    }
    if(value.type==='logs-error'){
      if(pending&&value.collectionId&&pending.collectionId!==value.collectionId)return;
      $('collection-notice').textContent='Collecte non terminée : '+value.code;
      if(pending)pending.reject(Error(value.code));return;
    }
    if(pending?.match(value))pending.resolve(value);
  }
  async function upload(snapshot,key){
    const currentGeneration=generation(),collectionId=snapshot.lab.collectionId,transferId=id();
    beforePack();const data=globalThis.KuikuizLogs.pack(journal.reports(),snapshot.roomId);
    // Une collecte remplacée ou une nouvelle connexion invalide le transfert en cours.
    const active=()=>{if(generation()!==currentGeneration||!available()||!state?.lab?.enabled||state.lab.collectionId!==collectionId)throw Error('logs-disconnected');};
    const ack=kind=>value=>value.type==='logs-ack'&&value.kind===kind&&value.collectionId===collectionId&&value.transferId===transferId;
    try{
      journal.record('collection.started',{roomId:snapshot.roomId,count:data.events.length});active();
      const batchSize=snapshot.lab.uploadBatchSize===10?10:1;
      function uploadMessage(index){
        if(batchSize===1)return {type:'logs-item',collectionId,transferId,index,event:data.events[index]};
        const events=data.events.slice(index,index+batchSize);
        const message={type:'logs-batch',collectionId,transferId,index,events};
        while(events.length&&globalThis.KuikuizLogs.size({v:1,...message})>4096)events.pop();
        if(!events.length)throw Error('logs-limit');
        return message;
      }
      const opening=await rpc({type:'logs-begin',collectionId,transferId,count:data.events.length,metadata:data.metadata,truncated:data.truncated},ack('logs-begin'));
      if(opening.next!==0)throw Error('logs-incomplete');
      for(let index=0;index<data.events.length;){
        await pause();active();
        const message=uploadMessage(index),next=index+(message.events?.length||1);
        const reply=await rpc(message,ack(message.type));
        if(reply.next!==next)throw Error('logs-incomplete');
        index=next;
      }
      await pause();active();const ending=await rpc({type:'logs-end',collectionId,transferId},ack('logs-end'));
      if(!ending.received||ending.next!==data.events.length)throw Error('logs-incomplete');
      journal.record('collection.sent',{roomId:snapshot.roomId,count:data.events.length});
      $('collection-notice').textContent='Journal transmis en mémoire à l’hôte.';
    }catch{if(available()&&state?.lab?.collectionId===collectionId)send({type:'logs-fail',collectionId,transferId});journal.record('collection.failed',{roomId:snapshot.roomId});$('collection-notice').textContent='Journal non transmis complètement. L’export individuel reste disponible.';}
  }
  function update(snapshot){
    if(state?.roomId!==snapshot?.roomId||state?.lab?.collectionId!==snapshot?.lab?.collectionId){$('archive-notice').hidden=true;$('archive-notice').textContent='';}
    if(pending&&state?.lab?.collectionId!==snapshot?.lab?.collectionId)pending.reject(Error('logs-stale'));
    state=snapshot;const lab=state?.lab;
    if(role==='host'&&pendingHostCopy?.roomId===state?.roomId&&lab?.collectionId&&lab.collectionId!==pendingHostCopy.previous){
      hostCopy={roomId:state.roomId,collectionId:lab.collectionId,report:pendingHostCopy.report};pendingHostCopy=null;
      try{sessionStorage.setItem(hostCopyKey,JSON.stringify(hostCopy));}catch{}
    }
    if(role==='player'&&state){if(isLaboratory()!==Boolean(lab?.enabled))setLaboratory(Boolean(lab?.enabled),false);$('lab-mode').disabled=true;}
    const cleanup=lab?.cleanup;
    $('clear-room-journals').disabled=!available()||!lab?.enabled||lab?.cleanupScope!=='all-local'||downloading||archiving||['open','expired','armed','collecting'].includes(state?.phase);
    $('cleanup-status').textContent=role==='host'&&cleanup?.players?cleanup.players.map(p=>p.name+' : '+(p.done?'effacé':p.needsUpdate?'mise à jour requise':p.online?'en attente':'absent, non confirmé')).join(' · '):'';
    if(cleanup?.requested&&cleanupAckKey!==generation()+':'+cleanup.id&&available()){
      cleanupAckKey=generation()+':'+cleanup.id;
      if(lastCleanup!==cleanup.id&&clearJournal(cleanup.scope==='all-local'?undefined:state.roomId))lastCleanup=cleanup.id;
      if(lastCleanup===cleanup.id)send({type:'logs-clear-ack',cleanupId:cleanup.id,scope:cleanup.scope||'room'});
      else $('collection-notice').textContent='Effacement du stockage non confirmé sur cet appareil.';
    }
    $('lab-controls').hidden=role!=='host'||!state?.lab?.enabled;
    $('collect-logs').disabled=!available()||!lab?.enabled||['open','expired','armed','collecting'].includes(state?.phase)||downloading||archiving;
    $('archive-collection').hidden=role!=='host'||!canArchive();
    $('archive-target').hidden=role!=='host'||!canArchive()||!canExportHttp()||!lab?.collectionId;
    $('archive-collection').disabled=(!available()&&!canExportHttp())||!lab?.enabled||!lab?.collectionId||archiving;
    $('export-collection').disabled=(!available()&&!canExportHttp())||!lab?.enabled||!lab?.collectionId||downloading;
    $('collection-status').textContent=role==='host'&&lab?.enabled?(lab.players||[]).map(p=>p.name+' — '+p.status+' ('+p.count+' événements)').join('\n')+(readProgress?'\n'+readProgress:''):'';
    $('lab-notice').hidden=!lab?.enabled;
    $('trial-summary').textContent=[lab?.session?.label,lab?.session?.scenario,lab?.session?.network].filter(Boolean).join(' · ');
    if(role==='host'&&available()&&isLaboratory()&&!lab?.enabled){
      const key=generation()+':'+state.roomId+':true';if(sentLab!==key){sentLab=key;send({type:'lab-mode',enabled:true});}
    }
    if(role==='host'&&available()&&lab?.enabled&&trialPending?.roomId===state.roomId&&!trialSent){trialSent=true;send({type:'logs-session',session:trialPending.session});}
    $('diagnostics').querySelector('summary').textContent=lab?.enabled?'Diagnostic · Laboratoire':'Diagnostic';
    if(role==='player'&&lab?.enabled&&lab.requested&&available()){
      const key=generation()+':'+lab.collectionId;
      if(lastUpload!==key){lastUpload=key;upload(snapshot,key);}
    }
  }
  document.addEventListener('laboratory-changed',()=>{
    if(role==='host'&&state&&available()){sentLab=generation()+':'+state.roomId+':'+isLaboratory();if(!isLaboratory())trialPending=null;send({type:'lab-mode',enabled:isLaboratory()});}
  });
  $('collect-logs').onclick=()=>{
    beforePack();journal.record('collection.requested',{roomId:state?.roomId});
    pendingHostCopy={roomId:state?.roomId,previous:state?.lab?.collectionId,report:globalThis.KuikuizLogs.pack(journal.reports(),state?.roomId)};
    $('collection-notice').textContent='Collecte demandée. Les journaux manquants resteront signalés.';if(!send({type:'logs-request'}))pendingHostCopy=null;
  };
  $('clear-room-journals').onclick=()=>{
    if(!state?.lab?.enabled||state.lab.cleanupScope!=='all-local'||downloading||!available())return;
    if(!confirm('Effacer tous les journaux locaux de l’animateur et des joueurs connectés, toutes parties et chargements confondus sur cette adresse ? Les collectes déjà reçues, les fichiers exportés et les accès aux parties sont conservés. Le journal serveur de cette salle est également vidé.'))return;
    send({type:'logs-clear-request',scope:'all-local'});
  };
  $('export-collection').onclick=async()=>{
    if(!state?.lab?.collectionId||downloading)return;
    const snapshot=state,collectionId=state.lab.collectionId;downloading=true;update(state);
    try{
      if(canExportHttp()){
        $('collection-notice').textContent='Préparation de l’export local…';
        const output=await exportHttp({collectionId,animateur:hostReport(snapshot)});
        if(output.schema!==2||output.roomId!==snapshot.roomId||output.collectionId!==collectionId||!Array.isArray(output.participants))throw Error('logs-incomplete');
        saveExport(output);
        return;
      }
      // Fiche et journal serveur sont figés à la demande ; les clients répondent à leur propre rythme.
      const summary=await rpc({type:'logs-summary',collectionId},reply=>reply.type==='logs-summary'&&reply.collectionId===collectionId);
      const serverEvents=[];let readCount=0;const readTotal=summary.server.count+(snapshot.lab.players||[]).filter(p=>p.received).reduce((n,p)=>n+p.count,0);
      const progress=()=>{readProgress='Préparation de l’export : '+readCount+' / '+readTotal+' événements lus…';update(state);};progress();
      // Les anciens hôtes restent lisibles à l’unité ; les nouveaux annoncent leur plafond.
      const batchSize=summary.readBatchSize===20?20:1;
      async function read(type,total,playerId){
        const events=[];
        for(let index=0;index<total;index+=batchSize){
          const count=Math.min(batchSize,total-index);
          await pause();const value=await rpc({type,collectionId,index,...(playerId?{playerId}:{}),...(batchSize>1?{count}:{})},reply=>reply.type===(playerId?'logs-data':'logs-server-data')&&reply.collectionId===collectionId&&reply.index===index&&(!playerId||reply.playerId===playerId));
          const batch=batchSize>1?value.events:[value.event];
          if(!Array.isArray(batch)||batch.length!==count||batch.some(e=>!globalThis.KuikuizLogs.cleanEvent(e,snapshot.roomId)))throw Error('logs-incomplete');
          events.push(...batch);readCount+=batch.length;progress();
        }
        return events;
      }
      serverEvents.push(...await read('logs-server-read',summary.server.count));
      const participants=[];
      for(const player of snapshot.lab.players||[]){
        const events=player.received?await read('logs-read',player.count,player.id):[];
        participants.push({...player,events});
      }
      saveExport({schema:2,roomId:snapshot.roomId,collectionId,session:summary.session,server:{...summary.server,events:serverEvents},animateur:hostReport(snapshot),participants});
    }catch{$('collection-notice').textContent='Export groupé indisponible. Gardez l’hôte en marche, vérifiez le Wi-Fi local et réessayez avec la même collecte.';}
    finally{downloading=false;readProgress='';update(state);}
  };
  function saveExport(output){
    journal.record('collection.exported',{roomId:output.roomId,count:output.participants.filter(p=>p.received).length});
    output.exportedAt=new Date().toISOString();
    output.storage='host-memory-only';
    output.measurements=globalThis.KuikuizLogs.measurements([output.animateur,...output.participants]);
    const url=URL.createObjectURL(new Blob([JSON.stringify(output,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='kuikuiz-journaux-animateur-'+output.exportedAt.replace(/[:.]/g,'-')+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
    $('collection-notice').textContent='Export groupé téléchargé ; les participants manquants figurent dans le fichier.';
  }
  function archiveNotice(message,status){
    const notice=$('archive-notice');notice.hidden=false;notice.textContent=message;notice.dataset.status=status;
    // Après le rétablissement des boutons, garder l’accusé dans la vue du dialogue mobile.
    requestAnimationFrame(()=>{if($('journal-dialog').open)notice.scrollIntoView({block:'nearest'});});
  }
  $('archive-collection').onclick=async()=>{
    if(!state?.lab?.collectionId||archiving||!canArchive())return;
    archiving=true;update(state);archiveNotice('Envoi de la collecte au serveur…','pending');
    try{const result=await archive({collectionId:state.lab.collectionId,animateur:hostReport(state)});archiveNotice('Collecte enregistrée sur le serveur : '+result.name+' · '+result.received+' / '+result.total+' journaux participants reçus.','success');}
    catch(error){
      const messages=new Map([
        ['host-link','La liaison avec l’hôte a été interrompue. Attendez la reconnexion.'],
        ['host-access','L’hôte a refusé cet accès à la collecte.'],
        ['timeout','Le délai d’attente de la confirmation est dépassé.'],
        ['prepare','Le Pixel n’a pas pu préparer la collecte pour l’envoi.'],
        ['tls','Le Pixel n’a pas pu établir la connexion HTTPS avec le serveur.'],
        ['upstream-network','Le Pixel n’a pas pu joindre le serveur. Vérifiez son accès Internet.'],
        ['upstream-timeout','Le Pixel n’a pas obtenu de réponse du serveur dans le délai prévu.'],
        ['server-403','Le serveur a refusé l’autorisation d’envoi du Pixel.'],
        ['server-400','Le serveur a rejeté le format de la collecte.'],
        ['server-413','La collecte dépasse la taille acceptée par le serveur.'],
        ['server-507','Le serveur a atteint sa limite de stockage des collectes.'],
      ]);
      archiveNotice('Envoi non confirmé. '+(messages.get(error.message)||'Le serveur n’a pas confirmé l’enregistrement.')+' La collecte reste disponible sur l’hôte ; vous pouvez l’enregistrer localement.','error');
    }
    finally{archiving=false;update(state);}
  };
  update(null);
  return {update,message,setTrial(roomId,session){trialPending={roomId,session};trialSent=false;},isPreparing(){return Boolean(trialPending)||role==='host'&&isLaboratory()&&!state?.lab?.enabled;},disconnect(){trialSent=false;if(pending)pending.reject(Error('logs-disconnected'));update(state);}};
}
