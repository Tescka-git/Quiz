/**
 * Commandes et projection publique communes aux hôtes Node et Android.
 * Ne transmet jamais l’état moteur brut ; filtre selon le rôle et la phase.
 * Authentification, transport, horloges et persistance restent dans les adaptateurs.
 */
/** Commandes et projection pures communes aux adaptateurs Node et Android. */
function kuikuizCompatibleRoom(storedHash,currentHash,questions){
  if(storedHash===currentHash)return true;
  if(!Array.isArray(questions)||!questions.length)return false;
  const legacy=q=>q&&q.acceptedTexts===undefined&&q.target===undefined;
  if(storedHash==='29095bd3cf8195f31996302cffa305cb1afebf71a20258b5afb390f840a0be73')
    return questions.every(q=>legacy(q)&&(typeof q.correctOption==='string'||Array.isArray(q.correctOptions)));
  return storedHash==='0bf772f90d20bb846f8b00981a52a5817bb477ffa08fe08a3de84758b3390f10'&&
    questions.every(q=>legacy(q)&&typeof q.correctOption==='string'&&q.correctOptions===undefined&&q.sequence===undefined);
}

function kuikuizDefinition({id,choices,correctOption,correctOptions,sequence,acceptedTexts,target,durationMs,maxPoints,scoring}){
  return {id,options:choices.map(choice=>choice.id),correctOption,correctOptions,sequence,acceptedTexts,target,durationMs,maxPoints,scoring};
}

function kuikuizSelection({option,options,text,position}){
  if(options!==undefined)return {options};
  if(text!==undefined)return {text};
  if(position!==undefined)return {position};
  return {option};
}

function kuikuizCommand(identity,message,started) {
  if(message.type==='prepared')return {type:'prepared'};
  if(message.type==='sync')return {type:'sync'};
  if(message.type==='answer'){
    if(identity.role!=='player')return {error:'forbidden'};
    if(!started)return {error:'not-started'};
    return {type:'answer',playerId:identity.playerId,submissionId:message.submissionId,...kuikuizSelection(message)};
  }
  if(identity.role!=='host')return {error:'forbidden'};
  if(message.type==='start')return started?{error:'already-started'}:{type:'start'};
  if(!started)return {error:'not-started'};
  return {type:message.type==='reveal'?'close':message.type};
}
function kuikuizAdmission(started){return started?{error:'already-started'}:{allowed:true};}

function kuikuizOralCommand(identity,message,quiz){
  const player=message.type==='quiz-buzz';
  if(player?identity.role!=='player':identity.role!=='host')return {error:'forbidden'};
  if(!quiz)return {error:'not-started'};
  if(player)return {type:'buzz',playerId:identity.playerId,round:message.round,submissionId:message.submissionId};
  if(message.type==='quiz-buzzer-unblock'){
    if(message.round!==quiz.oralTurn?.round)return {status:'stale-round'};
    return {type:'unblock',playerId:message.playerId};
  }
  if(message.type==='quiz-buzzer-arm'){
    if(message.round!==quiz.oralTurn?.round)return {status:'stale-round'};
    return {type:'arm',clearExclusions:message.clearExclusions};
  }
  return {type:'judge',submissionId:message.submissionId,correct:message.correct};
}

function kuikuizShowRanking(quiz,questionId){
  if(!quiz||quiz.current.phase!=='closed'||quiz.current.question.id!==questionId)return null;
  const revision=quiz.rankingCue?.questionId===questionId?quiz.rankingCue.revision+1:1;
  return {...quiz,rankingCue:{questionId,revision}};
}

/** Jamais d'état moteur brut au client. */
function kuikuizSnapshot(quiz,room,players,identity,now,presence={},revealedAt=null,podium=false) {
  const state=quiz?quiz.current:null;
  const question=room.questions[quiz?quiz.completed.length:0];
  const visiblePlayers=players.map(player=>identity.role==='host'?{...player,connection:presence[player.id]||'disconnected'}:player);
  const output={v:1,type:'state',role:identity.role,roomId:room.id,code:room.code,players:visiblePlayers,
    phase:'lobby',answered:0,total:players.length,remainingMs:question.durationMs,ownAnswer:null,
    questionId:state?state.question.id:null,questionNumber:(quiz?quiz.completed.length:0)+1,questionCount:room.questions.length,final:false};
  if(identity.role==='player')output.playerName=players.find(player=>player.id===identity.playerId)?.name||'';
  if(!state)return output;
  const elapsed=state.elapsedMs+(state.phase==='open'?Math.max(0,now-state.lastNowMs):0);
  output.phase=state.phase==='open'&&elapsed>=state.question.durationMs?'expired':state.phase;
  output.remainingMs=Math.max(0,state.question.durationMs-elapsed);
  output.answered=state.answers.length;
  output.question={text:question.text,choices:question.choices};
  if(question.media)output.question.media=question.media;
  if(state.question.acceptedTexts||state.question.target){
    output.question.format=state.question.target?'pin':'text';
    output.question.requiresConfirmation=true;
  }else if(state.question.correctOptions){
    output.question.format=state.question.sequence||'multi';
    if(state.question.sequence==='pairs')output.question.prompts=question.prompts;
    output.question.requiresConfirmation=true;
  }else if(question.format==='boolean')output.question.format='boolean';
  else if(state.question.scoring==='fixed'&&!quiz.oralTurn)output.question.requiresConfirmation=true;
  if(quiz.oralTurn){
    output.quizBuzzer=KuikuizQuizBuzzer.view(quiz,identity.playerId,identity.role==='host',players,question.oralAnswer);
    output.question.choices=[];
    if(output.quizBuzzer.obscured)output.question.text='Question au buzzer';
  }
  const own=state.answers.find(a=>a.playerId===identity.playerId);
  if(own)output.ownAnswer={submissionId:own.submissionId,...kuikuizSelection(own)};
  if(state.phase==='closed'){
    if(quiz.rankingCue?.questionId===state.question.id)output.rankingCue=quiz.rankingCue.revision;
    output.revealRemainingMs=revealedAt===null?0:Math.max(0,3500-Math.max(0,now-revealedAt));
    output.final=quiz.completed.length+1===quiz.questions.length;
    output.podium=output.final&&podium;
    if(state.question.acceptedTexts)output.expectedText=state.question.acceptedTexts[0];
    else if(state.question.target)output.target=state.question.target;
    else if(state.question.correctOptions)output.correctOptions=state.question.correctOptions;
    else output.correctOption=state.question.correctOption;
    if(own){
      output.ownAnswer.points=own.points;
      if(own.credit!==undefined)output.ownAnswer.credit=own.credit;
    }
    output.ranking=KuikuizEngine.quizRanking(quiz).map(row=>({...row,name:players.find(p=>p.id===row.playerId).name}));
  }
  return output;
}

/** Préparation : métadonnées de client, séparées des règles et scores. */
function kuikuizPreparation(manifest,hostFilesReady,players,readyPlayers,hostPrepared,selfReady){
  const states=players.map(player=>({id:player.id,ready:readyPlayers.includes(player.id)}));
  const hostReady=hostFilesReady&&hostPrepared;
  return {manifest,revision:manifest.version,ready:selfReady,hostReady,players:states,
    allReady:hostReady&&states.length>0&&states.every(player=>player.ready)};
}

/** Projection buzzer : même salle, mêmes identités, aucun score ou règle de quiz simulé. */
function kuikuizBuzzerSnapshot(buzzer,room,players,identity,presence={}){
  const view=KuikuizBuzzer.view(buzzer,players,identity);
  return {v:1,type:'state',mode:'buzzer',role:identity.role,roomId:room.id,code:room.code,
    phase:buzzer.phase,players:players.map(p=>identity.role==='host'?{...p,connection:presence[p.id]||'disconnected'}:{...p}),
    total:players.length,answered:buzzer.entries.length,questionId:null,remainingMs:0,final:false,ownAnswer:null,
    playerName:identity.role==='player'?players.find(p=>p.id===identity.playerId)?.name||'':'',buzzer:view};
}
