// Review-only candidate compiler. No runtime authorization or ritual import.
const cuePattern=/^AO\.SM\.C\d{4}$/;
const role=/^(?:[PSMDRV]\.\s*|v\.\s*)/;
export function normalizeWitnessLines(lines){
  if(!Array.isArray(lines)||!lines.length||lines.some(x=>typeof x!=="string"))return null;
  const parts=[];
  for(const raw of lines){
    const t=raw.trim();
    if(!t)continue;
    // Reject, rather than silently remove, inline rubrics and unexpanded source instructions.
    if(/^[!#_$&@\[]|[<>\[\](){}]|\bwait\d+\b|[\u0000-\u001f]/i.test(t))return null;
    const value=t.replace(role,"").replace(/\s*~\s*$/,"").trim();
    if(!value||/[~]/.test(value))return null;
    parts.push(value);
  }
  return parts.length?parts.join(" "):null;
}
const stripped=t=>typeof t==="string"?t.replace(/^[SM]\.\s*/,""):t;
export function buildPTReviewCandidates(doc,sung,low){
  if(doc?.schema!=="AO_PT_SUNG_CUE_CANDIDATES_V1"||doc.productionApproved!==false||!Array.isArray(doc.rows))throw Error("INVALID_REVIEW_SOURCE");
  if(sung?.form!=="SUNG"||low?.form!=="LOW")throw Error("INVALID_CORPUS_FORM");
  const units=corpus=>corpus.blocks.flatMap(b=>b.units??[]);
  const su=units(sung),lo=units(low),byCue=new Map(su.map(u=>[u.cue_id,u])),seen=new Set();
  const rows=[],lowRows=[],byRow=new Map();
  for(const row of doc.rows){
    if(row.runtimeAllowed!==false||!Array.isArray(row.cueIds)||!row.cueIds.length)throw Error("INVALID_ROW");
    for(const id of row.cueIds){
      if(!byCue.has(id)||seen.has(id))throw Error("UNKNOWN_OR_DUPLICATE_CUE:"+id);
      seen.add(id);byRow.set(id,row);
    }
    if(row.status!=="DIRECT_CANDIDATE"||row.cueIds.length!==1)continue;
    const id=row.cueIds[0],u=byCue.get(id);
    if(!cuePattern.test(id)||!u.latin||u.proper_slot||u.clock==="PRIEST_ACTION"||/^\[/.test(u.latin))throw Error("NON_TEXT_CANDIDATE:"+id);
    const text=normalizeWitnessLines(row.rawWitnessLines);
    rows.push({id,text,status:text?"PROVISIONAL_EXACT_WITNESS":"HELD_MARKUP",source:row.source,runtimeAllowed:false});
  }
  if(seen.size!==byCue.size)throw Error("INCOMPLETE_INVENTORY");
  const candidates=new Map(rows.map(r=>[r.id,r]));
  for(const u of lo){
    const s=byCue.get(u.cue_id),r=byRow.get(u.cue_id);
    if(!s||!r)throw Error("LOW_CUE_UNMAPPED:"+u.cue_id);
    const sameText=u.latin===s.latin;
    const sameWithoutRole=stripped(u.latin)===stripped(s.latin);
    const sameSlot=u.proper_slot===s.proper_slot;
    const classification=!sameSlot||!sameWithoutRole?"FORM_TEXT_REVIEW":sameText?"EXACT_LATIN_IDENTITY":"ROLE_PREFIX_DIFFERENCE";
    const candidate=candidates.get(u.cue_id);
    lowRows.push({id:u.cue_id,classification,sungStatus:r.status,hasCleanCandidate:!!candidate?.text&&classification!=="FORM_TEXT_REVIEW",runtimeAllowed:false});
  }
  return {schema:"AO_PT_ORDINARY_CANDIDATE_PROJECTION_V1",productionApproved:false,status:"REVIEW_ONLY",language:"pt",rows,lowRows};
}
