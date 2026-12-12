// AO-CONTEXT-004. Review-only projection; no reader, network, source certification or permissions granted.
// Adapters must be synchronous, trusted, source-owned and internally consistent. asOf is a review clock, not server authorization.
export function createCelebrationContext({readPersonalContext,lookupOccurrence,verifyBinding,readGeneralOrdo,readActualMass,readChantProgramme}={}){
 const adapters=[readPersonalContext,lookupOccurrence,verifyBinding,readGeneralOrdo,readActualMass,readChantProgramme];
 if(adapters.some(x=>typeof x!=="function"))throw TypeError("SOURCE_OWNER_ADAPTERS_REQUIRED");
 const id=x=>typeof x==="string"&&x.length>0&&x.length<=256&&x.trim()===x&&!/[\s\u0000-\u001f\u007f]/u.test(x);
 const instant=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
 const localDate=(x,zone)=>{
  if(!instant(x)||typeof zone!=="string"||!zone||zone.length>100||!(/^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)+$/.test(zone)||zone==="UTC"))return null;
  try{const p=new Intl.DateTimeFormat("en-CA",{timeZone:zone,calendar:"gregory",numberingSystem:"latn",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date(x));return ["year","month","day"].map(k=>p.find(v=>v.type===k)?.value).join("-");}catch{return null;}
 };
 const held=(code,extra={})=>Object.freeze({status:"HELD",code,reviewOnly:true,publishable:false,readerLaunchAllowed:false,actualMass:null,chantProgramme:null,...extra});
 const scopeKeys=["occurrenceId","localCommunityId","venueId","ministryId","placeId","date","form","revision"];
 const match=(record,scope)=>record&&scopeKeys.every(k=>record[k]===scope[k]);
 const evidence=x=>Array.isArray(x)&&x.length>0&&new Set(x).size===x.length&&x.every(id);
 let selected=null;
 function project(request,asOf){
  if(!instant(asOf)||!id(request?.occurrenceId))return held("INVALID_REQUEST");
  let personal,occ;
  try{personal=readPersonalContext();occ=lookupOccurrence(request.occurrenceId);}catch{return held("CONTEXT_OWNER_UNAVAILABLE");}
  const active=personal?.activeContext;
  if(personal?.reviewOnly!==true||personal.publishable!==false||!active||!["HOME_READY","VISIT_READY"].includes(personal.activeStatus)||
    active.kind!==(personal.activeStatus==="HOME_READY"?"HOME":"VISIT"))return held("PERSONAL_CONTEXT_UNAVAILABLE");
  if(!occ||occ.occurrenceId!==request.occurrenceId||occ.localCommunityId!==active.localCommunityId||
    !scopeKeys.filter(k=>k!=="date").every(k=>id(occ[k]))||!id(occ.scheduleId))return held("OCCURRENCE_SCOPE_MISMATCH");
  if(active.kind==="VISIT"&&["venueId","ministryId","placeId"].some(k=>active[k]!==occ[k]))return held("VISIT_SCOPE_MISMATCH");
  if(!["LOW","SUNG","SOLEMN"].includes(occ.form))return held("FORM_UNSUPPORTED");
  const scope=Object.freeze(Object.fromEntries(scopeKeys.map(k=>[k,occ[k]])));
  if(occ.status!=="REVIEW_APPROVED"||occ.scheduleStatus!=="VERIFIED"||!evidence(occ.sourceIds)||
    !instant(occ.checkedAt)||!instant(occ.validUntil)||Date.parse(occ.checkedAt)>Date.parse(asOf)||
    Date.parse(asOf)>=Date.parse(occ.validUntil)||Date.parse(occ.checkedAt)>=Date.parse(occ.validUntil)||
    localDate(occ.startsAt,occ.timeZone)!==occ.date||!instant(occ.startsAt))return held("SCHEDULE_OR_DATE_HELD");
  try{if(verifyBinding(scope)!==true)return held("BINDING_NOT_VERIFIED");}catch{return held("BINDING_NOT_VERIFIED");}
  const timing=Object.freeze({scheduleId:occ.scheduleId,startsAt:occ.startsAt,timeZone:occ.timeZone,date:occ.date,sourceIds:Object.freeze([...occ.sourceIds]),checkedAt:occ.checkedAt,validUntil:occ.validUntil});
  let general=null;
  try{
   const g=readGeneralOrdo(occ.date);
   if(g?.date===occ.date&&g.scope==="GENERAL_ROMAN_1962"&&g.status==="READY"&&id(g.principalId)&&evidence(g.sourceIds))
    general=Object.freeze({principalId:g.principalId,scope:g.scope,date:g.date,sourceIds:Object.freeze([...g.sourceIds])});
  }catch{}
  if(!general)return held("GENERAL_ORDO_UNAVAILABLE",{scope,timing});
  let actual;
  try{actual=readActualMass(scope);}catch{return held("ACTUAL_MASS_UNAVAILABLE",{scope,timing,general});}
  if(!match(actual,scope)||!evidence(actual.sourceIds)||!id(actual.properSourceId))return held("ACTUAL_MASS_UNAVAILABLE",{scope,timing,general});
  if(actual.sourceStatus!=="SOURCE_ATTESTED")return held("ACTUAL_MASS_SOURCE_HELD",{scope,timing,general});
  const attested=Object.freeze({properSourceId:actual.properSourceId,sourceIds:Object.freeze([...actual.sourceIds]),sourceStatus:"SOURCE_ATTESTED",rubricStatus:actual.rubricStatus==="AUTHORIZED"?"AUTHORIZED":"HELD"});
  if(actual.rubricStatus!=="AUTHORIZED"||actual.textStatus!=="READY")
   return held("ACTUAL_MASS_PERMISSION_OR_TEXT_HELD",{scope,timing,general,attestedMass:attested});
  let chantProgramme=null,chantStatus="NOT_APPLICABLE";
  if(occ.form!=="LOW"){
   chantStatus="HELD";
   try{const c=readChantProgramme(scope);
    if(match(c,scope)&&c.status==="REVIEW_APPROVED"&&c.properSourceId===actual.properSourceId&&id(c.programmeId)&&evidence(c.sourceIds)){
     chantProgramme=Object.freeze({programmeId:c.programmeId,sourceIds:Object.freeze([...c.sourceIds])});chantStatus="REVIEW_READY";
    }
   }catch{}
  }
  return Object.freeze({status:"REVIEW_READY",reviewOnly:true,publishable:false,readerLaunchAllowed:false,scope,timing,general,actualMass:attested,chantProgramme,chantStatus});
 }
 function select(request,asOf){
  const p=project(request,asOf);
  if(p.status==="REVIEW_READY")selected=Object.freeze({...p.scope});
  return p;
 }
 function snapshot(asOf){
  if(!selected)return held("NO_CELEBRATION_SELECTED");
  const p=project({occurrenceId:selected.occurrenceId},asOf);
  if(p.status!=="REVIEW_READY")return p;
  if(!scopeKeys.every(k=>selected[k]===p.scope[k]))return held("SELECTION_REVISION_CHANGED");
  return p;
 }
 function clear(){selected=null;return held("NO_CELEBRATION_SELECTED");}
 return Object.freeze({select,snapshot,clear});
}
