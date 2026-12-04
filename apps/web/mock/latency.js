/** Mesures bornées sur une seule horloge client ; aucun calcul de délai aller simple. */
const networks=['unknown','wifi','mobile','hotspot','other'];
export function networkCategory(value){
  if(value==='mobile-2g-3g'||value==='mobile-lte-5g')return 'mobile';
  return networks.includes(value)?value:'unknown';
}
export function statistics(values){
  if(!values.length)return {received:0};const sorted=[...values].sort((a,b)=>a-b);
  return {received:values.length,p50Ms:(sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2,p95Ms:sorted[Math.ceil(sorted.length*.95)-1],maxMs:sorted.at(-1)};
}
export function createLatencyMonitor({now,send,record,id}){
  let state=null,online=false,visible=true,supported=false,context={network:'unknown'},groups=new Map(),pending=new Map(),next=0;
  function group(metric){
    if(!state?.roomId||!state.lab?.enabled)return null;
    const stage=state.phase==='lobby'?'before':'during',key=JSON.stringify([metric,stage,context]);
    if(!groups.has(key)){if(groups.size>=12)return null;groups.set(key,{roomId:state.roomId,metric,stage,...context,attempted:0,failed:0,rejected:0,samplesMs:[]});}
    return groups.get(key);
  }
  function start(key,g){if(!g||g.attempted>=20||pending.size>=32||pending.has(key))return false;g.attempted++;pending.set(key,{at:now(),g});return true;}
  function finish(key,status){
    const item=pending.get(key);if(!item)return;pending.delete(key);
    const elapsed=now()-item.at;if(status==='ok'&&Number.isFinite(elapsed)&&elapsed>=0&&elapsed<=5000)item.g.samplesMs.push(Math.round(elapsed*10)/10);
    else if(status==='rejected')item.g.rejected++;else item.g.failed++;
    if(item.g.attempted===20&&![...pending.values()].some(p=>p.g===item.g))recordGroup(item.g);
  }
  function expire(){for(const [key,item] of pending)if(now()-item.at>=5000)finish(key,'timeout');}
  function recordGroup(g){record('latency.summary',{...g,...statistics(g.samplesMs),pending:[...pending.values()].filter(p=>p.g===g).length,limit:20});}
  function flush(){expire();for(const g of groups.values())recordGroup(g);}
  return {
    configure(value){context={...context,...value};context.network=networkCategory(context.network);},
    supported(value){supported=value===true;},
    update(value,connected,isVisible=true){
      if(state&&value?.roomId!==state.roomId){flush();groups.clear();pending.clear();}
      state=value;online=connected;visible=isVisible;
      if(!online||!visible||!state?.lab?.enabled){for(const key of [...pending.keys()])finish(key,'interrupted');}
    },
    tick(){
      expire();if(!supported||!online||!visible||!state?.lab?.enabled||state.preparation?.ready===false||!['lobby','open','armed','collecting'].includes(state.phase)||now()<next)return;
      if([...pending.keys()].some(k=>k.startsWith('probe:')))return;
      const token=id(),key='probe:'+token,g=group('probe');
      if(start(key,g)){next=now()+750;if(!send({type:'latency-probe',id:token}))finish(key,'unsent');}
    },
    message(value){if(value.type==='latency-result'){finish('probe:'+value.id,value.status==='ok'?'ok':'rejected');return true;}return false;},
    answerSent(value){if(online&&visible)start('answer:'+value.questionId+':'+value.submissionId,group('answer'));},
    answerReceipt(value){finish('answer:'+value.questionId+':'+value.submissionId,value.confirmed?'ok':'rejected');},
    flush,
    reset(){groups.clear();pending.clear();},
    summary(){expire();return [...groups.values()].map(g=>({...g,...statistics(g.samplesMs),samplesMs:[...g.samplesMs]}));}
  };
}
