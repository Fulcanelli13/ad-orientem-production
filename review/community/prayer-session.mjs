// AO-CONTEXT-007: single-process review-only prayer coordination; no real transport or account authority.
// Trusted synchronous owner adapters only; never accept identity, clock or permission from client payloads.
export function createPrayerSession({session,readClock,readActor,readPrayerDefinition,verifySession,resolveAdmission,verifyAccess,reviewState=null}={}){
 if([readClock,readActor,readPrayerDefinition,verifySession,resolveAdmission,verifyAccess].some(x=>typeof x!=="function"))throw TypeError("PRAYER_OWNER_ADAPTERS_REQUIRED");
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(x);
 const instant=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
 const categories=["SICK_AND_SUFFERING","FAITHFUL_DEPARTED","VOCATIONS","FAMILIES","THANKSGIVING","PRIVATE_KNOWN_TO_GOD"];
 const fail=code=>Object.freeze({ok:false,code,reviewOnly:true,publishable:false});
 const fields=["sessionId","revision","hostActorId","mode","communityId","eventId","prayerId","prayerRevision","startsAt","endsAt","timeZone","capacity","groupIntention"];
 if(!session||Object.keys(session).some(k=>!fields.includes(k))||
 !["sessionId","revision","hostActorId","prayerId","prayerRevision"].every(k=>id(session[k]))||
 !["INVITE_ONLY","SCHEDULED_PUBLIC","COMMUNITY_SCHEDULED"].includes(session.mode)||
 !(session.communityId===null||id(session.communityId))||!(session.eventId===null||id(session.eventId))||
 (session.mode==="COMMUNITY_SCHEDULED"&&(!session.communityId||!session.eventId))||
 (session.eventId!==null&&session.communityId===null)||
 !instant(session.startsAt)||!instant(session.endsAt)||session.startsAt>=session.endsAt||
 Date.parse(session.endsAt)-Date.parse(session.startsAt)>4*3600000||
 typeof session.timeZone!=="string"||session.timeZone.length>100||
 !(/^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)+$/.test(session.timeZone)||session.timeZone==="UTC")||
 !Number.isSafeInteger(session.capacity)||session.capacity<2||session.capacity>50||
 !(session.groupIntention===null||categories.includes(session.groupIntention)))throw TypeError("INVALID_SESSION_DEFINITION");
 new Intl.DateTimeFormat("en",{timeZone:session.timeZone});
 const spec=Object.freeze({...session});
 function prayer(){
  try{
   const p=readPrayerDefinition(spec.prayerId,spec.prayerRevision);
   if(p?.prayerId!==spec.prayerId||p.revision!==spec.prayerRevision||p.status!=="REVIEW_APPROVED"||
    !Array.isArray(p.steps)||!p.steps.length||p.steps.length>2000||
    !p.steps.every(id)||new Set(p.steps).size!==p.steps.length||
    !Array.isArray(p.locales)||!p.locales.length||p.locales.length>3||!p.locales.every(x=>["en","fr","la"].includes(x))||
    new Set(p.locales).size!==p.locales.length)return null;
   return Object.freeze({steps:Object.freeze([...p.steps]),locales:Object.freeze([...p.locales])});
  }catch{return null;}
 }
 const initial=prayer();
 if(!initial)throw TypeError("PRAYER_DEFINITION_UNAVAILABLE");
 let phase="SCHEDULED",sequence=0,index=0,lastClock=null;
 const members=new Map();
 // Bind checkpoint to the exact immutable session and prayer definition, including ordered step IDs.
 const binding=JSON.stringify([fields.map(k=>spec[k]),initial.steps,initial.locales]);
 if(reviewState!==null){
  const r=reviewState;
  if(r.binding!==binding||!["SCHEDULED","ACTIVE","PAUSED","COMPLETED","ENDED","EXPIRED"].includes(r.phase)||
   !Number.isSafeInteger(r.sequence)||r.sequence<0||!Number.isSafeInteger(r.index)||r.index<0||r.index>=initial.steps.length||
   !(r.lastClock===null||instant(r.lastClock))||!Array.isArray(r.members)||r.members.length>spec.capacity||
   (r.phase==="SCHEDULED"&&(r.sequence!==0||r.index!==0))||
   (r.phase==="COMPLETED"&&r.index!==initial.steps.length-1)||
   (["ENDED","EXPIRED"].includes(r.phase)&&r.members.length))throw TypeError("INVALID_PRAYER_CHECKPOINT");
  for(const pair of r.members){
   const [who,m]=Array.isArray(pair)?pair:[];
   if(pair?.length!==2||!id(who)||members.has(who)||!m||!id(m.grantId)||!instant(m.expiresAt)||!initial.locales.includes(m.locale))throw TypeError("INVALID_PRAYER_CHECKPOINT");
   members.set(who,Object.freeze({grantId:m.grantId,expiresAt:m.expiresAt,locale:m.locale}));
  }
  if([...members.keys()].filter(x=>x!==spec.hostActorId).length>=spec.capacity)throw TypeError("INVALID_PRAYER_CHECKPOINT");
  ({phase,sequence,index,lastClock}=r);
 }
 function exportReviewState(){return {binding,phase,sequence,index,lastClock,members:[...members].map(([who,m])=>[who,{...m}])};}
 function check(){
  let now;
  try{now=readClock();}catch{return fail("CLOCK_UNAVAILABLE");}
  if(!instant(now)||lastClock!==null&&now<lastClock)return fail("CLOCK_UNAVAILABLE");
  lastClock=now;
  if(now>=spec.endsAt){
   if(phase!=="ENDED"&&phase!=="EXPIRED"){phase="EXPIRED";sequence++;}
   members.clear();return fail("SESSION_EXPIRED");
  }
  try{if(verifySession(spec,now)!==true)return fail("SESSION_AUTHORITY_HELD");}catch{return fail("SESSION_AUTHORITY_HELD");}
  const p=prayer();
  if(!p||JSON.stringify(p.steps)!==JSON.stringify(initial.steps)||JSON.stringify(p.locales)!==JSON.stringify(initial.locales))return fail("PRAYER_REVISION_HELD");
  return {ok:true,now};
 }
 function actor(){
  try{const a=readActor();return a?.status==="VERIFIED_REVIEW_ACTOR"&&id(a.actorId)?a.actorId:null;}catch{return null;}
 }
 function authorized(who,grantId,operation,now){
  try{return verifyAccess(Object.freeze({actorId:who,sessionId:spec.sessionId,revision:spec.revision,grantId,operation}),now)===true;}catch{return false;}
 }
 function state(){
  return Object.freeze({sessionId:spec.sessionId,revision:spec.revision,prayerId:spec.prayerId,prayerRevision:spec.prayerRevision,phase,sequence,
    stepId:phase==="SCHEDULED"||phase==="ENDED"||phase==="EXPIRED"?null:initial.steps[index],
    reviewOnly:true,publishable:false});
 }
 function ok(code,withState=true){return Object.freeze({ok:true,code,reviewOnly:true,publishable:false,...(withState?{state:state()}:{})});}
 function publicSummary(){
  const gate=check();if(!gate.ok)return gate;
  if(spec.mode==="INVITE_ONLY"||["ENDED","COMPLETED"].includes(phase))return fail("NOT_DISCOVERABLE");
  return Object.freeze({ok:true,reviewOnly:true,publishable:false,sessionId:spec.sessionId,revision:spec.revision,communityId:spec.communityId,eventId:spec.eventId,
   prayerId:spec.prayerId,prayerRevision:spec.prayerRevision,startsAt:spec.startsAt,endsAt:spec.endsAt,timeZone:spec.timeZone,locales:initial.locales,groupIntention:spec.groupIntention});
 }
 function join({locale,consent,inviteCode=null,prayerRevision}={}){
  const gate=check();if(!gate.ok)return gate;
  const who=actor();if(!who)return fail("REVIEW_ACTOR_REQUIRED");
  if(!["SCHEDULED","ACTIVE","PAUSED"].includes(phase))return fail("SESSION_CLOSED");
  if(consent!==true)return fail("EXPLICIT_CONSENT_REQUIRED");
  if(prayerRevision!==spec.prayerRevision||!initial.locales.includes(locale))return fail("CLIENT_PRAYER_PACKAGE_MISMATCH");
  const previous=members.get(who);
  if(previous&&previous.expiresAt>gate.now&&authorized(who,previous.grantId,"READ",gate.now)){
   members.set(who,Object.freeze({...previous,locale}));return ok("ALREADY_JOINED");
  }
  if(previous)members.delete(who);
  let grant;
  try{grant=resolveAdmission(Object.freeze({actorId:who,sessionId:spec.sessionId,revision:spec.revision,mode:spec.mode,inviteCode}),gate.now);}catch{return fail("ADMISSION_DENIED");}
  if(grant?.status!=="REVIEW_APPROVED"||grant.actorId!==who||grant.sessionId!==spec.sessionId||grant.revision!==spec.revision||
   !id(grant.grantId)||!instant(grant.expiresAt)||grant.expiresAt<=gate.now||
   (spec.mode==="INVITE_ONLY"&&who!==spec.hostActorId&&(typeof inviteCode!=="string"||!inviteCode||inviteCode.length>512||grant.method!=="INVITE"))||
   !authorized(who,grant.grantId,"JOIN",gate.now))return fail("ADMISSION_DENIED");
  // Remove expired/revoked admissions before capacity allocation.
  for(const [memberId,member] of members){if(member.expiresAt<=gate.now||!authorized(memberId,member.grantId,"READ",gate.now))members.delete(memberId);}
  // Reserve one capacity slot for host; no public count/roster.
  if(who!==spec.hostActorId&&[...members.keys()].filter(x=>x!==spec.hostActorId).length>=spec.capacity-1)return fail("CAPACITY_REACHED");
  members.set(who,Object.freeze({grantId:grant.grantId,expiresAt:grant.expiresAt,locale}));
  return ok("JOINED_IN_REVIEW");
 }
 function getMember(who,operation,now){
  const member=members.get(who);
  if(!member)return null;
  if(member.expiresAt<=now||!authorized(who,member.grantId,operation,now)){members.delete(who);return null;}
  return member;
 }
 function snapshot(){
  const gate=check();if(!gate.ok)return gate;
  const who=actor();if(!who)return fail("REVIEW_ACTOR_REQUIRED");
  if(!getMember(who,"READ",gate.now))return fail("NOT_JOINED_OR_REVOKED");
  return ok("SESSION_SNAPSHOT");
 }
 function command({action,expectedSequence}={}){
  const gate=check();if(!gate.ok)return gate;
  const who=actor();if(!who||who!==spec.hostActorId||!getMember(who,"HOST_CONTROL",gate.now))return fail("HOST_CONTROL_DENIED");
  if(!Number.isSafeInteger(expectedSequence)||expectedSequence!==sequence)return fail("STALE_SEQUENCE");
  if(action==="START"&&phase==="SCHEDULED"&&gate.now>=spec.startsAt){phase="ACTIVE";index=0;}
  else if(action==="ADVANCE"&&phase==="ACTIVE"&&index<initial.steps.length-1)index++;
  else if(action==="PAUSE"&&phase==="ACTIVE")phase="PAUSED";
  else if(action==="RESUME"&&phase==="PAUSED")phase="ACTIVE";
  else if(action==="COMPLETE"&&phase==="ACTIVE"&&index===initial.steps.length-1)phase="COMPLETED";
  else if(action==="END"&&["SCHEDULED","ACTIVE","PAUSED","COMPLETED"].includes(phase)){phase="ENDED";members.clear();}
  else return fail("INVALID_TRANSITION");
  sequence++;return ok("STATE_CHANGED");
 }
 function leave(){
  const who=actor();if(!who)return fail("REVIEW_ACTOR_REQUIRED");
  members.delete(who);return ok("LEFT_IN_REVIEW",false);
 }
 return Object.freeze({publicSummary,join,snapshot,command,leave,exportReviewState});
}
export function createPrivateIntention(){
 const choices=new Set(["SICK_AND_SUFFERING","FAITHFUL_DEPARTED","VOCATIONS","FAMILIES","THANKSGIVING","PRIVATE_KNOWN_TO_GOD"]);
 let selected=null;
 return Object.freeze({select(category){if(!choices.has(category))return false;selected=category;return true;},clear(){selected=null;},snapshot(){return Object.freeze({category:selected,localOnly:true,reviewOnly:true,publishable:false});}});
}
