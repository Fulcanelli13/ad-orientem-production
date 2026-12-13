import {createEventParticipation} from './event-participation.mjs';
import {createPrayerSession} from './prayer-session.mjs';
// Fixture-only, synchronous service boundary. No public deployment.
export function createReviewGateway({authenticate,readClock,eventAdapters,prayerAdapters,session,domainStore=null}={}){
 if(typeof authenticate!=="function"||typeof readClock!=="function"||!eventAdapters||!prayerAdapters||!session)throw TypeError("GATEWAY_ADAPTERS_REQUIRED");
 let active=null,busy=false;
 const actor=()=>active?.actor??null,clock=()=>active?.now??null;
 if(domainStore!==null&&typeof domainStore.transactDomain!=="function")throw TypeError("DOMAIN_STORE_REQUIRED");
 let events,prayer;
 function restore(domain,checkpoint=null){
  if(domain==="rsvp")events=createEventParticipation({...eventAdapters,readActor:actor,reviewState:checkpoint});
  else prayer=createPrayerSession({...prayerAdapters,session,readActor:actor,readClock:clock,reviewState:checkpoint});
 }
 if(domainStore===null){restore("rsvp");restore("prayer");}
 const denied=code=>Object.freeze({ok:false,code,reviewOnly:true,publishable:false});
 const id=x=>typeof x==="string"&&/^fixture:[A-Za-z0-9_.:-]{1,240}$/.test(x);
 const instant=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
 const rules=Object.freeze({
  "events.discover":{keys:["communityIds","from","to"],guest:true,call:p=>events.discover({...p,asOf:clock()})},
  "events.rsvp":{keys:["eventId","revision","consent"],call:p=>events.rsvp({...p,asOf:clock()})},
  "events.withdraw":{keys:["eventId"],call:p=>events.withdraw(p.eventId)},
  "events.myRegistration":{keys:["eventId"],call:p=>events.myRegistration({...p,asOf:clock()})},
  "prayer.summary":{keys:["sessionId"],guest:true,call:()=>prayer.publicSummary()},
  "prayer.join":{keys:["sessionId","locale","consent","inviteCode","prayerRevision"],call:p=>prayer.join(p)},
  "prayer.snapshot":{keys:["sessionId"],call:()=>prayer.snapshot()},
  "prayer.command":{keys:["sessionId","action","expectedSequence"],call:p=>prayer.command(p)},
  "prayer.leave":{keys:["sessionId"],call:()=>prayer.leave()}
 });
 if(!id(session.sessionId))throw TypeError("FIXTURE_SESSION_ONLY");
 function dispatch({authorization=null,operation,payload={}}={}){
  if(busy)return denied("REENTRANT_REQUEST");
  if(typeof operation!=="string"||!Object.hasOwn(rules,operation))return denied("UNSUPPORTED_OPERATION");
  const rule=rules[operation];
  if(!payload||typeof payload!=="object"||Array.isArray(payload)||Object.keys(payload).some(k=>!rule.keys.includes(k)))return denied("INVALID_PAYLOAD");
  if(operation.startsWith("prayer.")&&payload.sessionId!==session.sessionId)return denied("SESSION_SCOPE_MISMATCH");
  if(operation.startsWith("events.")&&operation!=="events.discover"&&!id(payload.eventId))return denied("FIXTURE_EVENT_ONLY");
  if(operation==="events.discover"&&(!Array.isArray(payload.communityIds)||!payload.communityIds.every(id)))return denied("FIXTURE_COMMUNITIES_ONLY");
  busy=true;
  try{
   const now=readClock();if(!instant(now))return denied("CLOCK_UNAVAILABLE");
   let verified=null;
   if(authorization!==null){
    if(typeof authorization!=="string"||!/^Bearer [A-Za-z0-9_-]{43}$/.test(authorization))return denied("AUTHENTICATION_REQUIRED");
    const a=authenticate(authorization.slice(7),now);
    if(a?.status!=="VERIFIED_REVIEW_ACTOR"||!id(a.actorId))return denied("AUTHENTICATION_REQUIRED");
    verified=Object.freeze({actorId:a.actorId,status:a.status});
   }else if(!rule.guest)return denied("AUTHENTICATION_REQUIRED");
   active=Object.freeze({actor:verified,now});
   function invoke(){
    const result=rule.call(payload);
    if(result?.reviewOnly!==true||result.publishable!==false)throw Error("REVIEW_BOUNDARY_VIOLATION");
    return result;
   }
   if(domainStore===null)return invoke();
   const domain=operation.startsWith("events.")?"rsvp":"prayer";
   return domainStore.transactDomain(domain,checkpoint=>{
    restore(domain,checkpoint);
    const response=invoke();
    return {response,checkpoint:domain==="rsvp"?events.exportReviewState():prayer.exportReviewState()};
   });
  }catch{return denied("REVIEW_SERVICE_UNAVAILABLE");}
  finally{active=null;busy=false;}
 }
 return Object.freeze({dispatch});
}
