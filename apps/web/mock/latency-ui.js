/** Adaptateur Diagnostic : réseau déclaré, hôte réellement ouvert et synthèse des mesures. */
import {createLatencyMonitor,networks} from '/latency.js';
import {journal,registerJournalFlush} from '/diagnostic.js';
import {isLaboratory} from '/laboratory.js';
export function createLatencyUI(send){
  const select=document.getElementById('device-network'),panel=document.getElementById('latency-panel'),output=document.getElementById('latency-summary');
  try{const saved=localStorage.getItem('kuikuiz.debug.network');if(networks.includes(saved))select.value=saved;}catch{}
  const monitor=createLatencyMonitor({now:()=>performance.now(),send,record:(...args)=>journal.record(...args),id:()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')});
  monitor.configure({network:select.value});
  select.onchange=()=>{monitor.configure({network:select.value});try{localStorage.setItem('kuikuiz.debug.network',select.value);}catch{}render();};
  function render(){
    panel.hidden=!isLaboratory();
    output.textContent=monitor.summary().map(g=>`${g.metric==='probe'?'Sonde aller-retour':'Réponse → confirmation'} · ${g.stage==='before'?'avant':'pendant'} · ${g.network} : ${g.received}/${g.attempted}, médiane ${g.p50Ms??'—'} ms, p95 ${g.p95Ms??'—'} ms, max ${g.maxMs??'—'} ms, échecs ${g.failed}, refus ${g.rejected}`).join('\n')||'Les mesures commencent une fois connecté à une partie en laboratoire.';
  }
  registerJournalFlush(()=>monitor.flush());
  document.addEventListener('journal-cleared',()=>monitor.reset());
  document.addEventListener('laboratory-changed',render);
  let snapshot,connected=false;
  const timer=setInterval(()=>{monitor.update(snapshot,connected,!document.hidden);monitor.tick();render();},500);
  addEventListener('pagehide',()=>{monitor.flush();journal.flush();});
  return {...monitor,
    host(config,endpoint){monitor.supported(config.latencyProbe===true);monitor.configure({hostPlatform:config.hostPlatform,hostVersion:config.hostVersion,hostAuthority:endpoint.host,transport:endpoint.protocol.replace(':','')});},
    update(value,online){snapshot=value;connected=online;monitor.update(value,online,!document.hidden);render();}
  };
}
