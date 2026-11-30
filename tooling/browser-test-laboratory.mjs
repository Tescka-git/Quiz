/** Libérer uniquement le laboratoire d’une salle synthétique créée par la sonde. */
export async function disableTestLaboratory(page,access){
  await page.evaluate(async access=>{
    const config=await(await fetch('/connection.json')).json();
    await new Promise((resolve,reject)=>{
      const endpoint=new URL(config.socketPath,location.href);endpoint.protocol=endpoint.protocol==='https:'?'wss:':endpoint.protocol==='http:'?'ws:':endpoint.protocol;
      const peer=new WebSocket(endpoint);let requested=false;
      const finish=error=>{clearTimeout(timer);peer.close();error?reject(error):resolve();};
      const timer=setTimeout(()=>finish(Error('test-lab-cleanup-timeout')),8000);
      peer.onopen=()=>peer.send(JSON.stringify({v:1,type:'host',roomId:access.roomId,token:access.token}));
      peer.onmessage=event=>{
        const state=JSON.parse(event.data);if(state.type==='error'){finish(Error('test-lab-cleanup-denied'));return;}
        if(state.type!=='state'||state.roomId!==access.roomId)return;
        if(!state.lab?.enabled){finish();return;}
        if(!requested){requested=true;peer.send(JSON.stringify({v:1,type:'lab-mode',enabled:false}));}
      };
      peer.onerror=()=>finish(Error('test-lab-cleanup-network'));
    });
  },access);
}
