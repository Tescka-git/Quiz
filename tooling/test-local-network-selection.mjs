/** Tests de la sélection Android pure avec le JDK local, sans dépendance de test supplémentaire. */
import {execFileSync} from 'node:child_process';
import {mkdir,mkdtemp,readdir,rm} from 'node:fs/promises';
import {join,resolve,relative} from 'node:path';
const root=resolve('.tools');await mkdir(root,{recursive:true});
const jdk=join(root,'jdk17',(await readdir(join(root,'jdk17'))).find(n=>n.startsWith('jdk-')),'bin');
const directory=await mkdtemp(join(root,'network-selection-'));
try{
  execFileSync(join(jdk,'javac.exe'),['-encoding','UTF-8','-d',directory,'experiments/android-local-pwa/android/app/src/main/java/fr/kuikuiz/probe/LocalNetworkSelection.java','tests/android/LocalNetworkSelectionTest.java'],{stdio:'inherit'});
  execFileSync(join(jdk,'java.exe'),['-ea','-cp',directory,'fr.kuikuiz.probe.LocalNetworkSelectionTest'],{stdio:'inherit'});
}finally{
  const inside=relative(root,resolve(directory));if(!inside||inside.startsWith('..')||resolve(directory)===root)throw Error('Unsafe test cleanup');
  await rm(directory,{recursive:true,force:true});
}
