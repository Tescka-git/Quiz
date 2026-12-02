/** Interroge explicitement le DNS indiqué ; ne modifie ni le DNS du PC ni celui du téléphone. */
import {Resolver} from 'node:dns/promises';
import {isIP} from 'node:net';
import {mkdir,writeFile} from 'node:fs/promises';
const args=Object.fromEntries(process.argv.slice(2).map(value=>{const i=value.indexOf('=');return [value.slice(0,i),value.slice(i+1)];}));
const server=args['--server'],name=args['--name'],port=Number(args['--port']||53);
if(!isIP(server)||!name||!/^[a-z0-9.-]{1,253}$/i.test(name)||!Number.isInteger(port)||port<1||port>65535)throw Error('Usage : node tooling/experiments/probe-hotspot-dns.mjs --server=IP --name=nom.example [--port=53]');
const resolver=new Resolver({timeout:1500,tries:1});
resolver.setServers([isIP(server)===6?`[${server}]:${port}`:`${server}:${port}`]);
const report={at:new Date().toISOString(),server,port,name,scope:'Requête DNS explicite uniquement ; ne prouve ni le chemin DNS du navigateur ni l’absence d’Internet.'};
try{report.answers=await resolver.resolve4(name,{ttl:true});report.result='answer';}catch(error){report.result='error';report.code=error.code;}
await mkdir('artifacts/hotspot-feasibility',{recursive:true});
await writeFile('artifacts/hotspot-feasibility/dns-probe.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
