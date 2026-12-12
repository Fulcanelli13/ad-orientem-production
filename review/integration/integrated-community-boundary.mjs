// AO-INTEGRATION-005. Only fictional, fixed-scope commands reach the original gateway.
const actors=new Set(['guest','host','participant']);
const commands=new Set(['START','ADVANCE','PAUSE','RESUME','COMPLETE','END']);
const ops=new Set(['read','rsvp','withdraw','join','leave','command']);
const eid='fixture:event',sid='fixture:session';
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const denied=code=>({ok:false,code,reviewOnly:true,publishable:false});
export function createIntegratedBoundary({gateway,authorizationFor}={}){
 if(typeof gateway?.dispatch!=='function'||typeof authorizationFor!=='function')throw TypeError('FIXTURE_GATEWAY_REQUIRED');
 return function dispatch(input){
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['actor','action','language','consent','command','expectedSequence'].includes(k))||!actors.has(input.actor)||!ops.has(input.action)||!['en','fr'].includes(input.language)||typeof input.consent!=='boolean')return denied('INVALID_ACTION');
  if(input.action==='command'&&(!commands.has(input.command)||!Number.isSafeInteger(input.expectedSequence)||input.expectedSequence<0))return denied('INVALID_ACTION');
  if(input.action!=='command'&&(own(input,'command')||own(input,'expectedSequence')))return denied('INVALID_ACTION');
  const auth=input.actor==='guest'?null:authorizationFor(input.actor);
  if(input.actor!=='guest'&&(typeof auth!=='string'||!/^Bearer [A-Za-z0-9_-]{43}$/.test(auth)))return denied('AUTHENTICATION_REQUIRED');
  const call=(operation,payload)=>{
   const r=gateway.dispatch({authorization:auth,operation,payload});
   if(r?.reviewOnly!==true||r?.publishable!==false)throw Error('GATEWAY_BOUNDARY');return r;
  };
  try{
   let result=null;
   switch(input.action){
    case 'rsvp':result=call('events.rsvp',{eventId:eid,revision:'r1',consent:input.consent});break;
    case 'withdraw':result=call('events.withdraw',{eventId:eid});break;
    case 'join':result=call('prayer.join',{sessionId:sid,locale:input.language,consent:input.consent,inviteCode:'fixture:invite',prayerRevision:'p1'});break;
    case 'leave':result=call('prayer.leave',{sessionId:sid});break;
    case 'command':result=call('prayer.command',{sessionId:sid,action:input.command,expectedSequence:input.expectedSequence});break;
   }
   const discovery=call('events.discover',{communityIds:['fixture:community'],from:'2026-12-12T00:00:00.000Z',to:'2026-12-31T00:00:00.000Z'});
   const registration=input.actor==='guest'?null:call('events.myRegistration',{eventId:eid});
   const session=input.actor==='guest'?null:call('prayer.snapshot',{sessionId:sid});
   if(!discovery.ok||(registration&&!registration.ok)||(session&&!session.ok&&session.code!=='NOT_JOINED_OR_REVOKED'&&session.code!=='SESSION_EXPIRED'))return denied('REVIEW_STATE_UNAVAILABLE');
   const event=discovery.events?.find(e=>e.eventId===eid);
   const st=session?.ok?session.state:null;
   // Deliberate projection: never return actors, invitations, tokens, roster or personal intentions.
   return {ok:true,actionOk:result===null?null:result.ok===true,code:typeof result?.code==='string'?result.code:null,event:!!event,registration:typeof registration?.registrationStatus==='string'?registration.registrationStatus:null,session:st?{phase:st.phase,sequence:st.sequence,stepId:st.stepId??null}:null,reviewOnly:true,publishable:false};
  }catch{return denied('REVIEW_SERVICE_UNAVAILABLE');}
 };
}
