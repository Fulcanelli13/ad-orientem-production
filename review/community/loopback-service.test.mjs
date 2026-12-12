import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { openFixtureCredentials } from './fixture-credentials.mjs';
import { startLoopbackReview } from './loopback-service.mjs';
import { createReviewGateway } from './review-gateway.mjs';
const tmp=mkdtempSync(join(tmpdir(),'ao-context-review-'));
let credentials,server,checks=0;
const check=(label,value)=>{assert.ok(value,label);checks++;console.log('PASS',label);};
try{
 const file=join(tmp,'fixture.sqlite');
 const now='2026-12-12T12:00:00.000Z',expiry='2026-12-12T12:30:00.000Z';
 const host='fixture:host',guest='fixture:guest';
 credentials=openFixtureCredentials(file);
 const ht=credentials.issue({actorId:host,now,expiresAt:expiry}),gt=credentials.issue({actorId:guest,now,expiresAt:expiry});
 check('fixture token has 256-bit random token format',ht.length===43&&gt.length===43&&ht!==gt);
 assert.throws(()=>credentials.issue({actorId:'real-user',now,expiresAt:expiry}));
 check('real actor issuance prohibited',true);
 const inspect=new DatabaseSync(file,{readOnly:true});
 const rows=inspect.prepare('SELECT digest FROM review_credentials').all();inspect.close();
 check('only hashes persisted',rows.length===2&&rows.every(r=>/^[0-9a-f]{64}$/.test(r.digest)&&r.digest!==ht&&r.digest!==gt));
 credentials.close();credentials=openFixtureCredentials(file);
 check('credential survives SQLite reopen',credentials.authenticate(ht,now)?.actorId===host);
 check('credential expiry exact boundary',credentials.authenticate(ht,expiry)===null);
 check('unknown credential rejected',credentials.authenticate('z'.repeat(43),now)===null);
 const session={sessionId:'fixture:session',revision:'r1',hostActorId:host,mode:'INVITE_ONLY',communityId:null,eventId:null,prayerId:'fixture:prayer',prayerRevision:'p1',startsAt:now,endsAt:'2026-12-12T13:00:00.000Z',timeZone:'UTC',capacity:2,groupIntention:null};
 const event={eventId:'fixture:event',revision:'r1',communityId:'fixture:community',programmeId:'fixture:programme',organizerId:'fixture:organizer',category:'RETREAT',state:'PUBLISHED',publicationMode:'CENTRAL_CURATED',venueType:'IN_PERSON',placeId:'fixture:place',sourceIds:['fixture:source'],startsAt:'2026-12-20T09:00:00.000Z',endsAt:'2026-12-20T16:00:00.000Z',timeZone:'UTC',verifiedAt:'2026-12-11T12:00:00.000Z',validUntil:'2026-12-21T12:00:00.000Z',registrationMode:'PRIVATE_RSVP',registrationOpensAt:'2026-12-01T00:00:00.000Z',registrationClosesAt:'2026-12-19T00:00:00.000Z',capacity:1};
 const gateway=createReviewGateway({authenticate:(t,n)=>credentials.authenticate(t,n),readClock:()=>now,session,
 eventAdapters:{lookupEvent:id=>id===event.eventId?event:null,listEventIds:id=>id===event.communityId?[event.eventId]:[],verifyEvent:()=>true,authorizeRegistration:()=>true},
 prayerAdapters:{readPrayerDefinition:()=>({prayerId:session.prayerId,revision:'p1',status:'REVIEW_APPROVED',steps:['fixture:s1','fixture:s2'],locales:['en','fr']}),verifySession:()=>true,
 resolveAdmission:q=>q.actorId===host||q.inviteCode==='fixture:invite'?{status:'REVIEW_APPROVED',actorId:q.actorId,sessionId:q.sessionId,revision:q.revision,grantId:'fixture:grant:'+q.actorId,expiresAt:expiry,method:q.actorId===host?'HOST':'INVITE'}:null,verifyAccess:()=>true}});
 server=await startLoopbackReview(gateway);
 async function call(token,operation,payload,extraHeaders={}){
  const r=await fetch(server.url,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{}),...extraHeaders},body:JSON.stringify({operation,payload})});
  return {status:r.status,data:await r.json(),cache:r.headers.get('cache-control')};
 }
 const request={eventId:event.eventId,revision:'r1',consent:true};
 check('real HTTP rejects anonymous registration',(await call(null,'events.rsvp',request)).status===401);
 const first=await call(ht,'events.rsvp',request);
 check('real HTTP authenticated RSVP',first.status===200&&first.data.ok&&first.cache==='no-store');
 check('different bearer private view',(await call(gt,'events.myRegistration',{eventId:event.eventId})).data.registrationStatus==='NONE');
 check('shared capacity across HTTP requests',(await call(gt,'events.rsvp',request)).data.code==='CAPACITY_REACHED');
 check('actor override rejected',(await call(gt,'events.rsvp',{...request,actorId:host})).data.code==='INVALID_PAYLOAD');
 const j={sessionId:session.sessionId,locale:'en',consent:true,prayerRevision:'p1',inviteCode:'fixture:invite'};
 check('host joins over loopback',(await call(ht,'prayer.join',j)).data.ok);
 check('guest joins with different locale',(await call(gt,'prayer.join',{...j,locale:'fr'})).data.ok);
 check('host advances shared state',(await call(ht,'prayer.command',{sessionId:j.sessionId,action:'START',expectedSequence:0})).data.ok);
 const a=await call(ht,'prayer.snapshot',{sessionId:j.sessionId}),b=await call(gt,'prayer.snapshot',{sessionId:j.sessionId});
 check('separate HTTP clients receive same step and sequence',a.data.state.stepId===b.data.state.stepId&&a.data.state.sequence===b.data.state.sequence);
 check('guest cannot advance',(await call(gt,'prayer.command',{sessionId:j.sessionId,action:'ADVANCE',expectedSequence:1})).data.code==='HOST_CONTROL_DENIED');
 check('cross-origin request blocked',(await call(ht,'prayer.snapshot',{sessionId:j.sessionId},{origin:'https://example.invalid'})).status===403);
 const oversized=await fetch(server.url,{method:'POST',headers:{'content-type':'application/json'},body:'x'.repeat(5000)});
 check('oversized request denied',oversized.status===413);
 credentials.revoke(gt);
 check('revocation enforced on next request',(await call(gt,'prayer.snapshot',{sessionId:j.sessionId})).status===401);
 credentials.close();credentials=openFixtureCredentials(file);
 check('revocation survives SQLite reopen',credentials.authenticate(gt,now)===null);
 check('other token stays valid',credentials.authenticate(ht,now)?.actorId===host);
 console.log(checks+' loopback and persistence checks passed');
}finally{if(server)await server.close();if(credentials)credentials.close();rmSync(tmp,{recursive:true,force:true});}
