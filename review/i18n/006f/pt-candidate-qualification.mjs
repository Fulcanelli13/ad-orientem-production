// Review-only replay: pass locally acquired, hash-verified canonical and upstream files.
// No network access, package installation, or production activation.
import {buildPTReviewCandidates,normalizeWitnessLines} from "./pt-candidate-compiler.mjs";
export function qualifyPortugueseCandidates({map,sung,low,rawByKey,projection,segments,combined}){
  let passed=0;const failures=[];
  const check=(v,k)=>v?passed++:failures.push(k);
  const lines=Object.fromEntries(Object.entries(rawByKey).map(([k,v])=>[k,v.split(/\r?\n/)]));
  for(const row of map.rows){
    if(row.source){const {key,startLine,endLine}=row.source;
      check(JSON.stringify(row.rawWitnessLines)===JSON.stringify(lines[key].slice(startLine-1,endLine)),"raw witness "+row.cueIds[0]);}
    check(row.runtimeAllowed===false,"held "+row.cueIds[0]);
  }
  const rebuilt=buildPTReviewCandidates(map,sung,low);
  check(JSON.stringify(rebuilt.rows)===JSON.stringify(projection.rows),"replay direct candidates");
  check(JSON.stringify(rebuilt.lowRows)===JSON.stringify(projection.lowRows),"replay Low compatibility");
  for(const r of rebuilt.rows){
    check(r.runtimeAllowed===false,"candidate held "+r.id);
    check(r.text===normalizeWitnessLines(map.rows.find(x=>x.cueIds.includes(r.id)).rawWitnessLines),"normalize "+r.id);
  }
  for(const r of rebuilt.lowRows){
    check(r.runtimeAllowed===false,"low held "+r.id);
    check(r.classification!=="FORM_TEXT_REVIEW","low identity "+r.id);
  }
  for(const bad of [["!rubric"],["v. a (gesture)"],["v. wait5"],["&macro"],["v. <b>"],["v. x ~ y"],["v. [heading]"],["v. x\u0001"]])
    check(normalizeWitnessLines(bad)===null,"reject "+bad[0]);
  const clean=new Map(rebuilt.rows.filter(r=>r.text).map(r=>[r.id,r.text]));
  const seen=new Set(),occupied=new Set(),owners=new Map(map.rows.flatMap(r=>r.cueIds.map(id=>[id,r])));
  for(const r of segments.rows){
    check(!seen.has(r.id),"unique "+r.id);seen.add(r.id);
    check(!clean.has(r.id),"no overwrite "+r.id);
    check(r.runtimeAllowed===false,"segment held "+r.id);
    const owner=owners.get(r.id);
    check(owner?.source?.key==="ordinary","owner "+r.id);
    check(r.text===r.fragments.map(f=>f.text).join(" "),"join "+r.id);
    check(!/[<>\[\]{}()]|\bwait\d+\b/.test(r.text),"no markup "+r.id);
    for(const f of r.fragments){
      check(lines.ordinary[f.line-1].slice(f.startColumn-1,f.endColumn)===f.text,"exact fragment "+r.id);
      check(f.line>=owner?.source?.startLine&&f.line<=owner?.source?.endLine,"bounds "+r.id);
      for(let n=f.startColumn;n<=f.endColumn;n++){const k=f.line+":"+n;check(!occupied.has(k),"overlap "+k);occupied.add(k);}
    }
    clean.set(r.id,r.text);
  }
  check(combined.productionApproved===false&&combined.status==="REVIEW_ONLY","combined release hold");
  check(Object.keys(combined.byCue).length===clean.size,"combined count");
  for(const [id,t] of clean){
    const r=combined.byCue[id];check(r?.text===t&&r.runtimeAllowed===false&&r.status==="PROVISIONAL","combined "+id);
  }
  return {passed,total:passed+failures.length,failures};
}
