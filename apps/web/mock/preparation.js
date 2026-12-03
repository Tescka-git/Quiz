/**
 * Vérification navigateur des ressources publiques de session, hors du moteur.
 * Compare taille et SHA-256, répare si l’hôte est joignable, puis relit le stockage.
 * Cache et téléchargement injectables ; le manifeste ne contient aucune correction.
 */
// Contrôle de ressources côté client, indépendant du moteur et du réseau de jeu.
// Aucune correction ou règle métier ne figure dans le manifeste public.
export async function verifyResources(manifest,{cache,fetcher=globalThis.fetch,signal,digest,acceptResponse=()=>true}={}){
  if(!manifest||typeof manifest.version!=='string'||!manifest.version||!Array.isArray(manifest.resources)||!manifest.resources.length)
    throw Error('invalid-manifest');
  const seen=new Set();
  for(const resource of manifest.resources){
    if(!resource||!(resource.url==='/'||/^\/[a-zA-Z0-9_/-]+\.[a-zA-Z0-9]+$/.test(resource.url))||seen.has(resource.url)||
      !/^[a-f0-9]{64}$/.test(resource.sha256)||!Number.isSafeInteger(resource.bytes)||resource.bytes<=0||resource.bytes>5*1024*1024)
      throw Error('invalid-manifest');
    seen.add(resource.url);
  }
  if(!cache||typeof cache.match!=='function'||typeof cache.put!=='function'||typeof cache.delete!=='function')throw Error('cache-unavailable');
  const hash=digest|| (globalThis.crypto?.subtle?async bytes=>{
    const value=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(value),b=>b.toString(16).padStart(2,'0')).join('');
  }:null);
  if(!hash)throw Error('verification-unavailable');
  const check=async(response,resource)=>{
    if(!response?.ok||response.type==='opaque'||!acceptResponse(response,resource))return false;
    const bytes=await response.arrayBuffer();
    return bytes.byteLength===resource.bytes&&await hash(bytes)===resource.sha256;
  };
  const abort=()=>{if(signal?.aborted)throw Error('preparation-aborted');};
  for(const resource of manifest.resources){
    abort();
    if(await check(await cache.match(resource.url),resource))continue;
    await cache.delete(resource.url);
    const response=await fetcher(resource.url,{cache:'no-store',signal});
    if(!await check(response.clone(),resource))throw Error('resource-invalid');
    abort();await cache.put(resource.url,response);
  }
  // Pas d'état prêt avant relecture de l'ensemble depuis le stockage effectif.
  for(const resource of manifest.resources){abort();if(!await check(await cache.match(resource.url),resource))throw Error('cache-incomplete');}
  abort();return {ready:true,version:manifest.version,count:manifest.resources.length};
}
