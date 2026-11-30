/** Lien et QR de salle générés sur place, sans jeton ni service distant. */
import qrcode from '/qr-generator.js';
let previous='';
export function updateJoinCard(code){
  const url=new URL('/joueur',location.origin);url.searchParams.set('code',code);
  if(previous===url.href)return;previous=url.href;
  const link=document.getElementById('join-address'),qrLink=document.getElementById('join-qr');
  link.href=url.href;link.textContent=url.href;qrLink.href=url.href;
  // Le QR reprend l’origine ouverte par l’animateur : choisir l’adresse du point d’accès en local.
  const qr=qrcode(0,'M');qr.addData(url.href,'Byte');qr.make();
  qrLink.innerHTML=qr.createSvgTag({cellSize:3,margin:12,scalable:true});
  qrLink.querySelector('svg').setAttribute('aria-hidden','true');
}
