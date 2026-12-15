// AO-I18N-006T: bounded editorial sidecar; never a native READY model.
export function overlayPinnedProperReview(reader, manifest) {
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const fail=(s)=>{throw Error("PT_PROPER_REVIEW:"+s)};
 if(reader?.schema!=="AO_PT_NATIVE_EDITORIAL_READER_V1"||reader.status!=="REVIEW_ONLY"||reader.productionApproved!==false||reader.canOpenLiveSession!==false||reader.form!=="SOLEMN"||!["LIVE","MISSAL"].includes(reader.presentationMode))fail("INPUT");
 if(manifest?.schema!=="AO_PT_PINNED_PROPER_REVIEW_V1"||manifest.productionApproved!==false||reader.sourcePath!==manifest.sourcePath||!same(reader.selection,manifest.selection))fail("SELECTION");
 const paragraphs=reader.cards.flatMap(c=>c.paragraphs), matches=id=>paragraphs.filter(p=>p.id===id);
 const dynamic=paragraphs.filter(p=>["DYNAMIC_PROPER_REVIEW","DYNAMIC_GOSPEL_HEADING"].includes(p.reviewStatus));
 if(manifest.entries.length!==11||new Set(manifest.entries.map(e=>e.id)).size!==11||dynamic.length!==11)fail("INVENTORY");
 for(const e of manifest.entries){
  const a=matches(e.id),p=a[0];
  if(a.length!==1||p.reviewStatus!==e.expectedStatus||p.portugueseEvidence!==null||p.authoritative!==false||p.latinEvidence!==e.latin||!same(p.sourceCueIds,e.sourceCueIds)||p.speakerRole!==e.speakerRole||p.kind!==e.kind)fail("PARAGRAPH:"+e.id);
  if(!["PROVISIONAL_GOSPEL_HEADING_EVIDENCE","PROVISIONAL_PROPER_EVIDENCE","PROPER_SEMANTIC_RESERVATION"].includes(e.status)|| (e.status==="PROPER_SEMANTIC_RESERVATION"?e.candidate!==null:typeof e.candidate!=="string"||!e.candidate.trim()))fail("EVIDENCE:"+e.id);
 }
 if(manifest.anchors.length!==9||new Set(manifest.anchors.map(a=>a.id)).size!==9)fail("BOUNDARY_INVENTORY");
 for(const a of manifest.anchors){const p=matches(a.id);if(p.length!==1||p[0].latinEvidence!==a.latin||p[0].speakerRole!==a.role||p[0].portugueseEvidence!==a.candidate||p[0].authoritative!==false)fail("BOUNDARY:"+a.id);}
 const byId=new Map(manifest.entries.map(e=>[e.id,e])),counts={};
 const cards=reader.cards.map(c=>({...c,paragraphs:c.paragraphs.map(p=>{
  const e=byId.get(p.id);
  const q=e?{...p,reviewStatus:e.status,portugueseEvidence:e.candidate,source:e.candidate?manifest.scenarioId+":"+e.sourceKey+":"+manifest.sourceBlob:null,note:e.note,authoritative:false}:p;
  counts[q.reviewStatus]=(counts[q.reviewStatus]??0)+1;
  return q;
 })}));
 const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
 return freeze({...reader,cards,counts,productionApproved:false,canOpenLiveSession:false,properReview:{schema:manifest.schema,sourceBlob:manifest.sourceBlob,compositionBlob:manifest.compositionBlob,status:"PINNED_FIXTURE_ONLY"}});
}
