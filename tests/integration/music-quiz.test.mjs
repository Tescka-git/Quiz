/** Le choix musical affecte les nouvelles salles ; les corrections restent privées. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {createMockServer} from '../../apps/server-node/mock-server.mjs';
test('musique : choix privé, cinq questions figées, quiz classique conservé et entrée invalide refusée',async t=>{
  const root=await mkdtemp(join(tmpdir(),'kuikuiz-music-')),filename=join(root,'game.sqlite');
  const app=await createMockServer({filename});app.server.listen(0,'127.0.0.1');await once(app.server,'listening');
  t.after(async()=>{await app.stop();await rm(root,{recursive:true,force:true});});
  const origin=`http://127.0.0.1:${app.server.address().port}`;
  const create=quiz=>fetch(origin+'/api/rooms'+quiz,{method:'POST',headers:{Origin:origin}});
  const classic=await(await create('')).json(),music=await(await create('?quiz=music')).json(),music2=await(await create('?quiz=music2')).json();
  assert.equal((await create('?quiz=unknown')).status,400);
  const db=new DatabaseSync(filename,{readOnly:true});try{
    const stored=id=>JSON.parse(db.prepare('SELECT question_json FROM mock_rooms WHERE id=?').get(id).question_json);
    assert.equal(stored(classic.roomId).length,3);const questions=stored(music.roomId);assert.equal(questions.length,5);
    assert.deepEqual(questions.map(q=>q.correctOption),['piano','freddie','abba','edith','pharrell']);
    assert.ok(questions.every(q=>q.maxPoints===1000&&q.choices.length===4&&q.durationMs===30000));
    const second=stored(music2.roomId);assert.equal(second.length,5);
    assert.deepEqual(second.map(q=>q.correctOption),['six','michael','stromae','vivaldi','aznavour']);
    assert.equal(new Set([...questions,...second].map(q=>q.text)).size,10);
    assert.equal(db.prepare('SELECT count(*) AS n FROM mock_rooms').get().n,3);
  }finally{db.close();}
  for(const path of ['/music-quiz.json','/music-quiz-2.json','/music-quiz.mjs','/mock-quiz.json'])assert.equal((await fetch(origin+path)).status,404);
});
