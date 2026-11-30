/** Point d’entrée de l’essai Internet : TLS public et stockage privé, sans collecte laboratoire. */
import {readFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {createMockServer} from '../apps/server-node/mock-server.mjs';
const config=JSON.parse(await readFile(process.argv[2],'utf8'));
if(!config.filename||!config.bind||!config.port)throw Error('Configuration explicite requise');
await mkdir(dirname(resolve(config.filename)),{recursive:true});
const loadTls=async()=>({cert:await readFile(config.certFile),key:await readFile(config.keyFile)});
const app=await createMockServer({filename:config.filename,publicOrigin:config.origin,allowPublicCollection:config.allowPublicCollection===true,archiveDirectory:config.archiveDirectory,collectionImportKeyHash:config.collectionImportKeyHash,publicRoomLimit:config.publicRoomLimit,tls:await loadTls()});
app.server.listen(config.port,config.bind,()=>console.log(config.allowPublicCollection===true?'Jeu HTTPS public prêt ; collecte d’essai autorisée sur activation animateur.':'Jeu HTTPS public prêt ; collecte désactivée.'));
app.server.on('error',error=>{console.error(error.code||'server-error');process.exitCode=1;app.stop();});
process.on('SIGHUP',async()=>{try{app.server.setSecureContext({...await loadTls(),minVersion:'TLSv1.2'});console.log('Certificat rechargé.');}catch{console.error('Recharge TLS échouée ; contexte précédent conservé.');}});
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>app.stop().then(()=>process.exit(0)));
