/** Durée d’affichage des accès locaux ; aucune suppression de partie sur l’hôte. */
export const ACCESS_MAX_AGE_MS=24*60*60*1000;
export const accessExpired=(access,now=Date.now())=>Number.isFinite(access?.lastUsedAt)&&now-access.lastUsedAt>=ACCESS_MAX_AGE_MS;
export function readAccess(storage,role,now=Date.now()){
  try{
    const key='kuikuiz.mock.'+role,access=JSON.parse(storage.getItem(key));
    if(typeof access?.roomId!=='string'||typeof access?.token!=='string')return null;
    // L’âge d’un ancien accès sans date est inconnu : lui accorder une seule fenêtre de migration.
    if(!Number.isFinite(access.lastUsedAt)){access.lastUsedAt=now;storage.setItem(key,JSON.stringify(access));}
    return access;
  }catch{return null;}
}
