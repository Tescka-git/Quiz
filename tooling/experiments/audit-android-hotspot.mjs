/** Audit en lecture seule des API du SDK local ; aucune modification ni commande sur téléphone. */
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const sdk=resolve(process.argv[2]||'.tools/android-sdk');
const jdkRoot=resolve('.tools/jdk17');
const jdk=(await readdir(jdkRoot)).find(name=>name.startsWith('jdk-'));
if(!jdk)throw Error('JDK local introuvable');
const javap=join(jdkRoot,jdk,'bin',process.platform==='win32'?'javap.exe':'javap');
const jar=join(sdk,'platforms','android-35','android.jar');
const classes=['android.net.wifi.WifiManager','android.net.wifi.SoftApConfiguration','android.net.wifi.SoftApConfiguration$Builder','android.net.TetheringManager','android.net.TetheringManager$TetheringRequest$Builder'];
const inspected=classes.map(type=>{
  try{
    const output=execFileSync(javap,['-public','-classpath',jar,type],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
    const methods=output.split(/\r?\n/).map(x=>x.trim()).filter(x=>x.startsWith('public ')&&x.includes('('));
    return {type,available:true,hotspotMethods:methods.filter(x=>/hotspot|tether|softap/i.test(x)),dnsDhcpRelatedSetters:methods.filter(x=>/\bset\w*(Dns|Dhcp)\w*\(/i.test(x))};
  }catch(error){if(!/class not found/i.test(String(error.stderr)))throw Error('Audit interrompu : javap a échoué pour '+type+' ; ne pas interpréter cet échec comme une absence d’API.');return {type,available:false,note:'Classe absente du SDK public 35 ; aucune conclusion runtime.'};}
});
const report={at:new Date().toISOString(),sdk:35,androidJarSha256:createHash('sha256').update(await readFile(jar)).digest('hex'),inspected,
  scope:'Surface publique SDK 35 uniquement. Ni contrôle de permissions runtime ni preuve sur Pixel. Absence de setter ne prouve pas une impossibilité universelle.'};
await mkdir('artifacts/hotspot-feasibility',{recursive:true});
await writeFile('artifacts/hotspot-feasibility/api-audit.json',JSON.stringify(report,null,2)+'\n');
for(const item of inspected)console.log(`${item.type}: ${item.available?'inspectée, méthodes liées à DNS/DHCP='+item.dnsDhcpRelatedSetters.length:'absente du SDK public'}`);
console.log('Rapport : artifacts/hotspot-feasibility/api-audit.json');
