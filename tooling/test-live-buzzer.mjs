/** Sonde du buzzer sur hôte déjà lancé ; HTTPS/WSS vérifié avec l'autorité publique du labo. */
import {request as httpsRequest} from 'node:https';
import {request as httpRequest} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import WebSocket from 'ws';
import assert from 'node:assert/strict';
import {once} from 'node:events';
const origin=process.env.KUIKUIZ_ORIGIN||'https://192.168.1.21:8443',secure=origin.startsWith('https:');
const ca=secure?await readFile(new URL('../.tools/tls/ca.pem',import.meta.url)):undefined,sockets=[];
async function http(path,method='GET'){
  return new Promise((resolve,reject)=>{const req=(secure?httpsRequest:httpRequest)(new URL(path,origin),{method,ca,headers:{Origin:origin},timeout:8000},response=>{
    let body='';response.setEncoding('utf8');response.on('data',chunk=>body+=chunk);response.on('end',()=>response.statusCode>=400?reject(Error('HTTP '+response.statusCode)):resolve(JSON.parse(body)));
  });req.on('error',reject);req.on('timeout',()=>req.destroy(Error('HTTP timeout')));req.end();});
}
let endpoint;
async function client(hello){
  const ws=new WebSocket(endpoint,{origin,ca});sockets.push(ws);const queue=[],listeners=[];let check='';
  ws.on('error',()=>{});ws.on('message',raw=>{const value=JSON.parse(raw);
    // Client de sonde : déclare prêt, ne valide pas le cache d'un véritable navigateur.
    if(value.phase==='lobby'&&check!==value.preparation.revision+':'+value.preparation.check){check=value.preparation.revision+':'+value.preparation.check;ws.send(JSON.stringify({v:1,type:'prepared',roomId:value.roomId,revision:value.preparation.revision,check:value.preparation.check,ready:true}));}
    const index=listeners.findIndex(x=>x.match(value));if(index>=0){const item=listeners.splice(index,1)[0];clearTimeout(item.timer);item.resolve(value);}else queue.push(value);
  });await once(ws,'open');
  const api={ws,send:value=>ws.send(JSON.stringify({v:1,...value})),next(match){const index=queue.findIndex(match);if(index>=0)return Promise.resolve(queue.splice(index,1)[0]);return new Promise((resolve,reject)=>{const item={match,resolve};item.timer=setTimeout(()=>{listeners.splice(listeners.indexOf(item),1);reject(Error('Message attendu absent'));},8000);listeners.push(item);});}};
  api.send(hello);return api;
}
try{
  const config=await http('/connection.json');const url=new URL(config.socketPath,origin);url.protocol=url.protocol==='https:'?'wss:':url.protocol==='http:'?'ws:':url.protocol;endpoint=url.href;
  const credentials=await http('/api/rooms?mode=buzzer','POST'),host=await client({type:'host',...credentials});await host.next(m=>m.type==='state');
  const a=await client({type:'join',code:credentials.code,name:'Sonde A'}),access=await a.next(m=>m.type==='credentials');await a.next(m=>m.type==='state');
  const b=await client({type:'join',code:credentials.code,name:'Sonde B'});await b.next(m=>m.type==='credentials');await b.next(m=>m.type==='state');
  await host.next(m=>m.type==='state'&&m.preparation.allReady&&m.preparation.ready);
  host.send({type:'buzzer-arm',round:0});assert.equal((await host.next(m=>m.type==='error')).code,'preparation-incomplete');
  host.send({type:'start'});await a.next(m=>m.type==='state'&&m.phase==='armed');
  b.send({type:'buzzer-arm',round:1});assert.equal((await b.next(m=>m.type==='error')).code,'forbidden');
  a.send({type:'buzz',round:1,submissionId:'sonde-a'});assert.equal((await a.next(m=>m.type==='buzz-result')).confirmed,true);
  b.send({type:'buzz',round:1,submissionId:'sonde-b'});assert.equal((await b.next(m=>m.type==='buzz-result')).confirmed,true);
  const order=(await host.next(m=>m.type==='state'&&m.buzzer?.entries.length===2)).buzzer.entries;assert.deepEqual(order.map(p=>p.name),['Sonde A','Sonde B']);
  a.send({type:'buzz',round:1,submissionId:'sonde-a'});assert.equal((await a.next(m=>m.type==='buzz-result')).status,'duplicate');
  a.ws.close();const returning=await client({type:'player',roomId:access.roomId,token:access.token});assert.equal((await returning.next(m=>m.type==='state')).buzzer.ownBuzz.position,1);
  await host.next(m=>m.type==='state'&&m.phase==='closed');host.send({type:'buzzer-arm',round:1});await b.next(m=>m.type==='state'&&m.buzzer?.round===2);
  b.send({type:'buzz',round:1,submissionId:'ancien'});assert.equal((await b.next(m=>m.type==='buzz-result')).status,'stale-round');
  host.send({type:'buzzer-close',round:2});await host.next(m=>m.type==='state'&&m.buzzer?.round===2&&m.phase==='closed');
  const report={date:new Date().toISOString(),origin,result:'PASS',order,checks:['Préparation et premier armement contrôlés','Droits animateur/joueur','Deux buzz ordonnés et confirmés','Doublon sans seconde entrée','Reconnexion conservant la position','Clôture puis réarmement manuel','Ancienne séquence refusée'],limits:['Clients Node simulés, pas de recette tactile/cache navigateur','Pas de redémarrage natif ni de coupure Internet dans cette sonde']};
  await mkdir('artifacts/mock-preview',{recursive:true});await writeFile('artifacts/mock-preview/live-buzzer-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{for(const socket of sockets)socket.terminate();}
