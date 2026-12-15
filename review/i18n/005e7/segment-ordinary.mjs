// Shared Ordinary source segmentation, review only.
const PINS={Ordo:"650a580717a7eea84b66d152a7324acb3ed58e68",Prayers:"3809acbf1dfc81df9b73ae9eb06083a8e6e1eead",Communio:"c81b34b3d195264c8183fbda47d94da0bac33147"};
const cue=n=>"AO.SM.C"+String(n).padStart(4,"0"),block=n=>"AO.SM.B"+String(n).padStart(3,"0");
export function segmentOrdinary(plan,witnesses){
 const index=new Map();for(const w of witnesses){const key=w.path.split("/").at(-1).replace(".txt","");if(w.locale!=="es"||w.path!=="Ordo/"+key+".txt"||w.blobSha!==PINS[key]||w.status!=="REVIEW_ONLY"||index.has(key))throw Error("BAD_WITNESS");index.set(key,w)}
 const seen=new Set(),spans=[];
 for(const [b,file,start,end,removals,parts] of plan){
  const w=index.get(file);if(!w)throw Error("MISSING_WITNESS");
  const lines=w.content.split(/\r?\n/);if(!Number.isInteger(start)||start<1||end<start||end>lines.length)throw Error("BAD_RANGE");
  const raw=lines.slice(start-1,end).join("\n");
  let normalized=lines.slice(start-1,end).map(x=>x.trim().replace(/^[vVrRsSmM]\.\s*/,"")).join(" ");
  for(const phrase of removals){if(normalized.split(phrase).length!==2)throw Error("REMOVAL_NOT_UNIQUE:"+b+":"+phrase);normalized=normalized.replace(phrase," ");}
  normalized=normalized.replace(/\s+/g," ").trim();
  if(/[()<>~]|\bwait\d+\b|^[@$&!]/.test(normalized))throw Error("UNRESOLVED_MARKUP:"+b);
  let from=0;const offsets=parts.map(([ids,marker])=>{
   const offset=normalized.indexOf(marker,from);if(offset<0)throw Error("MISSING_MARKER:"+b+":"+marker);from=offset+marker.length;
   for(const n of ids){if(seen.has(n))throw Error("DUPLICATE_CUE");seen.add(n);}
   return offset;
  });
  if(offsets[0]!==0)throw Error("UNMAPPED_PREFIX:"+b);
  const rows=parts.map(([ids,marker,issue],i)=>({cueIds:ids.map(cue),start:offsets[i],end:offsets[i+1]??normalized.length,text:normalized.slice(offsets[i],offsets[i+1]??normalized.length).trim(),status:ids.length>1?"HELD_GROUP":issue?"HELD_TEXTUAL":"SEGMENT_CANDIDATE",issue:issue??null,runtimeAllowed:false}));
  if(rows.some(x=>!x.text)||rows.map(x=>normalized.slice(x.start,x.end)).join("")!==normalized)throw Error("LOSSY");
  spans.push({block:block(b),source:{path:w.path,blobSha:w.blobSha,start,end,raw},removed:removals,normalized,rows,runtimeAllowed:false});
 }
 return {schema:"AO_ES_ORDINARY_SEGMENTS_V2",productionApproved:false,spans,summary:{sourceSpans:spans.length,blocks:new Set(spans.map(s=>s.block)).size,coveredCues:seen.size,candidateCues:spans.flatMap(s=>s.rows).filter(r=>r.status==="SEGMENT_CANDIDATE").length,heldCues:spans.flatMap(s=>s.rows).filter(r=>r.status!=="SEGMENT_CANDIDATE").reduce((n,r)=>n+r.cueIds.length,0),approved:0}};
}
