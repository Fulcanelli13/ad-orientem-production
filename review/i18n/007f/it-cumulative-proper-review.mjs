// Merge review candidates only; no fallback and no source alias activation.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const required=['Introitus','Oratio','Lectio','Graduale','Evangelium','Offertorium','Secreta','Communio','Postcommunio'];
export function mergeItalianProperDrafts(base,extensions,ledger){
 if(ledger?.schema!=='AO_IT_PROPER_RECOVERY_LEDGER_V1'||ledger.productionApproved!==false)throw Error('LEDGER');
 const identities=new Map(ledger.records.map(r=>[r.id,r]));
 const map=new Map();
 for(const pack of [base,...extensions]){
  if(pack?.schema!=='AO_IT_PROPER_EDITORIAL_V1'||pack.locale!=='it'||pack.canonicalBlob!==ledger.canonicalBlob||pack.productionApproved!==false||pack.readerLaunchAllowed!==false)throw Error('PACKAGE');
  for(const f of pack.formularies){
   const owner=identities.get(f.id);
   if(!owner||owner.path!==f.path||owner.latinBlob!==f.sourceBlob||f.productionApproved!==false)throw Error('OWNER:'+f.id);
   const prev=map.get(f.id);
   if(prev&&f.scope!=='SUPPLEMENT_ONLY')throw Error('DUPLICATE_FORM');
   if(!prev&&f.scope==='SUPPLEMENT_ONLY')throw Error('ORPHAN_SUPPLEMENT');
   const sections=new Map((prev?.sections??[]).map(s=>[s.key,s]));
   for(const s of f.sections){
    if(sections.has(s.key)||s.source.path!==f.path||s.source.blob!==f.sourceBlob||s.source.key!==s.key||s.status!=='PROVISIONAL_EDITORIAL'||!Array.isArray(s.it)||!s.it.length||s.it.some(x=>typeof x!=='string'||!x.trim()||/[<>]/.test(x)))throw Error('SECTION:'+f.id+':'+s.key);
    const archived=!!s.redirect?.ref||s.redirect?.path?.startsWith('obsolete/');
    sections.set(s.key,{...s,canonicalUse:archived?'ARCHIVAL_AUTHORIZATION_PENDING':'RESOLVED_SLOT_EQUIVALENCE_PENDING'});
   }
   const held=[...(prev?.held??[]),...(f.held??[])].filter(h=>!sections.has(h.key));
   map.set(f.id,{...prev,...f,sections:[...sections.values()],held,scope:'CUMULATIVE_REVIEW',productionApproved:false});
  }
 }
 const formularies=[...map.values()];
 const rows=ledger.dates.map(d=>({...d,allPrimaryNineSectionDrafts:d.primary.every(id=>{const f=map.get(id);return f&&required.every(k=>f.sections.some(s=>s.key===k))}),allSecondaryThreePrayerDrafts:d.secondary.every(id=>{const f=map.get(id);return f&&['Oratio','Secreta','Postcommunio'].every(k=>f.sections.some(s=>s.key===k))}),readerLaunchAllowed:false}));
 return {schema:'AO_IT_PROPER_EDITORIAL_V1',locale:'it',productionApproved:false,readerLaunchAllowed:false,canonicalBlob:ledger.canonicalBlob,formularies,dates:rows,summary:{formularies:formularies.length,sections:formularies.reduce((n,f)=>n+f.sections.length,0),archivalSections:formularies.flatMap(f=>f.sections).filter(s=>s.canonicalUse==='ARCHIVAL_AUTHORIZATION_PENDING').length,allPrimaryNineSectionDraftDates:rows.filter(d=>d.allPrimaryNineSectionDrafts).length,allPrimaryAndSecondaryDraftDates:rows.filter(d=>d.allPrimaryNineSectionDrafts&&d.allSecondaryThreePrayerDrafts).length,readerReady:0}};
}
export function createItalianSourceReviewIndex(pack){
 const by=new Map(pack.formularies.flatMap(f=>f.sections.map(s=>[JSON.stringify([f.id,s.key]),{f,s}])));
 return (req,ctx)=>{
  if(ctx?.preview!==true||ctx.language!=='it'||ctx.production!==false||ctx.canonicalBlob!==pack.canonicalBlob)return null;
  const hit=by.get(JSON.stringify([req?.id,req?.key]));if(!hit)return null;
  const {f,s}=hit,w=s.redirect??s.source;
  if(f.path!==req.path||f.sourceBlob!==req.blob||w.path!==req.resolvedPath||w.blob!==req.resolvedBlob||(w.ref??null)!==(req.resolvedRef??null)||!same(s.latinLines,req.latinLines)||!same(s.referenceLines,req.referenceLines)||!same(s.directives,req.directives))return null;
  if(s.canonicalUse==='ARCHIVAL_AUTHORIZATION_PENDING'&&ctx.archivalWitnessPreview!==true)return null;
  return Object.freeze({id:f.id,key:s.key,italian:s.it.slice(),canonicalUse:s.canonicalUse,productionApproved:false,readerLaunchAllowed:false});
 };
}
