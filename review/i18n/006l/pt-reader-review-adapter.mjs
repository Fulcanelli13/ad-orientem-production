// Portuguese reader preflight against the real shared localisation engine.
// No authority is granted to the review bundle. This adapter cannot render
// provisional liturgy or prayer text, even when review preview is enabled.
import {createLanguageRegistry,createLocaliser} from "../localisation-engine.mjs";
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const cue=/^AO\.SM\.C\d{4}$/;
const unavailable=(status,ids=[])=>Object.freeze({status,sourceCueIds:Object.freeze([...ids]),text:null,renderedLanguage:null,fallback:false});
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
export function createPTReaderReviewAdapter(doc){
 if(doc?.schema!=="AO_PT_READER_PACKAGE_REVIEW_V1"||doc.status!=="REVIEW_ONLY"||doc.productionApproved!==false||!Array.isArray(doc.packages))throw Error("INVALID_REVIEW_PACKAGE");
 const mass=doc.packages.find(p=>p.module==="mass-reader"&&p.kind==="liturgy");
 const prayers=doc.packages.find(p=>p.module==="devotions"&&p.kind==="prayer");
 if(doc.packages.length!==2||!mass||!prayers||doc.packages.some(p=>p.language!=="pt"||p.version!==doc.version||Object.values(p.entries).some(e=>!["PROVISIONAL","HELD"].includes(e.status)||e.provenance?.rights!=="UNVERIFIED")))throw Error("RELEASE_POLICY_VIOLATION");
 const individual=new Map(),composites=new Map(),variants=new Map(),prayerKeys=new Map();
 for(const [id,key] of Object.entries(doc.index)){
  const e=mass.entries[key];if(!cue.test(id)||!own(mass.entries,key)||!same(e.sourceCueIds,[id])||key!==id.toLowerCase())throw Error("CUE_INDEX_MISMATCH");
  individual.set(id,key);
 }
 const allowedComposites=new Set(["AO.SM.C0053+AO.SM.C0054","AO.SM.C0089+AO.SM.C0090","AO.SM.C0141+AO.SM.C0142"]);
 for(const g of doc.groups){
  const id=g.sourceCueIds.join("+"),e=mass.entries[g.key];
  if(!allowedComposites.has(id)||composites.has(id)||g.kind!=="EXISTING_COMPOSITE"||!own(mass.entries,g.key)||!same(g.sourceCueIds,e.sourceCueIds))throw Error("COMPOSITE_INDEX_MISMATCH");
  composites.set(id,g.key);
 }
 for(const [name,v] of Object.entries(doc.variantIndex)){
  const e=mass.entries[v.key];
  if(!own(mass.entries,v.key)||e.status!=="HELD"||!same(v.cueIds,e.sourceCueIds))throw Error("VARIANT_INDEX_MISMATCH");
  variants.set(name,{key:v.key,ids:[...v.cueIds]});
 }
 const held=new Set();
 for(const r of doc.held){for(const id of r.sourceCueIds){if(individual.has(id)||held.has(id))throw Error("AMBIGUOUS_HELD_CUE");held.add(id);}}
 for(const [id,key] of Object.entries(doc.prayerIndex)){
  const e=prayers.entries[key];
  if(!own(prayers.entries,key)||e.reviewStageId!==id||key!==id.toLowerCase())throw Error("PRAYER_INDEX_MISMATCH");
  prayerKeys.set(id,key);
 }
 const registry=createLanguageRegistry({previewLanguages:["pt"]});
 // Deliberately no approvedPackages argument: release authority is absent.
 const l=createLocaliser({registry,packages:doc.packages});
 function resolve(key,module,kind,editionId,ids,previewMode){
  const r=l.resolve({module,kind,id:key,language:"pt",editionId},{previewMode:previewMode===true});
  if(r.text!==null||r.fallback||r.renderedLanguage!==null)throw Error("UNEXPECTED_AUTHORITATIVE_RENDER");
  return unavailable(r.status,ids);
 }
 function resolveReaderParagraph(paragraph,{previewMode=false,variantKey=null,variantRequired=false}={}){
  const ids=paragraph?.sourceCueIds;
  if(!Array.isArray(ids)||!ids.length||ids.some(id=>!cue.test(id))||new Set(ids).size!==ids.length)return unavailable("UNMAPPED_SOURCE");
  if(variantRequired===true||variantKey!==null){
    const v=variants.get(variantKey);
    if(!v||!same(ids,v.ids))return unavailable("VARIANT_REQUIRED",ids);
    return resolve(v.key,"mass-reader","liturgy","mr1962",ids,previewMode);
  }
  const key=ids.length===1?individual.get(ids[0]):composites.get(ids.join("+"));
  if(!key)return unavailable(ids.some(id=>held.has(id))?"HELD_EDITORIAL":"UNMAPPED_SOURCE",ids);
  return resolve(key,"mass-reader","liturgy","mr1962",ids,previewMode);
 }
 function resolvePrayer(stageId,{previewMode=false}={}){
  const key=prayerKeys.get(stageId);
  if(!key)return unavailable("UNMAPPED_STAGE");
  return resolve(key,"devotions","prayer","traditional-prayer-review",[stageId],previewMode);
 }
 // A caller must not mutate a canonical paragraph, or substitute its EN/FR
 // vernacular as if it were Portuguese. Report availability only.
 return Object.freeze({resolveReaderParagraph,resolvePrayer});
}
