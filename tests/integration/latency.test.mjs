/** Horloge et réseau simulés : corrélation, limites et export des mesures laboratoire. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {createLatencyMonitor,statistics} from '../../apps/web/mock/latency.js';
import {createJournal} from '../../apps/web/mock/journal.js';
function fixture(){let time=0,seq=0;const messages=[],events=[];const m=createLatencyMonitor({now:()=>time,id:()=>String(++seq).padStart(24,'0'),send:v=>{messages.push(v);return true;},record:(event,details)=>events.push({event,details})});m.supported(true);m.configure({network:'wifi',hostPlatform:'Node.js',hostVersion:'0.43',hostAuthority:'example.test',transport:'wss'});return {m,messages,events,time:n=>{time=n;},state:phase=>m.update({roomId:'room',phase,lab:{enabled:true}},true)};}
test('mesures : laboratoire, visibilité et préparation contrôlent la sonde',()=>{
 const f=fixture();f.m.tick();assert.equal(f.messages.length,0);f.state('lobby');f.m.tick();assert.equal(f.messages.length,1);
 f.m.update({roomId:'room',phase:'lobby',lab:{enabled:false}},true);f.time(1000);f.m.tick();assert.equal(f.messages.length,1);
 f.m.update({roomId:'room',phase:'lobby',lab:{enabled:true}},true,false);f.m.tick();assert.equal(f.messages.length,1);
 f.m.update({roomId:'room',phase:'lobby',lab:{enabled:true},preparation:{ready:false}},true);f.m.tick();assert.equal(f.messages.length,1);
});
test('mesures : corrélation, doublons, timeout et bornes de série',()=>{
 const f=fixture();f.state('lobby');f.m.tick();f.time(100);f.m.message({type:'latency-result',id:'unknown',status:'ok'});assert.equal(f.m.summary()[0].received,0);
 f.m.message({type:'latency-result',id:f.messages[0].id,status:'ok'});f.m.message({type:'latency-result',id:f.messages[0].id,status:'ok'});assert.equal(f.m.summary()[0].received,1);
 f.time(1000);f.m.tick();f.time(6000);f.m.tick();assert.equal(f.m.summary()[0].failed,1);
 for(let i=0;i<30;i++){f.time(7000+i*1000);f.m.tick();f.m.message({type:'latency-result',id:f.messages.at(-1).id,status:'ok'});}
 assert.equal(f.messages.length,20);assert.equal(f.m.summary()[0].attempted,20);
});
test('mesures : réponses, rejet, changement réseau et absence de mélange des phases',()=>{
 const f=fixture();f.state('open');const a={questionId:'q',submissionId:'s'};f.m.answerSent(a);f.time(25);f.m.answerSent(a);f.time(150);f.m.answerReceipt({...a,confirmed:true});
 assert.equal(f.m.summary()[0].p50Ms,150);assert.equal(f.m.summary()[0].attempted,1);
 f.m.configure({network:'hotspot'});f.m.answerSent({questionId:'q',submissionId:'s2'});f.m.answerReceipt({questionId:'q',submissionId:'s2',confirmed:false});
 assert.equal(f.m.summary()[1].rejected,1);assert.equal(f.m.summary()[0].network,'wifi');f.m.flush();assert.equal(f.events.length,2);
});
test('mesures : export filtré, synthèses répétées dédupliquées et statistiques recalculées',()=>{
 const context=createContext({});runInContext(readFileSync(new URL('../../packages/protocol/log-collection.js',import.meta.url),'utf8'),context);const logs=context.KuikuizLogs;
 const f=fixture();f.state('lobby');f.m.tick();f.time(80);f.m.message({type:'latency-result',id:f.messages[0].id,status:'ok'});f.m.flush();f.m.flush();
 const journal=createJournal({id:'run',elapsed:()=>0});for(const e of f.events)journal.record(e.event,e.details);const pack=logs.pack([journal.snapshot()],'room');
 assert.equal(pack.events.length,2);assert.equal(pack.events[0].details.samplesMs[0],80);
 const summary=logs.measurements([pack]);assert.equal(summary[0].groups[0].attempted,1);assert.equal(summary[0].groups[0].p95Ms,80);
 assert.deepEqual(statistics([100,20,60,40]),{received:4,p50Ms:50,p95Ms:100,maxMs:100});
 journal.clear();f.m.reset();assert.equal(f.m.summary().length,0);
});
