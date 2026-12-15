import {readFileSync} from 'node:fs';
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
function qualifyReview(baseline,review,john){
 let checks=0;const eq=(a,b,msg)=>{checks++;if(JSON.stringify(a)!==JSON.stringify(b))throw Error(msg)};
 eq(review.productionApproved,false,"production gate");eq(review.rightsStatus,"UNQUALIFIED","rights gate");eq(review.records.length,baseline.records.length,"record count");let flagged=0,textTurns=0,omitted=0;
 for(const r of review.records){
  const old=baseline.records.find(x=>x.id===r.id);eq(r.sources,old.sources,"source identity");eq(r.turns.length,old.turns.length,"turn count");eq(r.refs,old.refs,"references");eq(r.death,old.death,"death");
  for(let i=0;i<r.turns.length;i++){
   const t=r.turns[i],o=old.turns[i];eq(t.id,o.id,"id");eq(t.role,o.role,"role");eq(t.sourceSpans,{la:o.la,pl:o.pl},"retained source spans");eq(t.productionApproved,false,"turn gate");
   if(t.role==="PAUSE"){eq(t.verse,o.verse,"pause verse");eq(t.posture,"KNEEL","posture");eq(t.resume,"MANUAL","resume");eq(t.displaySpans,{la:[],pl:[]},"empty pause");continue;}
   textTurns++;flagged+=Number(t.issues.length>0);
   eq(t.reviewStatus,t.issues.length?"CONTENT_CORRESPONDENCE_REVIEWED_WITH_ISSUES":"CONTENT_CORRESPONDENCE_REVIEWED","status");
   for(const l of ["la","pl"]){
    const original=t.sourceSpans[l];const display=t.displaySpans[l];const excluded=t.omittedDisplayMetadata.filter(m=>m.language===l);omitted+=excluded.length;
    const coverage=spans=>{const p=new Map();for(const s of spans)for(let x=s.start;x<s.end;x++){const k=s.line+":"+x;p.set(k,(p.get(k)||0)+1)}return [...p.entries()].sort((a,b)=>a[0].localeCompare(b[0]));};
    eq(coverage([...display,...excluded]),coverage(original),"display partition");
    eq(excluded.length,t.id==="LK-001"&&l==="la"?1:0,"exact metadata exclusion");
   }
  }
 }
 eq(textTurns,242,"synoptic text count");eq(flagged,34,"synoptic flagged turns");eq(omitted,1,"excluded metadata count");
 eq(john.productionApproved,false,"John review gate");eq(john.turns.filter(t=>t.role!=="PAUSE").length+textTurns,342,"total reviewed turns");eq(john.turns.filter(t=>t.issues.length).length+flagged,40,"total flagged turns");
 return {checks,reviewedTextTurns:342,flaggedTurns:40,excludedDisplayMetadata:omitted};
}
console.log(JSON.stringify(qualifyReview(load('../008f2c/synoptic-turn-ledger.json'),load('./synoptic-semantic-review.json'),load('../008f2b/john-turn-ledger.json'))));
