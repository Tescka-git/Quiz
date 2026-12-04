/** Préférence locale de diagnostic ; les droits de collecte restent contrôlés par l’hôte. */
const key='kuikuiz.debug.laboratory';let enabled=false,embeddedInterface=false;
const supportsInterfaceUpdate=isSecureContext&&'serviceWorker' in navigator;
try{enabled=localStorage.getItem(key)==='1';}catch{}
export const isLaboratory=()=>enabled;
function render(){
  document.getElementById('lab-mode').checked=enabled;
  document.getElementById('update-interface').disabled=!enabled||!supportsInterfaceUpdate||embeddedInterface;
  const updateHint=document.getElementById('update-interface-hint');
  updateHint.hidden=!enabled||supportsInterfaceUpdate&&!embeddedInterface;
  updateHint.textContent=embeddedInterface
    ? 'Pour mettre à jour le quiz local, mettez à jour l’application Kuikuiz sur le téléphone hôte, puis rouvrez le lien de la partie.'
    : 'La mise à jour de l’interface web est disponible sur l’adresse HTTPS du serveur.';
  document.getElementById('check-offline').disabled=!enabled;
  document.getElementById('setup-trial-fields').hidden=!enabled;
}
export function setEmbeddedInterface(value){
  embeddedInterface=value;
  render();
}
export function setLaboratory(value,notify=true){
  enabled=Boolean(value);try{localStorage.setItem(key,enabled?'1':'0');}catch{}
  render();if(notify)document.dispatchEvent(new Event('laboratory-changed'));
}
document.getElementById('lab-mode').onchange=event=>setLaboratory(event.target.checked);
render();
