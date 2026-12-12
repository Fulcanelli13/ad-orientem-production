// Route belongs to the existing Prayer owner; no community service dependency.
export function createLocalPrayerHandoff({reference,owner=null}={}){
 const route='pray.angelus_regina';
 if(typeof reference!=='function')throw TypeError('LOCAL_REFERENCE_REQUIRED');
 const held=code=>Object.freeze({ok:false,code,reviewOnly:true,publishable:false});
 function preview(form){
  if(!['angelus','regina'].includes(form))return held('UNKNOWN_FORM');
  try{
   const p=reference(route,form);
   if(p?.route!==route||p.form!==form||!Array.isArray(p.cardIds)||!p.cardIds.length||p.cardIds.length>20||
    !p.cardIds.every(x=>typeof x==='string'&&/^[a-z-]+$/.test(x))||new Set(p.cardIds).size!==p.cardIds.length)return held('REFERENCE_HELD');
   return Object.freeze({ok:true,route,form,cardIds:Object.freeze([...p.cardIds]),reviewOnly:true,publishable:false,sessionDefinition:null});
  }catch{return held('REFERENCE_HELD');}
 }
 // Only a trusted in-process integration owner may attest local readiness and open its existing route.
 // The existing Prayer owner chooses the seasonal form; no fabricated form or step override.
 async function openSolo({language}={}){
  if(!['en','fr'].includes(language))return held('LANGUAGE_HELD');
  if(typeof owner?.verifyLocalReady!=='function'||typeof owner?.open!=='function')return held('OWNER_NOT_CONNECTED');
  const request=Object.freeze({route,language,mode:'SOLO',source:'COMMUNITY_HANDOFF'});
  try{
   if(await owner.verifyLocalReady(request)!==true)return held('LOCAL_PACKAGE_HELD');
   const result=await owner.open(route,Object.freeze({language,returnContext:null}));
   return result?.ok===true?Object.freeze({ok:true,code:'OWNER_ROUTE_OPENED',route,reviewOnly:true,publishable:false}):held('OWNER_OPEN_HELD');
  }catch{return held('OWNER_OPEN_HELD');}
 }
 return Object.freeze({preview,openSolo});
}
