/** Présentation et traces bornées du contrôle de chemin ; aucun indicateur d’équité réseau. */
import {createRouteAudit} from '/route-audit.js';
export function createRouteAuditUI(journal,room){
  const status=document.getElementById('route-status'),details=document.getElementById('route-details');
  const reasons={disconnected:'connexion à vérifier', 'host-unidentified':'hôte non identifié', 'origin-not-private':'adresse locale non reconnue',
    'socket-mismatch':'adresse WebSocket différente', 'identity-mismatch':'identités HTTP et WebSocket non concordantes',
    'resources-unverified':'ressources à vérifier', 'external-resource':'requête extérieure observée', 'observation-unavailable':'observation des ressources indisponible'};
  const audit=createRouteAudit(location.origin,value=>{
    status.dataset.verified=String(value.status==='verified');
    status.textContent=value.status==='verified'?'✓ Jeu local vérifié':value.status==='server'?'Serveur distant · '+(value.code==='disconnected'?'connexion à vérifier':'jeu via le serveur'):'Jeu local non vérifié · '+(reasons[value.code]||value.code);
    details.textContent=value.hostAuthority?'Hôte du jeu : '+value.hostPlatform+' · '+value.hostAuthority+'\nRessources vérifiées : '+value.count+'\nInstance : '+(value.hostInstanceId||'non identifiée'):'';
    journal.record('route.checked',{roomId:room(),...value});
  });
  // Les entrées déjà chargées sont incluses. Ce relevé ne constitue pas un pare-feu navigateur.
  const observe=entries=>entries.forEach(entry=>audit.external(entry.name));
  observe(performance.getEntriesByType('resource'));
  document.addEventListener('securitypolicyviolation',event=>audit.external(event.blockedURI));
  if('PerformanceObserver' in globalThis){try{const observer=new PerformanceObserver(list=>observe(list.getEntries()));observer.observe({type:'resource',buffered:true});audit.observation(true);}catch{}}
  audit.begin();return audit;
}
