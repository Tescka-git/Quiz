/** Archives privées de diagnostic : fichiers bornés, noms générés et accusé après synchronisation. */
import {mkdir,readdir,stat,open,unlink,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
export function createCollectionArchive(directory){
  let queue=Promise.resolve();
  return value=>{
    const save=async()=>{
      const body=JSON.stringify(value,null,2),bytes=Buffer.byteLength(body);
      if(bytes>5*1024*1024)throw Error('archive-limit');
      await mkdir(directory,{recursive:true,mode:0o700});
      const files=(await readdir(directory)).filter(name=>/^collection-[a-f0-9]{24}\.json$/.test(name));
      const total=(await Promise.all(files.map(name=>stat(join(directory,name))))).reduce((n,s)=>n+s.size,0);
      const name='collection-'+createHash('sha256').update(body).digest('hex').slice(0,24)+'.json';
      if(files.includes(name)){
        if(await readFile(join(directory,name),'utf8')!==body)throw Error('archive-incomplete');
        const file=await open(join(directory,name),'r+');try{await file.sync();}finally{await file.close();}
        if(process.platform!=='win32'){const dir=await open(directory,'r');try{await dir.sync();}finally{await dir.close();}}
        return {name,bytes,duplicate:true};
      }
      if(files.length>=100||total+bytes>64*1024*1024)throw Error('archive-limit');
      const path=join(directory,name);const file=await open(path,'wx',0o600);
      try{await file.writeFile(body);await file.sync();}catch(error){await file.close();await unlink(path).catch(()=>{});throw error;}
      await file.close();
      // Le répertoire est synchronisé sur Linux avant confirmation ; aucune garantie matérielle supplémentaire.
      if(process.platform!=='win32'){const dir=await open(directory,'r');try{await dir.sync();}finally{await dir.close();}}
      return {name,bytes,duplicate:false};
    };
    const result=queue.then(save);queue=result.catch(()=>{});return result;
  };
}
