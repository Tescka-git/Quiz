/**
 * Adaptateur navigateur du journal : identité de chargement, contexte appareil et export.
 * Branche les événements de page sans capturer de messages réseau bruts.
 * Le rôle du nom de fichier ne donne aucun droit serveur.
 */
import {setEmbeddedInterface} from '/laboratory.js';
import {createJournal,journalFilename} from '/journal.js';
let exportRole=location.pathname==='/animateur'?'host':location.pathname==='/joueur'?'player':'welcome',exportName='';
const clearKey='kuikuiz.debug.clear';
export function clearJournal(roomId){
  const cleared=journal.clear(roomId);
  document.dispatchEvent(new Event('journal-cleared'));
  try{localStorage.setItem(clearKey,JSON.stringify({roomId:roomId||null,id:crypto.getRandomValues(new Uint32Array(2)).join('-')}));}catch{}
  refresh();
  return cleared;
}
addEventListener('storage',event=>{if(event.key===clearKey&&event.newValue){try{const value=JSON.parse(event.newValue);journal.clear(typeof value.roomId==='string'?value.roomId:undefined);refresh();}catch{}}});
export function setJournalIdentity(role,name=''){exportRole=role;exportName=name;}
let beforeExport=()=>{};
export function registerJournalFlush(callback){beforeExport=callback;}
const bytes=new Uint8Array(12);crypto.getRandomValues(bytes);
let storage;try{storage=localStorage;}catch{}
const runId=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');let clientId=runId;
try{const saved=storage.getItem('kuikuiz.debug.client-id');if(/^[a-f0-9]{24}$/.test(saved))clientId=saved;else storage.setItem('kuikuiz.debug.client-id',clientId);}catch{}
export const journal=createJournal({storage,id:runId,metadata:{version:'0.55 (web73)',clientId,role:location.pathname==='/animateur'?'host':location.pathname==='/joueur'?'player':'welcome',browser:navigator.userAgent,platform:navigator.platform,language:navigator.language,deviceLabel:(()=>{try{return storage.getItem('kuikuiz.debug.device-label')||'';}catch{return '';}})()}});
journal.record('page.loaded');
document.getElementById('interface-version').textContent='Kuikuiz 0.55';
document.getElementById('web-version').textContent='Interface : web73';
export function setHostVersion(config){
  setEmbeddedInterface(config.hostPlatform==='Android'&&config.hostMode==='local');
  const platform=['Android','Node.js'].includes(config.hostPlatform)?config.hostPlatform:'inconnu';
  const version=typeof config.hostVersion==='string'&&/^\d+\.\d+(?:\.\d+)?$/.test(config.hostVersion)?config.hostVersion:null;
  document.getElementById('host-version').textContent=version?'Hôte '+platform+' : '+version:'Hôte : version non communiquée.';
}
const deviceLabel=document.getElementById('device-label');deviceLabel.value=journal.snapshot().metadata.deviceLabel;
deviceLabel.onchange=()=>{const value=deviceLabel.value.slice(0,64);journal.setDeviceLabel(value);try{storage.setItem('kuikuiz.debug.device-label',value);}catch{}};
const dialog=document.getElementById('journal-dialog'),content=document.getElementById('journal-content');
function refresh(){const reports=journal.reports(),count=reports.reduce((n,r)=>n+r.events.length,0);content.textContent=JSON.stringify(reports,null,2);document.getElementById('journal-storage').textContent=count+' événement(s) conservé(s). '+(journal.snapshot().persistent?'Journal local : 300 événements par chargement, cinq chargements conservés.':'Stockage indisponible : journal en mémoire uniquement, à exporter avant fermeture.');}
document.getElementById('open-journal').onclick=()=>{journal.record('journal.opened');refresh();dialog.showModal();};
document.getElementById('clear-local-journal').onclick=()=>{
  if(!confirm('Effacer les journaux conservés par ce navigateur sur cette adresse ? Les journaux exportés et les accès aux parties sont conservés.'))return;
  const cleared=clearJournal();document.getElementById('local-clear-status').textContent=cleared?'Journaux locaux effacés. Les nouvelles actions seront journalisées.':'Traces en mémoire effacées ; nettoyage du stockage non confirmé par le navigateur.';
};
document.getElementById('close-journal').onclick=()=>dialog.close();
document.getElementById('export-journal').onclick=()=>{
  beforeExport();
  journal.record('journal.exported');refresh();const url=URL.createObjectURL(new Blob([JSON.stringify({schema:1,exportedAt:new Date().toISOString(),reports:journal.reports()},null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download=journalFilename(exportRole,exportName);link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
};
addEventListener('pagehide',()=>{journal.record('page.hidden');journal.flush();});
for(const event of ['online','offline'])addEventListener(event,()=>journal.record('network.'+event));
addEventListener('error',()=>journal.record('runtime.error'));
addEventListener('unhandledrejection',()=>journal.record('runtime.rejection'));

document.getElementById('update-interface').onclick=event=>{if(!event.currentTarget.disabled)location.assign('/mise-a-jour?auto=1');};
