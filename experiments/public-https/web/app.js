/** Sonde sans données de jeu : WSS vers la même origine, sans exception de certificat. */
document.getElementById('origin').textContent=location.origin;
document.getElementById('secure').textContent=isSecureContext?'Oui':'Non';
document.getElementById('ping').onclick=()=>{
  const button=document.getElementById('ping'),status=document.getElementById('status');button.disabled=true;status.textContent='Connexion WSS…';
  const url=new URL('/socket',location.origin);url.protocol='wss:';const socket=new WebSocket(url),started=performance.now();
  const timer=setTimeout(()=>finish('Délai dépassé : vérifier le réseau et le serveur.'),8000);let finished=false;
  function finish(message){if(finished)return;finished=true;clearTimeout(timer);status.textContent=message;button.disabled=false;socket.close();}
  socket.onopen=()=>socket.send(JSON.stringify({type:'ping',id:'diagnostic'}));
  socket.onmessage=event=>{try{const value=JSON.parse(event.data);if(value.type==='pong'&&value.id==='diagnostic')finish('Pong reçu en '+Math.round(performance.now()-started)+' ms, connexion incluse.');}catch{finish('Réponse non reconnue.');}};
  socket.onerror=()=>finish('Connexion WSS impossible. Aucun détail TLS fourni par cette API.');
  socket.onclose=()=>{if(!finished)finish('Connexion interrompue avant le pong.');};
};
