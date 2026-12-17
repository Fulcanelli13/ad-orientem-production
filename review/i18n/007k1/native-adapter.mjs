const key=(form,blob,blockId,cueId,sort)=>JSON.stringify([form,blob,blockId,cueId,sort]);
const norm=s=>typeof s==="string"?s.normalize("NFC").trim().replace(/\s+/gu," "):"";
function createPortugueseNativeAdapter(base,extension){
 const map=new Map(base.rows.map(r=>[key(r.form,r.sourceBlob,r.blockId,r.cueId,r.sort),r]));
 if(map.size!==base.rows.length)throw Error("duplicate native bindings");
 const recovered=new Map(extension.recovered.map(r=>[key(r.form,r.sourceBlob,r.blockId,r.cueId,r.sort),r]));
 if(recovered.size!==extension.recovered.length)throw Error("duplicate recovered bindings");
 return Object.freeze({project(q){
  const u=q.unit;
  const output=(status,pt=null)=>({status,unit:u,translation:pt,displayPolicy:"NATIVE_RENDERER_OWNS_LANGUAGE_AND_ROLE",productionApproved:false,canRenderAsReading:false,reviewPreviewOnly:true});
  if(q.mode!=="review")return output("PRODUCTION_BLOCKED");
  const k=key(q.form,q.sourceBlob,q.blockId,u.cue_id,u.sort),r=map.get(k);
  if(!r||!norm(r.latin)||norm(r.latin)!==norm(u.latin)||r.type!==u.type||r.clock!==u.clock)return output(r&&r.status==="NON_TEXT"&&r.type===u.type&&r.clock===u.clock?"NON_TEXT":"NO_EXACT_BINDING");
  if(r.status==="REVIEW_CANDIDATE"&&r.pt)return output(r.status,r.pt);
  if(r.status==="NO_EXACT_MATCH"&&recovered.has(k)){
   const v=recovered.get(k);
   if(norm(v.latin)===norm(u.latin))return output(v.status,v.pt);
  }
  return output(r.status);
 }});
}
export { createPortugueseNativeAdapter };
