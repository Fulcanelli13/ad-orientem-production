const norm=s=>typeof s==="string"?s.normalize("NFC").trim().replace(/\s+/gu," "):"";
const key=r=>JSON.stringify([r.path,r.blob,r.pointer]);
function createExpansionAdapter(exp,chants,intake,validateChantProof){
 const m=new Map(exp.macros.map(r=>[key(r),r])),s=new Map(exp.secrets.map(r=>[key(r),r])),i=new Map(exp.introits.map(r=>[key(r),r])),c=new Map(chants.rows.map(r=>[key(r),r])),f=new Map(intake.rows.filter(r=>r.slot==="PREFACE"&&/^Vere dignum\b/u.test(r.latin)).map(r=>[key(r),r]));
 const fail=status=>({status,pt:null,productionApproved:false,canRenderAsReading:false});
 const ok=pt=>({status:"PROVISIONAL",pt,productionApproved:false,canRenderAsReading:false});
 function resolve(q){
  if(q.authorization!=="review")return fail("PRODUCTION_BLOCKED");
  const k=key(q.binding??{}),p=q.paragraph;
  if(!p||!q.nativeRow||p.sourcePath!==q.nativeSourcePath||q.nativeRow.sourcePath!==q.nativeSourcePath)return fail("NATIVE_IDENTITY_MISMATCH");
  let r;
  if(q.slot==="SECRET_SET"){
   r=s.get(k);if(!r||r.sourcePath!==q.nativeSourcePath||q.scope!==r.scope||r.status!=="GROUP_CONTEXT_REQUIRED")return fail("SECRET_BINDING_HELD");
   if(!Array.isArray(q.nativeGroup)||!Number.isInteger(q.groupIndex)||q.groupIndex<0||q.groupIndex>=q.nativeGroup.length||q.nativeGroup[q.groupIndex]!==p||q.nativeRow.oneConclusion||q.nativeGroup.some(x=>x.kind!=="TEXT"||x.liturgicalGroup==="COLLECT_UNDER_ONE_CONCLUSION"))return fail("SECRET_GROUP_REQUIRED");
   const final=q.groupIndex===q.nativeGroup.length-1;
   if(r.preSplit&&!final)return fail("PRESPLIT_SECRET_NOT_FINAL");
   const raw=r.preSplit?r.lastLatin:r.fullLatin;
   if(norm(q.nativeRow.lat??q.nativeRow.la)!==norm(raw))return fail("NATIVE_LATIN_MISMATCH");
   if(!final)return norm(p.latin)===norm(r.fullLatin)?ok(r.fullPt):fail("SECRET_BOUNDARY_MISMATCH");
   if(!r.preSplit&&p.secretConclusionBoundary!=="AUDIBLE_PER_OMNIA_IN_CANONICAL_B041")return fail("SECRET_AUDIBLE_TAIL_UNVERIFIED");
   return norm(p.latin)===norm(r.lastLatin)?ok(r.lastPt):fail("SECRET_BOUNDARY_MISMATCH");
  }
  if(q.slot==="COLLECT_SET"||q.slot==="POSTCOMMUNION_SET"){
   r=m.get(k);if(!r||r.slot!==q.slot||r.sourcePath!==q.nativeSourcePath||r.scope!==q.scope||!r.expansion||q.nativeRow.oneConclusion)return fail("MACRO_BINDING_HELD");
   if(norm(q.nativeRow.lat??q.nativeRow.la)!==norm(r.expandedLatin))return fail("NATIVE_LATIN_MISMATCH");
   const la=r.expandedLatin.replace(/\s+Amen\.\s*$/u,"").trimEnd(),pt=r.pt.replace(/\s+Ámen\.\s*$/u,"").trimEnd();
   return norm(p.latin)===norm(la)?ok(pt):fail("NATIVE_PARAGRAPH_BOUNDARY_MISMATCH");
  }
  if(q.slot==="INTROIT"){
   r=i.get(k);if(!r||r.sourcePath!==q.nativeSourcePath||q.scope!=="PRINCIPAL"||!r.expandedLatin)return fail("INTROIT_BINDING_HELD");
   return norm(q.nativeRow.lat??q.nativeRow.la)===norm(r.expandedLatin)&&norm(p.latin)===norm(r.expandedLatin)?ok(r.pt):fail("NATIVE_LATIN_MISMATCH");
  }
  if(q.slot==="PREFACE"){
   r=f.get(k);if(!r||r.formularySource!==q.nativeSourcePath||r.scope!==q.scope)return fail("PREFACE_BINDING_HELD");
   return norm(q.nativeRow.lat??q.nativeRow.la)===norm(r.latin)&&norm(p.latin)===norm(r.latin)?ok(r.pt):fail("NATIVE_LATIN_MISMATCH");
  }
  return fail("UNSUPPORTED_SLOT");
 }
 function chant(q){
  if(q.authorization!=="review")return fail("PRODUCTION_BLOCKED");
  const r=c.get(key(q.binding??{}));
  if(!r||r.status!=="CANDIDATE"||r.sourcePath!==q.proper?.sourcePath||r.parts.length!==2)return fail("CHANT_BINDING_HELD");
  let proof;try{proof=validateChantProof(q.proper);}catch{return fail("NATIVE_CHANT_PROOF_INVALID");}
  if(!proof||proof.length!==r.parts.length||!proof.every((p,n)=>p.kind===r.parts[n].kind&&norm(p.lat)===norm(r.parts[n].latin)&&(!r.parts[n].sourceRef||p.sourceRef===r.parts[n].sourceRef)))return fail("NATIVE_CHANT_PARITY_MISMATCH");
  if(!Number.isInteger(q.partIndex)||!proof[q.partIndex])return fail("CHANT_PART_REQUIRED");
  const p=proof[q.partIndex];if(q.paragraph?.latin!==p.lat||q.paragraph?.sourcePath!==r.sourcePath)return fail("NATIVE_PARAGRAPH_BOUNDARY_MISMATCH");
  return ok(r.parts[q.partIndex].pt);
 }
 return Object.freeze({resolve,chant});
}
export {createExpansionAdapter};
