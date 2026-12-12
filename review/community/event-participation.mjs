// AO-CONTEXT-006: private review-only events and simulated RSVP ledger.
// Trusted synchronous adapters only. Not a production registration service or authentication.
export function createEventParticipation({lookupEvent,listEventIds,verifyEvent,readActor,authorizeRegistration,reviewState=null}={}){
 if([lookupEvent,listEventIds,verifyEvent,readActor,authorizeRegistration].some(x=>typeof x!=="function"))throw TypeError("EVENT_OWNER_ADAPTERS_REQUIRED");
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(x);
 const instant=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
 const kinds=new Set(["RETREAT","PILGRIMAGE","PROCESSION","CATECHESIS","CONFERENCE","DEVOTION","HOLY_HOUR","SCHOLA_REHEARSAL"]);
 const result=(ok,code,extra={})=>Object.freeze({ok,code,reviewOnly:true,publishable:false,...extra});
 const saved=new Map(),registrations=new Map();
 // Trusted fixture storage only; private state is never returned by a public operation.
 if(reviewState!==null){
  if(!Array.isArray(reviewState)||reviewState.length>10000)throw TypeError("INVALID_RSVP_CHECKPOINT");
  for(const row of reviewState){
   if(!row||!id(row.eventId)||!id(row.communityId)||!Array.isArray(row.actors)||!row.actors.length||row.actors.length>10000||registrations.has(row.eventId))throw TypeError("INVALID_RSVP_CHECKPOINT");
   const actors=new Map();
   for(const pair of row.actors){if(!Array.isArray(pair)||pair.length!==2||!pair.every(id)||actors.has(pair[0]))throw TypeError("INVALID_RSVP_CHECKPOINT");actors.set(...pair);}
   registrations.set(row.eventId,{communityId:row.communityId,actors});
  }
 }
 function exportReviewState(){return [...registrations].map(([eventId,g])=>({eventId,communityId:g.communityId,actors:[...g.actors]}));}
 function resolve(eventId,asOf){
  if(!id(eventId)||!instant(asOf))return null;
  try{
   const e=lookupEvent(eventId);
   if(!e||e.eventId!==eventId||!["eventId","revision","communityId","programmeId","organizerId"].every(k=>id(e[k]))||
     !kinds.has(e.category)||e.state!=="PUBLISHED"||e.publicationMode!=="CENTRAL_CURATED"||
     !["IN_PERSON","ONLINE"].includes(e.venueType)||(e.venueType==="IN_PERSON"?!id(e.placeId):e.placeId!==null)||
     !Array.isArray(e.sourceIds)||!e.sourceIds.length||e.sourceIds.length>50||new Set(e.sourceIds).size!==e.sourceIds.length||!e.sourceIds.every(id)||
     !["startsAt","endsAt","verifiedAt","validUntil"].every(k=>instant(e[k]))||
     e.startsAt>=e.endsAt||e.verifiedAt>asOf||e.validUntil<=asOf||e.verifiedAt>=e.validUntil||e.endsAt<=asOf||
     typeof e.timeZone!=="string"||e.timeZone.length>100||!(/^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)+$/.test(e.timeZone)||e.timeZone==="UTC"))return null;
   new Intl.DateTimeFormat("en",{timeZone:e.timeZone});
   if(!["NONE","PRIVATE_RSVP"].includes(e.registrationMode))return null;
   if(e.registrationMode==="PRIVATE_RSVP"&&(!instant(e.registrationOpensAt)||!instant(e.registrationClosesAt)||e.registrationOpensAt>=e.registrationClosesAt||e.registrationClosesAt>e.startsAt||
     !(e.capacity===null||(Number.isSafeInteger(e.capacity)&&e.capacity>0))))return null;
   const projection=Object.freeze({eventId:e.eventId,revision:e.revision,communityId:e.communityId,category:e.category,programmeId:e.programmeId,organizerId:e.organizerId,
     venueType:e.venueType,placeId:e.placeId,startsAt:e.startsAt,endsAt:e.endsAt,timeZone:e.timeZone,verifiedAt:e.verifiedAt,validUntil:e.validUntil,
     registrationMode:e.registrationMode,registrationOpensAt:e.registrationMode==="PRIVATE_RSVP"?e.registrationOpensAt:null,
     registrationClosesAt:e.registrationMode==="PRIVATE_RSVP"?e.registrationClosesAt:null,capacity:e.registrationMode==="PRIVATE_RSVP"?e.capacity:null,
     sourceIds:Object.freeze([...e.sourceIds]),state:e.state,publicationMode:e.publicationMode});
   return verifyEvent(projection,asOf)===true?projection:null;
  }catch{return null;}
 }
 function publicRef(e,asOf){
  return Object.freeze({eventId:e.eventId,revision:e.revision,communityId:e.communityId,category:e.category,programmeId:e.programmeId,venueType:e.venueType,placeId:e.placeId,startsAt:e.startsAt,endsAt:e.endsAt,timeZone:e.timeZone,
   sourceIds:e.sourceIds,registrationAvailable:e.registrationMode==="PRIVATE_RSVP"&&asOf>=e.registrationOpensAt&&asOf<e.registrationClosesAt,
   reviewOnly:true,publishable:false});
 }
 function discover({communityIds,from,to,asOf}={}){
  if(!Array.isArray(communityIds)||communityIds.length>102||!communityIds.every(id)||!instant(from)||!instant(to)||!instant(asOf)||from>=to||
    Date.parse(to)-Date.parse(from)>93*86400000)return result(false,"INVALID_EVENT_QUERY");
  const rows=[],counts=new Map();
  try{for(const cid of new Set(communityIds)){
   const ids=listEventIds(cid);
   if(!Array.isArray(ids)||ids.length>500||!ids.every(id))return result(false,"EVENT_INDEX_UNAVAILABLE");
   for(const eid of ids){rows.push({cid,eid});counts.set(eid,(counts.get(eid)??0)+1);}
  }}catch{return result(false,"EVENT_INDEX_UNAVAILABLE");}
  const events=[];
  for(const {cid,eid} of rows){
   if(counts.get(eid)!==1)continue;
   const e=resolve(eid,asOf);
   if(e&&e.communityId===cid&&e.startsAt<to&&e.endsAt>from)events.push(publicRef(e,asOf));
  }
  events.sort((a,b)=>a.startsAt.localeCompare(b.startsAt)||a.eventId.localeCompare(b.eventId));
  return result(true,"REVIEW_READY",{events:Object.freeze(events.slice(0,200)),truncated:events.length>200});
 }
 function save({eventId,revision,asOf}={}){
  const e=resolve(eventId,asOf);
  if(!e||e.revision!==revision)return result(false,"EVENT_UNAVAILABLE_OR_CHANGED");
  if(!saved.has(eventId)&&saved.size>=200)return result(false,"SAVE_REVIEW_LIMIT");
  saved.set(eventId,Object.freeze({communityId:e.communityId,revision:e.revision}));
  return result(true,"SAVED_LOCALLY");
 }
 function unsave(eventId){if(!id(eventId))return result(false,"INVALID_EVENT_ID");saved.delete(eventId);return result(true,"REMOVED_LOCALLY");}
 function savedEvents(asOf){
  if(!instant(asOf))return result(false,"INVALID_CLOCK");
  const events=[];
  for(const [eventId,s] of saved){
   const e=resolve(eventId,asOf);
   events.push(Object.freeze({eventId,status:!e||e.communityId!==s.communityId?"HELD":e.revision!==s.revision?"CHANGED":"READY",event:e&&e.communityId===s.communityId?publicRef(e,asOf):null}));
  }
  return result(true,"PRIVATE_DEVICE_VIEW",{events:Object.freeze(events)});
 }
 function actor(){
  try{const a=readActor();return a?.status==="VERIFIED_REVIEW_ACTOR"&&id(a.actorId)?a.actorId:null;}catch{return null;}
 }
 function rsvp({eventId,revision,asOf,consent}={}){
  const who=actor();
  if(!who)return result(false,"REVIEW_ACTOR_REQUIRED");
  if(consent!==true)return result(false,"EXPLICIT_CONSENT_REQUIRED");
  const e=resolve(eventId,asOf);
  if(!e||e.revision!==revision)return result(false,"EVENT_UNAVAILABLE_OR_CHANGED");
  if(e.registrationMode!=="PRIVATE_RSVP"||asOf<e.registrationOpensAt||asOf>=e.registrationClosesAt)return result(false,"REGISTRATION_CLOSED");
  try{if(authorizeRegistration(Object.freeze({actorId:who,eventId,revision,communityId:e.communityId}),asOf)!==true)return result(false,"REGISTRATION_NOT_AUTHORIZED");}catch{return result(false,"REGISTRATION_NOT_AUTHORIZED");}
  let group=registrations.get(eventId);
  if(group&&group.communityId!==e.communityId)return result(false,"EVENT_SCOPE_CHANGED");
  if(group?.actors.get(who)===revision)return result(true,"ALREADY_REGISTERED_IN_REVIEW",{registrationStatus:"REVIEW_REGISTERED"});
  if(!group?.actors.has(who)&&e.capacity!==null&&(group?.actors.size??0)>=e.capacity)return result(false,"CAPACITY_REACHED");
  if(!group){group={communityId:e.communityId,actors:new Map()};registrations.set(eventId,group);}
  group.actors.set(who,revision);
  return result(true,"REGISTERED_IN_REVIEW",{registrationStatus:"REVIEW_REGISTERED"});
 }
 function withdraw(eventId){
  const who=actor();
  if(!who)return result(false,"REVIEW_ACTOR_REQUIRED");
  if(!id(eventId))return result(false,"INVALID_EVENT_ID");
  const group=registrations.get(eventId);group?.actors.delete(who);
  if(group?.actors.size===0)registrations.delete(eventId);
  return result(true,"WITHDRAWN_IN_REVIEW");
 }
 function myRegistration({eventId,asOf}={}){
  const who=actor();
  if(!who)return result(false,"REVIEW_ACTOR_REQUIRED");
  if(!id(eventId)||!instant(asOf))return result(false,"INVALID_REQUEST");
  const group=registrations.get(eventId),rev=group?.actors.get(who);
  if(!rev)return result(true,"PRIVATE_REGISTRATION_VIEW",{registrationStatus:"NONE"});
  const e=resolve(eventId,asOf);
  return result(true,"PRIVATE_REGISTRATION_VIEW",{registrationStatus:!e||e.communityId!==group.communityId?"HELD":e.revision!==rev?"RECONFIRM_REQUIRED":"REVIEW_REGISTERED"});
 }
 return Object.freeze({discover,save,unsave,savedEvents,rsvp,withdraw,myRegistration,exportReviewState});
}
