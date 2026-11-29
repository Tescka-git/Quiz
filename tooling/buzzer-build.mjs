/** Compile le moteur buzzer autonome sans changer l'artefact ni les bases du moteur quiz. */
import ts from 'typescript';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {checkSource} from './engine-build.mjs';
export async function buildBuzzer(){
  const root=fileURLToPath(new URL('../',import.meta.url)),configPath=resolve(root,'packages/buzzer/tsconfig.json');
  const manifest=JSON.parse(await readFile(resolve(root,'packages/buzzer/package.json'),'utf8'));
  for(const key of ['dependencies','optionalDependencies','peerDependencies'])if(Object.keys(manifest[key]||{}).length)throw Error('Buzzer runtime dependency forbidden');
  const raw=ts.readConfigFile(configPath,ts.sys.readFile);if(raw.error)throw Error('Invalid buzzer config');
  const config=ts.parseJsonConfigFileContent(raw.config,ts.sys,resolve(root,'packages/buzzer'));
  if(config.errors.length||config.options.types?.length||config.options.lib?.some(x=>!/^lib\.es[\w.]*\.d\.ts$/.test(x)))throw Error('Invalid buzzer environment');
  const program=ts.createProgram(config.fileNames,config.options);
  const checker=program.getTypeChecker(),allowed=new Set(['Number','Error','JSON','Array','String','Boolean','undefined']);
  for(const source of program.getSourceFiles())if(!program.isSourceFileDefaultLibrary(source)){
    if(source.isDeclarationFile||!config.fileNames.includes(source.fileName))throw Error('Buzzer transitive dependency forbidden');checkSource(source.text,source.fileName);
    function inspect(node){
      if(ts.isIdentifier(node)&&!(ts.isPropertyAccessExpression(node.parent)&&node.parent.name===node)){
        const symbol=checker.getSymbolAtLocation(node);
        if(symbol?.declarations?.some(d=>program.isSourceFileDefaultLibrary(d.getSourceFile()))&&!allowed.has(node.text))throw Error('Buzzer global forbidden: '+node.text);
      }
      ts.forEachChild(node,inspect);
    }
    inspect(source);
  }
  const diagnostics=ts.getPreEmitDiagnostics(program);if(diagnostics.length)throw Error(diagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')).join('\n'));
  await mkdir(resolve(root,'artifacts/buzzer'),{recursive:true});if(program.emit().emitSkipped)throw Error('Buzzer compilation refused');
  const bytes=await readFile(resolve(root,'artifacts/buzzer/buzzer.js'));checkSource(bytes.toString(),'buzzer.js');
  const sha256=createHash('sha256').update(bytes).digest('hex');await writeFile(resolve(root,'artifacts/buzzer/manifest.json'),JSON.stringify({sha256,target:'ES2017'},null,2));return {sha256};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(await buildBuzzer());
