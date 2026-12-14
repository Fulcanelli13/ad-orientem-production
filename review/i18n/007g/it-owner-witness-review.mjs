// Witness viewing only: never promotes source ownership or supplies resolved day text.
export function reviewArchiveSection(doc,req,ctx){
 if(doc?.schema!=='AO_IT_ARCHIVAL_COMMON_WITNESSES_V1'||doc.productionApproved!==false||doc.readerLaunchAllowed!==false||ctx?.preview!==true||ctx.archivalWitnessPreview!==true||ctx.language!=='it'||ctx.production!==false||ctx.canonicalBlob!==doc.canonicalBlob)return null;
 const form=[doc.marian,...doc.commemorationCommons].find(x=>x.candidateIdentity===req?.candidateIdentity);
 const row=form?.sections.find(x=>x.key===req.key);
 if(!row||req.sourceBlob!==row.source.blob||req.sourcePath!==row.source.path||req.sourceRef!==row.source.ref||JSON.stringify(req.sourceLines)!==JSON.stringify(row.source.lines))return null;
 const resolved=row.redirect??row.source;
 if(req.resolvedBlob!==resolved.blob||req.resolvedPath!==resolved.path||req.resolvedRef!==resolved.ref||JSON.stringify(req.resolvedLines)!==JSON.stringify(resolved.lines))return null;
 return Object.freeze({candidateIdentity:form.candidateIdentity,key:row.key,it:Object.freeze([...row.it]),status:'ARCHIVAL_WITNESS_ONLY',readerLaunchAllowed:false,productionApproved:false});
}
export function auditDateOwnerRegister(doc,cumulative){
 if(doc?.schema!=='AO_IT_DATE_OWNER_REVIEW_V1'||doc.productionApproved!==false||doc.readerLaunchAllowed!==false||cumulative?.productionApproved!==false||cumulative.readerLaunchAllowed!==false||doc.canonicalBlob!==cumulative.canonicalBlob)throw Error('INVALID_REGISTER');
 const dates=new Map(cumulative.dates.map(x=>[x.date,x]));
 if(dates.size!==doc.records.length||new Set(doc.records.map(x=>x.date)).size!==dates.size)throw Error('DATE_COVERAGE');
 for(const row of doc.records){
  const old=dates.get(row.date);
  if(!old||JSON.stringify(row.primary)!==JSON.stringify(old.primary)||JSON.stringify(row.secondary)!==JSON.stringify(old.secondary)||row.readerLaunchAllowed!==false)throw Error('DATE_OWNER');
  if(row.primaryHolds.some(h=>!row.primary.includes(h.id))||row.secondaryHolds.some(h=>!row.secondary.includes(h.id)))throw Error('HOLD_OWNER');
 }
 for(const w of doc.evidence){
  if(w.scope!=='ORATIO_DOMINICA_WITNESS_ONLY'||!w.rule.includes('Oratio Dominica')||!w.hold||!w.dates.every(date=>{const x=dates.get(date);return x&&[...x.primary,...x.secondary].includes(w.id)}))throw Error('INVALID_INHERITANCE_WITNESS');
 }
 return Object.freeze({dateCount:dates.size,metadataWitnesses:doc.evidence.length,readerLaunchAllowed:false,productionApproved:false});
}