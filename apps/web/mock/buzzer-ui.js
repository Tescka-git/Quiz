/** Présentation navigateur du buzzer, sans règle d'arbitrage ni horloge de classement locale. */
const $=id=>document.getElementById(id);
export function createBuzzerUI({send,role,journal,notice}){
  let snapshot,available=false,pending=null,timer;
  let autoSupported=false,series,hostTimer,plan,lastPlan=0,seriesMessage='';
  const autoPanel=$('buzzer-auto'),autoStatus=$('buzzer-auto-status');
  const autoId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
  const labActive=()=>autoSupported&&snapshot?.lab?.enabled;
  function stopSeries(message,close=false){
    clearTimeout(hostTimer);series=null;seriesMessage=message;
    if(close&&available&&activeRound())send({type:'buzzer-close',round:snapshot.buzzer.round});
  }
  function clearPlan(){for(const handle of plan?.timers||[])clearTimeout(handle);plan=null;}
  function activeRound(){return ['armed','collecting'].includes(snapshot?.buzzer?.phase);}
  function scheduleRound(round){
    series.round=round;series.waiting='schedule';series.started++;
    hostTimer=setTimeout(()=>{stopSeries('Programmation non confirmée.');update(snapshot,available);},5000);
    if(!send({type:'buzzer-test-schedule',round}))stopSeries('Série interrompue.');
  }
  function nextRound(round){
    series.round=round;series.waiting='arm';
    hostTimer=setTimeout(()=>{stopSeries('Réarmement non confirmé.');update(snapshot,available);},5000);
    if(!send({type:'buzzer-arm',round}))stopSeries('Série interrompue.');
  }
  function updateSeries(buzzer){
    if(!series)return;
    if(!available||!labActive()){stopSeries('Série interrompue par une déconnexion ou la fin du mode laboratoire.');return;}
    if(series.waiting==='arm'&&buzzer.phase==='armed'&&buzzer.round===series.round+1){
      clearTimeout(hostTimer);scheduleRound(buzzer.round);
    }else if(series.waiting==='closed'&&buzzer.phase==='closed'&&buzzer.round===series.round){
      clearTimeout(hostTimer);
      if(series.started===series.total)stopSeries('Série terminée. Collectez les journaux.');
      else nextRound(buzzer.round);
    }
  }
  function prepareAutomaticBuzz(message){
    if(role!=='player'||!available||!labActive()||message.round<=lastPlan||snapshot.buzzer.round!==message.round)return;
    clearPlan();lastPlan=message.round;
    const active={round:message.round,targetMs:message.targetMs,timers:[],requests:new Map(),sample:null};
    plan=active;
    for(let i=0;i<3;i++)active.timers.push(setTimeout(()=>{
      if(plan!==active||document.hidden)return;
      const id=autoId();active.requests.set(id,performance.now());
      send({type:'buzzer-test-clock',id,round:active.round});
    },i*180));
    active.timers.push(setTimeout(()=>{
      if(plan!==active)return;
      const sample=active.sample;
      if(!sample){journal.record('buzzer-test.skipped',{roomId:snapshot.roomId,round:active.round,code:'clock-unavailable'});return;}
      const launchAt=active.targetMs-sample.offset;
      active.timers.push(setTimeout(()=>{
        if(plan!==active)return;
        const durationMs=performance.now()-launchAt;
        const details={targetMs:active.targetMs,uncertaintyMs:sample.bound,durationMs};
        if(document.hidden||durationMs>250||!buzz(details)){
          journal.record('buzzer-test.skipped',{roomId:snapshot.roomId,round:active.round,...details,code:document.hidden?'hidden':'missed-launch'});
        }
      },Math.max(0,launchAt-performance.now())));
    },900));
  }
  function autoMessage(message){
    if(message.type==='buzzer-test-clock'){
      const start=plan?.requests.get(message.id);
      if(start===undefined||plan.round!==message.round||!Number.isFinite(message.clockMs))return;
      plan.requests.delete(message.id);
      const end=performance.now(),bound=(end-start)/2;
      // L’horodatage de l’hôte est compris entre l’envoi et le retour. Le meilleur RTT borne le décalage.
      if(!plan.sample||bound<plan.sample.bound)plan.sample={bound,offset:message.clockMs-(start+end)/2};
      return;
    }
    if(message.type==='buzzer-test-schedule'&&Number.isFinite(message.targetMs)){
      prepareAutomaticBuzz(message);
      if(series?.waiting==='schedule'&&series.round===message.round){
        clearTimeout(hostTimer);series.waiting='closed';
        hostTimer=setTimeout(()=>{
          if(!series||series.round!==snapshot?.buzzer?.round)return;
          if(activeRound())send({type:'buzzer-close',round:series.round});
          hostTimer=setTimeout(()=>{stopSeries('Fermeture de la séquence non confirmée.');update(snapshot,available);},5000);
        },5000);
      }
    }else if(message.type==='buzzer-test-error'&&series?.round===message.round)stopSeries('Cette séquence ne peut pas être programmée.');
    update(snapshot,available);
  }
  function update(value,online){
    if(snapshot?.roomId!==value?.roomId){clearPlan();lastPlan=0;if(series)stopSeries('');}
    snapshot=value;available=online;
    const buzzer=value?.buzzer;if(!buzzer)return;
    if(!online||!labActive()||plan&&plan.round!==buzzer.round)clearPlan();
    updateSeries(buzzer);
    if(pending&&(pending.round!==buzzer.round||buzzer.ownBuzz)){clearTimeout(timer);pending=null;}
    if(!online&&pending)pending.sending=false;
    const active=['armed','collecting'].includes(buzzer.phase),own=buzzer.ownBuzz;
    $('buzzer-status').textContent=buzzer.winner?`${buzzer.winner} a buzzé en premier` : buzzer.phase==='armed'?'À vous de buzzer !':'Le buzzer attend l’animateur.';
    $('buzzer-round').textContent=`Séquence ${buzzer.round}`;
    $('buzzer-hint').textContent=own?`Buzz enregistré · position ${own.position}`:pending?(pending.sending?'Envoi en cours…':'Confirmation non reçue. Touchez pour renvoyer le même buzz.') : buzzer.phase==='collecting'?'Les buzz suivants sont encore recueillis.':buzzer.phase==='closed'?'Séquence fermée. Réarmement par l’animateur.':'Touchez dès que vous souhaitez prendre la parole.';
    $('buzz').hidden=role!=='player';$('buzz').disabled=!online||!active||Boolean(own)||Boolean(pending?.sending)||Boolean(plan);
    $('buzz').textContent=own?'Buzz enregistré':pending&&!pending.sending?'Renvoyer mon buzz':'BUZZ';
    $('buzzer-actions').hidden=role!=='host';$('buzzer-arm').disabled=!online||buzzer.phase!=='closed'||Boolean(series);$('buzzer-close').disabled=!online||!active||Boolean(series);
    $('buzzer-order').hidden=role!=='host';$('buzzer-order').replaceChildren();
    for(const entry of buzzer.entries){const item=document.createElement('li');item.textContent=`${entry.position}. ${entry.name}${entry.position===1?' — premier':` · +${Math.round(entry.offsetMs)} ms`}`;$('buzzer-order').append(item);}
    autoPanel.hidden=!labActive()||role!=='host'&&!plan;
    $('buzzer-auto-start').hidden=role!=='host'||Boolean(series);
    $('buzzer-auto-start').disabled=!online||!['armed','closed'].includes(buzzer.phase);
    $('buzzer-auto-stop').hidden=role!=='host'||!series;
    $('buzzer-auto-count').disabled=Boolean(series);$('buzzer-auto-settings').hidden=role!=='host';
    autoStatus.textContent=role==='player'?'Buzz automatique. Gardez cette page visible.':series?`Séquence ${series.started} / ${series.total}. Gardez les pages visibles.`:seriesMessage;
  }
  function buzz(automatic){
    if(!available||!activeRound()||snapshot.buzzer.ownBuzz||pending?.sending||Boolean(plan)!==Boolean(automatic))return false;
    notice('');
    if(!pending){const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);pending={id:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''),round:snapshot.buzzer.round,sending:false};}
    pending.sending=true;journal.record('buzzer.sent',{roomId:snapshot.roomId,submissionId:pending.id,round:pending.round});
    if(automatic)journal.record('buzzer-test.launch',{roomId:snapshot.roomId,round:pending.round,submissionId:pending.id,...automatic});
    const sent=send({type:'buzz',round:pending.round,submissionId:pending.id});pending.sending=sent;
    clearTimeout(timer);timer=setTimeout(()=>{if(pending){pending.sending=false;send({type:'sync'});update(snapshot,available);}},8000);update(snapshot,available);
    return sent;
  }
  $('buzz').onclick=()=>buzz();
  $('buzzer-auto-start').onclick=()=>{
    if(role!=='host'||!labActive()||!available||series)return;
    const {round,phase}=snapshot.buzzer;
    if(!['armed','closed'].includes(phase))return;
    series={total:Number($('buzzer-auto-count').value)===3?3:20,started:0};
    if(phase==='armed')scheduleRound(round);else nextRound(round);
    update(snapshot,available);
  };
  $('buzzer-auto-stop').onclick=()=>{stopSeries('Série arrêtée.',true);update(snapshot,available);};
  for(const action of ['arm','close'])$('buzzer-'+action).onclick=()=>send({type:'buzzer-'+action,round:snapshot.buzzer.round});
  return {update,autoMessage,supported(value){autoSupported=value;},failure(){if(pending){clearTimeout(timer);pending.sending=false;update(snapshot,available);}},message(value){
    journal.record('buzzer.receipt',{roomId:snapshot?.roomId,submissionId:value.submissionId,round:value.round,confirmed:value.confirmed,status:value.status});
    if(!pending||pending.id!==value.submissionId||pending.round!==value.round)return;
    clearTimeout(timer);pending=null;
    if(value.confirmed)notice('');
    else notice('Buzz non retenu : la séquence a changé ou est déjà fermée.');
    // L'état durable publié par l'hôte fait foi ; ne jamais rejouer un buzz à la reconnexion.
    send({type:'sync'});
  }};
}
