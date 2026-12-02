/** Réception privée des collectes Android : clé dédiée, filtrage et écriture durable. */
import {createHash,timingSafeEqual} from 'node:crypto';
export function createCollectionImport({keyHash,archive,logs}){
  if(!/^[a-f0-9]{64}$/.test(keyHash)||!archive)throw Error('Invalid collection import configuration');
  const expected=Buffer.from(keyHash,'hex');
  function clean(value){
    if(value?.schema!==2||!/^[a-f0-9]{48}$/.test(value.roomId)||
      !/^[a-zA-Z0-9-]{1,80}$/.test(value.collectionId)||!Array.isArray(value.participants)||value.participants.length>30)throw Error('invalid');
    const journal=report=>{
      if(!Array.isArray(report?.events)||report.events.length>300)throw Error('invalid');
      const result=logs.pack([{metadata:report.metadata,events:[]}],value.roomId);
      result.events=report.events.map(e=>logs.cleanEvent(e,value.roomId)).filter(Boolean);
      result.truncated=report.truncated===true;if(logs.size(result)>131072)throw Error('invalid');return result;
    };
    const seen=new Set();
    const participants=value.participants.map(p=>{
      if(!/^[a-f0-9]{48}$/.test(p.id)||seen.has(p.id)||typeof p.name!=='string'||p.name.length>64||typeof p.received!=='boolean')throw Error('invalid');
      seen.add(p.id);const report=journal(p);
      return {id:p.id,name:p.name,received:p.received,status:p.received?'reçu':'manquant',count:p.received?report.events.length:0,
        ...report,events:p.received?report.events:[]};
    });
    const session={id:value.collectionId,roomId:value.roomId,expectedPlayers:participants.length};
    for(const key of ['label','scenario','network'])if(typeof value.session?.[key]==='string')session[key]=value.session[key].slice(0,120);
    const output={schema:2,roomId:value.roomId,collectionId:value.collectionId,session,storage:'raspberry-private-archive',source:'android-upload',
      server:journal(value.server),animateur:journal(value.animateur),participants};
    output.measurements=logs.measurements([output.animateur,...participants]);return output;
  }
  return async(request,response)=>{
    response.setHeader('Cache-Control','no-store');
    const key=/^Bearer ([a-f0-9]{64})$/.exec(request.headers.authorization||'')?.[1];
    // Route native uniquement : pas de CORS ni d’authentification navigateur implicite.
    if(request.headers.origin||!key||!timingSafeEqual(createHash('sha256').update(key).digest(),expected)){response.writeHead(403).end();return;}
    if(request.headers['content-type']!=='application/json'){response.writeHead(415).end();return;}
    let bytes=0;const chunks=[];
    for await(const chunk of request){bytes+=chunk.length;if(bytes>5*1024*1024){response.writeHead(413).end();return;}chunks.push(chunk);}
    let value;try{value=clean(JSON.parse(Buffer.concat(chunks).toString('utf8')));}catch{response.writeHead(400).end();return;}
    try{
      const saved=await archive(value);response.writeHead(201,{'Content-Type':'application/json'}).end(JSON.stringify({...saved,
        received:value.participants.filter(p=>p.received).length,total:value.participants.length}));
    }catch(error){response.writeHead(error.message==='archive-limit'?507:500).end();}
  };
}
