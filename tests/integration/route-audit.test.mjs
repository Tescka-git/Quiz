/** Le voyant local exige les preuves corrélées ; aucune déduction depuis le réseau déclaré. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRouteAudit,isPrivateIPv4} from '../../apps/web/mock/route-audit.js';
const id='instance-android-test-001',config={hostPlatform:'Android',hostMode:'local',hostInstanceId:id};
const identity={platform:'Android',mode:'local',instanceId:id};
function fixture(){const events=[],audit=createRouteAudit('http://10.186.21.94:8080',v=>events.push(v));audit.observation(true);audit.begin();return {audit,events};}
function ready(audit){audit.configure(config,'ws://10.186.21.94:8788/socket');audit.state(identity,'revision');audit.resources('revision',24);}

test('chemin local : adresse, identité et ressources concordent avant le voyant vert',()=>{
  const {audit,events}=fixture();audit.configure(config,'ws://10.186.21.94:8788/socket');
  audit.state(identity,'revision');assert.equal(audit.value().status,'unverified');
  audit.resources('old',24);assert.equal(audit.value().status,'unverified');
  audit.resources('revision',24);assert.equal(audit.value().status,'verified');
  const n=events.length;for(let i=0;i<50;i++)audit.state(identity,'revision');assert.equal(events.length,n);
  audit.checkingResources();assert.equal(audit.value().status,'unverified');audit.resourceFailed();assert.equal(audit.value().status,'unverified');
});

test('chemin local : reconnexion et changement d’instance exigent de nouvelles preuves',()=>{
  const {audit}=fixture();ready(audit);audit.disconnected();assert.equal(audit.value().status,'unverified');
  audit.begin();audit.configure({...config,hostInstanceId:'another-instance-002'},'ws://10.186.21.94:8788/socket');
  audit.state(identity,'revision');audit.resources('revision',24);assert.equal(audit.value().code,'identity-mismatch');
  audit.state({...identity,instanceId:'another-instance-002'},'revision');assert.equal(audit.value().status,'verified');
});

test('chemin local : IP seule, autre socket, ancien hôte et observation absente ne suffisent pas',()=>{
  const {audit}=fixture();ready(audit);
  for(const endpoint of ['ws://192.168.1.34:8788/socket','wss://10.186.21.94:8788/socket','ws://10.186.21.94:8788/other','ws://user@10.186.21.94:8788/socket']){
    audit.configure(config,endpoint);assert.equal(audit.value().code,'socket-mismatch');
  }
  ready(audit);audit.observation(false);assert.equal(audit.value().code,'observation-unavailable');
  audit.observation(true);audit.state(undefined,'revision');assert.equal(audit.value().code,'identity-mismatch');
  audit.configure({hostPlatform:'Android'},'ws://10.186.21.94:8788/socket');assert.equal(audit.value().status,'unverified');
  for(const host of ['127.0.0.1','10.256.1.1','172.32.0.1','192.169.1.1','example.org','[::1]'])assert.equal(isPrivateIPv4(host),false);
  for(const host of ['10.186.21.94','172.16.0.1','172.31.255.255','192.168.1.21'])assert.equal(isPrivateIPv4(host),true);
});

test('chemin local : requête extérieure mémorisée pour ce chargement, même après reconnexion',()=>{
  const {audit}=fixture();ready(audit);audit.external('/app.js');audit.external('data:image/svg+xml,test');assert.equal(audit.value().status,'verified');
  audit.external('https://jeu.ddns.net/app.js');assert.equal(audit.value().code,'external-resource');
  audit.begin();ready(audit);assert.equal(audit.value().status,'unverified');
  const {audit:fresh}=fixture();ready(fresh);assert.equal(fresh.value().status,'verified');
});

test('chemin local : le serveur Node distant ne reçoit jamais le voyant local',()=>{
  const {audit}=fixture();audit.configure({hostPlatform:'Node.js',hostMode:'server',hostInstanceId:id},'ws://10.186.21.94:8080/socket');
  audit.state({platform:'Node.js',mode:'server',instanceId:id},'revision');audit.resources('revision',24);assert.equal(audit.value().status,'server');
});
