// Research-only phrase segmentation. No translated text is admitted to the reader.
export const SOURCE_PIN="650a580717a7eea84b66d152a7324acb3ed58e68";
export const PLAN=[
 {block:"AO.SM.B016",start:87,end:87,parts:[
 [[53,54],"Gloria a Dios en las alturas","HOLD_GROUP","Spanish word order does not match the separate Deo cue; no reordering."],
 [[55],"y en la tierra"],[[56],"Os adoramos."],[[57],"Os glorificamos."],[[58],"Os damos gracias"],[[59],"por vuestra grande gloria"],[[60],"Señor, Hijo Unigénito"],[[61],"Jesucristo."],[[62],"Señor Dios, Cordero"],[[63],"Vos que quitáis los pecados del mundo, compadeceos"],[[64],"recibid nuestra súplica"],[[65],"Vos que estáis sentado"],[[66],"Porque Vos solo sois Santo"],[[67],"Jesucristo."],[[68],"Con el Espíritu Santo"],[[69],"en la gloria de Dios Padre"]
 ]},
 {block:"AO.SM.B027",start:137,end:153,parts:[
 [[89],"Creo"],[[90],"en un solo Dios"],[[91],"Padre todopoderoso"],[[92],"Y en un solo Señor"],[[93],"Jesucristo,"],[[94],"Hijo Unigénito"],[[95],"El cual, por nosotros"],[[96],"Y por obra del Espíritu Santo"],[[97],"Fue crucificado también"],[[98],"Y ha de venir"],[[99],"Creo en el Espíritu Santo"],[[100],"Y que con el Padre"],[[101],"es juntamente adorado"],[[102],"y glorificado"],[[103],"Y creo en la Iglesia"],[[104,105],"Y la vida","HOLD_GROUP","Source cross mark falls within the latter phrase; keep exact source and donor gesture independent."]
 ],rubrics:["(Aquí se hace genuflexión)","(Se levantan)"]},
 {block:"AO.SM.B046",start:223,end:223,parts:[
 [[145],"Santo, Santo, Santo"],[[146],"Llenos están"],[[147],"Hosanna en las alturas."],[[148],"Bendito el que viene"],[[149],"Hosanna en las alturas."]
 ]},
 {block:"AO.SM.B054",start:265,end:265,parts:[
 [[182],"Por eso, Señor"],[[183],"a vuestra divina Majestad"],[[184],"una hostia"],[[185],"el Pan"]
 ]},
 {block:"AO.SM.B055",start:268,end:268,parts:[[[186],"Dignaos, Señor"]]},
 {block:"AO.SM.B059",start:279,end:279,parts:[
 [[199],"Por quien siempre"],[[200],"los + santificáis"]
 ]},
 {block:"AO.SM.B060",start:281,end:283,parts:[
 [[202],"Por + Él"],[[203],"a Vos, Dios Padre"],[[204],"sea toda honra y gloria"]
 ],rubricLines:[282],nonTextCues:[201,205]}
];
const cue=n=>"AO.SM.C"+String(n).padStart(4,"0");
export function buildSegments(witness){
 if(witness?.blobSha!==SOURCE_PIN||witness.locale!=="es"||witness.path!=="Ordo/Ordo.txt"||witness.status!=="REVIEW_ONLY"||typeof witness.content!=="string")throw Error("WRONG_WITNESS");
 const lines=witness.content.split(/\r?\n/),seen=new Set();
 const blocks=PLAN.map(p=>{
  const raw=lines.slice(p.start-1,p.end).join("\n");
  const removedRubricLines=(p.rubricLines??[]).map(n=>({line:n,raw:lines[n-1]}));
  if(removedRubricLines.some(x=>!x.raw.startsWith("!")))throw Error("RUBRIC_LINE_MISMATCH");
  let normalized=lines.slice(p.start-1,p.end).filter((_,i)=>!(p.rubricLines??[]).includes(p.start+i)).join(" ").replace(/^[vV]\.\s*/,"").replace(/~/g," ");
  for(const rubric of p.rubrics??[]){if(normalized.split(rubric).length!==2)throw Error("RUBRIC_MISMATCH");normalized=normalized.replace(rubric," ");}
  normalized=normalized.replace(/\s+/g," ").trim();
  let from=0;
  const offsets=p.parts.map(([ns,marker])=>{
    const offset=normalized.indexOf(marker,from);
    if(offset<0)throw Error(p.block+":MISSING_MARKER:"+marker);
    from=offset+marker.length;
    for(const n of ns){if(seen.has(n))throw Error("DUPLICATE_CUE");seen.add(n);}
    return offset;
  });
  if(offsets[0]!==0)throw Error("UNMAPPED_PREFIX:"+p.block);
  const rows=p.parts.map(([ns,marker,status,note],i)=>{
    const start=offsets[i],end=offsets[i+1]??normalized.length;
    return {cueIds:ns.map(cue),status:status??"SEGMENT_CANDIDATE",note:note??null,start,end,text:normalized.slice(start,end).trim(),runtimeAllowed:false};
  });
  if(rows.some(r=>!r.text||/[<>~]/.test(r.text)))throw Error("INVALID_TEXT");
  if(rows.map(r=>normalized.slice(r.start,r.end)).join("")!==normalized)throw Error("LOSSY_SEGMENTATION");
  return {block:p.block,source:{blobSha:witness.blobSha,start:p.start,end:p.end,raw},normalized,removedRubrics:p.rubrics??[],removedRubricLines,nonTextCues:(p.nonTextCues??[]).map(cue),rows,runtimeAllowed:false};
 });
 const all=blocks.flatMap(b=>b.rows);
 return {schema:"AO_ES_ORDINARY_SEGMENTS_V1",productionApproved:false,blocks,summary:{blocks:blocks.length,segments:all.length,singleCueCandidates:all.filter(x=>x.status==="SEGMENT_CANDIDATE").length,heldGroups:all.filter(x=>x.status==="HOLD_GROUP").length,heldCues:all.filter(x=>x.status==="HOLD_GROUP").reduce((n,x)=>n+x.cueIds.length,0),coveredTextCues:seen.size,approved:0}};
}
