export function buildGroupedReview(overlay,ledger,form,{mode="REVIEW"}={}){
 if(mode!=="REVIEW"||overlay.schema!=="AO_ES_E46F_ORDINARY_OVERLAY_V1"||ledger.schema!=="AO_ES_E46G_GROUPED_CANON_REVIEW_V1"||[overlay,ledger].some(x=>x.productionApproved!==false||x.runtimeAllowed!==false||x.releaseAuthorized!==false))throw Error("ES_REVIEW_GATE");
 const source=overlay.ordinary[form];if(!source)throw Error("ES_FORM_HELD");
 const edits=new Map(),groups=new Map(),membership=new Set();
 for(const e of [...ledger.drafts,...ledger.discrepancies]){
  if(edits.has(e.cueId))throw Error("ES_DUPLICATE_PROPOSAL");
  const native=source.filter(x=>x.cueId===e.cueId&&x.block===e.block);
  const f=e.forms.find(x=>x.form===form),expected=f?.cues?.[0]?.la??f?.la;
  if(native.length!==1||native[0].la!==expected||e.runtimeAllowed!==false)throw Error("ES_PROPOSAL_DRIFT");
  const accepted=["EDITORIAL_DRAFT_SOURCE_BOUND","EDITORIAL_PROPOSAL_SOURCE_BOUND"].includes(e.status);
  const es=accepted?(e.es??e.proposed):null;
  if(accepted&&(!es||!(e.normalizedMatch===true||f.latinMatch===true)))throw Error("ES_EVIDENCE_HELD");
  edits.set(e.cueId,{es,status:e.status});
 }
 for(const g of ledger.groups){
  if(g.runtimeAllowed!==false)throw Error("ES_GROUP_GATE");
  const f=g.forms.find(x=>x.form===form);if(!f||f.cues.length!==g.cueIds.length)throw Error("ES_GROUP_FORM");
  const positions=g.cueIds.map((id,i)=>{const at=source.findIndex(r=>r.cueId===id&&r.block===g.block);if(at<0||source[at].la!==f.cues[i].la||source[at].kind!==f.cues[i].kind||membership.has(id))throw Error("ES_GROUP_DRIFT");membership.add(id);return at});
  if(positions.some((n,i)=>i>0&&n<=positions[i-1]))throw Error("ES_GROUP_ORDER");
  if(g.status==="GROUP_DISPLAY_REVIEW_CANDIDATE"){if(!f.latinMatch||!g.esGroup)throw Error("ES_GROUP_PROOF");groups.set(g.id,{groupId:g.id,block:g.block,cueIds:g.cueIds,la:f.cues.map(x=>x.la).join(" "),es:g.esGroup,placement:"REVIEW_BLOCK_ONLY",runtimeAllowed:false});}
 }
 const rows=source.map(r=>{const e=edits.get(r.cueId);return e?{...r,es:e.es,status:e.status,sourceRecord:"005e46g",runtimeAllowed:false}:{...r}});
 return {form,rows,groupSpans:[...groups.values()],productionApproved:false,releaseAuthorized:false,runtimeAllowed:false}
}
