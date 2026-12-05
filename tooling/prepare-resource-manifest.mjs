/**
 * Génère chemins, tailles et empreintes des ressources publiques de préparation.
 * Ne publie ni règles ni corrections ; les clients contrôlent les octets avant prêt.
 * À relancer après modification des ressources, même pour des commentaires.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import './build-family-guide.mjs';
const root=new URL('../apps/web/mock/',import.meta.url);
const resources=[];
for(const [url,file] of [['/','index.html'],...['app.js','hosting.js','route-audit.js','route-audit-ui.js','latency.js','latency-ui.js','local-preparation.js','join-card.js','qr-generator.js','buzzer-ui.js','collection.js','laboratory.js','saved-access.js','log-collection.js','journal.js','diagnostic.js','offline.js','preparation.js','style.css','sw.js','manifest.webmanifest','icon.svg','media/preparation.svg','media/apollo17.jpg','media/three-notes.wav','media/four-circles.mp4'].map(file=>['/'+file,file])]){
  const bytes=await readFile(file==='log-collection.js'?new URL('../packages/protocol/log-collection.js',import.meta.url):new URL(file,root));
  resources.push({url,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
}
const version=createHash('sha256').update(JSON.stringify(resources)).digest('hex');
await writeFile(new URL('preparation-manifest.json',root),JSON.stringify({version,resources},null,2)+'\n');
console.log(`Manifeste de préparation : ${resources.length} ressources, ${version}`);
