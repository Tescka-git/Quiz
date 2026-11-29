/** Limites des archives privées ; pas de suppression automatique pour récupérer du quota. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile,readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createCollectionArchive} from '../../apps/server-node/collection-archive.mjs';
test('archive : quota, fichier trop grand et absence de faux accusé sur écriture impossible',async t=>{
  const root=await mkdtemp(join(tmpdir(),'kuikuiz-archives-'));t.after(()=>rm(root,{recursive:true,force:true}));
  const save=createCollectionArchive(join(root,'private'));
  await assert.rejects(save({text:'x'.repeat(5*1024*1024)}),/archive-limit/);
  const first=await save({schema:2});assert.equal(first.duplicate,false);
  await writeFile(join(root,'private',first.name),'incomplete');
  await assert.rejects(save({schema:2}),/archive-incomplete/);
  assert.equal(await readFile(join(root,'private',first.name),'utf8'),'incomplete');
  for(let i=0;i<99;i++)await writeFile(join(root,'private','collection-'+i.toString(16).padStart(24,'0')+'.json'),'{}');
  await assert.rejects(save({schema:3}),/archive-limit/);assert.equal((await readdir(join(root,'private'))).length,100);
  const blocked=join(root,'not-a-directory');await writeFile(blocked,'kept');
  await assert.rejects(createCollectionArchive(blocked)({schema:2}));assert.equal(await readFile(blocked,'utf8'),'kept');
});
