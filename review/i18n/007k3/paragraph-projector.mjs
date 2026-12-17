const key=r=>JSON.stringify([r.form,r.blob,r.blockId,r.id,r.sourceCueIds]);
const norm=s=>typeof s==="string"?s.normalize("NFC").trim().replace(/\s+/gu," "):"";
const headings=Object.freeze({
 "Sequéntia ✠ sancti Evangélii secúndum Matthǽum":"Continuação ✠ do santo Evangelho segundo São Mateus.",
 "Sequéntia ✠ sancti Evangélii secúndum Marcum":"Continuação ✠ do santo Evangelho segundo São Marcos.",
 "Sequéntia ✠ sancti Evangélii secúndum Lucam":"Continuação ✠ do santo Evangelho segundo São Lucas.",
 "Sequéntia ✠ sancti Evangélii secúndum Ioánnem":"Continuação ✠ do santo Evangelho segundo São João.",
 "Sequéntia ✠ sancti Evangélii":"Continuação ✠ do santo Evangelho."
});
function createPortugueseParagraphProjector(registry,resolutions,projectResolvedReaderText){
 const rows=new Map(registry.rows.map(r=>[key(r),r]));
 if(rows.size!==registry.rows.length)throw Error("duplicate paragraph identity");
 for(const r of resolutions.changes){const k=key(r),prior=rows.get(k);if(!prior||norm(prior.latin)!==norm(r.latin)||prior.status!=="HELD")throw Error("invalid resolution");rows.set(k,r);}
 return Object.freeze({project(q){
  const p=q.paragraph;
  const base={id:p.id,sourceCueIds:Object.freeze([...p.sourceCueIds]),speakerRole:p.speakerRole,reviewOnly:true,productionApproved:false,canRenderAsReading:false};
  const fallback=status=>Object.freeze({...base,status,primary:p.latin??null,secondary:null,alternate:null,replaceOnToggle:false,displayLanguage:"LATIN",missalLeft:p.latin??null,missalRight:null});
  if(q.authorization!=="review")return fallback("PRODUCTION_BLOCKED");
  if(!["LIVE","MISSAL"].includes(q.mode))return fallback("UNSUPPORTED_MODE");
  const r=rows.get(key({id:p.id,sourceCueIds:p.sourceCueIds,form:q.form,blob:q.blob,blockId:q.blockId}));
  if(!r||r.kind!==p.kind||r.speakerRole!==p.speakerRole||r.displayLanguage!==(p.displayLanguage??null))return fallback("NATIVE_IDENTITY_MISMATCH");
  if(r.status==="CEREMONIAL_METADATA")return Object.freeze({...base,status:"CEREMONIAL_METADATA",primary:null,secondary:null,alternate:null,replaceOnToggle:false,missalLeft:null,missalRight:null});
  let pt=r.pt;
  if(r.id==="AO.SM.C0084"){
    if(!q.nativeGospelVariant||q.nativeGospelVariant.lat!==p.latin)return fallback("DYNAMIC_GOSPEL_REQUIRED");
    pt=Object.hasOwn(headings,p.latin)?headings[p.latin]:null;
    if(!pt)return fallback("UNRECOGNIZED_GOSPEL_HEADING");
  }else if(norm(r.latin)!==norm(p.latin))return fallback("LATIN_MISMATCH");
  if(!pt)return fallback("EDITORIAL_HOLD");
  if(q.mode==="MISSAL")return Object.freeze({...base,status:"PROVISIONAL",primary:p.latin,secondary:pt,alternate:null,replaceOnToggle:false,missalLeft:p.latin,missalRight:pt});
  const v=projectResolvedReaderText({status:"READY",paragraphs:[{...p,vernacular:pt}]})[0];
  return Object.freeze({...v,...base,status:"PROVISIONAL",missalLeft:null,missalRight:null});
 }});
}
export { createPortugueseParagraphProjector };
