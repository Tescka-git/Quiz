/** Présentation navigateur du buzzer, sans règle d'arbitrage ni horloge de classement locale. */
const $=id=>document.getElementById(id);
export function createBuzzerUI({send,role,journal,notice}){
  let snapshot,available=false,pending=null,timer;
  function update(value,online){
    snapshot=value;available=online;
    const buzzer=value?.buzzer;if(!buzzer)return;
    if(pending&&(pending.round!==buzzer.round||buzzer.ownBuzz)){clearTimeout(timer);pending=null;}
    if(!online&&pending)pending.sending=false;
    const active=['armed','collecting'].includes(buzzer.phase),own=buzzer.ownBuzz;
    $('buzzer-status').textContent=buzzer.winner?`${buzzer.winner} a buzzé en premier` : buzzer.phase==='armed'?'À vous de buzzer !':'Le buzzer attend l’animateur.';
    $('buzzer-round').textContent=`Séquence ${buzzer.round}`;
    $('buzzer-hint').textContent=own?`Buzz enregistré · position ${own.position}`:pending?(pending.sending?'Envoi en cours…':'Confirmation non reçue. Touchez pour renvoyer le même buzz.') : buzzer.phase==='collecting'?'Les buzz suivants sont encore recueillis.':buzzer.phase==='closed'?'Séquence fermée. Réarmement par l’animateur.':'Touchez dès que vous souhaitez prendre la parole.';
    $('buzz').hidden=role!=='player';$('buzz').disabled=!online||!active||Boolean(own)||Boolean(pending?.sending);
    $('buzz').textContent=own?'Buzz enregistré':pending&&!pending.sending?'Renvoyer mon buzz':'BUZZ';
    $('buzzer-actions').hidden=role!=='host';$('buzzer-arm').disabled=!online||buzzer.phase!=='closed';$('buzzer-close').disabled=!online||!active;
    $('buzzer-order').hidden=role!=='host';$('buzzer-order').replaceChildren();
    for(const entry of buzzer.entries){const item=document.createElement('li');item.textContent=`${entry.position}. ${entry.name}${entry.position===1?' — premier':` · +${Math.round(entry.offsetMs)} ms`}`;$('buzzer-order').append(item);}
  }
  $('buzz').onclick=()=>{
    if(!available||!snapshot||$('buzz').disabled)return;
    notice('');
    if(!pending){const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);pending={id:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''),round:snapshot.buzzer.round,sending:false};}
    pending.sending=true;journal.record('buzzer.sent',{roomId:snapshot.roomId,submissionId:pending.id,round:pending.round});
    if(!send({type:'buzz',round:pending.round,submissionId:pending.id}))pending.sending=false;
    clearTimeout(timer);timer=setTimeout(()=>{if(pending){pending.sending=false;send({type:'sync'});update(snapshot,available);}},8000);update(snapshot,available);
  };
  for(const action of ['arm','close'])$('buzzer-'+action).onclick=()=>send({type:'buzzer-'+action,round:snapshot.buzzer.round});
  return {update,failure(){if(pending){clearTimeout(timer);pending.sending=false;update(snapshot,available);}},message(value){
    journal.record('buzzer.receipt',{roomId:snapshot?.roomId,submissionId:value.submissionId,round:value.round,confirmed:value.confirmed,status:value.status});
    if(!pending||pending.id!==value.submissionId||pending.round!==value.round)return;
    clearTimeout(timer);pending=null;
    if(value.confirmed)notice('');
    else notice('Buzz non retenu : la séquence a changé ou est déjà fermée.');
    // L'état durable publié par l'hôte fait foi ; ne jamais rejouer un buzz à la reconnexion.
    send({type:'sync'});
  }};
}
