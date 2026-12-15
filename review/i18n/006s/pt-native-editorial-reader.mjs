// Native source-owned editorial projection. This output is deliberately NOT
// an ao-mass-reader-model-v1 and is never a READY resolved text envelope.
const cue=/^AO\.SM\.C\d{4}$/;
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
const normalize=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/æ/g,"ae").replace(/œ/g,"oe").replace(/(^|\n)\s*(?:[vsrmd]\.\s*|[℣℟]\.?\s*)/g,"$1").replace(/[^a-z0-9]+/g," ").trim();
const shape=p=>JSON.stringify([p.id,p.sourceCueIds,p.primary,p.secondary,p.alternate,p.speakerRole]);
const idsKey=ids=>ids.join("+");
const HOLY_THURSDAY=new Set(["AO.SM.C0157","AO.SM.C0161","AO.SM.C0162","AO.SM.C0168"]);
const SEASONAL=new Set(["AO.SM.C0157","AO.SM.C0158","AO.SM.C0159","AO.SM.C0160","AO.SM.C0161","AO.SM.C0162"]);
const OPTIONAL=new Set(Array.from({length:7},(_,i)=>"AO.SM.C"+String(235+i).padStart(4,"0")));
const FIXED=new Map([["AO.SM.C0074","Amen"],["AO.SM.C0076","Deo gratias"],["AO.SM.C0087","Laus tibi Christe"],["AO.SM.C0088","Per evangelica dicta deleantur nostra delicta"],["AO.SM.C0255","Amen"]]);
const AGNUS=new Map([["AO.SM.C0222","REQUIEM_AGNUS_1"],["AO.SM.C0223","REQUIEM_AGNUS_2"],["AO.SM.C0224","REQUIEM_AGNUS_3"]]);
const DISMISSALS={
 DISMISSAL_ORDINARY:["Ite missa est","Deo gratias"],
 DISMISSAL_PASCHAL:["Ite missa est alleluia alleluia","Deo gratias alleluia alleluia"],
 DISMISSAL_BENEDICAMUS:["Benedicamus Domino","Deo gratias"],
 DISMISSAL_REQUIEM:["Requiescant in pace","Amen"]
};
export const TEXT_RESERVATIONS=freeze({
 "AO.SM.C0039":"Source says our sins; Latin says my sins.",
 "AO.SM.C0116":"Source lacks explicit today and our sacrifice in the corresponding clause.",
 "AO.SM.C0145":"Sabaoth rendered Universo; historical translation choice needs review.",
 "AO.SM.C0146":"Source renders fullness as proclamation; semantic review required.",
 "AO.SM.C0156":"Source compresses the hope of salvation and preservation.",
 "AO.SM.C0226":"Source changes singular to plural and compresses the iniquities clause."
});
export function buildNativePTEditorialReader({model,capture,readerPackage,cardMap,corpus,variants,resolvedMass,selection}){
 if(model?.schema!=="ao-mass-reader-presentation-model-v1"||!["LIVE","MISSAL"].includes(model.presentationMode)||readerPackage?.productionApproved!==false||variants?.productionApproved!==false||cardMap?.productionApproved!==false||!Array.isArray(capture)||!resolvedMass||resolvedMass.form!==model.form||resolvedMass.presentationMode!==model.presentationMode)throw Error("INVALID_NATIVE_REVIEW_INPUT");
 // Variant authority must originate in the actual resolved Mass/native selector,
 // never infer seasonal conditions from a date or Portuguese wording.
 if(selection?.sourcePath!==model.properSource||selection?.holyThursday!==(model.properSource==="Tempora/Quad6-4r")||typeof selection?.requiem!=="boolean")throw Error("INVALID_NATIVE_VARIANT_SELECTION");
 const mass=readerPackage.packages.find(p=>p.module==="mass-reader"&&p.kind==="liturgy");
 if(!mass||mass.language!=="pt"||Object.values(mass.entries).some(e=>!["PROVISIONAL","HELD"].includes(e.status)||e.provenance?.rights!=="UNVERIFIED"))throw Error("UNAPPROVED_REVIEW_PACKAGE_REQUIRED");
 const byCue=new Map(corpus.blocks.flatMap(b=>b.units.map(u=>[u.cue_id,u])));
 const cap=new Map();for(const r of capture){const k=shape(r.projected);if(cap.has(k))throw Error("AMBIGUOUS_NATIVE_CAPTURE:"+r.raw.id);cap.set(k,r);}
 const groups=new Map(readerPackage.groups.map(g=>[idsKey(g.sourceCueIds),g.key]));
 const holds=new Map(readerPackage.held.flatMap(r=>r.sourceCueIds.map(id=>[id,r.kind])));
 const variantByKey=new Map(variants.records.map(r=>[r.key,r]));
 const titleById=new Map(cardMap.rows.map(r=>[r.cardId,r]));
 const dismissalRows=capture.filter(x=>["AO.SM.C0259","AO.SM.C0260"].includes(x.raw.id));
 const pair=dismissalRows.length===2?dismissalRows.map(r=>normalize(r.raw.latin)):null;
 // Ordinary and Benedicamus responses share wording. Match both roles together.
 const dismissalKey=pair?Object.keys(DISMISSALS).find(key=>DISMISSALS[key].every((x,i)=>normalize(x)===pair[i])):null;
 const dismissalValid=!!dismissalKey&&(selection.requiem===(dismissalKey==="DISMISSAL_REQUIEM"));
 const counts={};let matches=0;
 function evidence(p,r){
   if(!r)return {status:"NATIVE_INSERTION_REVIEW",candidate:null,source:null};
   matches++;const ids=r.raw.sourceCueIds??[r.raw.id];
   const hold=(status,note=null)=>({status,candidate:null,source:null,note});
   if(r.raw.speakerRole==="PRIEST_ACTION"||String(r.raw.latin??"").startsWith("["))return hold("CANONICAL_ACTION_ONLY");
   if(ids.some(id=>!cue.test(id)))return hold("DYNAMIC_PROPER_REVIEW");
   if(ids.includes("AO.SM.C0084"))return hold("DYNAMIC_GOSPEL_HEADING");
   if(ids.some(id=>TEXT_RESERVATIONS[id]))return hold("SEMANTIC_RESERVATION",ids.map(id=>TEXT_RESERVATIONS[id]).filter(Boolean).join(" "));
   if(selection.holyThursday&&ids.some(id=>HOLY_THURSDAY.has(id)))return hold("HOLY_THURSDAY_SOURCE_BLOCKED");
   if(ids.some(id=>SEASONAL.has(id)))return hold("SEASONAL_CANON_REVIEW");
   if(ids.some(id=>OPTIONAL.has(id)))return hold("OPTIONAL_CUSTOM_REVIEW");
   const id=ids.length===1?ids[0]:null,latin=normalize(r.raw.latin);
   if(id&&["AO.SM.C0259","AO.SM.C0260"].includes(id)){
      if(selection.holyThursday)return hold("HOLY_THURSDAY_DISMISSAL_REVIEW","Native source fixture lacks qualified following-rite selection; do not assume ordinary dismissal.");
      const v=variantByKey.get(dismissalKey),i=id==="AO.SM.C0259"?0:1;
      if(!dismissalValid||v?.status!=="PORTUGUESE_VARIANT_CANDIDATE"||v.cueIds[i]!==id||v.lines.length!==2)return hold("DISMISSAL_VARIANT_REVIEW");
      return {status:"PROVISIONAL_VARIANT_EVIDENCE",candidate:v.lines[i].raw.replace(/^[VR]\.\s*/,""),source:v.source+":"+v.lines[i].line,variant:dismissalKey};
   }
   if(id&&AGNUS.has(id)&&selection.requiem){
      const v=variantByKey.get(AGNUS.get(id)),expected="Agnus Dei qui tollis peccata mundi dona eis requiem"+(id.endsWith("224")?" sempiternam":"");
      if(latin!==normalize(expected)||v?.status!=="PORTUGUESE_VARIANT_CANDIDATE"||v.cueIds[0]!==id||v.lines.length!==1)return hold("REQUIEM_VARIANT_REVIEW");
      return {status:"PROVISIONAL_VARIANT_EVIDENCE",candidate:v.lines[0].raw.replace(/^[vV]\.\s*/,""),source:v.source+":"+v.lines[0].line,variant:v.key};
   }
   if(id&&FIXED.has(id)){
      if(latin!==normalize(FIXED.get(id)))return hold("FIXED_RESPONSE_LATIN_MISMATCH");
   }else{
      const canonical=ids.map(id=>byCue.get(id)?.latin??"").join(" ");
      if(!canonical.trim()||latin!==normalize(canonical))return hold("NATIVE_LATIN_DIFFERENCE","Do not apply an ordinary witness to corrected or selected Latin automatically.");
   }
   const key=id?readerPackage.index[id]:groups.get(idsKey(ids));
   if(!key||!own(mass.entries,key))return hold(ids.some(x=>holds.has(x))?"EDITORIAL_BOUNDARY_REVIEW":"UNMAPPED_NATIVE_GROUP");
   const e=mass.entries[key];
   if(e.status!=="PROVISIONAL"||idsKey(e.sourceCueIds)!==idsKey(ids))return hold("PACKAGE_OWNERSHIP_REVIEW");
   return {status:"PROVISIONAL_ORDINARY_EVIDENCE",candidate:e.text,source:e.provenance.source};
 }
 const cards=model.cards.map(card=>({
   sectionId:card.sectionId,sourceSectionId:card.sourceSectionId??card.sectionId,originalTitle:card.title,
   titleCandidate:model.presentationMode==="LIVE"&&!card.stateOnly&&titleById.get(card.sectionId)?.englishTitle===card.title?titleById.get(card.sectionId).ptTitle:null,
   stateOnly:card.stateOnly===true,
   paragraphs:card.paragraphs.map(p=>{
     const r=cap.get(shape(p)),e=evidence(p,r),latin=r?.raw.latin??null,
       policy=model.presentationMode==="MISSAL"?"PARALLEL":r?.raw.displayLanguage==="LATIN_CUE"||["VERSICLE","RESPONSE"].includes(r?.raw.kind)?"LATIN_FIRST":r?.raw.displayLanguage==="LATIN"?"SUNG_LATIN":"VERNACULAR_REVIEW";
     counts[e.status]=(counts[e.status]??0)+1;
     // These are evidence fields, not native primary/secondary/alternate.
     // Never insert an English or French primary into a Portuguese text field.
     return {id:p.id,sourceCueIds:[...(p.sourceCueIds??[])],speakerRole:p.speakerRole??null,displayLanguage:p.displayLanguage??null,
       sourceBlockId:p.sourceBlockId??null,kind:p.kind,reviewStatus:e.status,latinEvidence:latin,portugueseEvidence:e.candidate,source:e.source,note:e.note??null,variant:e.variant??null,reviewLayout:policy,authoritative:false};
   })
 }));
 return freeze({schema:"AO_PT_NATIVE_EDITORIAL_READER_V1",status:"REVIEW_ONLY",productionApproved:false,form:model.form,presentationMode:model.presentationMode,sourcePath:model.properSource,sourceStructureOwner:model.structureOwner,selection:{...selection,dismissalKey:dismissalValid&&!selection.holyThursday?dismissalKey:null},counts,capturedMatches:matches,cards,canOpenLiveSession:false});
}
