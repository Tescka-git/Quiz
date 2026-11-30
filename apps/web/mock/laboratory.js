/** Préférence locale de diagnostic ; les droits de collecte restent contrôlés par l’hôte. */
const key='kuikuiz.debug.laboratory';let enabled=false;
try{enabled=localStorage.getItem(key)==='1';}catch{}
export const isLaboratory=()=>enabled;
function render(){
  document.getElementById('lab-mode').checked=enabled;
  document.getElementById('update-interface').disabled=!enabled;
  document.getElementById('check-offline').disabled=!enabled;
  document.getElementById('setup-trial-fields').hidden=!enabled;
}
export function setLaboratory(value,notify=true){
  enabled=Boolean(value);try{localStorage.setItem(key,enabled?'1':'0');}catch{}
  render();if(notify)document.dispatchEvent(new Event('laboratory-changed'));
}
document.getElementById('lab-mode').onchange=event=>setLaboratory(event.target.checked);
render();
