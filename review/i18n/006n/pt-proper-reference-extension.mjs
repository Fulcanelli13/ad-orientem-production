// Bounded, source-preserving reference resolution for the selected Portuguese fixtures.
// Only exact, section-only referrals known in the pinned witnesses are allowed.
import {composePTProperReview} from "./pt-proper-composer-v2.mjs";
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const sections=raw=>{
 const out=[];let h=null;
 for(const [i,line] of raw.split(/\r?\n/).entries()){
  const m=line.match(/^\[([^\]]+)\](.*)$/);
  if(m){h={key:m[1],condition:m[2].trim(),header:{line:i+1,raw:line},body:[]};out.push(h);}
  else if(h)h.body.push({line:i+1,raw:line});
  else out.push({key:null,condition:"",header:null,body:[{line:i+1,raw:line}]});
 }
 return out;
};
function allowed(path,key,targetPath,targetKey){
 if(key!==targetKey)return false;
 if(path==="Sancti/12-25m3.txt"&&targetPath==="Sancti/01-01.txt")return ["Introitus","Communio"].includes(key);
 if(/^Tempora\/Pasc0-[1-6]\.txt$/.test(path)&&targetPath==="Tempora/Pasc0-0.txt")return key==="Sequentia";
 if(/^Tempora\/Pasc7-[1-6]\.txt$/.test(path)&&targetPath==="Tempora/Pasc7-0.txt"){
   return key==="Sequentia"||path==="Tempora/Pasc7-4.txt"&&["Introitus","Oratio","Graduale","Offertorium","Secreta","Communio","Postcommunio"].includes(key);
 }
 return false;
}
export function extendPTProperBundle(base,extensions){
 if(base?.schema!=="AO_PT_PROPER_SOURCE_BUNDLE_V1"||base.productionApproved!==false||!Array.isArray(extensions))throw Error("INVALID_BASE");
 const sources={...base.sources},paths=new Set(Object.values(sources).map(s=>s.path));
 for(const ext of extensions){
  if(ext?.schema!=="AO_PT_PROPER_SOURCE_EXTENSION_V1"||ext.productionApproved!==false||ext.upstream?.repo!==base.upstream?.repo||ext.upstream?.ref!==base.upstream?.ref)throw Error("EXTENSION_PIN_MISMATCH");
  for(const [id,s] of Object.entries(ext.sources)){
   if(own(sources,id)||paths.has(s.path)||typeof s.raw!=="string"||!/^([A-Za-z0-9-]+\/)+[A-Za-z0-9-]+\.txt$/.test(s.path)||!(/^[a-f0-9]{40}$/.test(s.blob)))throw Error("DUPLICATE_OR_INVALID_SOURCE");
   sources[id]=s;paths.add(s.path);
  }
 }
 return {...base,sources};
}
export function composeExtendedPTProper(bundle,id,policy){
 if(!own(bundle.sources,id))throw Error("UNKNOWN_IDENTITY");
 const source=bundle.sources[id],byPath=new Map(Object.values(bundle.sources).map(s=>[s.path,s]));
 const parsed=sections(source.raw),virtual=[],origins=[],referenceTrace=[],unresolved=[];
 const append=(line,owner,via=null)=>{
  virtual.push(line.raw);origins.push({path:owner.path,blob:owner.blob,line:line.line,raw:line.raw,via});
 };
 for(const s of parsed){
  if(s.header)append(s.header,source);
  const meaningful=s.body.filter(x=>x.raw.trim());
  const candidate=meaningful.length===1?meaningful[0]:null;
  const m=candidate?.raw.trim().match(/^@((?:Tempora|Sancti)\/[A-Za-z0-9-]+)(?::([A-Za-z0-9]+))?$/);
  if(!m||!s.key||s.condition){
   for(const l of s.body)append(l,source);continue;
  }
  const targetPath=m[1]+".txt",targetKey=m[2]??s.key,target=byPath.get(targetPath);
  const hits=target?sections(target.raw).filter(x=>x.key===targetKey):[];
  if(!allowed(source.path,s.key,targetPath,targetKey)||hits.length!==1||hits[0]?.condition||!hits[0]?.body.some(x=>x.raw.trim()&&!/^[@$&#!_]/.test(x.raw.trim()))||hits[0]?.body.some(x=>/^\s*@/.test(x.raw))){
   unresolved.push({sourcePath:source.path,section:s.key,line:candidate.line,token:candidate.raw,reason:"REFERENCE_NOT_WHITELISTED_OR_TARGET_UNRESOLVED"});
   for(const l of s.body)append(l,source);continue;
  }
  const via={path:source.path,blob:source.blob,line:candidate.line,token:candidate.raw,section:s.key,targetPath,targetKey,targetBlob:target.blob};
  referenceTrace.push(via);
  for(const l of hits[0].body)append(l,target,via);
 }
 const virtualBundle={...bundle,sources:{...bundle.sources,[id]:{...source,raw:virtual.join("\n")}}};
 const result=composePTProperReview(virtualBundle,id,policy);
 const annotate=r=>{
  if(r.source==="proper"){
    const origin=origins[r.line-1];
    if(!origin||origin.raw!==r.raw)throw Error("SOURCE_ORIGIN_MISMATCH");
    return {...r,sourcePath:origin.path,sourceBlob:origin.blob,sourceLine:origin.line,referenceVia:origin.via,...(r.expanded?{expanded:r.expanded.map(annotate)}:{})};
  }
  const owner=bundle.common[r.source];
  if(!owner||owner.raw.split(/\r?\n/)[r.line-1]!==r.raw)throw Error("COMMON_ORIGIN_MISMATCH");
  return {...r,sourcePath:owner.path,sourceBlob:owner.blob,sourceLine:r.line,...(r.expanded?{expanded:r.expanded.map(annotate)}:{})};
 };
 const slots=Object.fromEntries(Object.entries(result.slots).map(([k,v])=>[k,{...v,rows:v.rows.map(annotate)}]));
 const specialSections=parsed.filter(x=>x.key&&(/^(?:Lectio|Graduale|Oratio)L\d+$/.test(x.key)||/^Commemoratio /.test(x.key)||["Prelude","Post Missam","Ultima Evangelium","Super populum","GradualeP","OffertoriumP","CommunioP","Tractus"].includes(x.key))).map(x=>({key:x.key,condition:x.condition,line:x.header.line}));
 const extraHolds=[];
 if(specialSections.some(x=>/^Commemoratio /.test(x.key)))extraHolds.push("COMMEMORATION_APPLICABILITY_AND_COMPOSITION_REQUIRED");
 if(specialSections.some(x=>/L\d+$/.test(x.key)))extraHolds.push("ADDITIONAL_LESSONS_AND_FORM_SELECTION_REQUIRED");
 if(specialSections.some(x=>!(/^Commemoratio /.test(x.key)||/L\d+$/.test(x.key))))extraHolds.push("SPECIAL_SECTION_SELECTION_REQUIRED");
 if(policy.prefaceKey==="Maria")extraHolds.push("MARIAN_PREFACE_FEAST_INTERPOLATION_REQUIRED");
 if(policy.prefaceKey==="Spiritu")extraHolds.push("PENTECOST_PREFACE_DAY_INSERTION_REVIEW");
 return {...result,slots,referenceTrace,unresolved,specialSections,releaseHolds:[...result.releaseHolds,...extraHolds],sourceOwner:"PINNED_WITNESS_PATH_AND_LINE",productionApproved:false,status:"REVIEW_ONLY"};
}
