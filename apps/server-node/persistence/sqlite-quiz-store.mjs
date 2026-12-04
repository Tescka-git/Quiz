/**
 * Persistance Node du quiz multi-question via node:sqlite.
 * Snapshot et registre de réponses écrits atomiquement avant confirmation.
 * La récupération explicite remplace l’origine de temps ; règles déléguées au moteur.
 */
import { DatabaseSync } from 'node:sqlite';

/** Snapshot de quiz et registre de réponses dans la même transaction. */
export class SqliteQuizStore {
  constructor(filename,engine,quizBuzzer){
    this.engine=engine;this.quizBuzzer=quizBuzzer;this.ready=new Set();this.db=new DatabaseSync(filename);
    this.db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000; PRAGMA journal_mode=DELETE; PRAGMA synchronous=EXTRA;
      CREATE TABLE IF NOT EXISTS quiz_sessions(id TEXT PRIMARY KEY,state_json TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS quiz_answers(session_id TEXT NOT NULL REFERENCES quiz_sessions(id),question_id TEXT NOT NULL,
        submission_id TEXT NOT NULL,player_id TEXT NOT NULL,answer_json TEXT NOT NULL,
        PRIMARY KEY(session_id,question_id,submission_id),UNIQUE(session_id,question_id,player_id));`);
  }
  // Renvoyer le résultat seulement après COMMIT ; toute exception annule aussi le registre des réponses.
  transaction(operation){
    this.db.exec('BEGIN IMMEDIATE');
    try{const result=operation();this.db.exec('COMMIT');return result;}
    catch(error){if(this.db.isTransaction)this.db.exec('ROLLBACK');throw error;}
  }
  create(id,questions,players,now,oralIds=[]){
    let state=this.engine.createQuiz(questions,players,now);
    if(oralIds.length){
      if(!this.quizBuzzer)throw Error('Quiz buzzer unavailable');
      state=this.quizBuzzer.enter(state,now,oralIds);
    }
    this.transaction(()=>this.db.prepare('INSERT INTO quiz_sessions VALUES (?,?)').run(id,JSON.stringify(state)));
    this.ready.add(id);return state;
  }
  read(id){const row=this.db.prepare('SELECT state_json FROM quiz_sessions WHERE id=?').get(id);
    if(!row)throw new Error('Unknown session');return JSON.parse(row.state_json);}
  save(id,state){this.db.prepare('UPDATE quiz_sessions SET state_json=? WHERE id=?').run(JSON.stringify(state),id);}
  recover(id,now){
    this.ready.delete(id);
    const result=this.transaction(()=>{
      const previous=this.read(id);
      if(previous.oralIds&&!this.quizBuzzer)throw Error('Quiz buzzer unavailable');
      const state=(this.quizBuzzer||this.engine).recoverQuiz(previous,now);
      this.save(id,state);return state;
    });
    this.ready.add(id);return result;
  }
  dispatch(id,command,now,questionId){
    if(!this.ready.has(id))throw new Error('Recovery required before dispatch');
    return this.transaction(()=>{
      const previous=this.read(id);
      if(!this.quizBuzzer&&['buzz','judge','arm','unblock'].includes(command.type))
        return {state:previous,status:'wrong-question-type',confirmed:false};
      const result=(this.quizBuzzer||this.engine).applyQuiz(previous,command,now,questionId);
      if(['accepted-in-memory','correct'].includes(result.status))this.db.prepare('INSERT INTO quiz_answers VALUES (?,?,?,?,?)')
        .run(id,questionId,result.answer.submissionId,result.answer.playerId,JSON.stringify(result.answer));
      this.save(id,result.state);
      const answerConfirmed=Boolean(result.answer&&['accepted-in-memory','duplicate','correct','duplicate-verdict'].includes(result.status));
      // Le dédoublonnage métier doit retrouver exactement la réponse durable, sinon ne rien confirmer.
      if(answerConfirmed){const stored=this.db.prepare('SELECT answer_json FROM quiz_answers WHERE session_id=? AND question_id=? AND submission_id=?')
        .get(id,questionId,result.answer.submissionId);
        if(stored?.answer_json!==JSON.stringify(result.answer))throw new Error('Inconsistent stored answer');}
      return {...result,questionId,confirmed:answerConfirmed||['speaker-selected','duplicate-buzz','incorrect','duplicate-verdict','unblocked'].includes(result.status)};
    });
  }
  close(){if(!this.closed){this.closed=true;this.db.close();}}
}
