/** Construit l’extension orale séparément pour conserver l’empreinte des parties existantes. */
import ts from 'typescript';
import {fileURLToPath} from 'node:url';
import {resolve,normalize} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {checkSource} from './engine-build.mjs';

const source=new URL('../experiments/quiz-buzzer/mixed-question.ts',import.meta.url);
export const quizBuzzerArtifact=new URL('../artifacts/quiz-buzzer/quiz-buzzer.js',import.meta.url);

export function compileQuizBuzzer(){
  const extension=normalize(fileURLToPath(source));
  const program=ts.createProgram([fileURLToPath(new URL('../packages/engine/src/engine.ts',import.meta.url)),extension],{
    strict:true,types:[],lib:['lib.es2017.d.ts'],target:ts.ScriptTarget.ES2017,module:ts.ModuleKind.ES2020,
  });
  const diagnostics=ts.getPreEmitDiagnostics(program);
  if(diagnostics.length)throw Error(diagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')).join('\n'));
  checkSource(program.getSourceFile(extension).text,extension);
  let compiled;
  program.emit(undefined,(name,bytes,_bom,_error,files)=>{
    if(normalize(files[0].fileName)===extension){
      checkSource(bytes,name);
      compiled=bytes;
    }
  });
  if(!compiled)throw Error('Compilation du buzzer de quiz absente');
  return compiled;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  await mkdir(new URL('.',quizBuzzerArtifact),{recursive:true});
  await writeFile(quizBuzzerArtifact,compileQuizBuzzer());
}
