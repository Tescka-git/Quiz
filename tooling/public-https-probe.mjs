/** Sonde publique minimale : fichiers autorisés, WSS même origine, aucune base ni clé servie. */
import {createServer} from 'node:http';
import {createServer as createHttpsServer} from 'node:https';
import {readFile,realpath} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {WebSocketServer,WebSocket} from 'ws';

export async function createPublicProbe({origin,tls}={}){
  const target=new URL(origin);if(target.protocol!=='https:'||target.pathname!=='/'||target.search||target.hash||target.username||target.password)throw Error('Invalid public origin');
  const pages=new Map();for(const [path,file,type] of [['/','index.html','text/html'],['/app.js','app.js','text/javascript']])pages.set(path,{body:await readFile(new URL('../experiments/public-https/web/'+file,import.meta.url)),type});
  const handler=(request,response)=>{
    const page=pages.get(request.url);
    if(request.headers.host!==target.host||!['GET','HEAD'].includes(request.method)||request.headers['transfer-encoding']||Number(request.headers['content-length']||0)!==0||!page){response.writeHead(404).end();return;}
    response.writeHead(200,{'Content-Type':page.type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
      'Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self' "+target.origin.replace('https:','wss:')+"; base-uri 'none'; frame-ancestors 'none'"});response.end(request.method==='HEAD'?undefined:page.body);
  };
  // HTTP sans TLS est réservé aux tests en boucle locale ; le lanceur impose certificat et clé.
  const server=tls?createHttpsServer({...tls,minVersion:'TLSv1.2',maxHeaderSize:4096},handler):createServer({maxHeaderSize:4096},handler);
  server.maxConnections=64;server.headersTimeout=5000;server.requestTimeout=10000;
  const wss=new WebSocketServer({noServer:true,maxPayload:512,perMessageDeflate:false});
  server.on('upgrade',(request,socket,head)=>{
    if(request.url!=='/socket'||request.headers.host!==target.host||request.headers.origin!==target.origin||wss.clients.size>=32){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return;}
    wss.handleUpgrade(request,socket,head,peer=>wss.emit('connection',peer));
  });
  wss.on('connection',socket=>{
    let count=0;socket.on('error',()=>{});const deadline=setTimeout(()=>socket.close(1000,'Fin de sonde'),15000);
    socket.on('close',()=>clearTimeout(deadline));socket.on('message',(raw,binary)=>{
      try{if(binary||++count>10)throw Error();const value=JSON.parse(raw.toString());if(value.type!=='ping'||typeof value.id!=='string'||value.id.length>32)throw Error();if(socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'pong',id:value.id}));}
      catch{socket.close(1008,'Message de sonde invalide');}
    });
  });
  return {server,async stop(){for(const socket of wss.clients)socket.terminate();await new Promise(r=>wss.close(r));if(server.listening)await new Promise(r=>{server.close(r);server.closeAllConnections();});}};
}

/** HTTP-01 : expose uniquement les preuves ACME du répertoire dédié, jamais le dépôt. */
export function createAcmeChallengeServer({hostname,webroot}){
  if(!/^[a-z0-9.-]+$/.test(hostname))throw Error('Invalid hostname');
  const root=resolve(webroot,'.well-known/acme-challenge');
  const server=createServer({maxHeaderSize:4096},async(request,response)=>{
    const match=/^\/\.well-known\/acme-challenge\/([A-Za-z0-9_-]{1,128})$/.exec(request.url||'');
    if(!match||!['GET','HEAD'].includes(request.method)||![hostname,hostname+':80'].includes(request.headers.host)){response.writeHead(404).end();return;}
    try{const base=await realpath(root),file=await realpath(resolve(root,match[1]));if(!file.startsWith(base+sep))throw Error();const body=await readFile(file);if(body.length>2048)throw Error();response.writeHead(200,{'Content-Type':'text/plain','Cache-Control':'no-store'}).end(request.method==='HEAD'?undefined:body);}
    catch{response.writeHead(404).end();}
  });server.maxConnections=32;server.headersTimeout=5000;server.requestTimeout=10000;return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const config=JSON.parse(await readFile(process.argv[2],'utf8'));
  const app=config.challengeOnly?{server:createAcmeChallengeServer(config),stop(){return new Promise(r=>{this.server.close(r);this.server.closeAllConnections();});}}:
    await createPublicProbe({origin:config.origin,tls:{cert:await readFile(config.certFile),key:await readFile(config.keyFile)}});
  app.server.listen(config.port,config.bind||'127.0.0.1',()=>console.log(config.challengeOnly?'Validation HTTP-01 prête.':'Sonde HTTPS/WSS prête.'));
  if(!config.challengeOnly)process.on('SIGHUP',async()=>{
    // Un renouvellement ne nécessite pas de remplacer les fichiers privés ni d'arrêter les connexions.
    try{app.server.setSecureContext({cert:await readFile(config.certFile),key:await readFile(config.keyFile),minVersion:'TLSv1.2'});console.log('Certificat rechargé.');}
    catch{console.error('Certificat non rechargé ; contexte précédent conservé.');}
  });
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>app.stop().then(()=>process.exit(0)));
}
