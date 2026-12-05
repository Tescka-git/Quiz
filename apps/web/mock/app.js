/**
 * Interface jouable animateur/joueur dans le navigateur.
 * Coordonne affichage, accès, WebSocket et préparation ; règles et scores restent sur l’hôte.
 * Diagnostic et collecte sont délégués ; une sélection attend son accusé durable.
 */
import {readAccess,accessExpired} from '/saved-access.js';
import {isLaboratory,setLaboratory} from '/laboratory.js';
import {readHostContext} from '/hosting.js';
import {createLatencyUI} from '/latency-ui.js';
import {createRouteAuditUI} from '/route-audit-ui.js';
import {createBuzzerUI} from '/buzzer-ui.js';
import {createCollectionUI} from '/collection.js';
import {journal,setJournalIdentity,setHostVersion} from '/diagnostic.js';
import {updateJoinCard} from '/join-card.js';
import {verifyResources} from '/preparation.js';
const $=id=>document.getElementById(id);
const scoreFormat=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
const role=location.pathname==='/animateur'?'host':location.pathname==='/joueur'?'player':null;
document.getElementById('host-guide').hidden=role!=='host';
const key=role?`kuikuiz.mock.${role}`:null;
const params=new URLSearchParams(location.search),requestedCode=params.get('code')?.toUpperCase();
const resumeFromLauncher=role==='host'&&params.get('resume')==='1';
// Le geste de création a déjà eu lieu dans le lanceur. Consommer cette intention avant la requête :
// une recharge reprend l’accès enregistré, elle ne rejoue jamais automatiquement une création.
const launcherCreation=!resumeFromLauncher&&role==='host'&&params.get('new')==='1'&&params.get('launch')==='1'&&['quiz','buzzer'].includes(params.get('mode'))&&['classic','music','music2','colleagues','metal','formats'].includes(params.get('quiz'));
if(params.has('launch')||resumeFromLauncher){const url=new URL(location.href);url.searchParams.delete('launch');url.searchParams.delete('resume');if(resumeFromLauncher)url.searchParams.delete('new');history.replaceState(null,'',url.pathname+url.search+url.hash);}
const hosting=role==='host'?readHostContext({params:resumeFromLauncher?new URLSearchParams():params,notice:message=>error(message)}):null;
let credentials;try{credentials=role?readAccess(localStorage,role):null;if(accessExpired(credentials))credentials=null;}catch{}
if(!resumeFromLauncher&&params.get('new')==='1'||role==='player'&&requestedCode&&credentials?.code!==requestedCode)credentials=null;
let archiveAvailable=false,exportAvailable=false,localHttpPreparation=false;
const resumeOnLoad=Boolean(credentials);
let identifiedOnce=false,disconnectSince=null;
function connectionEvent(name,details={}){journal.record(name,{roomId:snapshot?.roomId||credentials?.roomId,phase:snapshot?.phase,visibility:document.visibilityState,online:navigator.onLine,...details});if(['connection.closed','connection.restored','connection.identified','network.offline','network.online','session.restored'].includes(name))journal.flush();}
function markDisconnect(){metrics.update(snapshot,false);routeAudit.disconnected();if(credentials?.roomId&&disconnectSince===null)disconnectSince=performance.now();}
let socket,connected=false,identified=false,retry,stopped=false,generation=0,snapshot,selected=[],pending=null,accepted=null,anchor=0,joinDetails=null,ackTimeout;
let connectionError=false,closedKey='',revealUntil=0,animateCorrection=false,presentationReady=false,podiumMode='ready',podiumStart=0,podiumStep=-1;
let preparationKey='',preparationRunning=false,preparationError='';
let written='',position=null,questionMedia=null;
const messages={'room-limit':'Ce serveur a atteint sa limite de parties conservées. Contactez l’hôte pour poursuivre.','create-rate-limit':'Veuillez patienter deux secondes avant de créer une autre partie.','preparation-incomplete':'La préparation est incomplète. Tous les inscrits doivent être prêts avant le lancement.','invalid-message':'Message non reconnu. Rechargez la page.','unknown-room':'Cette partie est introuvable. Rejoignez une autre salle.',unauthorized:'Cet accès à la partie n’est plus valide.',forbidden:'Cette action est réservée à l’animateur.','already-started':'La partie a déjà commencé. Seuls les joueurs inscrits peuvent revenir.','no-players':'Un joueur doit rejoindre avant le lancement.','not-started':'La question n’a pas encore commencé.','storage-failed':'La sauvegarde n’a pas abouti. Aucune nouvelle réponse n’est confirmée. Réessayez ou reconnectez-vous.'};
let socketDeadline,noticeTimer,lastReceived=performance.now();
const buzzerUI=createBuzzerUI({send,role,journal,notice:error});
let oralPending,oralTimeout;
let seenRankingCue='';
const metrics=createLatencyUI(message=>send(message));
const routeAudit=createRouteAuditUI(journal,()=>snapshot?.roomId||credentials?.roomId);
let routeAuditKey='';
const collection=createCollectionUI({send,role,beforePack:()=>{metrics.flush();journal.record('route.snapshot',{roomId:snapshot?.roomId,...routeAudit.value()});},onReady:()=>{if(snapshot)render();},generation:()=>generation,available:()=>connected&&identified,canArchive:()=>archiveAvailable,canExportHttp:()=>exportAvailable,
  archive:data=>requestCollection('archive',data,45000),exportHttp:data=>requestCollection('export',data,30000)});
async function requestCollection(action,data,timeout){
  if(role!=='host'||!credentials)throw Error();
  // L’hôte Android prépare la collecte puis attend l’accusé HTTPS distant.
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
  try{
    const response=await fetch('/api/collections/'+action,{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json','Authorization':'Bearer '+credentials.token,'X-Kuikuiz-Room':credentials.roomId},body:JSON.stringify(data)}).catch(()=>{throw Error(controller.signal.aborted?'timeout':'host-link');});
    if(!response.ok){
      const body=await response.json().catch(()=>null);
      throw Error(body?.error || (response.status===403?'host-access':''));
    }
    return await response.json();
  }finally{clearTimeout(timer);}
}
function error(message,network=false,durationMs=0){
  if(message)journal.record('ui.error',{source:network?'network':'application'});
  if(network&&connectionError)return;
  if(network&&!$('error').hidden&&!connectionError)return;
  clearTimeout(noticeTimer);connectionError=network;$('error').textContent=message;$('error').hidden=!message;
  if(network){setHidden('connection',false);renderConnection();}
  if(message&&(network||durationMs))noticeTimer=setTimeout(()=>{$('error').hidden=true;},network?4000:durationMs);
}
function save(value){credentials={...value,lastUsedAt:Date.now()};try{localStorage.setItem(key,JSON.stringify(credentials));}catch{error('Cet onglet ne peut pas conserver votre accès après fermeture.');}
  if(role){const url=new URL(location.href);url.searchParams.delete('new');history.replaceState(null,'',url.pathname+url.search+url.hash);}}
function touchAccess(){if(!credentials||!key)return;credentials.lastUsedAt=Date.now();try{localStorage.setItem(key,JSON.stringify(credentials));}catch{}}
function remember(key,value){try{sessionStorage.setItem(key,value);}catch{}}
function remembered(key){try{return sessionStorage.getItem(key);}catch{return null;}}
function send(message){if(!connected||socket?.readyState!==WebSocket.OPEN){journal.record('command.unsent',{type:message.type,roomId:snapshot?.roomId});return false;}if(['start','pause','resume','reveal','next','answer','buzz','buzzer-arm','buzzer-close'].includes(message.type))touchAccess();if(message.type==='answer')metrics.answerSent(message);socket.send(JSON.stringify({v:1,...message}));if(!['host','player','join'].includes(message.type)&&!message.type.startsWith('logs-')&&!['latency-probe','buzzer-test-clock','buzzer-test-schedule'].includes(message.type))journal.record('command.sent',{type:message.type,roomId:snapshot?.roomId,round:message.round,questionId:message.questionId,submissionId:message.submissionId,ready:message.ready,check:message.check});return true;}
function ownAnswer(){return snapshot?.ownAnswer||accepted;}
function requiresConfirmation(){return snapshot?.question?.requiresConfirmation===true;}
function multipleChoice(){return snapshot?.question?.format==='multi';}
function sequenceFormat(){return ['order','pairs'].includes(snapshot?.question?.format);}
function questionFormat(){return snapshot?.question?.format;}
function hasSelection(){
  if(questionFormat()==='text')return Boolean(written.trim());
  if(questionFormat()==='pin')return Boolean(position);
  return selected.length>0&&(snapshot.question?.format!=='pairs'||selected.every(Boolean));
}
function revealKey(){return `kuikuiz.reveal:${snapshot.roomId}:${snapshot.questionId}`;}
function podiumKey(){return `kuikuiz.podium:${snapshot.roomId}:${snapshot.questionId}`;}
// Interpolation d’affichage seulement : l’hôte décide de l’échéance et de la révélation.
function remaining(){return snapshot?Math.max(0,snapshot.remainingMs-(snapshot.phase==='open'?performance.now()-anchor:0)):0;}
function setHidden(id,hidden){$(id).hidden=hidden;}
function navigate(panel){
  if($(panel).hidden)return;
  journal.record('panel.opened',{type:panel,roomId:snapshot?.roomId});
  if($('device').classList.contains('compact'))$('game').scrollTo({top:$('game').scrollTop+$(panel).getBoundingClientRect().top-$('game').getBoundingClientRect().top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  for(const button of $('panel-nav').querySelectorAll('button'))button.setAttribute('aria-current',String(button.dataset.panel===panel));
}
function openRanking(){
  if(role==='host'&&snapshot?.phase==='closed')send({type:'show-ranking',questionId:snapshot.questionId});
  navigate('ranking-panel');
}
function followRanking(){
  if(role!=='player'||!presentationReady||snapshot?.phase!=='closed'||snapshot.podium||!snapshot.rankingCue)return;
  const cue=`${snapshot.roomId}:${snapshot.questionId}:${snapshot.rankingCue}`;
  if(cue===seenRankingCue||cue===remembered('kuikuiz.last-ranking-cue'))return;
  seenRankingCue=cue;remember('kuikuiz.last-ranking-cue',cue);
  navigate('ranking-panel');
}
function resetPresentation(){closedKey='';revealUntil=0;animateCorrection=false;presentationReady=false;podiumMode='ready';podiumStep=-1;}
// Chaque génération invalide les callbacks de l’ancienne socket, même si sa fermeture arrive tard.
async function connect(){
  if(identifiedOnce)markDisconnect();clearTimeout(retry);clearTimeout(socketDeadline);stopped=false;const attempt=++generation;identified=false;journal.record('connection.attempt',{attempt,role,roomId:credentials?.roomId});
  const previous=socket;socket=null;previous?.close();connected=false;metrics.update(snapshot,false);collection.disconnect();routeAudit.begin();
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),2500);
  try{
    const response=await fetch('/connection.json',{signal:controller.signal,cache:'no-store',redirect:'error'});if(!response.ok)throw Error();
    const config=await response.json();setHostVersion(config);archiveAvailable=config.journalArchive===true;exportAvailable=config.journalExport===true;localHttpPreparation=location.protocol==='http:'&&config.preparationMode==='local-http';if(typeof config.socketPath!=='string')throw Error();
    buzzerUI.supported(config.buzzerAuto===true);
    const endpoint=new URL(config.socketPath,location.href);endpoint.protocol=endpoint.protocol==='https:'?'wss:':endpoint.protocol==='http:'?'ws:':endpoint.protocol;
    if(!['ws:','wss:'].includes(endpoint.protocol))throw Error();metrics.host(config,endpoint);
    if(stopped||attempt!==generation)return;
    routeAudit.configure(config,endpoint);
    // Un hôte Android local ne peut pas nous rediriger vers un autre serveur de jeu.
    if(config.hostPlatform==='Android'&&(endpoint.hostname!==location.hostname||endpoint.protocol!==(location.protocol==='https:'?'wss:':'ws:')))throw Error('local-endpoint-mismatch');
    if(stopped||attempt!==generation)return;socket=new WebSocket(endpoint);
    socketDeadline=setTimeout(()=>{if(attempt===generation&&!stopped&&socket?.readyState===WebSocket.CONNECTING){connectionEvent('connection.timeout',{attempt});markDisconnect();connect();}},5000);
  }catch{
    if(attempt!==generation)return;
    connectionEvent('connection.unreachable',{attempt});markDisconnect();
    $('host-status').textContent='Hôte injoignable, déconnecté. La partie attend sa connexion.';
    error('Impossible de joindre l’hôte. Vérifiez le réseau et que la maquette est démarrée.',true);
    $('join-form').querySelector('button').disabled=false;
    if(snapshot)render();if(!stopped&&credentials)retry=setTimeout(connect,2000);return;
  }finally{clearTimeout(timeout);}
  if(stopped||attempt!==generation)return;
  socket.onopen=()=>{
    if(attempt!==generation)return;clearTimeout(socketDeadline);connected=true;lastReceived=performance.now();connectionEvent('connection.opened',{attempt});
    $('host-status').textContent='Hôte joint — identification en cours…';
    if(credentials)send({...credentials,type:role});else if(joinDetails)send({type:'join',...joinDetails});
    if(snapshot)render();
  };
  socket.onmessage=({data})=>{
    if(attempt!==generation)return;
    lastReceived=performance.now();let message;try{message=JSON.parse(data);}catch{error('Réponse du serveur non reconnue.');return;}
    if(metrics.message(message))return;
    if(message.type.startsWith('buzzer-test-')){buzzerUI.autoMessage(message);return;}
    if(message.type==='buzz-result'){buzzerUI.message(message);return;}
    if(message.type==='quiz-buzzer-result'){
      journal.record('quiz-buzzer.receipt',{roomId:snapshot?.roomId,questionId:message.questionId,
        round:message.round,submissionId:message.submissionId,confirmed:message.confirmed,status:message.status});
      if(oralPending?.type===message.action&&oralPending.questionId===message.questionId
        &&oralPending.submissionId===message.submissionId){
        clearTimeout(oralTimeout);oralPending=null;
        if(!message.confirmed&&message.status!=='armed')
          error(message.status==='no-eligible-player'?'Débloquez le joueur avant de réarmer le buzzer.':'Le buzzer a changé d’état.');
      }
      return;
    }
    if(message.type.startsWith('logs-')){collection.message(message);return;}
    if(message.type==='credentials'){journal.record('access.received',{roomId:message.roomId,role});save(message);joinDetails=null;}
    if(message.type==='state'){
      if(!identified){if(!identifiedOnce)touchAccess();connectionEvent(identifiedOnce?'connection.restored':'connection.identified',{roomId:message.roomId,phase:message.phase,attempt,durationMs:disconnectSince===null?0:Math.max(0,performance.now()-disconnectSince)});if(!identifiedOnce&&resumeOnLoad)connectionEvent('session.restored',{roomId:message.roomId,phase:message.phase});identifiedOnce=true;disconnectSince=null;}
      identified=true;$('host-status').textContent='Connecté à la partie.';if(connectionError)error('');
      if(!snapshot||snapshot.phase!==message.phase||snapshot.questionId!==message.questionId||snapshot.roomId!==message.roomId)journal.record('state.changed',{roomId:message.roomId,round:message.round,questionId:message.questionId,phase:message.phase});
      if(role==='host')for(const player of message.players){
        const previous=snapshot?.players.find(p=>p.id===player.id);
        if(!previous||previous.connection!==player.connection)journal.record('participant.presence',{roomId:message.roomId,source:player.id,status:player.connection});
        const ready=message.preparation?.players.find(p=>p.id===player.id)?.ready;
        if(ready!==snapshot?.preparation?.players.find(p=>p.id===player.id)?.ready)journal.record('participant.preparation',{roomId:message.roomId,source:player.id,ready});
      }
      if(snapshot?.answered!==message.answered)journal.record('answers.count',{roomId:message.roomId,round:message.round,questionId:message.questionId,count:message.answered});
      const changed=!snapshot||snapshot.roomId!==message.roomId||snapshot.questionId!==message.questionId;
      if(changed){selected=[];written='';position=null;pending=null;accepted=null;clearTimeout(ackTimeout);resetPresentation();resetQuestionMedia();$('choices').replaceChildren();$('sequence-answer').replaceChildren();error('');}
      snapshot=message;anchor=performance.now();setJournalIdentity(role,message.playerName||'');collection.update(message);metrics.update(message,connected&&identified);
      routeAudit.state(message.hostIdentity,message.preparation?.revision);
      if(message.phase!=='lobby'&&routeAudit.value().hostPlatform==='Android')void auditSessionResources();
      if(message.mode==='buzzer'){
        render();if(changed)navigate('play-panel');
        if(message.phase==='lobby'&&preparationKey!==generation+':'+message.roomId+':'+message.preparation?.revision+':'+message.preparation?.check&&!preparationRunning)prepareSession();return;
      }
      if(message.ownAnswer){
        accepted=message.ownAnswer;selected=accepted.options||(accepted.option!==undefined?[accepted.option]:[]);
        written=accepted.text||'';position=accepted.position||null;pending=null;clearTimeout(ackTimeout);
      }
      if(message.phase==='closed'){
        const identity=`${message.roomId}:${message.questionId}`;
        const left=Math.max(0,Number(message.revealRemainingMs)||0);
        if(closedKey!==identity){
          closedKey=identity;revealUntil=performance.now()+left;animateCorrection=left>0&&!remembered(revealKey());
          if(animateCorrection)remember(revealKey(),'seen');
          const saved=remembered(podiumKey());podiumMode=saved==='full'?'full':saved?'podium':'ready';podiumStep=saved?3:-1;
        }else revealUntil=Math.min(revealUntil,performance.now()+left);
      }
      render();
      if(message.phase==='lobby'&&preparationKey!==`${generation}:${message.roomId}:${message.preparation?.revision}:${message.preparation?.check}`&&!preparationRunning)prepareSession();
      if(changed)navigate('play-panel');
      if(message.podium){if(podiumMode==='ready')startPodium();else if(changed)navigate('ranking-panel');}
      else followRanking();
    }
    // L’accusé peut arriver après un changement de question : vérifier les deux identifiants.
    if(message.type==='answer-result'){
      metrics.answerReceipt(message);
      journal.record('answer.receipt',{roomId:snapshot?.roomId,round:message.round,questionId:message.questionId,submissionId:message.submissionId,confirmed:message.confirmed,status:message.status});
      if(message.questionId!==snapshot?.questionId||message.submissionId!==pending?.id)return;
      const submitted=pending;clearTimeout(ackTimeout);pending=null;
      if(message.confirmed){accepted={submissionId:submitted.id,...submitted.selection};error('');}
      else error(({paused:'La partie est en pause.',late:'Le temps est écoulé.',closed:'La question est terminée.','stale-question':'Cette réponse concerne une question précédente.','already-answered':'Votre première réponse est définitive.','submission-conflict':'Identifiant de réponse déjà utilisé.'})[message.status]||'La réponse n’a pas été acceptée.');
      if(snapshot)render();
    }
    if(message.type==='error'){
      if(snapshot?.mode==='buzzer')buzzerUI.failure();
      journal.record('server.error',{code:message.code,roomId:snapshot?.roomId});
      const joining=Boolean(!credentials&&joinDetails);
      const joinRejection=joining&&['unknown-room','already-started'].includes(message.code);
      error(message.code==='unknown-room'&&joining?'Cette partie n’existe pas. Vérifiez le code et réessayez.':messages[message.code]||'Impossible de terminer cette action.',false,joinRejection?5000:0);
      if(['unauthorized','unknown-room','already-started'].includes(message.code)){stopped=true;if(!credentials)joinDetails=null;socket.close();if(credentials)setHidden('reset-access',false);if(!snapshot){setHidden('restoring',true);setHidden('setup',false);}}
      if(pending)pending.sending=false;clearTimeout(ackTimeout);$('join-form').querySelector('button').disabled=false;if(snapshot)render();
    }
  };
  socket.onclose=event=>{
    if(attempt===generation)routeAudit.disconnected();
    if(attempt!==generation)return;clearTimeout(socketDeadline);connected=false;identified=false;connectionEvent('connection.closed',{attempt,closeCode:event.code,clean:event.wasClean,cause:stopped?'intentional':'transport'});if(!stopped)markDisconnect();collection.disconnect();
    $('host-status').textContent='Hôte déconnecté. Les commandes sont indisponibles jusqu’à la reconnexion.';
    if(pending)pending.sending=false;clearTimeout(ackTimeout);if(snapshot)render();else $('join-form').querySelector('button').disabled=false;
    if(!stopped&&credentials)retry=setTimeout(connect,2000);else if(!stopped&&!credentials&&joinDetails)error('Connexion interrompue. Réessayez de rejoindre la salle.',true);
  };
  socket.onerror=()=>{if(attempt===generation&&!stopped){connectionEvent('connection.error',{attempt});markDisconnect();error('Connexion interrompue. Vérifiez le serveur et le réseau.',true);}};
}
// La révision et le numéro de contrôle rattachent le prêt à cette connexion et à ce lancement.
async function prepareSession(){
  if(!snapshot?.preparation||!connected||!identified||preparationRunning)return;
  const attempt=generation,roomId=snapshot.roomId,{revision,manifest,check}=snapshot.preparation;
  journal.record('preparation.started',{roomId,revision,check,count:manifest.resources.length});
  preparationKey=`${attempt}:${roomId}:${revision}:${check}`;preparationRunning=true;preparationError='';
  routeAudit.checkingResources();
  send({type:'prepared',roomId,revision,check,ready:false});render();
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const checked=await verifySessionBytes(manifest,controller.signal);
    if(attempt===generation)routeAudit.resources(checked.version,checked.count);
    journal.record('preparation.verified',{roomId,revision,check,count:manifest.resources.length});
    if(attempt===generation&&snapshot?.roomId===roomId)send({type:'prepared',roomId,revision,check,ready:true});
  }catch(error){
    if(attempt===generation)routeAudit.resourceFailed();
    journal.record('preparation.failed',{roomId,revision,check,code:['secure-context-required','invalid-manifest','cache-unavailable','verification-unavailable','resource-invalid','cache-incomplete','preparation-aborted'].includes(error.message)?error.message:['QuotaExceededError','SecurityError','AbortError','TypeError'].includes(error.name)?error.name:'verification-failed'});
    if(attempt===generation)preparationError=error.message==='secure-context-required'?'Préparation vérifiée indisponible : une adresse HTTPS de confiance est nécessaire.':'Préparation incomplète. Vérifiez le réseau puis réessayez.';
  }finally{clearTimeout(timeout);preparationRunning=false;if(snapshot){render();if(snapshot.phase==='lobby'&&connected&&identified&&preparationKey!==`${generation}:${snapshot.roomId}:${snapshot.preparation?.revision}:${snapshot.preparation?.check}`)queueMicrotask(prepareSession);}}
}
// Diagnostic et préparation métier lisent les mêmes ressources, sans ajouter d’acquitté métier.
async function verifySessionBytes(manifest,signal){
  const {cache,digest}=await sessionResourceStorage(manifest.version);
  return verifyResources(manifest,{cache,digest,signal,acceptResponse:response=>!response.redirected&&(!response.url||new URL(response.url,location.origin).origin===location.origin),
    fetcher:(path,options)=>fetch(path,{...options,redirect:'error',headers:{'X-Kuikuiz-Preparation':'1'}})});
}
async function sessionResourceStorage(version){
  let cache,digest;
  if(localHttpPreparation){const local=await import('/local-preparation.js');cache=local.localResources;digest=local.sha256;}
  else{if(!isSecureContext||!('caches' in globalThis)||!crypto.subtle)throw Error('secure-context-required');cache=await caches.open('kuikuiz-session-resources-'+version);}
  return {cache,digest};
}
async function auditSessionResources(){
  if(!snapshot?.preparation||!connected||!identified)return;
  const attempt=generation,{revision,manifest}=snapshot.preparation,key=attempt+':'+snapshot.roomId+':'+revision;
  if(routeAuditKey===key)return;routeAuditKey=key;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try{const checked=await verifySessionBytes(manifest,controller.signal);if(attempt===generation)routeAudit.resources(checked.version,checked.count);}
  catch{if(attempt===generation)routeAudit.resourceFailed();}
  finally{clearTimeout(timeout);}
}
function buildChoices(){
  const existing=$('choices').querySelector('.choice');if(existing||!snapshot.question)return;
  const multiple=multipleChoice();
  const legend=document.createElement('legend');legend.className='sr-only';
  legend.textContent=multiple?'Sélectionnez les réponses qui conviennent':'Choisissez une réponse';
  $('choices').replaceChildren(legend);
  snapshot.question.choices.forEach((choice,index)=>{
    const label=document.createElement('label');label.className='choice';label.dataset.option=choice.id;
    const input=document.createElement('input');input.type=multiple?'checkbox':'radio';input.name='answer';input.value=choice.id;
    input.onchange=()=>{
      if(pending||ownAnswer())return;
      selected=multiple
        ? Array.from($('choices').querySelectorAll('input:checked'),checked=>checked.value)
        : [choice.id];
      if(requiresConfirmation())render();else submitAnswer();
    };
    const letter=document.createElement('span');letter.className='choice-letter';letter.textContent=String.fromCharCode(65+index);letter.setAttribute('aria-hidden','true');
    const text=document.createElement('span');text.textContent=choice.text;
    const mark=document.createElement('span');mark.className='choice-mark';mark.setAttribute('aria-hidden','true');
    label.append(input);
    if(snapshot.question.format!=='boolean')label.append(letter);
    label.append(text,mark);$('choices').append(label);
  });
}
function resetQuestionMedia(){
  questionMedia?.element.pause?.();
  if(questionMedia?.objectUrl)URL.revokeObjectURL(questionMedia.objectUrl);
  questionMedia=null;
  $('question-media').replaceChildren();
}
function setPosition(coords){
  position=coords.map(value=>Math.min(1,Math.max(0,value)));
  render();
}
async function loadQuestionMedia(item,url,manifest){
  try{
    const resource=manifest?.resources.find(entry=>entry.url===url);
    if(!resource)throw Error('resource-invalid');
    const check={version:manifest.version,resources:[resource]};
    // Au rechargement sous HTTP, la mémoire d’onglet doit être préparée de nouveau.
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
    let response;
    try{
      await verifySessionBytes(check,controller.signal);
      const {cache}=await sessionResourceStorage(manifest.version);
      response=await cache.match(url);
    }finally{clearTimeout(timeout);}
    if(!response?.ok)throw Error('resource-invalid');
    const blob=await response.blob();
    if(questionMedia!==item)return;
    item.objectUrl=URL.createObjectURL(blob);
    item.element.src=item.objectUrl;
  }catch{
    if(questionMedia!==item)return;
    const notice=document.createElement('p');notice.className='hint';notice.setAttribute('role','status');
    notice.textContent='Média indisponible. Rechargez la page lorsque l’hôte est joignable.';
    $('question-media').append(notice);
  }
}
function renderQuestionMedia(locked,closed,paused){
  const media=snapshot.question?.media,panel=$('question-media');
  panel.hidden=!media;
  if(!media)return;
  const pin=questionFormat()==='pin';
  if(!questionMedia){
    const element=document.createElement(media.kind==='image'?'img':media.kind);
    if(media.kind==='image'){element.alt=media.alt;element.width=540;element.height=540;}
    else{element.controls=true;element.preload='metadata';element.playsInline=true;}
    const item={element,objectUrl:null,resume:false,paused:false};
    questionMedia=item;
    if(pin){
      const frame=document.createElement('div');frame.className='pin-frame';frame.append(element);
      const control=document.createElement('button');control.type='button';control.id='pin-control';
      control.setAttribute('aria-label','Placer un repère sur l’image. Utilisez le toucher ou les flèches du clavier.');
      control.onclick=event=>{
        const bounds=element.getBoundingClientRect();
        if(!element.naturalWidth||!bounds.width||!bounds.height)return;
        setPosition(event.detail?[(event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height]:position||[.5,.5]);
      };
      control.onkeydown=event=>{
        const shift={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[event.key];
        if(!shift||!element.naturalWidth)return;
        event.preventDefault();
        const [x,y]=position||[.5,.5];
        setPosition([x+shift[0],y+shift[1]]);
      };
      frame.append(control);
      for(const id of ['pin-player','pin-target']){
        const marker=document.createElement('span');marker.id=id;marker.className='pin-marker';
        marker.textContent=id==='pin-target'?'✓':'●';marker.hidden=true;frame.append(marker);
      }
      panel.append(frame);
    }else panel.append(element);
    void loadQuestionMedia(item,media.url,snapshot.preparation?.manifest);
  }
  if(pin){
    $('pin-control').disabled=locked||closed;
    $('pin-control').hidden=role!=='player'||closed;
    for(const [id,coords] of [['pin-player',role==='player'?position:null],['pin-target',closed?snapshot.target:null]]){
      const marker=$(id);marker.hidden=!coords;
      if(coords){marker.style.left=`${coords[0]*100}%`;marker.style.top=`${coords[1]*100}%`;}
    }
  }else if(media.kind!=='image'){
    const item=questionMedia,element=item.element;
    if(paused&&!item.paused)item.resume=!element.paused&&!element.ended;
    element.controls=!paused&&!closed;
    if(paused||closed)element.pause();
    else if(item.paused&&item.resume){item.resume=false;element.play().catch(()=>{});}
    if(closed)item.resume=false;
    item.paused=paused;
  }
}
function renderSequence(locked,closed){
  const {format,choices,prompts}=snapshot.question;
  const panel=$('sequence-answer');
  if(!selected.length&&role==='player')selected=format==='order'?choices.map(choice=>choice.id):prompts.map(()=>'');
  const label=id=>choices.find(choice=>choice.id===id)?.text||'';
  const correction=closed?snapshot.correctOptions:null;
  const displayed=correction||(role==='host'?choices.map(choice=>choice.id):selected);
  const key=JSON.stringify([format,displayed,selected,locked,closed]);
  if(panel.dataset.key===key&&panel.firstElementChild)return;
  panel.dataset.key=key;
  const focused=document.activeElement?.id;
  const list=document.createElement(format==='order'?'ol':'ul');
  list.className='sequence-list';
  const rows=format==='order'?displayed:prompts;
  rows.forEach((value,index)=>{
    const row=document.createElement('li');
    const title=document.createElement('strong');
    title.textContent=format==='order'?label(value):value;
    row.append(title);
    if(format==='pairs'&&role==='player'&&!closed){
      const select=document.createElement('select');select.id='pair-'+index;select.disabled=locked;
      select.setAttribute('aria-label',value);
      select.add(new Option('Choisir…',''));
      for(const choice of choices){
        const option=new Option(choice.text,choice.id);
        option.disabled=selected.includes(choice.id)&&selected[index]!==choice.id;
        select.add(option);
      }
      select.value=selected[index];select.onchange=()=>{selected[index]=select.value;render();};
      row.append(select);
    }else if(format==='order'&&role==='player'&&!closed){
      const actions=document.createElement('div');actions.className='sequence-moves';
      for(const [delta,symbol,verb] of [[-1,'↑','Monter'],[1,'↓','Descendre']]){
        const destination=index+delta;
        const button=document.createElement('button');button.type='button';button.textContent=symbol;
        button.id=`order-${value}-${verb}`;button.setAttribute('aria-label',`${verb} ${title.textContent}`);
        button.disabled=locked||destination<0||destination>=displayed.length;
        button.onclick=()=>{
          [selected[destination],selected[index]]=[selected[index],selected[destination]];
          render();
          const moved=$(button.id);
          (moved?.disabled?$(`order-${value}-${delta===-1?'Descendre':'Monter'}`):moved)?.focus();
        };
        actions.append(button);
      }
      row.append(actions);
    }else if(format==='pairs'&&correction){
      const expected=document.createElement('span');expected.textContent=label(correction[index]);row.append(expected);
    }
    list.append(row);
  });
  panel.replaceChildren(list);
  if(closed){
    const heading=document.createElement('p');heading.className='correction';
    heading.textContent=format==='order'?'Ordre attendu':'Associations attendues';
    panel.prepend(heading);
  }
  if(closed&&role==='player'&&snapshot.ownAnswer){
    const own=document.createElement('p');own.className='hint';
    own.textContent=format==='order'?`Votre ordre : ${selected.map(label).join(' → ')}`
      :`Vos associations : ${prompts.map((prompt,index)=>`${prompt} – ${label(selected[index])}`).join(', ')}`;
    panel.append(own);
  }
  if(focused)document.getElementById(focused)?.focus({preventScroll:true});
}
function renderConnection(){
  const status=connected&&identified?'connected':stopped?'disconnected':'reconnecting';
  $('connection').dataset.state=status;$('connection').textContent=({connected:'✓ Connecté',reconnecting:'… Reconnexion',disconnected:'✕ Déconnecté'})[status];
  if(role!=='host'||!snapshot)return;
  const offline=snapshot.players.filter(player=>player.connection!=='connected').length;
  $('players-summary').classList.toggle('warning',offline>0||!connected||!identified);
  $('players-summary').textContent=!connected||!identified?'⚠ Connexion des joueurs à vérifier':!snapshot.total?'Aucun joueur inscrit':offline?`⚠ ${offline} joueur${offline>1?'s':''} déconnecté${offline>1?'s':''}`:'✓✓ Tous les joueurs sont connectés';
}
function renderPlayers(){
  $('participant-count').textContent=`(${snapshot.total})`;$('players').replaceChildren();
  for(const player of snapshot.players){
    const row=document.createElement('li');row.className='participant';
    const avatar=document.createElement('span');avatar.className='avatar';avatar.textContent=player.name.slice(0,1).toUpperCase();avatar.setAttribute('aria-hidden','true');
    const name=document.createElement('span');name.className='participant-name';name.textContent=player.name;
    if(snapshot.phase==='lobby')name.textContent+=snapshot.preparation?.players.some(p=>p.id===player.id&&p.ready)?' · Prêt':' · Préparation incomplète';
    const status=document.createElement('span');const online=connected&&identified&&player.connection==='connected';status.className=`presence ${online?'':'off'}`;
    status.textContent=!connected||!identified?'… À vérifier':online?'✓ Connecté':'✕ Déconnecté';row.append(avatar,name,status);$('players').append(row);
  }
}
function renderPodium(){
  const rank=snapshot.ranking||[];
  $('podium-steps').replaceChildren();
  for(const place of [2,1,3]){
    const winners=rank.filter(player=>player.rank===place),visible=[3,2,1].slice(0,podiumStep).includes(place);
    const step=document.createElement('div');step.className=`podium-step ${visible?'revealed':'unrevealed'}`;step.dataset.place=place;step.setAttribute('aria-hidden',String(!visible));
    const names=document.createElement('div');names.className='podium-people';
    if(winners.length)winners.forEach((player,i)=>{if(i)names.append(document.createElement('br'));names.append(document.createTextNode(player.name));});
    else{names.textContent=rank.length>=place?`Pas de ${place}e place (ex æquo)`:`Pas de ${place}e place`;names.classList.add('podium-empty');}
    const block=document.createElement('div');block.className='podium-block';
    const ordinal=document.createElement('strong');ordinal.textContent=String(place);const points=document.createElement('span');points.className='small';points.textContent=winners.length?`${scoreFormat.format(winners[0].points)} pts`:'';
    block.append(ordinal,points);step.append(names,block);$('podium-steps').append(step);
  }
  $('podium-status').textContent=podiumStep===3?'Bravo à tous les participants !':podiumStep?`Place ${[3,2,1][podiumStep-1]} dévoilée`:'Le podium va se dévoiler…';
}
function startPodium(){
  if(!snapshot?.final||!presentationReady)return;
  journal.record('podium.displayed',{roomId:snapshot.roomId});
  if(podiumMode!=='podium'){podiumMode='podium';podiumStart=performance.now();podiumStep=remembered(podiumKey())?3:0;remember(podiumKey(),'seen');renderPodium();}
  renderPresentation();navigate('ranking-panel');
}
function renderPresentation(){
  if(!snapshot)return;
  const closed=snapshot.phase==='closed';presentationReady=closed&&(role==='host'||performance.now()>=revealUntil);
  const feedback=closed&&animateCorrection&&!presentationReady&&role==='player';
  setHidden('feedback',!feedback);
  const own=snapshot.ownAnswer,correct=Boolean(closed&&own&&
    (own.credit!==undefined?own.credit===1:own.option===snapshot.correctOption));
  const partial=Boolean(closed&&own?.credit>0&&!correct);
  const correctOptions=snapshot.correctOptions||[snapshot.correctOption];
  $('feedback').className=`feedback ${!own?'neutral':partial?'partial':correct?'':'bad'}`;
  $('feedback-title').textContent=!own?'Pas de réponse':correct?'Bien joué !':partial?'Partiellement correct':'Dommage';
  const showPoints=correct||partial;
  $('feedback-points').textContent=showPoints?`+ ${scoreFormat.format(own.points||0)} points`:'';setHidden('feedback-points',!showPoints);
  for(const label of $('choices').querySelectorAll('.choice')){
    const isCorrect=closed&&correctOptions.includes(label.dataset.option);
    const chosen=selected.includes(label.dataset.option);
    label.classList.toggle('correct',isCorrect);label.classList.toggle('wrong',closed&&chosen&&!isCorrect);
    label.classList.toggle('reveal-flash',isCorrect&&animateCorrection&&!presentationReady);
    const mark=label.querySelector('.choice-mark');mark.textContent=isCorrect?(multipleChoice()&&role==='player'&&!chosen?'○':'✓'):chosen?(closed?'✕':'✓'):'';
  }
  setHidden('results',!presentationReady);setHidden('ranking-locked',presentationReady);
  setHidden('show-ranking',role!=='host'||!presentationReady);$('show-ranking').textContent=snapshot.final?'Voir le podium':'Voir le classement';
  $('show-ranking').disabled=!connected||!identified;
  setHidden('next',role!=='host'||!presentationReady||snapshot.final);$('next').disabled=!connected||!identified;
  const isPodium=snapshot.final&&presentationReady&&podiumMode==='podium';
  const full=!snapshot.final||podiumMode==='full';
  setHidden('podium-ready',!snapshot.final||!presentationReady||podiumMode!=='ready');
  setHidden('podium',!isPodium);setHidden('ranking-table',!full);
  $('ranking-panel').classList.toggle('podium-view',isPodium);
  setHidden('show-podium',!snapshot.final||!presentationReady||podiumMode!=='ready');
  setHidden('full-ranking',!isPodium||podiumStep<3);
  const hasAction=presentationReady&&(role==='host'&&!snapshot.final||snapshot.final&&podiumMode!=='full');
  setHidden('ranking-dock',!hasAction);
  $('ranking-title').textContent=snapshot.final?(full?'Classement final':'Le podium'):'Classement cumulé';
}
function renderOralQuestion(){
  const oral=snapshot?.quizBuzzer,active=Boolean(oral);
  setHidden('oral-question',!active);setHidden('choices',active||sequenceFormat()||['text','pin'].includes(questionFormat()));
  setHidden('sequence-answer',!sequenceFormat());
  setHidden('oral-actions',!active||role!=='host'||oral.phase==='closed');
  if(!active)return;
  const host=role==='host',closed=oral.phase==='closed';
  const online=connected&&identified&&!oralPending;
  $('oral-status').textContent=closed?'Question terminée.':oral.phase==='speaking'
    ?oral.ownTurn?'À toi de répondre à l’oral !':`${oral.speaker} a la parole.`
    :oral.phase==='waiting'?'Le buzzer attend l’animateur.'
    :oral.excluded?'En attente d’une autre proposition.':'À vous de buzzer !';
  $('oral-correction').textContent=oral.correction?`Réponse attendue : ${oral.correction}`:'';
  setHidden('oral-correction',!closed||!oral.correction);
  const hostAnswer=$('oral-host-answer');
  const canConsult=host&&oral.phase==='speaking'&&Boolean(oral.correction);
  if(!canConsult||hostAnswer.dataset.turn!==oral.turnId)hostAnswer.open=false;
  hostAnswer.dataset.turn=oral.turnId||'';
  $('oral-host-correction').textContent=canConsult?oral.correction:'';
  setHidden('oral-host-answer',!canConsult);
  setHidden('oral-buzz',host||closed);
  $('oral-buzz').disabled=!online||oral.phase!=='armed'||oral.excluded||remaining()<=0;
  setHidden('oral-arm',!host||oral.phase!=='waiting');
  const blockedPlayer=oral.blockedPlayer;
  const waiting=oral.phase==='waiting',armed=oral.phase==='armed',speaking=oral.phase==='speaking';
  $('oral-arm').textContent=oral.round===0?'Armer le buzzer':'Réarmer le buzzer';
  $('oral-arm').disabled=!online||!waiting;
  $('oral-rearm-all').disabled=!online||!waiting||!oral.canClear;
  $('oral-clear').textContent=blockedPlayer?`Débloquer ${blockedPlayer.name}`:'Débloquer le joueur';
  $('oral-clear').disabled=!online||!blockedPlayer||!(waiting||armed);
  for(const id of ['oral-correct','oral-incorrect'])$(id).disabled=!online||!speaking;
  setHidden('oral-block-preview',!host||!isLaboratory());
}

function sendOralAction(action){
  if(oralPending||!snapshot?.quizBuzzer)return;
  error('');
  const message={...action,questionId:snapshot.questionId};
  if(!send(message))return;
  oralPending=message;
  clearTimeout(oralTimeout);
  oralTimeout=setTimeout(()=>{oralPending=null;renderOralQuestion();},5000);
  renderOralQuestion();
}
$('oral-buzz').onclick=()=>{
  const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);
  sendOralAction({type:'quiz-buzz',round:snapshot.quizBuzzer.round,submissionId:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')});
};
$('oral-arm').onclick=()=>sendOralAction({
  type:'quiz-buzzer-arm',round:snapshot.quizBuzzer.round,clearExclusions:false,
});
$('oral-rearm-all').onclick=()=>sendOralAction({
  type:'quiz-buzzer-arm',round:snapshot.quizBuzzer.round,clearExclusions:true,
});
$('oral-clear').onclick=()=>{
  const oral=snapshot?.quizBuzzer;
  if(oral?.blockedPlayer)sendOralAction({type:'quiz-buzzer-unblock',round:oral.round,playerId:oral.blockedPlayer.id});
};
for(const id of ['oral-correct','oral-incorrect'])$(id).onclick=()=>sendOralAction({type:'quiz-buzzer-judge',
  submissionId:snapshot.quizBuzzer.turnId,correct:id==='oral-correct'});

function render(){
  if(!snapshot)return;
  setHidden('restoring',true);setHidden('welcome',true);setHidden('setup',true);setHidden('game',false);setHidden('panel-nav',false);setHidden('connection',false);setHidden('forget',false);
  $('game').dataset.phase=snapshot.phase;$('room-code').textContent=snapshot.code;if(role==='host')updateJoinCard(snapshot.code);
  $('role-label').textContent=role==='host'?'Espace animateur':snapshot.playerName||'Joueur';
  $('device').dataset.role=role;
  setHidden('room-panel',role!=='host');setHidden('players-summary',role!=='host');setHidden('host-dock',role!=='host');setHidden('answer-count',role!=='host');setHidden('host-controls',role!=='host');
  setHidden('new-room',role!=='host');setHidden('join-another',role!=='player');
  const isBuzzer=snapshot.mode==='buzzer';
  setHidden('ranking-panel',isBuzzer);setHidden('buzzer-content',!isBuzzer||snapshot.phase==='lobby');
  $('lobby-eyebrow').textContent=isBuzzer?'Le buzzer':'Le quiz';$('lobby-title').textContent=isBuzzer?'Prêts à buzzer ?':snapshot.preparation?.quizTitle||'Culture générale';
  for(const tab of $('panel-nav').querySelectorAll('button')){if(tab.dataset.panel==='ranking-panel')tab.hidden=isBuzzer;if(tab.dataset.panel==='play-panel')tab.textContent=isBuzzer?'Buzzer':role==='host'?'Pilotage':'Question';}
  const lobby=snapshot.phase==='lobby';setHidden('lobby-content',!lobby);setHidden('question-content',lobby);setHidden('lobby-code',role!=='host');
  setHidden('player-dock',role!=='player'||lobby||isBuzzer);
  setHidden('join-help',role!=='host'||snapshot.hostIdentity?.mode!=='local');
  $('start').textContent=snapshot.preparation?.launchPending?'Vérification avant lancement…':'Lancer la question';
  $('preparation-state').textContent=snapshot.preparation?.ready?'Préparation vérifiée : prêt.':preparationRunning?'Préparation en cours…':preparationError||'Préparation nécessaire avant le lancement.';
  $('lobby-readiness').textContent=preparationRunning?'Chargement des ressources…':snapshot.preparation?.launchPending?'Vérification avant lancement…':snapshot.preparation?.ready?(role==='host'?'Prêt à accueillir les joueurs':'Prêt à jouer'):preparationError?'Chargement interrompu. Réessayez.':'Chargement des ressources en attente de connexion…';
  setHidden('lobby-progress',!preparationRunning&&!snapshot.preparation?.launchPending);
  setHidden('prepare-resources',!preparationError||preparationRunning||snapshot.preparation?.ready);
  setHidden('preparation-summary',role!=='host');
  $('prepare-resources').disabled=preparationRunning||!connected||!identified;
  $('preparation-summary').textContent=role==='host'?`${snapshot.preparation?.players.filter(p=>p.ready).length||0} / ${snapshot.total} joueurs prêts`:'';
  $('quiz-source').textContent=snapshot.mode==='buzzer'?'':snapshot.preparation?.origin||'Quiz embarqué';
  setHidden('lobby-instruction',role==='player'&&!snapshot.preparation?.ready);
  $('lobby-readiness').dataset.ready=String(Boolean(snapshot.preparation?.ready&&!preparationRunning));
  $('lobby-instruction').textContent=role==='host'?'Partagez le code. Lancez la première question quand tout le monde est prêt.':'Vous êtes inscrit. La question apparaîtra ici dès son lancement.';
  if(isBuzzer){
    setHidden('oral-actions',true);
    $('start').textContent=snapshot.preparation?.launchPending?'Vérification avant lancement…':'Armer le buzzer';
    $('start').disabled=!connected||!identified||!snapshot.total||!snapshot.preparation?.allReady||snapshot.preparation?.launchPending||collection.isPreparing();
    setHidden('question-content',true);setHidden('host-dock',role!=='host'||!lobby);setHidden('answer-count',true);setHidden('start',!lobby);
    for(const id of ['pause','resume','reveal','show-ranking'])setHidden(id,true);
    $('lobby-instruction').textContent=role==='host'?'Partagez le code. Armez le buzzer quand tout le monde est prêt.':'Vous êtes inscrit. Le buzzer apparaîtra dès que l’animateur l’aura armé.';
    $('prepare-resources').textContent='Préparer / vérifier les ressources';

    renderConnection();if(role==='host')renderPlayers();setHidden('empty-players',snapshot.total>0);$('player-link').href='/joueur?code='+encodeURIComponent(snapshot.code);
    buzzerUI.update(snapshot,connected&&identified);return;
  }
  $('answer-count').textContent=lobby?`${snapshot.total} participant${snapshot.total>1?'s':''}`:`${snapshot.answered} / ${snapshot.total} réponses confirmées`;
  $('question-number').textContent=`Question ${snapshot.questionNumber} / ${snapshot.questionCount}`;
  // Une prise de parole ou une attente de réarmement gèle aussi le chrono du buzzer.
  const paused=snapshot.phase==='paused'&&!snapshot.quizBuzzer;
  $('question-body').inert=paused;
  $('phase-title').textContent=snapshot.final?'Partie terminée':paused?'Jeu en pause':'Question en cours';
  $('phase-title').dataset.active=String(paused);$('phase-title').setAttribute('aria-hidden',String(!paused));
  for(const id of ['start','pause','resume','reveal']){
    setHidden(id,id==='start'?!lobby:id==='pause'?snapshot.phase!=='open':id==='resume'?snapshot.phase!=='paused':['lobby','closed'].includes(snapshot.phase));
    $(id).disabled=!connected||!identified||id==='start'&&(!snapshot.total||!snapshot.preparation?.allReady||snapshot.preparation?.launchPending);
  }
  if(snapshot.quizBuzzer)setHidden('resume',true);
  if(snapshot.question){
    $('question-title').textContent=snapshot.question.text;
    $('question-title').classList.toggle('oral-obscured',Boolean(snapshot.quizBuzzer?.obscured));
    if(!sequenceFormat()&&!['text','pin'].includes(questionFormat()))buildChoices();
  }
  const own=ownAnswer();
  const closed=snapshot.phase==='closed';
  const locked=!connected||!identified||snapshot.phase!=='open'||remaining()<=0||Boolean(own)||Boolean(pending);
  if(sequenceFormat())renderSequence(locked,closed);
  renderQuestionMedia(locked,closed,paused);
  const isWritten=questionFormat()==='text',input=$('answer-text');
  setHidden('written-answer',!isWritten||role!=='player'||closed);
  setHidden('written-correction',!isWritten||!closed);
  input.readOnly=locked;
  if(input.value!==written)input.value=written;
  $('written-correction').textContent=isWritten&&closed
    ?`Réponse attendue : ${snapshot.expectedText}${role==='player'&&written?` · Votre réponse : ${written}`:''}`:'';
  for(const input of $('choices').querySelectorAll('input')){
    input.checked=selected.includes(input.value);input.disabled=role!=='player'||!connected||!identified||snapshot.phase!=='open'||remaining()<=0||Boolean(own)||Boolean(pending);
    input.closest('.choice').classList.toggle('selected',input.checked);
  }
  $('receipt').textContent=own?'Réponse confirmée et enregistrée.':pending?(pending.sending?'Envoi en cours…':'Confirmation non reçue. Vous pouvez renvoyer la même réponse.'):'';
  $('receipt').className=own?'receipt sr-only':'receipt pending';setHidden('receipt',closed||!own&&!pending);
  const confirm=requiresConfirmation();
  setHidden('submit-answer',role!=='player'||lobby||closed||Boolean(own)||Boolean(pending?.sending)||!confirm&&!pending);
  $('submit-answer').textContent=pending?'Renvoyer ma réponse':'Valider ma réponse';
  $('submit-answer').disabled=!hasSelection()||!connected||!identified||snapshot.phase!=='open'||remaining()<=0;
  $('question-kind').textContent=own?'Réponse envoyée':pending?(pending.sending?'Envoi en cours…':'Réponse non confirmée')
    :multipleChoice()?'Sélectionnez plusieurs réponses, puis validez'
    :snapshot.question?.format==='pairs'?'Associez, puis validez'
    :snapshot.question?.format==='order'?'Déplacez, puis validez'
    :isWritten?'Saisissez, puis validez'
    :questionFormat()==='pin'?'Placez un repère, puis validez'
    :confirm?'Sélectionnez, puis validez':'Touchez pour répondre';
  const hideInstruction=role!=='player'||closed||snapshot.phase==='paused'||Boolean(snapshot.quizBuzzer);
  $('question-kind').dataset.hidden=String(hideInstruction);$('question-kind').setAttribute('aria-hidden',String(hideInstruction));
  $('timer-group').dataset.hidden=String(closed);$('timer-group').setAttribute('aria-hidden',String(closed));
  $('time-progress').dataset.hidden=String(closed);$('time-progress').setAttribute('aria-hidden',String(closed));
  renderConnection();if(role==='host')renderPlayers();setHidden('empty-players',snapshot.total>0);setHidden('player-link',role!=='host');$('player-link').href=`/joueur?code=${encodeURIComponent(snapshot.code)}`;
  if(closed){
    $('ranking').replaceChildren();
    for(const row of snapshot.ranking){const tr=document.createElement('tr');if(row.playerId===credentials?.playerId)tr.className='mine';for(const value of [row.rank,row.name,`${scoreFormat.format(row.points)} pts`]){const td=document.createElement('td');td.textContent=value;tr.append(td);}$('ranking').append(tr);}
    if(podiumMode==='podium'&&podiumStep>=0&&!$('podium-steps').children.length)renderPodium();
  }else{$('ranking').replaceChildren();$('podium-steps').replaceChildren();}
  renderOralQuestion();renderPresentation();tick(false);
}
// Une retransmission explicite réutilise pending.id : jamais de nouvel identifiant pour le même envoi.
function submitAnswer(){
  if(role!=='player'||!connected||!identified||snapshot.phase!=='open'||!hasSelection()||snapshot.quizBuzzer||remaining()<=0||ownAnswer()||pending?.sending)return;
  if(!pending){
    const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);
    const selection=questionFormat()==='text'?{text:written}:questionFormat()==='pin'?{position:position.slice()}
      :multipleChoice()||sequenceFormat()?{options:selected.slice()}:{option:selected[0]};
    pending={id:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''),selection,sending:false};
  }
  pending.sending=true;
  if(!send({type:'answer',questionId:snapshot.questionId,submissionId:pending.id,...pending.selection})){pending.sending=false;render();return;}
  render();clearTimeout(ackTimeout);
  ackTimeout=setTimeout(()=>{if(pending){pending.sending=false;send({type:'sync'});render();}},8000);
}
// Ne pas interpréter la suspension des timers d’un onglet caché comme un délai réseau mesuré.
function tick(allowFollow=true){
  if(connected&&credentials&&!stopped&&!document.hidden&&performance.now()-lastReceived>8000){connectionEvent('connection.silent');markDisconnect();connect();return;}
  if(!snapshot||snapshot.mode==='buzzer')return;
  const left=remaining();$('timer').textContent=`${Math.ceil(left/1000)} s`;$('time-progress').value=left;
  if(snapshot.phase==='closed'&&!presentationReady&&performance.now()>=revealUntil){renderPresentation();if(snapshot.podium&&podiumMode==='ready')startPodium();}
  if(allowFollow)followRanking();
  if(snapshot.phase==='open'&&left<=0){
    for(const input of $('question-body').querySelectorAll('#choices input,#sequence-answer button,#sequence-answer select,#pin-control'))input.disabled=true;
    $('answer-text').readOnly=true;$('submit-answer').disabled=true;
  }
  if(podiumMode==='podium'&&podiumStep<3){const step=Math.min(3,Math.floor((performance.now()-podiumStart)/1200));if(step!==podiumStep){podiumStep=step;renderPodium();renderPresentation();}}
}
function leave(){resetQuestionMedia();clearTimeout(socketDeadline);stopped=true;++generation;clearTimeout(retry);clearTimeout(ackTimeout);
  clearTimeout(oralTimeout);oralPending=null;socket?.close();}
$('join-form').onsubmit=event=>{event.preventDefault();journal.record('join.requested');error('');joinDetails={code:$('code').value.trim().toUpperCase(),name:$('name').value.trim()};if(!joinDetails.name)return;event.submitter.disabled=true;connect();};
function describeMode(){
  const buzzer=$('room-mode').value==='buzzer',quiz=$('quiz-theme').value;
  $('quiz-theme').disabled=buzzer;
  if(buzzer)$('mode-description').textContent='Une salle pour buzzer, sans questions ni scores. L’animateur arme et réarme les séquences.';
  else if(quiz==='colleagues')$('mode-description').textContent='Dix questions de culture générale, 30 secondes par question. Une bonne réponse rapide rapporte plus de points.';
  else if(quiz==='metal')$('mode-description').textContent='Sept QCM et trois questions au buzzer, avec des points selon la rapidité.';
  else if(quiz==='formats')$('mode-description').textContent='Onze questions : QCM, texte libre, repère, associations, ordre, image, audio et vidéo.';
  else if(quiz==='music')$('mode-description').textContent='Dix questions de musique, 30 secondes par question, points fixes.';
  else if(quiz==='music2')$('mode-description').textContent='Cinq questions de musique, 30 secondes par question.';
  else $('mode-description').textContent='Trois questions de culture générale, 30 secondes par question. Les joueurs rejoignent avant le lancement.';
}
$('room-mode').onchange=describeMode;$('quiz-theme').onchange=describeMode;
let creating=false;
$('create').onclick=async()=>{
  if(creating)return;creating=true;
  error('');$('create').disabled=true;
  try{
    const canCreate=await hosting.canCreate();
    const trial=Object.fromEntries(['label','scenario','network'].map(key=>[key,$('setup-trial-'+key).value.slice(0,120)]));
    if(!canCreate)return;
    journal.record('room.create-requested');
    const response=await fetch('/api/rooms?mode='+encodeURIComponent($('room-mode').value)+'&quiz='+encodeURIComponent($('quiz-theme').value),{method:'POST',redirect:'error'});
    if(!response.ok){const reason=await response.json().catch(()=>null);throw Error(reason?.code||'create-failed');}
    const created=await response.json();save(created);if(isLaboratory())collection.setTrial(created.roomId,trial);connect();
  }catch(failure){error(messages[failure.message]||'Impossible de créer la partie. Vérifiez le serveur.');}
  finally{creating=false;$('create').disabled=false;if(!credentials){setHidden('restoring',true);setHidden('setup',false);}}
};
// Les préférences non secrètes traversent les origines ; aucun accès de salle n’est transféré.
hosting?.ready.then(local=>{
  if(!resumeFromLauncher&&((launcherCreation&&['0','1'].includes(params.get('laboratory')))||(local&&params.get('laboratory')==='1'))){
    setLaboratory(params.get('laboratory')==='1');
    for(const key of ['label','scenario','network']){
      const value=(params.get(key)||'').slice(0,120);
      $('setup-trial-'+key).value=key==='network'&&value==='Données mobiles (3G / 4G / 5G)'?'Réseau mobile':value;
    }
  }
  describeMode();
  const clean=new URL(location.href);for(const key of ['mode','quiz','laboratory','label','scenario','network'])clean.searchParams.delete(key);
  history.replaceState(null,'',clean.pathname+clean.search+clean.hash);
  if(launcherCreation&&!credentials&&local!==null)void $('create').onclick();
  else if(launcherCreation&&!credentials){setHidden('restoring',true);setHidden('setup',false);}
  if(resumeFromLauncher&&!credentials&&local!==null)error('Aucun accès animateur retrouvé dans ce navigateur pour cet hôte. Utilisez le navigateur et l’adresse d’origine, ou créez une nouvelle partie.');
});
for(const id of ['start','pause','resume','reveal','next'])$(id).onclick=()=>{error('');send({type:id,questionId:snapshot?.questionId});};
$('submit-answer').onclick=submitAnswer;
$('answer-text').oninput=event=>{
  if(event.target.readOnly)return;
  written=event.target.value;
  $('submit-answer').disabled=!hasSelection()||!connected||!identified||snapshot.phase!=='open'||remaining()<=0;
};
$('prepare-resources').onclick=()=>prepareSession();
$('show-ranking').onclick=()=>snapshot.final?(snapshot.podium?startPodium():send({type:'podium',questionId:snapshot.questionId})):openRanking();
$('show-podium').onclick=()=>role==='host'?send({type:'podium',questionId:snapshot.questionId}):startPodium();
$('full-ranking').onclick=()=>{podiumMode='full';remember(podiumKey(),'full');renderPresentation();};
$('players-summary').onclick=()=>navigate('room-panel');
$('forget').onclick=()=>{leave();location.href='/';};
$('join-another').onclick=()=>{leave();location.href='/joueur?new=1';};
$('new-room').onclick=()=>{leave();location.href='/animateur?new=1';};
$('reset-access').onclick=()=>{leave();if(role==='player'){location.href='/joueur?new=1';return;}localStorage.removeItem(key);location.reload();};
function layout(){const desktop=matchMedia('(min-width:1000px)').matches;$('device').dataset.layout=desktop?'desktop':'phone';$('device').classList.toggle('compact',!desktop);}
layout();matchMedia('(min-width:1000px)').addEventListener('change',layout);
if(role){
  setHidden('welcome',true);setHidden('setup',false);setHidden('forget',false);$('role-label').textContent=role==='host'?'Espace animateur':'Joueur';
  $('setup-eyebrow').textContent=role==='host'?'Quiz ou buzzer':'Rejoindre la salle';$('setup-title').textContent=role==='host'?'Une nouvelle partie ?':'Prêt à jouer ?';
  setHidden('create-panel',role!=='host');setHidden('join-form',role!=='player');if(role==='player')$('reset-access').textContent='Rejoindre une autre partie';$('code').value=requestedCode||'';
  const tabs=role==='host'?[['play-panel','Pilotage'],['ranking-panel','Classement'],['room-panel','Participants']]:[['play-panel','Question'],['ranking-panel','Classement']];
  for(const [panel,title] of tabs){const button=document.createElement('button');button.dataset.panel=panel;button.textContent=title;button.setAttribute('aria-current',String(panel==='play-panel'));button.onclick=role==='host'&&panel==='ranking-panel'?openRanking:()=>navigate(panel);$('panel-nav').append(button);}
  if(credentials){setHidden('setup',true);connect();}else if(launcherCreation){setHidden('setup',true);$('restoring').querySelector('h1').textContent='Création de la partie…';$('restoring').querySelector('p').textContent='Préparation de votre salle auprès de l’hôte choisi.';setHidden('restoring',false);}else setHidden('restoring',true);
}else{setHidden('restoring',true);setHidden('welcome',false);}
const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting&&entry.intersectionRatio>.6)for(const button of $('panel-nav').querySelectorAll('button'))button.setAttribute('aria-current',String(button.dataset.panel===entry.target.id));},{root:$('game'),threshold:.65});
for(const panel of document.querySelectorAll('.scene'))observer.observe(panel);
setInterval(tick,200);

function recoverConnection(){if(credentials&&!stopped&&(!connected||!identified||performance.now()-lastReceived>2000)){connectionEvent('connection.recovery');connect();}}
addEventListener('online',()=>{connectionEvent('network.online');recoverConnection();});
addEventListener('offline',()=>{connectionEvent('network.offline');markDisconnect();});
addEventListener('pageshow',event=>connectionEvent('page.shown',{ready:event.persisted}));
addEventListener('pagehide',event=>{connectionEvent('page.hidden',{ready:event.persisted});journal.flush();});
document.addEventListener('visibilitychange',()=>{connectionEvent('page.visibility',{status:document.hidden?'hidden':'visible'});journal.flush();if(!document.hidden)recoverConnection();});

// Un accès local est seulement un candidat : le serveur confirme sa validité sans inscription.
async function checkSavedGame(access,savedRole){
  const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),4000);
  try{
    const response=await fetch('/connection.json',{signal:controller.signal,cache:'no-store'});if(!response.ok)throw Error();
    const config=await response.json(),endpoint=new URL(config.socketPath,location.origin);
    endpoint.protocol=endpoint.protocol==='https:'?'wss:':endpoint.protocol==='http:'?'ws:':endpoint.protocol;
    if(endpoint.hostname!==location.hostname||!['ws:','wss:'].includes(endpoint.protocol)||location.protocol==='https:'&&endpoint.protocol!=='wss:')throw Error();
    return await new Promise(resolve=>{
      let peer,done=false;
      const finish=result=>{if(done)return;done=true;clearTimeout(timer);peer?.close();resolve(result);};
      const timer=setTimeout(()=>finish({status:'unavailable'}),4000);
      try{peer=new WebSocket(endpoint);peer.onopen=()=>peer.send(JSON.stringify({v:1,type:savedRole,roomId:access.roomId,token:access.token}));
        peer.onmessage=event=>{try{const state=JSON.parse(event.data);if(state.type==='state'&&state.roomId===access.roomId)finish({status:'valid',final:state.final});else if(state.type==='error')finish({status:['unauthorized','unknown-room'].includes(state.code)?'invalid':'unavailable'});}catch{finish({status:'unavailable'});}};
        peer.onerror=peer.onclose=()=>finish({status:'unavailable'});
      }catch{finish({status:'unavailable'});}
    });
  }catch{return {status:'unavailable'};}finally{clearTimeout(deadline);}
}
async function showSavedGames(){
  const saved=[];
  for(const savedRole of ['host','player']){try{const access=readAccess(localStorage,savedRole);if(access&&!accessExpired(access))saved.push({savedRole,access});}catch{}}
  $('saved-games-list').replaceChildren();setHidden('saved-games',!saved.length);if(!saved.length)return;
  setHidden('saved-games',false);setHidden('retry-saved-games',true);$('saved-games-list').replaceChildren();
  for(const {savedRole,access} of saved){
    const card=$('saved-game-template').content.firstElementChild.cloneNode(true);
    card.querySelector('[data-resume-title]').textContent=savedRole==='host'?'Retrouver votre partie':'Retrouver une partie';
    const status=card.querySelector('[data-resume-status]'),link=card.querySelector('[data-resume-action]');
    const wrapper=document.createElement('div'),forget=document.createElement('button');forget.type='button';forget.className='forget-saved';forget.textContent='Oublier cet accès';forget.setAttribute('aria-label',savedRole==='host'?'Oublier l’accès animateur':'Oublier l’accès joueur');
    forget.onclick=()=>{try{localStorage.removeItem('kuikuiz.mock.'+savedRole);}catch{}showSavedGames();};wrapper.append(card,forget);$('saved-games-list').append(wrapper);
    if(savedRole==='host')document.querySelector('.host-entry').href='/animateur?new=1';
    checkSavedGame(access,savedRole).then(result=>{
      if(result.status==='valid'){status.textContent=result.final?'Partie terminée':'Accès à la partie retrouvé';link.textContent=result.final?'Revoir les résultats':savedRole==='host'?'Reprendre l’animation':'Reprendre ma partie';link.hidden=false;card.href=savedRole==='host'?'/animateur':'/joueur';card.setAttribute('aria-label',link.textContent);card.removeAttribute('aria-disabled');card.removeAttribute('tabindex');}
      else{status.textContent=result.status==='invalid'?'Cet accès n’est plus valide. Vous pouvez rejoindre une autre partie.':'Serveur injoignable. Votre accès est conservé.';if(result.status==='unavailable')setHidden('retry-saved-games',false);}
    });
  }
}
$('retry-saved-games').onclick=showSavedGames;
if(!role)showSavedGames();
