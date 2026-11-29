/** Publication privée des données du quiz pour un hôte ; aucune route du jeu n'expose ce paquet. */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createHash,timingSafeEqual} from 'node:crypto';
import '../../packages/protocol/host-package.js';
import {questions} from './mock-rooms.mjs';
export const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function createHostEnvelope(){
  const bytes=await readFile(new URL('../web/mock/media/preparation.svg',import.meta.url));
  const payload=JSON.stringify(globalThis.KuikuizHostPackage.normalize({schema:1,id:'culture-generale-labo',title:'Culture générale · Raspberry',questions,resources:[{path:'media/preparation.svg',mime:'image/svg+xml',bytes:bytes.length,sha256:digest(bytes),data:bytes.toString('base64')}]}));
  return {payload,sha256:digest(payload)};
}
export function verifyHostEnvelope(envelope){
  if(!envelope||typeof envelope.payload!=='string'||Buffer.byteLength(envelope.payload)>1048576||digest(envelope.payload)!==envelope.sha256)throw Error('host-package-integrity');
  const value=globalThis.KuikuizHostPackage.normalize(JSON.parse(envelope.payload));
  for(const resource of value.resources){const bytes=Buffer.from(resource.data,'base64');if(bytes.length!==resource.bytes||digest(bytes)!==resource.sha256)throw Error('host-resource-integrity');}
  return value;
}
export function createHostPublisher({envelope,token}){
  verifyHostEnvelope(envelope);if(typeof token!=='string'||!/^\w{32,128}$/.test(token))throw Error('Invalid publisher access');
  const expected=Buffer.from('Bearer '+token),body=JSON.stringify(envelope);
  return createServer({maxHeaderSize:4096},(request,response)=>{
    if(request.method!=='GET'||request.url!=='/host-package.json'){response.writeHead(404).end();return;}
    const actual=Buffer.from(request.headers.authorization||'');
    if(actual.length!==expected.length||!timingSafeEqual(actual,expected)){response.writeHead(401,{'Cache-Control':'no-store'}).end();return;}
    response.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(body);
  });
}
