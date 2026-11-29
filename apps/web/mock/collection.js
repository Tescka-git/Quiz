/**
 * Interface navigateur de collecte laboratoire, raccordée à diagnostic.js.
 * Transferts acquittés et export groupé ; droits et plafonds sont contrôlés sur l’hôte.
 * Données serveur en mémoire uniquement : exporter avant arrêt.
 */
import {journal} from '/diagnostic.js';
const $=id=>document.getElementById(id),pause=()=>new Promise(resolve=>setTimeout(resolve,70));
function id(){const bytes=new Uint8Array(12);crypto.getRandomValues(bytes);return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
export function createCollectionUI({send,role,generation,available,canArchive=()=>false,archive}){
  let state,pending,lastUpload='',downloading=false;
  // Une requête en vol, avec réponse corrélée ; une coupure la rejette sans annoncer de réception.
  function rpc(message,match){return new Promise((resolve,reject)=>{
    if(pending){reject(Error('logs-busy'));return;}
    const timer=setTimeout(()=>{pending=null;reject(Error('logs-timeout'));},8000);
    pending={collectionId:message.collectionId,match,resolve:value=>{clearTimeout(timer);pending=null;resolve(value);},reject:error=>{clearTimeout(timer);pending=null;reject(error);}};
    if(!send(message))pending.reject(Error('logs-disconnected'));
  });}
  function message(value){
    if(value.type==='logs-session-saved'){
      for(const key of ['label','scenario','network']){const input=$('trial-'+key);input.value=value.session?.[key]||'';delete input.dataset.dirty;}
      $('trial-status').textContent='Fiche enregistrée pour les prochaines collectes.';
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
    const data=globalThis.KuikuizLogs.pack(journal.reports(),snapshot.roomId);
    // Une collecte remplacée ou une nouvelle connexion invalide le transfert en cours.
    const active=()=>{if(generation()!==currentGeneration||!available()||!state?.lab?.enabled||state.lab.collectionId!==collectionId)throw Error('logs-disconnected');};
    const ack=kind=>value=>value.type==='logs-ack'&&value.kind===kind&&value.collectionId===collectionId&&value.transferId===transferId;
    try{
      journal.record('collection.started',{roomId:snapshot.roomId,count:data.events.length});active();
      await rpc({type:'logs-begin',collectionId,transferId,count:data.events.length,metadata:data.metadata,truncated:data.truncated},ack('logs-begin'));
      for(let index=0;index<data.events.length;index++){await pause();active();await rpc({type:'logs-item',collectionId,transferId,index,event:data.events[index]},ack('logs-item'));}
      await pause();active();await rpc({type:'logs-end',collectionId,transferId},ack('logs-end'));
      journal.record('collection.sent',{roomId:snapshot.roomId,count:data.events.length});
      $('collection-notice').textContent='Journal transmis en mémoire à l’hôte.';
    }catch{if(available()&&state?.lab?.collectionId===collectionId)send({type:'logs-fail',collectionId,transferId});journal.record('collection.failed',{roomId:snapshot.roomId});$('collection-notice').textContent='Journal non transmis complètement. L’export individuel reste disponible.';}
  }
  function update(snapshot){
    if(pending&&state?.lab?.collectionId!==snapshot?.lab?.collectionId)pending.reject(Error('logs-stale'));
    if(state?.roomId!==snapshot?.roomId){for(const key of ['label','scenario','network'])delete $('trial-'+key).dataset.dirty;$('trial-status').textContent='';}
    state=snapshot;const lab=state?.lab;
    $('lab-controls').hidden=role!=='host'||!state;
    $('lab-mode').checked=Boolean(lab?.enabled);$('lab-mode').disabled=!available()||downloading;
    $('trial-fields').disabled=!available()||!lab?.enabled||downloading;
    for(const key of ['label','scenario','network']){const input=$('trial-'+key);if(document.activeElement!==input&&!input.dataset.dirty){const value=lab?.session?.[key]||'';if(key==='network'&&value&&![...input.options].some(option=>option.value===value)){const option=document.createElement('option');option.value=value;option.textContent=value;input.append(option);}input.value=value;}}
    $('collect-logs').disabled=!available()||!lab?.enabled||['open','expired','armed','collecting'].includes(state?.phase)||downloading||['label','scenario','network'].some(key=>$('trial-'+key).dataset.dirty);
    $('archive-collection').hidden=role!=='host'||!canArchive();
    $('archive-collection').disabled=!available()||!lab?.enabled||!lab?.collectionId||downloading;
    $('export-collection').disabled=!available()||!lab?.enabled||!lab?.collectionId||downloading;
    $('collection-status').textContent=role==='host'&&lab?.enabled?(lab.players||[]).map(p=>p.name+' — '+p.status+' ('+p.count+' événements)').join('\n'):'';
    $('lab-notice').hidden=!lab?.enabled;
    $('diagnostics').querySelector('summary').textContent=lab?.enabled?'Diagnostic · Laboratoire':'Diagnostic';
    if(role==='player'&&lab?.enabled&&lab.requested&&available()){
      const key=generation()+':'+lab.collectionId;
      if(lastUpload!==key){lastUpload=key;upload(snapshot,key);}
    }
  }
  $('lab-mode').onchange=()=>{journal.record('collection.lab-mode',{roomId:state?.roomId,ready:$('lab-mode').checked});send({type:'lab-mode',enabled:$('lab-mode').checked});};
  for(const key of ['label','scenario','network'])$('trial-'+key).oninput=event=>{event.target.dataset.dirty='true';$('trial-status').textContent='Modifications à enregistrer avant la collecte.';update(state);};
  $('save-trial').onclick=()=>{const session=Object.fromEntries(['label','scenario','network'].map(key=>[key,$('trial-'+key).value.slice(0,120)]));if(send({type:'logs-session',session}))$('trial-status').textContent='Enregistrement demandé…';};
  $('collect-logs').onclick=()=>{journal.record('collection.requested',{roomId:state?.roomId});$('collection-notice').textContent='Collecte demandée. Les journaux manquants resteront signalés.';send({type:'logs-request'});};
  $('export-collection').onclick=async()=>{
    if(!state?.lab?.collectionId||downloading)return;
    const snapshot=state,collectionId=state.lab.collectionId;downloading=true;update(state);
    try{
      // Fiche et journal serveur sont figés à la demande ; les clients répondent à leur propre rythme.
      const summary=await rpc({type:'logs-summary',collectionId},reply=>reply.type==='logs-summary'&&reply.collectionId===collectionId);
      const serverEvents=[];
      for(let index=0;index<summary.server.count;index++){
        await pause();const value=await rpc({type:'logs-server-read',collectionId,index},reply=>reply.type==='logs-server-data'&&reply.collectionId===collectionId&&reply.index===index);serverEvents.push(value.event);
      }
      const participants=[];
      for(const player of snapshot.lab.players||[]){
        const events=[];
        if(player.received)for(let index=0;index<player.count;index++){
          await pause();const value=await rpc({type:'logs-read',collectionId,playerId:player.id,index},reply=>reply.type==='logs-data'&&reply.collectionId===collectionId&&reply.playerId===player.id&&reply.index===index);events.push(value.event);
        }
        participants.push({...player,events});
      }
      journal.record('collection.exported',{roomId:snapshot.roomId,count:participants.filter(p=>p.received).length});
      const output={schema:2,roomId:snapshot.roomId,collectionId,session:summary.session,server:{...summary.server,events:serverEvents},exportedAt:new Date().toISOString(),storage:'host-memory-only',animateur:globalThis.KuikuizLogs.pack(journal.reports(),snapshot.roomId),participants};
      const url=URL.createObjectURL(new Blob([JSON.stringify(output,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='kuikuiz-journaux-animateur-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
      $('collection-notice').textContent='Export groupé téléchargé ; les participants manquants figurent dans le fichier.';
    }catch{$('collection-notice').textContent='Export groupé interrompu. Réessayez avec la même collecte.';}
    finally{downloading=false;update(state);}
  };
  $('archive-collection').onclick=async()=>{
    if(!state?.lab?.collectionId||downloading||!canArchive())return;
    downloading=true;update(state);$('collection-notice').textContent='Enregistrement de la collecte sur le serveur…';
    try{const result=await archive({collectionId:state.lab.collectionId,animateur:globalThis.KuikuizLogs.pack(journal.reports(),state.roomId)});$('collection-notice').textContent='Collecte enregistrée sur le serveur : '+result.name+' · '+result.received+' / '+result.total+' journaux participants reçus.';}
    catch{$('collection-notice').textContent='Enregistrement non confirmé. Réessayez ou téléchargez l’export JSON.';}
    finally{downloading=false;update(state);}
  };
  update(null);
  return {update,message,disconnect(){if(pending)pending.reject(Error('logs-disconnected'));update(state);}};
}
