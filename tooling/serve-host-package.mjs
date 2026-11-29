/** Service temporaire de laboratoire. Configuration et paquet privés, sans secret dans les logs. */
import {readFile} from 'node:fs/promises';
import {createHostPublisher} from '../apps/server-node/host-package.mjs';
const configFile=process.argv[2];if(!configFile)throw Error('Usage: node tooling/serve-host-package.mjs <private-config.json>');
const config=JSON.parse(await readFile(configFile,'utf8')),envelope=JSON.parse(await readFile(config.packageFile,'utf8'));
const server=createHostPublisher({envelope,token:config.token});
server.listen(config.port||4191,config.bind||'127.0.0.1',()=>console.log('Source de paquet hôte active ; accès réservé au laboratoire.'));
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>process.exit(0)));
