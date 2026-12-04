/**
 * Journal client structuré : cinq chargements de 300 événements au maximum.
 * Stockage et horloges injectables ; un échec de stockage laisse un export mémoire.
 * Exclut secrets et contenu des réponses ; ne remplace pas le registre SQLite.
 */
// Journal client borné : aucune capture de messages réseau bruts.
const PREFIX='kuikuiz.debug.journal.';
export function journalFilename(role,name='',date=new Date()){
  const label=role==='host'?'animateur':role==='player'?'joueur':'accueil';
  const safe=role==='player'?String(name).normalize('NFKC').replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,40):'';
  return `kuikuiz-journal-${label}${safe?'-'+safe:''}-${date.toISOString().replace(/[:.]/g,'-')}.json`;
}
const fields=['roomId','round','playerId','questionId','submissionId','type','status','code','ready','revision','check','count','phase','role','action','source','confirmed','attempt','durationMs','visibility','online','closeCode','clean','cause','hostPlatform','hostInstanceId','hostVersion','hostAuthority','transport','network','metric','stage','attempted','received','failed','rejected','p50Ms','p95Ms','maxMs','limit','pending','targetMs','uncertaintyMs'];
const clean=value=>{const out=Object.fromEntries(fields.filter(key=>['string','number','boolean'].includes(typeof value?.[key])).map(key=>[key,typeof value[key]==='string'?value[key].slice(0,128):value[key]]));if(Array.isArray(value?.samplesMs))out.samplesMs=value.samplesMs.filter(v=>Number.isFinite(v)&&v>=0&&v<=5000).slice(-20);return out;};
export function createJournal({storage,id,metadata={},now=()=>Date.now(),elapsed=()=>performance.now()}={}){
  const started=elapsed(),events=[];let sequence=0,dropped=0,persistent=true,timer;
  const meta={version:String(metadata.version||''),clientId:String(metadata.clientId||'').slice(0,64),role:String(metadata.role||''),browser:String(metadata.browser||'').slice(0,256),platform:String(metadata.platform||'').slice(0,64),language:String(metadata.language||'').slice(0,64),deviceLabel:String(metadata.deviceLabel||'').slice(0,64)};
  const snapshot=()=>({schema:1,runId:id,metadata:meta,persistent,dropped,events:events.map(event=>({...event,details:{...event.details}}))});
  // Écriture différée pour limiter le coût synchrone de localStorage ; pagehide force un dernier essai.
  const flush=()=>{clearTimeout(timer);timer=null;try{storage.setItem(PREFIX+id,JSON.stringify(snapshot()));}catch{persistent=false;}};
  function record(event,details={}){
    if(!/^[a-z][a-z0-9.-]{0,63}$/.test(event))return;
    events.push({seq:++sequence,at:now(),elapsedMs:Math.max(0,elapsed()-started),event,details:clean(details)});
    if(events.length>300){events.shift();dropped++;}if(!timer)timer=setTimeout(flush,500);
  }
  function reports(){
    const output=[];
    try{
      for(let i=0;i<storage.length;i++){
        const key=storage.key(i);if(!key.startsWith(PREFIX)||key===PREFIX+id)continue;
        try{const data=JSON.parse(storage.getItem(key));if(data.schema!==1||!Array.isArray(data.events))continue;
          output.push({schema:1,runId:data.runId,metadata:{version:data.metadata?.version,clientId:data.metadata?.clientId,role:data.metadata?.role,browser:data.metadata?.browser,platform:data.metadata?.platform,language:data.metadata?.language,deviceLabel:data.metadata?.deviceLabel},dropped:data.dropped,
            events:data.events.slice(-300).map(e=>({seq:e.seq,at:e.at,elapsedMs:e.elapsedMs,event:e.event,details:clean(e.details)}))});
        }catch{}
      }
    }catch{persistent=false;}
    return [...output.sort((a,b)=>(a.events.at(-1)?.at||0)-(b.events.at(-1)?.at||0)).slice(-4),snapshot()];
  }
  // Garder au plus cinq chargements ; les autres caches et accès ne sont pas touchés.
  try{const keys=[];for(let i=0;i<storage.length;i++){const key=storage.key(i);if(key.startsWith(PREFIX))keys.push(key);}
    const dates=keys.map(key=>{try{return {key,at:JSON.parse(storage.getItem(key)).events?.at(-1)?.at||0};}catch{return {key,at:0};}}).sort((a,b)=>a.at-b.at);
    for(const {key} of dates.slice(0,Math.max(0,dates.length-4)))storage.removeItem(key);
  }catch{persistent=false;}
  function clear(roomId){
    clearTimeout(timer);timer=null;
    for(let i=events.length-1;i>=0;i--)if(!roomId||events[i].details.roomId===roomId)events.splice(i,1);
    if(!roomId)dropped=0;
    try{
      const keys=[];for(let i=0;i<storage.length;i++){const key=storage.key(i);if(key.startsWith(PREFIX))keys.push(key);}
      for(const key of keys){
        if(!roomId){storage.removeItem(key);continue;}
        let report;try{report=JSON.parse(storage.getItem(key));}catch{continue;}if(!Array.isArray(report.events))continue;
        report.events=report.events.filter(event=>event.details?.roomId!==roomId);
        if(!report.events.length)storage.removeItem(key);else storage.setItem(key,JSON.stringify(report));
      }
    }catch{persistent=false;}
    flush();
    return persistent;
  }
  return {record,flush,reports,snapshot,clear,setDeviceLabel(value){meta.deviceLabel=String(value||'').slice(0,64);flush();}};
}
