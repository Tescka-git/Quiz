/** Règles pures du buzzer : même artefact sur Node et Android, temps fourni par l'hôte. */
namespace KuikuizBuzzer {
  export interface Entry { playerId: string; submissionId: string; offsetMs: number }
  export interface State { schema: 1; round: number; phase: 'lobby'|'armed'|'collecting'|'closed'; players: string[]; entries: Entry[]; firstAtMs: number|null; collectionMs: number }
  export interface Command { type: string; round: number; playerId?: string; submissionId?: string }
  export function create(): State { return {schema:1,round:0,phase:'lobby',players:[],entries:[],firstAtMs:null,collectionMs:1500}; }
  export function recover(input: State): State {
    // Une nouvelle origine monotone ne doit ni rouvrir ni prolonger une ancienne collecte.
    return {...input,players:input.players.slice(),entries:input.entries.map(e=>({...e})),phase:input.phase==='lobby'?'lobby':'closed',firstAtMs:null};
  }
  export function apply(input: State,command: Command,players: string[],nowMs: number): {state:State;status:string} {
    if(!Number.isFinite(nowMs)||nowMs<0)throw new Error('buzzer-invalid');
    const state: State={...input,players:input.players.slice(),entries:input.entries.map(e=>({...e}))};
    if(state.phase==='collecting'&&state.firstAtMs!==null&&nowMs-state.firstAtMs>=state.collectionMs)state.phase='closed';
    if(command.type==='buzzer-tick')return {state,status:'checkpoint'};
    if(command.round!==state.round)return {state,status:'stale-round'};
    if(command.type==='buzzer-arm'){
      if(state.phase!=='lobby'&&state.phase!=='closed')return {state,status:'invalid-phase'};
      if(!state.round){if(!players.length)return {state,status:'no-players'};state.players=players.slice();}
      state.round++;state.phase='armed';state.entries=[];state.firstAtMs=null;return {state,status:'armed'};
    }
    if(command.type==='buzzer-close'){
      if(state.phase==='lobby')return {state,status:'invalid-phase'};
      state.phase='closed';return {state,status:'closed'};
    }
    if(command.type!=='buzz'||!command.playerId||!command.submissionId)return {state,status:'invalid-command'};
    if(!state.players.includes(command.playerId))return {state,status:'forbidden'};
    // Retrouver un accusé perdu, même après clôture ; un identifiant réutilisé est un conflit.
    const previous=state.entries.find(e=>e.submissionId===command.submissionId);
    if(previous)return {state,status:previous.playerId===command.playerId?'duplicate':'submission-conflict'};
    if(state.entries.some(e=>e.playerId===command.playerId))return {state,status:'already-buzzed'};
    if(state.phase!=='armed'&&state.phase!=='collecting')return {state,status:'closed'};
    if(state.firstAtMs!==null&&nowMs<state.firstAtMs)throw new Error('buzzer-invalid');
    if(state.phase==='armed'){state.phase='collecting';state.firstAtMs=nowMs;}
    state.entries.push({playerId:command.playerId,submissionId:command.submissionId,offsetMs:nowMs-(state.firstAtMs as number)});
    return {state,status:'accepted-in-memory'};
  }
  export function view(state: State,players: {id:string;name:string}[],identity: {role:string;playerId?:string}) {
    const own=state.entries.find(e=>e.playerId===identity.playerId);
    return {round:state.round,phase:state.phase,collectionMs:state.collectionMs,winner:state.entries.length?players.find(p=>p.id===state.entries[0].playerId)?.name||'Joueur':null,
      ownBuzz:own?{submissionId:own.submissionId,position:state.entries.indexOf(own)+1}:null,
      entries:identity.role==='host'?state.entries.map((e,i)=>({playerId:e.playerId,name:players.find(p=>p.id===e.playerId)?.name||'Joueur',position:i+1,offsetMs:e.offsetMs})):[]};
  }
}
