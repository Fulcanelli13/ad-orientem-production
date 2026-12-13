import assert from 'node:assert/strict';
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { openReviewDomainStore } from './domain-store.mjs';
import { createReviewGateway } from './review-gateway.mjs';
import { startLoopbackReview } from './loopback-service.mjs';
const tmp=mkdtempSync(join(tmpdir(),'ao-domain-review-'));
const filename=join(tmp,'domain.sqlite');
const host='fixture:host',guest='fixture:guest',eid='fixture:event',sid='fixture:session';
let now='2026-12-12T12:00:00.000Z',checks=0;
const expiry='2026-12-12T12:30:00.000Z';
const check=(name,condition)=>{assert.ok(condition,name);checks++;console.log('PASS',name);};
const session={sessionId:sid,revision:'r1',hostActorId:host,mode:'INVITE_ONLY',communityId:null,eventId:null,prayerId:'fixture:prayer',prayerRevision:'p1',startsAt:now,endsAt:'2026-12-12T13:00:00.000Z',timeZone:'UTC',capacity:2,groupIntention:null};
const event={eventId:eid,revision:'r1',communityId:'fixture:community',programmeId:'fixture:programme',organizerId:'fixture:organizer',category:'RETREAT',state:'PUBLISHED',publicationMode:'CENTRAL_CURATED',venueType:'IN_PERSON',placeId:'fixture:place',sourceIds:['fixture:source'],startsAt:'2026-12-20T09:00:00.000Z',endsAt:'2026-12-20T16:00:00.000Z',timeZone:'UTC',verifiedAt:'2026-12-11T12:00:00.000Z',validUntil:'2026-12-21T12:00:00.000Z',registrationMode:'PRIVATE_RSVP',registrationOpensAt:'2026-12-01T00:00:00.000Z',registrationClosesAt:'2026-12-19T00:00:00.000Z',capacity:1};
let steps=['fixture:s1','fixture:s2','fixture:s3'];
const tokens={['a'.repeat(43)]:host,['b'.repeat(43)]:guest};
function gateway(store){
 return createReviewGateway({domainStore:store,authenticate:t=>tokens[t]?{actorId:tokens[t],status:'VERIFIED_REVIEW_ACTOR'}:null,readClock:()=>now,session,
 eventAdapters:{lookupEvent:id=>id===eid?event:null,listEventIds:()=>[eid],verifyEvent:()=>true,authorizeRegistration:()=>true},
 prayerAdapters:{readPrayerDefinition:()=>({prayerId:session.prayerId,revision:'p1',status:'REVIEW_APPROVED',steps,locales:['en','fr']}),verifySession:()=>true,
 resolveAdmission:q=>q.actorId===host||q.inviteCode==='fixture:invite'?{status:'REVIEW_APPROVED',actorId:q.actorId,sessionId:q.sessionId,revision:q.revision,grantId:'fixture:grant:'+q.actorId,expiresAt:expiry,method:q.actorId===host?'HOST':'INVITE'}:null,verifyAccess:()=>true}});
}
const call=(g,actor,operation,payload)=>g.dispatch({authorization:'Bearer '+actor.repeat(43),operation,payload});
const request={eventId:eid,revision:'r1',consent:true};
const joinPayload={sessionId:sid,locale:'en',consent:true,prayerRevision:'p1',inviteCode:'fixture:invite'};
let a,b,serverA,serverB;
try{
 a=openReviewDomainStore(filename);b=openReviewDomainStore(filename);
 let ga=gateway(a),gb=gateway(b);
 serverA=await startLoopbackReview(ga);serverB=await startLoopbackReview(gb);
 async function http(s,actor,operation,payload){const r=await fetch(s.url,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+actor.repeat(43)},body:JSON.stringify({operation,payload})});return r.json();}
 const race=await Promise.all([http(serverA,'a','events.rsvp',request),http(serverB,'b','events.rsvp',request)]);
 check('competing HTTP requests across two SQLite connections allocate only one seat',race.filter(x=>x.ok).length===1&&race.filter(x=>x.code==='CAPACITY_REACHED').length===1);
 const winner=race[0].ok?'a':'b',loser=winner==='a'?'b':'a';
 check('second gateway sees committed reservation',call(gb,winner,'events.myRegistration',{eventId:eid}).registrationStatus==='REVIEW_REGISTERED');
 check('other actor cannot see reservation',call(ga,loser,'events.myRegistration',{eventId:eid}).registrationStatus==='NONE');
 check('duplicate reservation remains idempotent',call(gb,winner,'events.rsvp',request).code==='ALREADY_REGISTERED_IN_REVIEW');
 check('host joins first gateway',call(ga,'a','prayer.join',joinPayload).ok);
 check('guest joins second gateway',call(gb,'b','prayer.join',{...joinPayload,locale:'fr'}).ok);
 check('start visible across gateways',call(ga,'a','prayer.command',{sessionId:sid,action:'START',expectedSequence:0}).ok&&call(gb,'b','prayer.snapshot',{sessionId:sid}).state.stepId==='fixture:s1');
 const advance=await Promise.all([http(serverA,'a','prayer.command',{sessionId:sid,action:'ADVANCE',expectedSequence:1}),http(serverB,'a','prayer.command',{sessionId:sid,action:'ADVANCE',expectedSequence:1})]);
 check('competing same-sequence host commands advance once',advance.filter(x=>x.ok).length===1&&advance.filter(x=>x.code==='STALE_SEQUENCE').length===1);
 await serverA.close();serverA=null;await serverB.close();serverB=null;
 a.close();a=null;b.close();b=null;
 a=openReviewDomainStore(filename);ga=gateway(a);
 check('RSVP survives full gateway and database reopen',call(ga,winner,'events.myRegistration',{eventId:eid}).registrationStatus==='REVIEW_REGISTERED');
 const snap=call(ga,'b','prayer.snapshot',{sessionId:sid});
 check('prayer membership, step and sequence survive restart',snap.ok&&snap.state.sequence===2&&snap.state.stepId==='fixture:s2');
 check('old sequence rejected after restart',call(ga,'a','prayer.command',{sessionId:sid,action:'ADVANCE',expectedSequence:1}).code==='STALE_SEQUENCE');
 check('own withdrawal persists',call(ga,winner,'events.withdraw',{eventId:eid}).ok);
 a.close();a=null;a=openReviewDomainStore(filename);ga=gateway(a);
 check('released seat reusable after restart',call(ga,loser,'events.rsvp',request).ok);
 event.revision='r2';
 check('amended event requires reconfirmation after persistence',call(ga,loser,'events.myRegistration',{eventId:eid}).registrationStatus==='RECONFIRM_REQUIRED');
 steps=['fixture:s1','fixture:changed','fixture:s3'];
 check('same-revision prayer corpus drift held after reload',call(ga,'b','prayer.snapshot',{sessionId:sid}).code==='REVIEW_SERVICE_UNAVAILABLE');
 check('prayer corpus drift cannot block RSVP reads',call(ga,loser,'events.myRegistration',{eventId:eid}).registrationStatus==='RECONFIRM_REQUIRED');
 steps=['fixture:s1','fixture:s2','fixture:s3'];
 const raw=new DatabaseSync(filename,{readOnly:true});
 const before=raw.prepare('SELECT version,payload FROM review_domain_v2 WHERE domain=\'prayer\'').get();raw.close();
 assert.throws(()=>a.transactDomain('prayer',()=>{throw Error('injected transaction failure');}));
 const raw2=new DatabaseSync(filename,{readOnly:true});
 const after=raw2.prepare('SELECT version,payload FROM review_domain_v2 WHERE domain=\'prayer\'').get();raw2.close();
 check('exception rolls back without changing committed checkpoint',before.version===after.version&&before.payload===after.payload);
 check('no invitation code or bearer token persisted',!after.payload.includes('fixture:invite')&&!after.payload.includes('a'.repeat(43))&&!after.payload.includes('b'.repeat(43)));
 now=expiry;
 check('persisted admission expires',call(ga,'b','prayer.snapshot',{sessionId:sid}).code==='NOT_JOINED_OR_REVOKED');
 a.close();a=null;a=openReviewDomainStore(filename);ga=gateway(a);
 check('expired admission not restored',call(ga,'b','prayer.snapshot',{sessionId:sid}).code==='NOT_JOINED_OR_REVOKED');
 now='2026-12-12T13:00:00.000Z';
 check('session expiry persists and denies access',call(ga,'a','prayer.snapshot',{sessionId:sid}).code==='SESSION_EXPIRED');
 const inspect=new DatabaseSync(filename,{readOnly:true});
 const persisted=JSON.parse(inspect.prepare('SELECT payload FROM review_domain_v2 WHERE domain=\'prayer\'').get().payload);inspect.close();
 check('expiry purges member grants',persisted.phase==='EXPIRED'&&persisted.members.length===0);
 // Malformed RSVP row must not break valid prayer domain or be silently rewritten.
 const writer=new DatabaseSync(filename);writer.prepare("UPDATE review_domain_v2 SET payload=? WHERE domain='rsvp'").run('{broken');writer.close();
 check('malformed RSVP fails closed',call(ga,loser,'events.myRegistration',{eventId:eid}).code==='REVIEW_SERVICE_UNAVAILABLE');
 check('malformed RSVP does not affect prayer expiry state',call(ga,'a','prayer.snapshot',{sessionId:sid}).code==='SESSION_EXPIRED');
 // Isolated migration fixture from the exact prior singleton schema.
 const migrationFile=join(tmp,'legacy.sqlite');
 const legacy=new DatabaseSync(migrationFile);
 legacy.exec('CREATE TABLE review_domain_checkpoint(singleton INTEGER PRIMARY KEY, version INTEGER NOT NULL, payload TEXT NOT NULL)');
 legacy.prepare('INSERT INTO review_domain_checkpoint VALUES(1,7,?)').run(JSON.stringify({rsvp:[{eventId:eid,communityId:event.communityId,actors:[[host,'r1']]}],prayer:persisted}));
 legacy.close();
 const migrated=openReviewDomainStore(migrationFile);migrated.close();
 const verify=new DatabaseSync(migrationFile,{readOnly:true});
 const migratedRows=verify.prepare('SELECT domain,version,payload FROM review_domain_v2 ORDER BY domain').all();
 check('migration preserves both domain payloads and version',migratedRows.length===2&&migratedRows.every(x=>x.version===7)&&JSON.parse(migratedRows[1].payload)[0].actors[0][0]===host&&JSON.parse(migratedRows[0].payload).phase==='EXPIRED');
 check('legacy table removed only after split commit',!verify.prepare("SELECT name FROM sqlite_master WHERE name='review_domain_checkpoint'").get());verify.close();
 const badfile=join(tmp,'bad-legacy.sqlite'),bad=new DatabaseSync(badfile);
 bad.exec('CREATE TABLE review_domain_checkpoint(singleton INTEGER PRIMARY KEY, version INTEGER NOT NULL, payload TEXT NOT NULL)');
 bad.prepare('INSERT INTO review_domain_checkpoint VALUES(1,2,?)').run(JSON.stringify({rsvp:[],prayer:{invalid:true}}));bad.close();
 assert.throws(()=>openReviewDomainStore(badfile));
 const retained=new DatabaseSync(badfile,{readOnly:true});
 check('failed migration retains old checkpoint atomically',retained.prepare('SELECT version FROM review_domain_checkpoint').get().version===2&&!retained.prepare("SELECT name FROM sqlite_master WHERE name='review_domain_v2'").get());retained.close();
 console.log(checks+' domain persistence checks passed');
}finally{if(serverA)await serverA.close();if(serverB)await serverB.close();if(a)a.close();if(b)b.close();rmSync(tmp,{recursive:true,force:true});}
