import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const routes=new Map([
  ['/','index.html'],['/app.js','app.js'],['/formats.js','formats.js'],['/style.css','style.css'],
  ['/media/apollo17.jpg','media/apollo17.jpg'],['/media/three-notes.wav','media/three-notes.wav'],['/media/four-circles.mp4','media/four-circles.mp4'],
]);
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',jpg:'image/jpeg',wav:'audio/wav',mp4:'video/mp4'};
const server=createServer(async(req,res)=>{
  const name=routes.get(new URL(req.url,'http://localhost').pathname);
  if(req.method!=='GET'||!name){res.writeHead(404).end();return;}
  try{const source=name.startsWith('media/')?'mock':'layout';
    const body=await readFile(new URL(`../apps/web/${source}/${name}`,import.meta.url));res.writeHead(200,{
    'Content-Type':types[name.split('.').at(-1)],
    'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'"
  }).end(body);}catch{res.writeHead(500).end('Maquette indisponible');}
});
server.listen(4181,'127.0.0.1',()=>console.log('Maquette visuelle : http://localhost:4181'));
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>process.exit(0)));
