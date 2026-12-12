// Trusted retained owner reference projection only. No Mass/Prayer renderer or local authorization.
export function createLiturgicalReferences(data){
 if(data?.schema!=="AO_RETAINED_LITURGY_REFERENCES_V1")throw TypeError("INVALID_LITURGY_REFERENCES");
 const unique=(arr,key,value)=>{const a=arr.filter(x=>x[key]===value);return a.length===1?a[0]:null;};
 const out=x=>Object.freeze({...x,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 function particularOrdo(date,scope){
  if(scope!=="ICRSP_FRANCE_PARTICULAR_ORDO")return null;
  const r=unique(data.ordo,"date",date);
  if(!r||r.scope!==scope||r.status!=="SOURCE_ATTESTED"||r.mass.selectionPermission!=="INSTITUTE_PUBLIC_ORIGINAL_ORDO_ONLY")return null;
  return out({date,scope,sourceStatus:r.status,office:Object.freeze({...r.office}),mass:Object.freeze({...r.mass}),sourceOrdo:r.sourceOrdo,sourceTexts:r.sourceTexts,localCommunityId:null,occurrenceId:null,rubricStatus:"HELD",actualMass:null});
 }
 function generalOrdo(facts,verifyOwner){
  if(typeof verifyOwner!=="function"||facts?.status!=="SOURCE_PROPER"||facts.scope!=="GENERAL_ROMAN_1962"||
    typeof facts.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(facts.date)||!facts.principalId||!facts.sourcePath)return null;
  try{if(verifyOwner(facts)!==true)return null;}catch{return null;}
  // Scope and source reference only; individual flags/permissions not copied or certified.
  return out({date:facts.date,scope:facts.scope,principalId:facts.principalId,sourcePath:facts.sourcePath,sourceStatus:facts.status,actualMass:null});
 }
 function scholaReference(trackId,form){
  if(!["MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(form))return null;
  const r=unique(data.scholaTracks,"id",trackId);
  if(!r)return null;
  return out({trackId:r.id,kind:r.kind,slot:r.slot??null,macroId:r.macroId??null,canonicalBlockIds:Object.freeze([...(r.canonicalBlockIds??[])]),optional:r.optional,clock:"INDEPENDENT_SCHOLA",performanceStatus:"NOT_OBSERVED",programmeId:null,celebrationId:null});
 }
 function prayerReference(route,form){
  if(route!==data.prayer.route)return null;
  const r=unique(data.prayer.forms,"form",form);
  if(!r)return null;
  return out({route,form,owner:data.prayer.owner,renderer:data.prayer.renderer,cardIds:Object.freeze(r.cards.map(c=>c.id)),cardUnits:Object.freeze(r.cards.map(c=>Object.freeze({id:c.id,unitIndices:Object.freeze([...c.unitIndices]),ritual:c.ritual}))),scope:"OWNER_CARD_REFERENCES_ONLY",localCommunityId:null,sessionDefinition:null,completeLanguageCertification:false});
 }
 return Object.freeze({particularOrdo,generalOrdo,scholaReference,prayerReference});
}
