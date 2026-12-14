// Review-only regression qualification against committed deterministic composition fixtures.
import {composePTProperReview} from "./pt-proper-composer.mjs";
export function qualifyProperComposer(bundle,fixtures){
 let passed=0;const failures=[];
 const check=(ok,label)=>ok?passed++:failures.push(label);
 const throws=(fn,label)=>{try{fn();check(false,label);}catch{check(true,label);}};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const find=(r,k)=>r.slots[k].rows;
 const allRows=r=>Object.values(r.slots).flatMap(s=>s.rows.flatMap(x=>[x,...(x.expanded??[])]));
 const first=fixtures.scenarios[0],easter=fixtures.scenarios.find(s=>s.id.includes(":Pasc0-0:"));
 const passion=fixtures.scenarios.find(s=>s.id.includes(":Quad5-0:"));
 const advent=bundle.sources[first.id];
 const resolve=(s,extra={},b=bundle)=>composePTProperReview(b,s.id,{...s.policy,...extra});
 for(const [i,s] of fixtures.scenarios.entries()){
   const r=resolve(s);
   check(JSON.stringify(r)===JSON.stringify(fixtures.results[i]),"exact replay "+s.id);
   check(r.productionApproved===false&&r.status==="REVIEW_ONLY","release hold");
   check(Object.isFrozen(r)&&Object.isFrozen(r.slots),"immutable envelope");
   check(r.releaseHolds.length===5,"all review gates");
   check(Object.values(r.slots).every(x=>["COMPOSED_WITNESS","ABSENT_IN_SOURCE"].includes(x.status)),"bounded scenario composition");
   for(const x of allRows(r)){
     const src=x.source==="proper"?bundle.sources[s.id]:bundle.common[x.source];
     check(!!src&&src.raw.split(/\r?\n/)[x.line-1]===x.raw,"exact line owner "+s.id+":"+x.source+":"+x.line);
     check(!("runtimeAllowed" in x&&x.runtimeAllowed),"no activation");
   }
   for(const key of ["COLLECT_SET","SECRET_SET","POSTCOMMUNION_SET"]){
     const macros=find(r,key).filter(x=>x.kind==="RESOLVED_MACRO");
     check(macros.length===1,"one conclusion "+key);
     check(macros[0]?.expanded.filter(x=>x.roleMarker==="R.").length===1,"one source Amen "+key);
     check(macros[0]?.compositionBoundary==="CANONICAL_ORATION_CONCLUSION_REQUIRED","response ownership "+key);
   }
 }
 check(find(resolve(passion),"INTROIT").every(x=>x.token!=="&Gloria"||x.kind==="OMITTED_BY_EXPLICIT_POLICY"),"Passion doxology absent");
 const suppressed=resolve(first,{introitDoxology:false});
 check(find(suppressed,"INTROIT").some(x=>x.kind==="OMITTED_BY_EXPLICIT_POLICY"),"explicit omission");
 check(find(resolve(first),"INTROIT").some(x=>x.kind==="RESOLVED_MACRO"&&x.token==="&Gloria"),"explicit expansion");
 for(const [variant,clause] of [["VIGIL_NIGHT","principalmente nesta noite,"],["OCTAVE_DAY","principalmente neste dia,"],["EASTERTIDE","principalmente neste tempo,"]]){
   const r=resolve(easter,{paschalVariant:variant});
   const a=find(r,"PREFACE").filter(x=>x.kind==="TEXT"&&x.text.startsWith("principalmente"));
   check(a.length===1&&a[0].text===clause,"exclusive paschal clause "+variant);
 }
 check(resolve(easter,{paschalVariant:null}).slots.PREFACE.status==="HELD","missing Paschal variant");
 check(resolve(easter,{paschalVariant:"UNKNOWN"}).slots.PREFACE.status==="HELD","unknown Paschal variant");
 check(resolve(easter,{resolveConcordantConclusion:false}).slots.COLLECT_SET.status==="HELD","missing exact response");
 check(find(resolve(easter),"COLLECT_SET").some(x=>x.expanded?.some(y=>y.concordantSection==="Per eundem")),"parallel conclusion provenance");
 check(resolve(first,{prefaceKey:"NONEXISTENT"}).slots.PREFACE.status==="HELD_SECTION","no Common fallback");
 for(const invalid of [{edition:"1955"},{commemorations:1},{commemorations:undefined},{gradualKey:"unknown"},{introitDoxology:null}])throws(()=>resolve(first,invalid),"invalid selection "+JSON.stringify(invalid));
 throws(()=>composePTProperReview(bundle,"__proto__",first.policy),"prototype ID");
 throws(()=>composePTProperReview(bundle,"missing",first.policy),"unknown identity");
 const changed=clone(bundle);changed.productionApproved=true;throws(()=>resolve(first,{},changed),"forged release");
 const missing=clone(bundle);missing.sources[first.id].raw=advent.raw.replace("[Oratio]","[Other]");
 check(resolve(first,{},missing).slots.COLLECT_SET.status==="HELD_SECTION","missing oration");
 const dup=clone(bundle);dup.sources[first.id].raw=advent.raw+"\n[Oratio]\nTest.\n$Per Dominum\n";
 check(resolve(first,{},dup).slots.COLLECT_SET.status==="HELD_SECTION","duplicate oration");
 const unknown=clone(bundle);unknown.sources[first.id].raw=advent.raw.replace("$Per Dominum","@Other:Oratio");
 check(resolve(first,{},unknown).slots.COLLECT_SET.status==="HELD","unresolved reference");
 const damaged=clone(bundle);damaged.common.prayers.raw=damaged.common.prayers.raw.replace("[Per eundem]\nr. Pelo mesmo","[Per eundem]\nr. OUTRO");
 check(resolve(easter,{},damaged).slots.COLLECT_SET.status==="HELD","concordance mismatch");
 const altered=clone(bundle);altered.common.prefaces.raw=altered.common.prefaces.raw.replace("(sed octava Paschæ)","(unknown branch)");
 check(resolve(easter,{},altered).slots.PREFACE.status==="HELD","Paschal branch shape change");
 return {passed,total:passed+failures.length,failures};
}
