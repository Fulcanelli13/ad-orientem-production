import { createResolver, normalize } from "../007j10/review-resolver.mjs";
function createCorpusResolver(core, proper, ceremonialShards) {
 const base=createResolver(core,proper);
 const index=new Map();
 for(const shard of ceremonialShards) for(const r of shard.rows){
  const key=JSON.stringify([r.path,r.blob,r.pointer]);
  const list=index.get(key)??[];list.push(r);index.set(key,list);
 }
 const fallback=(q,status)=>({status,displayLanguage:"la",text:typeof q.latin==="string"?q.latin:"",authoritative:false,canOpenLiveSession:false,canRenderAsReading:false});
 return Object.freeze({resolve(q){
  if(!q||typeof q!=="object")throw Error("request required");
  if(q.domain!=="CEREMONIAL")return base.resolve(q);
  if(q.mode!=="review")return fallback(q,"PRODUCTION_BLOCKED");
  if(!normalize(q.latin))return fallback(q,"LATIN_REQUIRED");
  if(!q.path||!q.blob||!q.pointer||!q.kind||!Object.hasOwn(q,"role"))return fallback(q,"EXPLICIT_BINDING_REQUIRED");
  const rows=(index.get(JSON.stringify([q.path,q.blob,q.pointer]))??[]).filter(r=>r.kind===q.kind&&r.role===q.role&&normalize(r.latin)===normalize(q.latin));
  if(rows.length!==1)return fallback(q,rows.length?"AMBIGUOUS":"NO_EXACT_MATCH");
  const r=rows[0];
  if(r.status==="HELD"||r.holds?.length||!r.pt)return fallback(q,"EDITORIAL_HOLD");
  return {status:r.status,displayLanguage:"pt",text:r.pt,authoritative:false,canOpenLiveSession:false,canRenderAsReading:false,reviewPreviewOnly:true};
 }});
}
export { createCorpusResolver };
