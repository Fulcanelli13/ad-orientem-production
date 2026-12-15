// Exact fixture-bound editorial completion. No runtime reader activation.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error("PT_COMPLETION:"+s)};
export function applyReaderCompletion(reader,manifest){
 if(reader?.schema!=="AO_PT_NATIVE_EDITORIAL_READER_V1"||reader.status!=="REVIEW_ONLY"||reader.productionApproved!==false||reader.canOpenLiveSession!==false||reader.form!=="SOLEMN"||reader.sourcePath!==manifest?.sourcePath||!["LIVE","MISSAL"].includes(reader.presentationMode))fail("READER");
 if(manifest?.schema!=="AO_PT_READER_COMPLETION_V1"||manifest.productionApproved!==false||manifest.status!=="REVIEW_ONLY"||manifest.canOpenLiveSession!==false||manifest.entries.length!==30||new Set(manifest.entries.map(e=>e.id)).size!==30)fail("MANIFEST");
 const by=new Map(manifest.entries.map(e=>[e.id,e])),used=new Set();
 const cards=reader.cards.map(c=>({...c,paragraphs:c.paragraphs.map(p=>{
 const e=by.get(p.id);if(!e)return p;
 if(used.has(p.id)||!same(p,e.expected[reader.presentationMode])||e.productionApproved!==false||e.canRenderAsReading!==false||!e.draft.trim()||p.authoritative!==false||p.portugueseEvidence!==null)fail("PARAGRAPH:"+p.id);
 used.add(p.id);return {...p,editorialDraft:{status:"UNAPPROVED_LATIN_DERIVED_DRAFT",text:e.draft,editorialNote:e.note,provenance:{method:e.method,source:manifest.fixturePins[reader.presentationMode],approval:"PENDING_INDEPENDENT_REVIEW"},canRenderAsReading:false}};
 })}));
 if(used.size!==30)fail("INCOMPLETE");
 return {...reader,cards,completionReview:{status:"REVIEW_ONLY",drafts:30,approved:0},productionApproved:false,canOpenLiveSession:false};
}
export function updateConsolidatedPreview(data,manifest){
 if(data?.schema!=="AO_PT_CONSOLIDATED_PREVIEW_V1"||data.productionApproved!==false||data.canOpenLiveSession!==false||manifest?.schema!=="AO_PT_READER_COMPLETION_V1"||manifest.productionApproved!==false||manifest.entries.length!==30)fail("PREVIEW");
 const modes={};
 for(const mode of ["LIVE","MISSAL"]){
 const old=data.modes[mode],by=new Map(manifest.entries.map(e=>[e.id,e])),used=new Set();
 const cards=old.cards.map(c=>({...c,paragraphs:c.paragraphs.map(p=>{
 const e=by.get(p.id);if(!e)return p;
 const expected=e.expected[mode];
 if(used.has(p.id)||p.latin!==expected.latinEvidence||p.speaker!==expected.speakerRole||p.status!==expected.reviewStatus||p.pt!==null||e.canRenderAsReading!==false)fail("PREVIEW_PARAGRAPH:"+p.id);
 used.add(p.id);
 return {...p,pt:e.draft,status:"UNAPPROVED_LATIN_DERIVED_DRAFT",source:{method:e.method,fixture:manifest.fixturePins[mode],approval:"PENDING_INDEPENDENT_REVIEW"},note:e.note};
 })}));
 if(used.size!==30)fail("PREVIEW_INCOMPLETE");
 modes[mode]={...old,cards,summary:{...old.summary,candidates:cards.flatMap(c=>c.paragraphs).filter(p=>p.pt!==null).length}};
 }
 return {...data,modes,completionReview:{draftCount:30,approvedCount:0},limits:[...data.limits,"A amostra contém 253/268 parágrafos com texto português candidato; os restantes 15 são ações, não traduções. A fórmula da bênção do Evangelho na Missa solene continua em revisão."]};
}
