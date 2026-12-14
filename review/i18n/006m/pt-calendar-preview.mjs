import {createLanguageRegistry,createLocaliser} from "../localisation-engine.mjs";
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const blocked=(reason)=>Object.freeze({status:reason,primary:null,secondary:null,complete:false,language:null});
export function createPTCalendarPreview(doc){
 if(doc?.schema!=="AO_PT_CALENDAR_EDITORIAL_V1"||doc.status!=="REVIEW_ONLY"||doc.productionApproved!==false||doc.language!=="pt"||!Array.isArray(doc.entries)||!Array.isArray(doc.held)||!Array.isArray(doc.dates))throw Error("INVALID_CALENDAR_REVIEW");
 const lookup=new Map(),held=new Set(),dates=new Map(),entries={};
 for(const e of doc.entries){
  if(typeof e.id!=="string"||lookup.has(e.id)||e.runtimeAllowed!==false||e.status!=="PROVISIONAL_EDITORIAL"||typeof e.title!=="string"||!e.title.trim()||/[<>\x00-\x1f]/.test(e.title))throw Error("INVALID_TITLE");
  // Encode each code point to retain exact case, punctuation and identity.
  const key="c."+Array.from(e.id,ch=>ch.codePointAt(0).toString(16)).join(".");
  if(key.length>160||own(entries,key))throw Error("TITLE_KEY_COLLISION");
  lookup.set(e.id,key);
  entries[key]={text:e.title,status:"PROVISIONAL",provenance:{source:"Canonical calendar identity "+e.id,edition:"Portuguese editorial label candidate; no text or rank changes",revision:doc.canonicalBlob,rights:"UNVERIFIED"}};
 }
 for(const h of doc.held){if(lookup.has(h.id)||held.has(h.id))throw Error("AMBIGUOUS_TITLE");held.add(h.id);}
 for(const row of doc.dates){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(row.date)||dates.has(row.date)||!Array.isArray(row.primary)||!row.primary.length||!Array.isArray(row.secondary)||[...row.primary,...row.secondary].some(x=>!lookup.has(x)&&!held.has(x)))throw Error("INVALID_DATE_ROW");
  dates.set(row.date,{primary:[...row.primary],secondary:[...row.secondary]});
 }
 const registry=createLanguageRegistry({previewLanguages:["pt"]});
 const l=createLocaliser({registry,packages:[{schema:"AO_LOCALE_PACKAGE_V1",module:"calendar-titles",kind:"editorial",language:"pt",version:"006m",entries}]});
 const title=id=>{
   const key=lookup.get(id);if(!key)return Object.freeze({id,status:"MISSING_TITLE",text:null});
   const r=l.resolve({module:"calendar-titles",kind:"editorial",id:key,language:"pt"},{previewMode:true});
   if(r.status!=="PROVISIONAL_PREVIEW"||r.renderedLanguage!=="pt"||r.fallback)throw Error("TITLE_POLICY_VIOLATION");
   return Object.freeze({id,status:r.status,text:r.text});
 };
 return Object.freeze({resolve({date,primary,secondary}={}, {previewMode=false}={}){
   if(previewMode!==true)return blocked("PREVIEW_DISABLED");
   const row=dates.get(date);
   if(!row)return blocked("DATE_OUT_OF_SCOPE");
   if(!same(row.primary,primary)||!same(row.secondary,secondary))return blocked("CANONICAL_SELECTION_MISMATCH");
   const p=Object.freeze(primary.map(title)),s=Object.freeze(secondary.map(title));
   return Object.freeze({status:"EDITORIAL_PREVIEW",language:"pt",primary:p,secondary:s,complete:[...p,...s].every(x=>x.text!==null)});
 }});
}
