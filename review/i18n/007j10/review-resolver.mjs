const normalize=s=>typeof s==="string"?s.normalize("NFC").trim().replace(/\s+/gu," "):"";
function createResolver(core,proper){
 const fallback=(q,reason)=>({status:reason,displayLanguage:"la",text:typeof q.latin==="string"?q.latin:"",authoritative:false,canOpenLiveSession:false,canRenderAsReading:false});
 function resolve(q){
  if(!q||typeof q!=="object")throw Error("request required");
  if(q.mode!=="review")return fallback(q,"PRODUCTION_BLOCKED");
  if(!normalize(q.latin))return fallback(q,"LATIN_REQUIRED");
  let matches=[];
  if(q.domain==="PROPER"){
   if(!q.sourcePath||!q.sourceBlob||!q.pointer||!q.formulary||!q.section||!q.scope)return fallback(q,"EXPLICIT_BINDING_REQUIRED");
   matches=proper.rows.filter(r=>normalize(r.latin)===normalize(q.latin)&&r.bindings.some(b=>["sourcePath","sourceBlob","pointer","formulary","section","scope"].every(k=>b[k]===q[k])));
  }else{
   if(!q.domain||!q.context||!q.id)return fallback(q,"EXPLICIT_BINDING_REQUIRED");
   matches=core.rows.filter(r=>r.domain===q.domain&&r.context===q.context&&r.id===q.id&&normalize(r.latin)===normalize(q.latin));
  }
  if(matches.length!==1)return fallback(q,matches.length?"AMBIGUOUS":"NO_EXACT_MATCH");
  const r=matches[0];
  if(r.status.endsWith("HELD")||!r.pt||r.holds?.length)return fallback(q,"EDITORIAL_HOLD");
  return {status:r.status,displayLanguage:"pt",text:r.pt,authoritative:false,canOpenLiveSession:false,canRenderAsReading:false,reviewPreviewOnly:true};
 }
 return Object.freeze({resolve});
}

export { createResolver, normalize };
