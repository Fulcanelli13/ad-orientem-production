// Review-only translation projection. No calendar selection, source resolution or production authorisation.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const validText=x=>typeof x==='string'&&x.trim().length>0&&!/[<>\x00-\x08\x0b\x0c\x0e-\x1f]/.test(x);
const explicit=c=>c?.preview===true&&c.language==='it'&&c.production===false;
export function createItalianProperReview({propers,prefaces,canonicalBlob}){
 if(propers?.schema!=='AO_IT_PROPER_EDITORIAL_V1'||prefaces?.schema!=='AO_IT_PREFACE_EDITORIAL_V1'||propers.locale!=='it'||prefaces.locale!=='it'||propers.productionApproved!==false||prefaces.productionApproved!==false||propers.readerLaunchAllowed!==false||propers.canonicalBlob!==canonicalBlob)throw Error('INVALID_REVIEW_PACKAGE');
 const forms=new Map(propers.formularies.map(f=>[f.id,f]));
 if(forms.size!==propers.formularies.length||propers.formularies.some(f=>f.productionApproved!==false||new Set(f.sections.map(s=>s.key)).size!==f.sections.length))throw Error('INVALID_FORMULARIES');
 function proper(req,context){
  if(!explicit(context)||context.canonicalBlob!==canonicalBlob)return null;
  const f=forms.get(req?.celebrationId);if(!f||req.sourcePath!==f.path||req.sourceBlob!==f.sourceBlob)return null;
  const s=f.sections.find(x=>x.key===req.section);if(!s||s.status!=='PROVISIONAL_EDITORIAL'||!s.it.every(validText))return null;
  const w=s.redirect??s.source;
  if(req.resolvedPath!==w.path||req.resolvedBlob!==w.blob||!same(req.latinLines,s.latinLines)||!same(req.directives,s.directives)||!same(req.referenceLines,s.referenceLines))return null;
  return Object.freeze({celebrationId:f.id,section:s.key,latinLines:Object.freeze([...s.latinLines]),it:Object.freeze([...s.it]),directives:Object.freeze([...s.directives]),language:'it',status:'PROVISIONAL_EDITORIAL',readerLaunchAllowed:false,productionApproved:false});
 }
 function preface(req,context){
  if(!explicit(context)||context.canonicalBlob!==canonicalBlob||req?.sourceBlob!==prefaces.source.blob||req?.sourcePath!==prefaces.source.path)return null;
  const r=prefaces.rows.find(x=>x.category===req.category&&x.key===req.key);
  if(!r||r.selectionPolicy!=='REQUIRES_ALREADY_RESOLVED_CANONICAL_PREFACE'||req.canonicalSelectionVerified!==true||!same(r.sourceLines,req.sourceLines)||!validText(r.it))return null;
  return Object.freeze({category:r.category,it:r.it,language:'it',status:'PROVISIONAL_EDITORIAL',readerLaunchAllowed:false,productionApproved:false});
 }
 return Object.freeze({proper,preface,productionApproved:false,readerLaunchAllowed:false});
}
