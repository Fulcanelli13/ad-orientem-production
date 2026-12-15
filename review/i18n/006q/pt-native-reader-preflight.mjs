// Native reader preflight: a sidecar, never a replacement of rendered native text.
// All Portuguese candidates are blocked by the original localisation engine.
import {createPTReaderReviewAdapter} from "../006l/pt-reader-review-adapter.mjs";
const canonical=/^AO\.SM\.C\d{4}$/;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const seal=o=>Array.isArray(o)?Object.freeze(o.map(seal)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,seal(v)]))):o;
export function inspectNativePortugueseModel(snapshot,doc,cardMap){
 if(!["LIVE","MISSAL"].includes(snapshot?.presentationMode)||!["en","fr"].includes(snapshot.vernacularLanguage)||!Array.isArray(snapshot.cards)||doc.productionApproved!==false||cardMap.productionApproved!==false)throw Error("INVALID_REVIEW_BASELINE");
 const adapter=createPTReaderReviewAdapter(doc),titles=new Map(cardMap.rows.map(r=>[r.cardId,r.ptTitle]));
 const counts={},seenCards=new Set(),rows=[];
 for(const c of snapshot.cards){
  if(typeof c.sectionId!=="string"||seenCards.has(c.sectionId)||!Array.isArray(c.paragraphs))throw Error("INVALID_NATIVE_CARD");seenCards.add(c.sectionId);
  const paragraphs=c.paragraphs.map(p=>{
   const ids=p.sourceCueIds??[];
   let status;
   if(!ids.length||ids.some(id=>!canonical.test(id)))status="NATIVE_DYNAMIC_SOURCE_REQUIRES_MAPPING";
   else if(ids.includes("AO.SM.C0084"))status="DYNAMIC_GOSPEL_HEADING";
   else if(ids.some(id=>["AO.SM.C0079","AO.SM.C0080","AO.SM.C0157","AO.SM.C0158","AO.SM.C0159","AO.SM.C0160","AO.SM.C0161","AO.SM.C0162","AO.SM.C0222","AO.SM.C0223","AO.SM.C0224","AO.SM.C0259","AO.SM.C0260"].includes(id)))status="CANONICAL_VARIANT_SELECTION_REQUIRED";
   else if(p.speakerRole==="PRIEST_ACTION")status="CANONICAL_ACTION_ONLY";
   else status=adapter.resolveReaderParagraph(p,{previewMode:true}).status;
   counts[status]=(counts[status]??0)+1;
   return {id:p.id,sourceCueIds:[...ids],kind:p.kind??null,displayLanguage:p.displayLanguage??null,speakerRole:p.speakerRole??null,liturgicalGroup:p.liturgicalGroup??null,status,text:null,renderedLanguage:null,fallback:false};
  });
  // Titles are only evidence candidates. Special omission states and Missal
  // headings must be selected by their original owner, not an ordinary ID alone.
  const title=snapshot.presentationMode==="LIVE"&&!c.stateOnly&&titles.has(c.sectionId)?{status:"EDITORIAL_TITLE_CANDIDATE",candidate:titles.get(c.sectionId)}:{status:"NATIVE_TITLE_REVIEW",candidate:null};
  rows.push({sectionId:c.sectionId,sourceSectionId:c.sourceSectionId,title,paragraphs});
 }
 return seal({schema:"AO_PT_NATIVE_READER_PREFLIGHT_V1",productionApproved:false,status:"REVIEW_ONLY",form:snapshot.form,presentationMode:snapshot.presentationMode,baselineLanguage:snapshot.vernacularLanguage,counts,cards:rows,canRenderPortuguese:false});
}
