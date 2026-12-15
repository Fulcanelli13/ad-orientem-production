// Review projection only: preserve all canonical cue IDs and never schedule or render live.
export function buildOrdinaryReview(ledger,anchors,order){
 if(ledger?.productionApproved!==false||ledger.rows.length!==241||order.length!==241||new Set(order.map(x=>x[0])).size!==241)throw Error("BAD_REVIEW_INPUT");
 const map=new Map(ledger.rows.map(r=>[r.id,r])),am=new Map(anchors.rows.map(r=>[r.id,r])),allowed={AO_SM_C0005:["mereppulisti","merepulisti"],AO_SM_C0015:["coelum","caelum"]};
 const rows=order.map(([id,block])=>{
  const row=map.get(id);if(!row||row.runtimeAllowed!==false||(row.block&&row.block!==block))throw Error("BAD_DONOR_BINDING:"+id);
  const a=am.get(id),rule=allowed[id.replaceAll(".","_")];let status=row.status,orthographic=null;
  if(rule){
    if(row.status!=="HELD_TEXTUAL"||!a||a.runtimeAllowed!==false||a.expectedNormalizedLatin.split(rule[0]).length!==2||a.expectedNormalizedLatin.replace(rule[0],rule[1])!==a.observedNormalizedLatin)throw Error("ORTHOGRAPHIC_REVIEW_CHANGED:"+id);
    status="SOURCE_CANDIDATE";orthographic={from:rule[0],to:rule[1],note:"Exact documented Latin spelling equivalence; Spanish wording remains provisional."};
  }
  return {...row,block,status,orthographic,latinWitness:a?.sourceLatin??null,runtimeAllowed:false};
 });
 const byId=new Map(rows.map(r=>[r.id,r])),seen=new Set(),cards=[];
 for(const row of rows){
  if(seen.has(row.id))continue;
  const group=row.status==="HELD_GROUP"?row.group:[row.id];
  if(!Array.isArray(group)||!group.length||group[0]!==row.id)throw Error("GROUP_HEAD");
  const start=rows.indexOf(row),members=group.map(id=>byId.get(id));
  if(members.some((x,i)=>!x||x!==rows[start+i]||x.block!==row.block||x.status!==row.status||x.text!==row.text||seen.has(x.id)))throw Error("GROUP_BINDING");
  for(const id of group)seen.add(id);
  cards.push({cueIds:group,block:row.block,status:row.status,span:row.text??null,source:row.source,issue:row.issue??null,orthographic:row.orthographic,latinWitness:row.latinWitness,runtimeAllowed:false});
 }
 if(seen.size!==241)throw Error("INCOMPLETE_REVIEW");
 return {schema:"AO_ORDINARY_REVIEW_PROJECTION_V1",productionApproved:false,rows,cards,summary:{cues:rows.length,candidates:rows.filter(r=>r.status==="SOURCE_CANDIDATE").length,held:rows.filter(r=>r.status.startsWith("HELD")).length,dynamic:rows.filter(r=>r.status==="DYNAMIC_CANONICAL").length,displayCards:cards.length,groupCards:cards.filter(r=>r.cueIds.length>1).length,approved:0}};
}
