import { DatabaseSync } from 'node:sqlite';
// AO-CONTEXT-011: separate per-domain fixture checkpoints; one local database, no real data.
export function openReviewDomainStore(filename){
 const db=new DatabaseSync(filename);
 const fixtureId=x=>typeof x==='string'&&/^fixture:[A-Za-z0-9_.:-]{1,240}$/.test(x);
 function validate(domain,checkpoint){
  if(domain==='rsvp'){
   if(!Array.isArray(checkpoint)||checkpoint.length>10000)throw Error('INVALID_RSVP_CHECKPOINT');
   for(const row of checkpoint){
    if(!fixtureId(row.eventId)||!fixtureId(row.communityId)||!Array.isArray(row.actors)||row.actors.some(pair=>!Array.isArray(pair)||!fixtureId(pair[0])))throw Error('NON_FIXTURE_RSVP');
   }
  }else if(domain==='prayer'){
   if(!checkpoint||!Array.isArray(checkpoint.members)||checkpoint.members.some(pair=>!Array.isArray(pair)||!fixtureId(pair[0])||!fixtureId(pair[1]?.grantId)))throw Error('NON_FIXTURE_PRAYER');
   const binding=JSON.parse(checkpoint.binding);
   if(!Array.isArray(binding)||binding.length!==3||!Array.isArray(binding[0])||binding[0].length!==13||
      ![0,2,6].every(i=>fixtureId(binding[0][i]))||![4,5].every(i=>binding[0][i]===null||fixtureId(binding[0][i]))||
      !Array.isArray(binding[1])||!binding[1].every(fixtureId))throw Error('NON_FIXTURE_BINDING');
  }else throw Error('INVALID_DOMAIN');
  const payload=JSON.stringify(checkpoint);
  if(Buffer.byteLength(payload,'utf8')>2*1024*1024)throw Error('CHECKPOINT_LIMIT');
  return payload;
 }
 try{
  db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; BEGIN IMMEDIATE; CREATE TABLE IF NOT EXISTS review_domain_v2 (domain TEXT PRIMARY KEY CHECK(domain IN ('rsvp','prayer')), version INTEGER NOT NULL CHECK(version>=1), payload TEXT NOT NULL) STRICT;");
  // One-time atomic migration. Do not silently overwrite a partial migration.
  if(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='review_domain_checkpoint'").get()){
   const old=db.prepare('SELECT version,payload FROM review_domain_checkpoint WHERE singleton=1').get();
   if(old){
    if(db.prepare('SELECT count(*) AS n FROM review_domain_v2').get().n!==0)throw Error('AMBIGUOUS_MIGRATION');
    const parsed=JSON.parse(old.payload);
    if(!parsed||Object.keys(parsed).sort().join(',')!=='prayer,rsvp')throw Error('INVALID_LEGACY_CHECKPOINT');
    const insert=db.prepare('INSERT INTO review_domain_v2(domain,version,payload) VALUES(?,?,?)');
    for(const d of ['rsvp','prayer'])insert.run(d,old.version,validate(d,parsed[d]));
   }
   db.exec('DROP TABLE review_domain_checkpoint');
  }
  db.exec('COMMIT');
 }catch(err){try{db.exec('ROLLBACK');}catch{}db.close();throw err;}
 const read=db.prepare('SELECT version,payload FROM review_domain_v2 WHERE domain=?');
 const insert=db.prepare('INSERT INTO review_domain_v2(domain,version,payload) VALUES(?,1,?)');
 const update=db.prepare('UPDATE review_domain_v2 SET version=version+1,payload=? WHERE domain=? AND version=?');
 let busy=false;
 function transactDomain(domain,fn){
  if(!['rsvp','prayer'].includes(domain)||busy||typeof fn!=='function')throw Error('TRANSACTION_DENIED');
  busy=true;let started=false;
  try{
   db.exec('BEGIN IMMEDIATE');started=true;
   const row=read.get(domain),checkpoint=row?JSON.parse(row.payload):null;
   if(row)validate(domain,checkpoint);
   const result=fn(checkpoint);
   if(!result||result.response?.reviewOnly!==true||result.response.publishable!==false)throw Error('INVALID_TRANSACTION_RESULT');
   const payload=validate(domain,result.checkpoint);
   if(!row)insert.run(domain,payload);
   else if(payload!==row.payload&&update.run(payload,domain,row.version).changes!==1)throw Error('STALE_CHECKPOINT');
   db.exec('COMMIT');started=false;return result.response;
  }catch(err){if(started)try{db.exec('ROLLBACK');}catch{}throw err;}
  finally{busy=false;}
 }
 return Object.freeze({transactDomain,close(){if(busy)throw Error('TRANSACTION_ACTIVE');db.close();}});
}
