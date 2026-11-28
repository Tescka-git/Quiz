import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../apps/web/mock/',import.meta.url);
const resources=[];
for(const [url,file] of [['/','index.html'],...['app.js','offline.js','preparation.js','style.css','sw.js','manifest.webmanifest','icon.svg','media/preparation.svg'].map(file=>['/'+file,file])]){
  const bytes=await readFile(new URL(file,root));
  resources.push({url,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
}
const version=createHash('sha256').update(JSON.stringify(resources)).digest('hex');
await writeFile(new URL('preparation-manifest.json',root),JSON.stringify({version,resources},null,2)+'\n');
console.log(`Manifeste de préparation : ${resources.length} ressources, ${version}`);
