/**
 * Contrat réseau v1 du prototype, sans API Node, navigateur ou Android.
 * Valide et réduit les entrées ; les adaptateurs vérifient identité, droits et stockage.
 * Préparé en script classique pour Android par prepare-mock-assets.mjs.
 */
// Protocole v1 de la maquette. Aucun import du moteur ou de Node.js.
const text = (value, max = 128) => typeof value === 'string' && value.length > 0 && value.length <= max;
export function parseClientMessage(raw) {
  let message;try{message=JSON.parse(raw);}catch{throw new Error('invalid-message');}
  if (!message || Array.isArray(message) || message.v !== 1) throw new Error('invalid-message');
  const { type } = message;
  if(type==='latency-probe'&&typeof message.id==='string'&&/^[a-f0-9]{24}$/.test(message.id))return {v:1,type,id:message.id};
  if(Number.isSafeInteger(message.round)&&message.round>0){
    if(type==='buzzer-test-schedule')return {v:1,type,round:message.round};
    if(type==='buzzer-test-clock'&&typeof message.id==='string'&&/^[a-f0-9]{24}$/.test(message.id))return {v:1,type,id:message.id,round:message.round};
  }
  if (type === 'join' && text(message.code, 12) && text(message.name, 24) && message.name.trim().length)
    return {v:1,type,code:message.code.toUpperCase(),name:message.name.trim()};
  if ((type === 'host' || type === 'player') && text(message.roomId) && text(message.token))
    return {v:1,type,roomId:message.roomId,token:message.token};
  if(['buzz','buzzer-arm','buzzer-close'].includes(type)&&Number.isSafeInteger(message.round)&&message.round>=0){
    if(type!=='buzz')return {v:1,type,round:message.round};
    if(text(message.submissionId,64))return {v:1,type,round:message.round,submissionId:message.submissionId};
  }
  if(text(message.questionId,32)){
    if(type==='quiz-buzzer-arm'&&typeof message.clearExclusions==='boolean'&&Number.isSafeInteger(message.round)&&message.round>=0)
      return {v:1,type,questionId:message.questionId,round:message.round,clearExclusions:message.clearExclusions};
    if(type==='quiz-buzzer-unblock'&&text(message.playerId,64)&&Number.isSafeInteger(message.round)&&message.round>=0)
      return {v:1,type,questionId:message.questionId,round:message.round,playerId:message.playerId};
    if(type==='quiz-buzz'&&Number.isSafeInteger(message.round)&&message.round>0&&text(message.submissionId,64))
      return {v:1,type,questionId:message.questionId,round:message.round,submissionId:message.submissionId};
    if(type==='quiz-buzzer-judge'&&text(message.submissionId,64)&&typeof message.correct==='boolean')
      return {v:1,type,questionId:message.questionId,submissionId:message.submissionId,correct:message.correct};
  }
  if(type==='lab-mode'&&typeof message.enabled==='boolean')return {v:1,type,enabled:message.enabled};
  if(type==='logs-clear-request')return {v:1,type,scope:message.scope==='all-local'?'all-local':'room'};
  if(type==='logs-clear-ack'&&text(message.cleanupId,64))return {v:1,type,cleanupId:message.cleanupId,scope:message.scope==='all-local'?'all-local':'room'};
  if(type==='logs-request')return {v:1,type};
  if(type==='logs-session'&&message.session&&typeof message.session==='object'&&!Array.isArray(message.session))return {v:1,type,session:message.session};
  if(type==='logs-summary'&&text(message.collectionId,64))return {v:1,type,collectionId:message.collectionId};
  // Lecture diagnostique bornée ; sans count, conserver le protocole unitaire historique.
  const readCount=message.count===undefined||Number.isSafeInteger(message.count)&&message.count>=1&&message.count<=20;
  if(type==='logs-server-read'&&readCount&&text(message.collectionId,64)&&Number.isSafeInteger(message.index)&&message.index>=0&&message.index<300)return {v:1,type,collectionId:message.collectionId,index:message.index,...(message.count===undefined?{}:{count:message.count})};
  if(['logs-begin','logs-item','logs-batch','logs-end','logs-fail','logs-read'].includes(type)&&text(message.collectionId,64)){
    if(type==='logs-read'&&readCount&&text(message.playerId)&&Number.isSafeInteger(message.index)&&message.index>=0&&message.index<300)return {v:1,type,collectionId:message.collectionId,playerId:message.playerId,index:message.index,...(message.count===undefined?{}:{count:message.count})};
    if(text(message.transferId,64)){
      if(type==='logs-begin'&&Number.isSafeInteger(message.count)&&message.count>=0&&message.count<=300)return {v:1,type,collectionId:message.collectionId,transferId:message.transferId,count:message.count,metadata:message.metadata,truncated:message.truncated===true};
      if(type==='logs-item'&&Number.isSafeInteger(message.index)&&message.index>=0&&message.index<300&&message.event&&typeof message.event==='object')return {v:1,type,collectionId:message.collectionId,transferId:message.transferId,index:message.index,event:message.event};
      if(type==='logs-batch'&&Number.isSafeInteger(message.index)&&message.index>=0&&message.index<300&&
        Array.isArray(message.events)&&message.events.length>=1&&message.events.length<=10&&message.index+message.events.length<=300)
        return {v:1,type,collectionId:message.collectionId,transferId:message.transferId,index:message.index,events:message.events};
      if(type==='logs-end'||type==='logs-fail')return {v:1,type,collectionId:message.collectionId,transferId:message.transferId};
    }
  }
  if(type==='prepared'&&text(message.roomId)&&text(message.revision,64)&&typeof message.ready==='boolean'&&Number.isSafeInteger(message.check??0)&&(message.check??0)>=0)return {v:1,type,roomId:message.roomId,revision:message.revision,ready:message.ready,check:message.check??0};
  if (['start','sync'].includes(type)) return {v:1,type};
  if (['pause','resume','reveal','next','podium','show-ranking'].includes(type) && text(message.questionId,32)) return {v:1,type,questionId:message.questionId};
  if (type === 'answer' && text(message.questionId,32) && text(message.submissionId,64)) {
    const answer={v:1,type,questionId:message.questionId,submissionId:message.submissionId};
    const {option,options,text:written,position}=message;
    if([option,options,written,position].filter(value=>value!==undefined).length===1){
      if(text(option,32))return {...answer,option};
      if(Array.isArray(options)&&options.length>=1&&options.length<=8&&
        options.every(option=>text(option,32))&&new Set(options).size===options.length)return {...answer,options};
      if(text(written,160)&&written.trim())return {...answer,text:written};
      if(Array.isArray(position)&&position.length===2&&position.every(value=>Number.isFinite(value)&&value>=0&&value<=1))
        return {...answer,position};
    }
  }
  throw new Error('invalid-message');
}
