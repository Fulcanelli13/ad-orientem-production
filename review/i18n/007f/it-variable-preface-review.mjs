// Editorial variable-witness review, never a Mass/Praefatio selector.
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function projectItalianVariablePreface(doc,req,ctx){
 if(doc?.schema!=='AO_IT_VARIABLE_PREFACE_AND_CANON_V1'||doc.locale!=='it'||doc.productionApproved!==false||doc.readerLaunchAllowed!==false||ctx?.preview!==true||ctx.language!=='it'||ctx.production!==false)return null;
 if(req?.sourceBlob!==doc.source.blob||req.sourcePath!==doc.source.path||req.canonicalSelectionVerified!==true)return null;
 const found=doc.rows.filter(r=>r.category===req.category&&r.variant===req.variant);
 if(found.length!==1)return null;
 const r=found[0];
 if(r.hold||!eq(r.resolvedLatin,req.resolvedLatin)||!eq(r.witness.sourceLines,req.witnessLines))return null;
 return Object.freeze({category:r.category,variant:r.variant,it:r.it,status:'PROVISIONAL_EDITORIAL',productionApproved:false,readerLaunchAllowed:false});
}
export function auditItalianVariableWitnesses(doc,raw){
 let checks=0;const check=(x,reason)=>{if(!x)throw Error(reason);checks++};
 const lines=raw.split(/\r?\n/),seen=new Set();
 for(const r of [...doc.rows,...doc.canon]){
  const w=r.witness;check(lines[w.startLine-1].trim()==='['+w.key+']','heading');
  check(w.endLine===lines.length||/^\[/.test(lines[w.endLine]),'end');
  check(eq(w.sourceLines,lines.slice(w.startLine,w.endLine).filter(x=>x.trim())),'source lines');
  check(typeof r.it==='string'&&r.it.trim().length>0&&!/[<>]/.test(r.it),'draft');
  if(r.kind==='PREFACE'){
   const id=JSON.stringify([r.category,r.variant]);check(!seen.has(id),'duplicate variant');seen.add(id);
   if(!r.hold)check(r.resolvedLatin.every(x=>!/[~*]/.test(x)&&!/^\(sed/.test(x)),'unresolved interpolation');
  }else check(!!r.hold,'Canon fragment must stay held');
 }
 const ctx={preview:true,language:'it',production:false};
 let eligible=0;
 for(const r of doc.rows){
  const req={sourceBlob:doc.source.blob,sourcePath:doc.source.path,category:r.category,variant:r.variant,resolvedLatin:r.resolvedLatin,witnessLines:r.witness.sourceLines,canonicalSelectionVerified:true};
  const hit=projectItalianVariablePreface(doc,req,ctx);check(!!hit===!r.hold,'hold');
  if(hit){eligible++;check(hit.it===r.it&&hit.readerLaunchAllowed===false,'review only');}
  for(const change of [{category:'wrong'},{variant:'wrong'},{sourceBlob:'wrong'},{sourcePath:'wrong'},{resolvedLatin:['wrong']},{witnessLines:['wrong']},{canonicalSelectionVerified:false}])check(projectItalianVariablePreface(doc,{...req,...change},ctx)===null,'reject mismatch');
  for(const change of [{preview:false},{language:'en'},{production:true}])check(projectItalianVariablePreface(doc,req,{...ctx,...change})===null,'reject context');
 }
 return {checks,variants:doc.rows.length,eligible,heldCanonFragments:doc.canon.length};
}