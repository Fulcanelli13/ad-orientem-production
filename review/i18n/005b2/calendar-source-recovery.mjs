// AO-I18N-005B2: deterministic source planning; no canonical or reader mutations.
const own=(o,k)=>Object.hasOwn(o,k);
const shaOK=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
export const TREE_PINS=Object.freeze({es:"3c854c95df80b3b28d650a790d369929ffa32a09",pt:"08e72575f015e49984c0335046d60e23b2d214f4",it:"dab70cb59f4ca9542cb7cdd138b5c4ec04ec9fa4",de:"3d5abe8402a0b6e5172d1f88fc48096be887a223",pl:"aa9bba1c4f661ea27c0a003591f91d2b9773c655"});
export function decodeCalendar(doc){
 if(doc?.schema!=="AO_CANONICAL_CALENDAR_IDENTITY_V1"||!Array.isArray(doc.ids)||new Set(doc.ids).size!==doc.ids.length||!Array.isArray(doc.range)||doc.range.length!==2||typeof doc.rows!=="string")throw Error("INVALID_CALENDAR");
 const start=Date.parse(doc.range[0]+"T00:00:00Z"),end=Date.parse(doc.range[1]+"T00:00:00Z");
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<start)throw Error("INVALID_RANGE");
 const raw=doc.rows.trim().split(/\s+/);
 if(raw.length!==(end-start)/86400000+1)throw Error("RANGE_COUNT_MISMATCH");
 const rows=raw.map((row,i)=>{
   const parts=row.split("/");
   if(parts.length>2||parts.some(p=>!(/^(?:[0-9a-z]{2})+$/.test(p))))throw Error("INVALID_ROW:"+i);
   const groups=parts.map(p=>p.match(/.{2}/g).map(code=>{
     const index=parseInt(code,36);
     if(index>=doc.ids.length||typeof doc.ids[index]!=="string")throw Error("UNKNOWN_ID:"+code);
     return doc.ids[index];
   }));
   return {date:new Date(start+i*86400000).toISOString().slice(0,10),primary:groups[0],secondary:groups[1]??[]};
 });
 return rows;
}
export function candidatePath(id){
 if(typeof id!=="string")return null;
 const m=/^(tempora|sancti|commune):([A-Za-z0-9-]+):[1-4]:[a-z]+$/.exec(id);
 if(m)return {path:({tempora:"Tempora",sancti:"Sancti",commune:"Commune"}[m[1]])+"/"+m[2]+".txt",mapping:"DIRECT_ID"};
 const explicit=/^commemoration:[^:|]+:[1-4]:[a-z]+\|(Sancti\/[A-Za-z0-9-]+)$/.exec(id);
 if(explicit)return {path:explicit[1]+".txt",mapping:"EXPLICIT_CANONICAL_PATH"};
 // Generic feria and inseparable identities are intentionally not inferred.
 return null;
}
export function extractHeading(text){
 if(typeof text!=="string")return {status:"INVALID_BLOB",heading:null};
 const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/);
 const matches=lines.flatMap((line,i)=>line.trim()==="[Officium]"?[i]:[]);
 if(matches.length!==1)return {status:matches.length?"AMBIGUOUS_OFFICIUM":"NO_OFFICIUM",heading:null};
 const section=[];
 for(let i=matches[0]+1;i<lines.length;i++){
   const line=lines[i].trim();
   if(/^\[.*\]$/.test(line))break;
   if(line)section.push(line);
 }
 if(section.length!==1)return {status:"COMPLEX_OFFICIUM",heading:null};
 const heading=section[0];
 if(heading.length>350||/^[@!#$&]/.test(heading)||/[<>\x00-\x1f]/.test(heading))return {status:"HELD_DIRECTIVE_OR_MARKUP",heading:null};
 return {status:"HEADING_CANDIDATE",heading};
}
export function buildPlan(doc,tree,locale,witnesses=[]){
 if(!own(TREE_PINS,locale)||tree?.sha!==TREE_PINS[locale]||tree.truncated!==false||!Array.isArray(tree.tree))throw Error("INVALID_TREE_PIN");
 const blobs=new Map();
 for(const x of tree.tree){
   if(x.type!=="blob")continue;
   if(typeof x.path!=="string"||!shaOK(x.sha)||blobs.has(x.path))throw Error("INVALID_TREE_ENTRY");
   blobs.set(x.path,x.sha);
 }
 const rows=decodeCalendar(doc),observed=new Map();
 for(const w of witnesses){
   if(!w||!shaOK(w.blobSha)||blobs.get(w.path)!==w.blobSha||observed.has(w.path))throw Error("UNPINNED_OR_DUPLICATE_WITNESS");
   observed.set(w.path,{...extractHeading(w.content),blobSha:w.blobSha});
 }
 const identities=doc.ids.map(id=>{
   const mapping=candidatePath(id);
   if(!mapping)return {id,status:"MAPPING_REVIEW",path:null,blobSha:null,heading:null};
   const {path}=mapping,blobSha=blobs.get(path)??null;
   const witness=observed.get(path);
   return {id,...mapping,blobSha,status:!blobSha?"PATH_ABSENT":witness?.status??"PATH_PRESENT_NOT_READ",heading:witness?.heading??null};
 });
 const byId=new Map(identities.map(x=>[x.id,x]));
 const statusCount={};
 for(const x of identities)statusCount[x.status]=(statusCount[x.status]??0)+1;
 const exactPath=x=>!!byId.get(x)?.blobSha;
 const heading=x=>byId.get(x)?.status==="HEADING_CANDIDATE";
 const dateRows=rows.map(row=>({...row,primaryPathsPresent:row.primary.every(exactPath),allPathsPresent:[...row.primary,...row.secondary].every(exactPath),primaryHeadingsRead:row.primary.every(heading),allHeadingsRead:[...row.primary,...row.secondary].every(heading)}));
 return {schema:"AO_CALENDAR_SOURCE_PLAN_V1",locale,treeSha:tree.sha,status:"RESEARCH_ONLY",productionApproved:false,identities,dateRows,summary:{dates:rows.length,identities:identities.length,uniqueMatchedPaths:new Set(identities.filter(x=>x.blobSha).map(x=>x.path)).size,uniqueWitnesses:observed.size,identityStatus:statusCount,primaryPathsPresent:dateRows.filter(r=>r.primaryPathsPresent).length,allPathsPresent:dateRows.filter(r=>r.allPathsPresent).length,primaryHeadingsRead:dateRows.filter(r=>r.primaryHeadingsRead).length,allHeadingsRead:dateRows.filter(r=>r.allHeadingsRead).length}};
}
