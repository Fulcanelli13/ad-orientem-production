// Review-only semantic draft overlay, trusted pinned manifests only.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const norm=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/æ/g,"ae").replace(/œ/g,"oe").replace(/[^a-z0-9]+/g," ").trim();
const ids=["AO.SM.C0039","AO.SM.C0116","AO.SM.C0145","AO.SM.C0146","AO.SM.C0153","AO.SM.C0156","AO.SM.C0194","AO.SM.C0226","EPISTLE_OR_LESSON.1","GOSPEL.1","GRADUAL.1","POSTCOMMUNION_SET.1"];
const fail=s=>{throw Error("PT_SEMANTIC_DRAFT:"+s)};
const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
export function attachSemanticDrafts(reader,manifest){
 if(reader?.schema!=="AO_PT_NATIVE_EDITORIAL_READER_V1"||reader.status!=="REVIEW_ONLY"||reader.productionApproved!==false||reader.canOpenLiveSession!==false||reader.form!=="SOLEMN"||!["LIVE","MISSAL"].includes(reader.presentationMode)||reader.properReview?.status!=="PINNED_FIXTURE_ONLY")fail("INPUT");
 if(manifest?.schema!=="AO_PT_SEMANTIC_DRAFTS_V1"||manifest.status!=="REVIEW_ONLY"||manifest.productionApproved!==false||reader.sourcePath!==manifest.sourcePath||!same(reader.selection,manifest.selection))fail("SELECTION");
 if(!Array.isArray(manifest.entries)||!same(manifest.entries.map(e=>e.id).sort(),ids))fail("INVENTORY");
 const all=reader.cards.flatMap(c=>c.paragraphs),byId=new Map();
 for(const e of manifest.entries){
 const ps=all.filter(p=>p.id===e.id),p=ps[0];
 if(ps.length!==1||!same(p,e.expected[reader.presentationMode])||!["SEMANTIC_RESERVATION","NATIVE_LATIN_DIFFERENCE","PROPER_SEMANTIC_RESERVATION"].includes(p.reviewStatus)||p.portugueseEvidence!==null||p.authoritative!==false||p.editorialDraft!=null)fail("PARAGRAPH:"+e.id);
 if(e.provenance?.approval!=="PENDING_INDEPENDENT_REVIEW"||e.provenance?.method!=="NEW_TRANSLATION_FROM_PINNED_NATIVE_LATIN"||typeof e.draft!=="string"||!e.draft.trim()||!Array.isArray(e.collation)||!e.collation.length)fail("DRAFT:"+e.id);
 for(const c of e.collation)if(typeof c.latin!=="string"||typeof c.pt!=="string"||!norm(c.latin)||!norm(c.pt)||!norm(p.latinEvidence).includes(norm(c.latin))||!norm(e.draft).includes(norm(c.pt)))fail("COLLATION:"+e.id+":"+c.latin);
 byId.set(e.id,e);
 }
 const p=id=>all.find(x=>x.id===id);
 if(!p("AO.SM.C0255")||norm(p("AO.SM.C0255").latinEvidence)!=="amen"||/(?:^| )amen$/.test(norm(byId.get("POSTCOMMUNION_SET.1").draft)))fail("POSTCOMMUNION_BOUNDARY");
 if(byId.get("GOSPEL.1").draft.split("\n")[0]!==p("AO.SM.C0084")?.portugueseEvidence)fail("GOSPEL_HEADING");
 if(byId.get("GRADUAL.1").draft.split("\n").filter(x=>x==="_").length!==1)fail("TRACT_BOUNDARY");
 const cards=reader.cards.map(c=>({...c,paragraphs:c.paragraphs.map(p=>{const e=byId.get(p.id);return e?{...p,editorialDraft:{status:"UNAPPROVED_LATIN_DERIVED_DRAFT",text:e.draft,provenance:e.provenance,collation:e.collation,editorialNote:e.editorialNote,canRenderAsReading:false}}:p})}));
 return freeze({...reader,cards,semanticDraftReview:{status:"REVIEW_ONLY",draftCount:byId.size,approvedCount:0},productionApproved:false,canOpenLiveSession:false});
}
