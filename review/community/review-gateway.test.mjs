import {createReviewGateway} from './review-gateway.mjs';
function runGatewayChecks(create){
 const tests=[];const test=(n,f)=>{if(!f())throw Error(n);tests.push(n);};
 function fixture(){
  const now="2026-12-12T12:00:00.000Z",host="fixture:host",guest="fixture:guest",cid="fixture:community",eventId="fixture:event",sessionId="fixture:session";
  const tokens={["a".repeat(43)]:host,["b".repeat(43)]:guest};
  const event={eventId,revision:"r1",communityId:cid,programmeId:"fixture:programme",organizerId:"fixture:organizer",category:"RETREAT",state:"PUBLISHED",publicationMode:"CENTRAL_CURATED",venueType:"IN_PERSON",placeId:"fixture:place",sourceIds:["fixture:source"],startsAt:"2026-12-20T09:00:00.000Z",endsAt:"2026-12-20T16:00:00.000Z",timeZone:"UTC",verifiedAt:"2026-12-11T12:00:00.000Z",validUntil:"2026-12-21T12:00:00.000Z",registrationMode:"PRIVATE_RSVP",registrationOpensAt:"2026-12-01T00:00:00.000Z",registrationClosesAt:"2026-12-19T00:00:00.000Z",capacity:1};
  const session={sessionId,revision:"r1",hostActorId:host,mode:"INVITE_ONLY",communityId:null,eventId:null,prayerId:"fixture:prayer",prayerRevision:"p1",startsAt:now,endsAt:"2026-12-12T13:00:00.000Z",timeZone:"UTC",capacity:2,groupIntention:null};
  const svc=create({authenticate:token=>tokens[token]?{status:"VERIFIED_REVIEW_ACTOR",actorId:tokens[token]}:null,readClock:()=>now,eventAdapters:{lookupEvent:id=>id===eventId?event:null,listEventIds:id=>id===cid?[eventId]:[],verifyEvent:()=>true,authorizeRegistration:()=>true},
   prayerAdapters:{readPrayerDefinition:()=>({prayerId:session.prayerId,revision:"p1",status:"REVIEW_APPROVED",steps:["fixture:s1","fixture:s2"],locales:["en","fr"]}),verifySession:()=>true,resolveAdmission:q=>q.actorId===host||q.inviteCode==="fixture:invite"?{status:"REVIEW_APPROVED",actorId:q.actorId,sessionId:q.sessionId,revision:q.revision,grantId:"fixture:grant:"+q.actorId,expiresAt:"2026-12-12T12:30:00.000Z",method:q.actorId===host?"HOST":"INVITE"}:null,verifyAccess:()=>true},session});
  const req=(who,operation,payload)=>svc.dispatch({authorization:who===null?null:"Bearer "+who.repeat(43),operation,payload});
  const rsvp={eventId,revision:"r1",consent:true};
  const join={sessionId,locale:"en",consent:true,prayerRevision:"p1",inviteCode:"fixture:invite"};
  return {svc,req,rsvp,join,sessionId,eventId,cid,tokens};
 }
 test("anonymous event discovery only",()=>{const f=fixture();return f.req(null,"events.discover",{communityIds:[f.cid],from:"2026-12-12T00:00:00.000Z",to:"2026-12-31T00:00:00.000Z"}).events.length===1});
 test("anonymous RSVP denied",()=>{const f=fixture();return f.req(null,"events.rsvp",f.rsvp).code==="AUTHENTICATION_REQUIRED"});
 test("bad bearer token denied",()=>{const f=fixture();return f.req("z","events.rsvp",f.rsvp).code==="AUTHENTICATION_REQUIRED"});
 test("no actor impersonation in payload",()=>{const f=fixture();return f.req("b","events.rsvp",{...f.rsvp,actorId:"fixture:host"}).code==="INVALID_PAYLOAD"});
 test("no caller clock override",()=>{const f=fixture();return f.req("a","events.rsvp",{...f.rsvp,asOf:"2026-12-12T12:00:00.000Z"}).code==="INVALID_PAYLOAD"});
 test("real event IDs rejected",()=>{const f=fixture();return f.req("a","events.rsvp",{...f.rsvp,eventId:"actual"}).code==="FIXTURE_EVENT_ONLY"});
 test("authenticated registration binds actor",()=>{const f=fixture();return f.req("a","events.rsvp",f.rsvp).ok&&f.req("a","events.myRegistration",{eventId:f.eventId}).registrationStatus==="REVIEW_REGISTERED"});
 test("other authenticated actor cannot view prior registration",()=>{const f=fixture();f.req("a","events.rsvp",f.rsvp);return f.req("b","events.myRegistration",{eventId:f.eventId}).registrationStatus==="NONE"});
 test("shared seat capacity across requests",()=>{const f=fixture();f.req("a","events.rsvp",f.rsvp);return f.req("b","events.rsvp",f.rsvp).code==="CAPACITY_REACHED"});
 test("revoked bearer cannot reenter",()=>{const f=fixture();f.req("a","events.rsvp",f.rsvp);delete f.tokens["a".repeat(43)];return f.req("a","events.myRegistration",{eventId:f.eventId}).code==="AUTHENTICATION_REQUIRED"});
 test("private session not discoverable",()=>{const f=fixture();return f.req(null,"prayer.summary",{sessionId:f.sessionId}).code==="NOT_DISCOVERABLE"});
 test("wrong session rejected",()=>{const f=fixture();return f.req("a","prayer.join",{...f.join,sessionId:"fixture:other"}).code==="SESSION_SCOPE_MISMATCH"});
 test("two actors same step through gateway",()=>{const f=fixture();f.req("a","prayer.join",f.join);f.req("b","prayer.join",{...f.join,locale:"fr"});f.req("a","prayer.command",{sessionId:f.sessionId,action:"START",expectedSequence:0});const a=f.req("a","prayer.snapshot",{sessionId:f.sessionId}),b=f.req("b","prayer.snapshot",{sessionId:f.sessionId});return a.state.stepId===b.state.stepId&&a.state.sequence===b.state.sequence});
 test("guest cannot advance",()=>{const f=fixture();f.req("b","prayer.join",f.join);return f.req("b","prayer.command",{sessionId:f.sessionId,action:"START",expectedSequence:0}).code==="HOST_CONTROL_DENIED"});
 test("unsupported operations fail closed",()=>fixture().req("a","editor.publish",{}).code==="UNSUPPORTED_OPERATION");
 test("public requests do not retain previous actor",()=>{const f=fixture();f.req("a","events.rsvp",f.rsvp);return f.req(null,"events.myRegistration",{eventId:f.eventId}).code==="AUTHENTICATION_REQUIRED"});
 return tests;
}
const passed=runGatewayChecks(createReviewGateway);
for(const name of passed) console.log('PASS',name);
console.log(`${passed.length} gateway checks passed`);
