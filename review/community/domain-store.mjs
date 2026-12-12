import { DatabaseSync } from 'node:sqlite';
// Local fixture-only transactional checkpoint. Not a production multi-tenant database.
export function openReviewDomainStore(filename){
 const db=new DatabaseSync(filename);
 db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS review_domain_checkpoint (singleton INTEGER PRIMARY KEY CHECK(singleton=1), version INTEGER NOT NULL CHECK(version>=1), payload TEXT NOT NULL) STRICT;');
 const read=db.prepare('SELECT version,payload FROM review_domain_checkpoint WHERE singleton=1');
 const insert=db.prepare('INSERT INTO review_domain_checkpoint(singleton,version,payload) VALUES(1,1,?)');
 const update=db.prepare('UPDATE review_domain_checkpoint SET version=version+1,payload=? WHERE singleton=1 AND version=?');
 let busy=false;
 function validate(checkpoint){
  if(!checkpoint||Object.keys(checkpoint).sort().join(',')!=='prayer,rsvp'||!Array.isArray(checkpoint.rsvp)||!checkpoint.prayer)throw Error('INVALID_CHECKPOINT');
  // Never permit real user or place identifiers in this fixture database.
  const fixtureId=x=>typeof x==='string'&&/^fixture:[A-Za-z0-9_.:-]{1,240}$/.test(x);
  for(const row of checkpoint.rsvp){
   if(!fixtureId(row.eventId)||!fixtureId(row.communityId)||!Array.isArray(row.actors)||row.actors.some(pair=>!Array.isArray(pair)||!fixtureId(pair[0])))throw Error('NON_FIXTURE_RSVP');
  }
  if(!Array.isArray(checkpoint.prayer.members)||checkpoint.prayer.members.some(pair=>!Array.isArray(pair)||!fixtureId(pair[0])||!fixtureId(pair[1]?.grantId)))throw Error('NON_FIXTURE_PRAYER');
  const binding=JSON.parse(checkpoint.prayer.binding);
  if(!Array.isArray(binding)||binding.length!==3||!Array.isArray(binding[0])||binding[0].length!==13||
     ![0,2,6].every(i=>fixtureId(binding[0][i]))||![4,5].every(i=>binding[0][i]===null||fixtureId(binding[0][i]))||
     !Array.isArray(binding[1])||!binding[1].every(fixtureId))throw Error('NON_FIXTURE_BINDING');
  const payload=JSON.stringify(checkpoint);
  if(Buffer.byteLength(payload,'utf8')>2*1024*1024)throw Error('CHECKPOINT_LIMIT');
  return payload;
 }
 function transact(fn){
  if(busy||typeof fn!=='function')throw Error('TRANSACTION_DENIED');
  busy=true;let started=false;
  try{
   db.exec('BEGIN IMMEDIATE');started=true;
   const row=read.get();
   const checkpoint=row?JSON.parse(row.payload):null;
   if(row)validate(checkpoint);
   const result=fn(checkpoint);
   if(!result||result.response?.reviewOnly!==true||result.response.publishable!==false)throw Error('INVALID_TRANSACTION_RESULT');
   const payload=validate(result.checkpoint);
   if(!row)insert.run(payload);
   else if(payload!==row.payload&&update.run(payload,row.version).changes!==1)throw Error('STALE_CHECKPOINT');
   db.exec('COMMIT');started=false;
   return result.response;
  }catch(err){if(started)try{db.exec('ROLLBACK');}catch{}throw err;}
  finally{busy=false;}
 }
 return Object.freeze({transact,close(){if(busy)throw Error('TRANSACTION_ACTIVE');db.close();}});
}
