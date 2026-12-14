import {createPTReaderReviewAdapter} from "./pt-reader-review-adapter.mjs";
export function qualifyPTReader(doc,sung,low){
 let passed=0;const failures=[];const check=(ok,label)=>ok?passed++:failures.push(label);
 const reject=(fn,label)=>{try{fn();check(false,label)}catch{check(true,label)}};
 const adapter=createPTReaderReviewAdapter(doc);
 const checkHeld=(r,status,label)=>{check(r.status===status,label+" status");check(r.text===null&&r.renderedLanguage===null&&!r.fallback,label+" no text/fallback");check(Object.isFrozen(r),label+" immutable");};
 const ids=new Set(sung.blocks.flatMap(b=>b.units.map(u=>u.cue_id)));
 for(const [id,key] of Object.entries(doc.index)){
  check(ids.has(id),"canonical cue "+id);
  const paragraph=Object.freeze({sourceCueIds:Object.freeze([id]),latin:"Canonical Latin",vernacular:"English existing"});
  checkHeld(adapter.resolveReaderParagraph(paragraph),"LANGUAGE_UNAVAILABLE",id+" production");
  checkHeld(adapter.resolveReaderParagraph(paragraph,{previewMode:true}),"NOT_APPROVED",id+" review");
  check(paragraph.vernacular==="English existing"&&paragraph.latin==="Canonical Latin","source unchanged "+id);
  checkHeld(adapter.resolveReaderParagraph(paragraph,{previewMode:true,variantRequired:true}),"VARIANT_REQUIRED",id+" variant absent");
 }
 for(const g of doc.groups){
  const paragraph={sourceCueIds:g.sourceCueIds};
  checkHeld(adapter.resolveReaderParagraph(paragraph,{previewMode:true}),"NOT_APPROVED","existing composite");
  checkHeld(adapter.resolveReaderParagraph({sourceCueIds:[...g.sourceCueIds].reverse()},{previewMode:true}),"UNMAPPED_SOURCE","reordered group");
 }
 for(const r of doc.held)for(const id of r.sourceCueIds){
  checkHeld(adapter.resolveReaderParagraph({sourceCueIds:[id]},{previewMode:true}),"HELD_EDITORIAL",id+" editorial");
 }
 for(const [variantKey,v] of Object.entries(doc.variantIndex)){
  checkHeld(adapter.resolveReaderParagraph({sourceCueIds:v.cueIds},{previewMode:true,variantKey,variantRequired:true}),"HELD",variantKey);
  checkHeld(adapter.resolveReaderParagraph({sourceCueIds:["AO.SM.C0001"]},{previewMode:true,variantKey}),"VARIANT_REQUIRED",variantKey+" mismatched owner");
 }
 for(const id of Object.keys(doc.prayerIndex)){
  checkHeld(adapter.resolvePrayer(id),"LANGUAGE_UNAVAILABLE",id+" production");
  checkHeld(adapter.resolvePrayer(id,{previewMode:true}),"NOT_APPROVED",id+" review");
 }
 for(const corpus of [sung,low])for(const b of corpus.blocks)for(const u of b.units){
  const r=adapter.resolveReaderParagraph({sourceCueIds:[u.cue_id]},{previewMode:true});
  check(r.text===null&&r.renderedLanguage===null&&!r.fallback,corpus.form+" "+u.cue_id);
 }
 for(const invalid of [null,{}, {sourceCueIds:[]},{sourceCueIds:["ao.sm.c0001"]},{sourceCueIds:["__proto__"]},{sourceCueIds:["AO.SM.C0001","AO.SM.C0001"]}])checkHeld(adapter.resolveReaderParagraph(invalid,{previewMode:true}),"UNMAPPED_SOURCE","invalid paragraph");
 checkHeld(adapter.resolvePrayer("rosary.fatima",{previewMode:true}),"UNMAPPED_STAGE","missing Fatima");
 checkHeld(adapter.resolvePrayer("constructor",{previewMode:true}),"UNMAPPED_STAGE","prototype");
 const clone=()=>JSON.parse(JSON.stringify(doc));
 for(const mutate of [
  d=>d.productionApproved=true,
  d=>d.packages[0].entries[Object.keys(d.packages[0].entries)[0]].status="APPROVED",
  d=>d.packages[1].entries[Object.keys(d.packages[1].entries)[0]].provenance.rights="VERIFIED",
  d=>d.index["AO.SM.C0001"]="ao.sm.c0002",
  d=>d.groups[0].sourceCueIds.reverse(),
  d=>d.variantIndex.REQUIEM_AGNUS_1.cueIds=["AO.SM.C0001"],
  d=>d.prayerIndex["rosary.pater"]="rosary.ave",
 ]){const d=clone();mutate(d);reject(()=>createPTReaderReviewAdapter(d),"forged review manifest");}
 return {passed,total:passed+failures.length,failures};
}
