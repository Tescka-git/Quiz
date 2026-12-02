/** Recalcul du bilan d’une collecte privée ; n’utilise pas les synthèses fournies comme autorité. */
import {readFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
const path=process.argv[2];if(!path)throw Error('Usage : node tooling/analyze-session-latency.mjs collecte.json');
const collection=JSON.parse(await readFile(path,'utf8')),context=createContext({});
runInContext(await readFile(new URL('../packages/protocol/log-collection.js',import.meta.url),'utf8'),context);
const result=context.KuikuizLogs.measurements([collection.animateur||{},...(collection.participants||[])]);
console.log(JSON.stringify({roomId:collection.roomId,collectionId:collection.collectionId,note:'Réseau déclaré ; RTT applicatif, sans mesure aller simple ni garantie d’équité. Une absence de mesures ne prouve pas une absence de problème.',devices:result},null,2));
