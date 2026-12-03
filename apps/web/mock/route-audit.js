/** Diagnostic du chemin applicatif : adresses, identité HTTP/WS et ressources vérifiées.
 * Aucun accès OS ni attestation cryptographique ; une IP privée seule ne constitue pas une preuve.
 */
export function isPrivateIPv4(host){
  if(!/^\d+\.\d+\.\d+\.\d+$/.test(host))return false;
  const p=host.split('.').map(Number);if(p.some(n=>n<0||n>255))return false;
  return p[0]===10||p[0]===172&&p[1]>=16&&p[1]<=31||p[0]===192&&p[1]===168;
}
export function createRouteAudit(origin,report=()=>{}){
  const page=new URL(origin);let config=null,endpoint=null,identity=null,revision='',resources=null,connected=false,foreign=false,observing=false,failure='',last='';
  function result(){
    let status='unverified',code=failure||'host-unidentified';
    if(config?.hostMode==='server'&&config.hostPlatform==='Node.js'){status='server';code=connected?'remote-server':'disconnected';}
    else if(!connected)code='disconnected';
    else if(foreign)code='external-resource';
    else if(!observing)code='observation-unavailable';
    else if(failure)code=failure;
    else if(!isPrivateIPv4(page.hostname))code='origin-not-private';
    else if(config?.hostMode!=='local'||config.hostPlatform!=='Android'||!/^[a-zA-Z0-9-]{16,64}$/.test(config.hostInstanceId||''))code='host-unidentified';
    else if(!endpoint||endpoint.hostname!==page.hostname||endpoint.pathname!=='/socket'||endpoint.search||endpoint.hash||endpoint.username||endpoint.password||endpoint.protocol!==(page.protocol==='https:'?'wss:':'ws:'))code='socket-mismatch';
    else if(!identity||identity.mode!=='local'||identity.platform!==config.hostPlatform||identity.instanceId!==config.hostInstanceId)code='identity-mismatch';
    else if(!revision||resources?.revision!==revision||!resources.count)code='resources-unverified';
    else{status='verified';code='local-route';}
    return {status,code,hostPlatform:config?.hostPlatform||'',hostInstanceId:config?.hostInstanceId||'',hostAuthority:endpoint?.host||'',transport:endpoint?.protocol.slice(0,-1)||'',revision,count:resources?.count||0};
  }
  function publish(){const value=result(),key=JSON.stringify(value);if(key!==last){last=key;report(value);}return value;}
  return {
    begin(){config=null;endpoint=null;identity=null;resources=null;revision='';connected=false;failure='';publish();},
    configure(value,url){config=value;endpoint=new URL(url,page);publish();},
    state(value,version){connected=true;identity=value;revision=version;publish();},
    checkingResources(){resources=null;publish();},
    resources(version,count){resources={revision:version,count};failure='';publish();},
    resourceFailed(){failure='resources-unverified';publish();},
    external(url){try{const resource=new URL(url,page);if(['http:','https:'].includes(resource.protocol)&&resource.origin!==page.origin){foreign=true;publish();}}catch{}},
    observation(available){observing=available;publish();},
    disconnected(){connected=false;publish();},
    value:result
  };
}
