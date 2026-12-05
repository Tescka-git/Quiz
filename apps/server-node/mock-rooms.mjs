/**
 * Adaptateur Node des salles, identités et trois questions de démonstration.
 * Conserve les empreintes des accès ; délègue les réponses au stockage transactionnel.
 * Utilise la projection partagée ; les codes courts sont réservés au laboratoire.
 */
import {musicQuestions,musicQuestions2} from './music-quiz.mjs';
import {colleaguesQuestions} from './colleagues-quiz.mjs';
import {metalQuestions} from './metal-quiz.mjs';
import {formatsQuestions} from './formats-quiz.mjs';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, createHash } from 'node:crypto';
const token = () => randomBytes(24).toString('hex');
const hash = value => createHash('sha256').update(value).digest('hex');
export const question = {
  id:'planete',text:'Quelle planète est surnommée la planète rouge ?',
  choices:[{id:'mars',text:'Mars'},{id:'venus',text:'Vénus'},{id:'jupiter',text:'Jupiter'},{id:'saturne',text:'Saturne'}],
  correctOption:'mars',durationMs:30000,maxPoints:1000,scoring:'fixed'
};
export const questions=[question,
  {id:'ocean',text:'Quel est le plus grand océan ?',choices:[{id:'pacifique',text:'Pacifique'},{id:'atlantique',text:'Atlantique'},{id:'indien',text:'Indien'},{id:'arctique',text:'Arctique'}],correctOption:'pacifique',durationMs:30000,maxPoints:1000,scoring:'fixed'},
  {id:'hexagone',text:'Combien de côtés possède un hexagone ?',choices:[{id:'six',text:'Six'},{id:'cinq',text:'Cinq'},{id:'huit',text:'Huit'},{id:'dix',text:'Dix'}],correctOption:'six',durationMs:30000,maxPoints:1000,scoring:'fixed'}];
export class MockRooms {
  constructor(filename, store, engine, engineHash, clock,project,buzzer,buzzerHash) {
    this.store=store;this.engine=engine;this.clock=clock;this.engineHash=engineHash;
    this.project=project;this.buzzer=buzzer;this.buzzerHash=buzzerHash;
    this.reveals=new Map();
    this.db=new DatabaseSync(filename);
    this.db.exec(`PRAGMA foreign_keys=ON; PRAGMA synchronous=EXTRA;
      CREATE TABLE IF NOT EXISTS mock_rooms(id TEXT PRIMARY KEY,code TEXT UNIQUE NOT NULL,host_hash TEXT NOT NULL,engine_hash TEXT NOT NULL,question_json TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS mock_buzzer(room_id TEXT PRIMARY KEY REFERENCES mock_rooms(id),state_json TEXT NOT NULL,engine_hash TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS mock_podium(room_id TEXT PRIMARY KEY REFERENCES mock_rooms(id));
      CREATE TABLE IF NOT EXISTS mock_players(id TEXT PRIMARY KEY,room_id TEXT NOT NULL REFERENCES mock_rooms(id),name TEXT NOT NULL,token_hash TEXT UNIQUE NOT NULL);`);
    try {
      const rooms=this.db.prepare('SELECT * FROM mock_rooms').all();
      for(const room of rooms){
        if(!this.project.compatibleRoom(room.engine_hash,engineHash,JSON.parse(room.question_json)))
          throw new Error('Base de maquette liée à un autre moteur ; migration non prise en charge');
      }
      for(const room of rooms){
        if(this.state(room.id)) store.recover(room.id,clock());
        const buzzerRow=this.db.prepare('SELECT * FROM mock_buzzer WHERE room_id=?').get(room.id);
        if(buzzerRow){if(buzzerRow.engine_hash!==buzzerHash)throw Error('Buzzer engine migration required');this.saveBuzzer(room.id,buzzer.recover(JSON.parse(buzzerRow.state_json)));}
      }
    } catch(error) {this.db.close();throw error;}
  }
  state(id) {try{return this.store.read(id);}catch(error){if(error.message==='Unknown session')return null;throw error;}}
  room(id) {const row=this.db.prepare('SELECT * FROM mock_rooms WHERE id=?').get(id);if(!row)throw new Error('unknown-room');return row;}
  // La transaction utilise la connexion qui écrit ces tables, pas celle du registre quiz.
  transaction(operation){this.db.exec('BEGIN IMMEDIATE');try{const result=operation();this.db.exec('COMMIT');return result;}catch(error){if(this.db.isTransaction)this.db.exec('ROLLBACK');throw error;}}
  buzzerState(id){const row=this.db.prepare('SELECT state_json FROM mock_buzzer WHERE room_id=?').get(id);return row?JSON.parse(row.state_json):null;}
  saveBuzzer(id,state){this.db.prepare('UPDATE mock_buzzer SET state_json=? WHERE room_id=?').run(JSON.stringify(state),id);}
  dispatchBuzzer(identity,message,preparation){
    const id=identity.roomId;
    if(message.type==='sync')return;
    if(!['start','buzz','buzzer-arm','buzzer-close'].includes(message.type))throw Error('forbidden');
    if(message.type==='buzz'?identity.role!=='player':identity.role!=='host')throw Error('forbidden');
    if(message.type==='buzzer-arm'&&!this.buzzerState(id).round)throw Error('preparation-incomplete');
    const command={...message,playerId:identity.playerId};
    if(message.type==='start'){
      if(this.buzzerState(id).round)throw Error('already-started');
      if(!preparation?.allReady||!preparation.ready)throw Error('preparation-incomplete');
      command.type='buzzer-arm';command.round=0;
    }
    return this.transaction(()=>{
      const result=this.buzzer.apply(this.buzzerState(id),command,this.players(id).map(p=>p.id),this.clock());
      if(result.status==='no-players')throw Error('no-players');
      this.saveBuzzer(id,result.state);
      return {...result,confirmed:['accepted-in-memory','duplicate'].includes(result.status)};
    });
  }
  create(mode='quiz',publicCodes=false,quiz='classic') {
    const quizzes={classic:questions,music:musicQuestions,music2:musicQuestions2,colleagues:colleaguesQuestions,formats:formatsQuestions};
    if(this.store.quizBuzzer&&mode==='quiz')quizzes.metal=metalQuestions;
    if(!Object.hasOwn(quizzes,quiz)||!['quiz','buzzer'].includes(mode))throw Error('invalid-message');
    // Laboratoire : code court prévisible ; essai Internet : code aléatoire à six chiffres.
    // Aucun code n’est réattribué tant que la salle est conservée dans cette base.
    let code;
    for(let attempt=0;attempt<10000;attempt++){
      const candidate=publicCodes?String(randomBytes(4).readUInt32BE()%1000000).padStart(6,'0'):String((1234+attempt)%10000).padStart(4,'0');
      if(!this.db.prepare('SELECT id FROM mock_rooms WHERE code=?').get(candidate)){code=candidate;break;}
    }
    if(!code)throw new Error('Laboratory room codes exhausted');
    const id=token(),secret=token();
    this.transaction(()=>{
      this.db.prepare('INSERT INTO mock_rooms VALUES (?,?,?,?,?)').run(id,code,hash(secret),this.engineHash,JSON.stringify(quizzes[quiz]));
      if(mode==='buzzer')this.db.prepare('INSERT INTO mock_buzzer VALUES (?,?,?)').run(id,JSON.stringify(this.buzzer.create()),this.buzzerHash);
    });
    return {role:'host',roomId:id,token:secret,code};
  }
  authenticate(role,id,secret) {
    const room=this.room(id);
    if(role==='host') {if(hash(secret)!==room.host_hash)throw new Error('unauthorized');return {role,roomId:id};}
    const player=this.db.prepare('SELECT * FROM mock_players WHERE room_id=? AND token_hash=?').get(id,hash(secret));
    if(!player)throw new Error('unauthorized');return {role:'player',roomId:id,playerId:player.id};
  }
  join(code,name) {
    const room=this.db.prepare('SELECT * FROM mock_rooms WHERE code=?').get(code);
    if(!room)throw new Error('unknown-room');
    const admission=this.project.admission(Boolean(this.state(room.id)||this.buzzerState(room.id)?.round));if(admission.error)throw new Error(admission.error);
    const id=token(),secret=token();
    this.db.prepare('INSERT INTO mock_players VALUES (?,?,?,?)').run(id,room.id,name,hash(secret));
    return {role:'player',roomId:room.id,playerId:id,token:secret,code};
  }
  players(id) {return this.db.prepare('SELECT id,name FROM mock_players WHERE room_id=? ORDER BY rowid').all(id);}
  command(identity,message,preparation) {
    const id=identity.roomId;if(this.buzzerState(id))return this.dispatchBuzzer(identity,message,preparation);
    if(['buzz','buzzer-arm','buzzer-close'].includes(message.type))throw Error('forbidden');
    const frozenQuestion=JSON.parse(this.room(id).question_json);
    const previous=this.state(id);
    if(['quiz-buzz','quiz-buzzer-arm','quiz-buzzer-judge','quiz-buzzer-unblock'].includes(message.type)){
      const command=this.project.oralCommand(identity,message,previous);
      if(command.error)throw Error(command.error);
      if(command.status)return {state:previous,status:command.status,confirmed:false};
      const result=this.store.dispatch(id,command,this.clock(),message.questionId);
      this.noteReveal(id,previous,result.state);return result;
    }
    const command=this.project.command(identity,message,Boolean(previous));if(command.error)throw new Error(command.error);
    if(command.type==='sync')return;
    if(command.type==='show-ranking')return this.store.transaction(()=>{
      const state=this.project.showRanking(this.state(id),message.questionId);
      if(!state)throw Error('forbidden');
      this.store.save(id,state);
    });
    if(command.type==='podium'){
      const state=this.state(id);
      if(state.current.phase!=='closed'||state.completed.length+1!==state.questions.length||message.questionId!==state.current.question.id)throw new Error('forbidden');
      this.db.prepare('INSERT OR IGNORE INTO mock_podium VALUES (?)').run(id);return;
    }
    if(command.type==='start') {
      const roster=this.players(id);if(!roster.length)throw new Error('no-players');
      if(!preparation?.allReady||!preparation.ready)throw new Error('preparation-incomplete');
      return this.store.create(id,frozenQuestion.map(this.project.definition),roster.map(p=>p.id),this.clock(),
        frozenQuestion.filter(q=>q.oralAnswer).map(q=>q.id));
    }
    const result=this.store.dispatch(id,command,this.clock(),message.questionId);
    this.noteReveal(id,previous,result.state);return result;
  }
  noteReveal(id,previous,current){
    if(previous?.current.phase!=='closed'&&current.current.phase==='closed')
      this.reveals.set(`${id}:${current.current.question.id}`,this.clock());
  }
  snapshot(identity,presence={}) {
    const room=this.room(identity.roomId);
    const buzzer=this.buzzerState(room.id);
    if(buzzer){const next=this.buzzer.apply(buzzer,{type:'buzzer-tick',round:buzzer.round},[],this.clock()).state;if(next.phase!==buzzer.phase)this.transaction(()=>this.saveBuzzer(room.id,next));return this.project.buzzerSnapshot(next,room,this.players(room.id),identity,presence);}
    const state=this.state(room.id);
    const questions=JSON.parse(room.question_json),players=this.players(room.id);
    return this.project.snapshot(state,{id:room.id,code:room.code,questions},
      players,identity,this.clock(),presence,this.reveals.get(`${room.id}:${state?.current.question.id}`)??null,Boolean(this.db.prepare('SELECT room_id FROM mock_podium WHERE room_id=?').get(room.id)));
  }
  checkpoint() {
    for(const room of this.db.prepare('SELECT id FROM mock_rooms').all()) {
      const state=this.state(room.id)?.current;
      if(state?.phase==='open'&&state.elapsedMs<state.question.durationMs){
        const previous=this.state(room.id);
        const result=this.store.dispatch(room.id,{type:'checkpoint'},this.clock(),state.question.id);
        this.noteReveal(room.id,previous,result.state);
      }
    }
  }
  close(){this.db.close();}
}
