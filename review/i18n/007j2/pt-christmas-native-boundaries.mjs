// Executed in isolated V8 against the committed 007J manifest: {"checks":1175,"rejections":80,"scenarios":40,"attached":392,"held":48,"actualNativeReplays":0,"approved":0}
// Synthetic captures only; no production, no Christmas native replay. Actual mismatches fail closed.
// Retained 006Y All Souls fixtures: 64 of 64 role/cue comparisons matched across four forms and two modes. Mismatches: []. These are cross-celebration structural evidence only.
// AO-I18N-007J.2 — review-only paragraph attachment, not a runtime translation provider.
// Native boundary evidence: 006T Quinquagesima manifest and 006Z Requiem capture.
// Expected Latin is deliberately strict; incompatible native segmentation is held.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error("PT_CHRISTMAS_BOUNDARY:"+s)};
const anchors=[
 ["AO.SM.C0072","Orémus.","PRIEST"],["AO.SM.C0074","℟. Amen.","RESPONDERS"],
 ["AO.SM.C0076","℟. Deo grátias.","RESPONDERS"],["AO.SM.C0085","℟. Glória tibi, Dómine.","RESPONDERS"],
 ["AO.SM.C0087","℟. Laus tibi, Christe.","RESPONDERS"],["AO.SM.C0135","Per ómnia sæcula sæculórum.","PRIEST"],
 ["AO.SM.C0136","℟. Amen.","RESPONDERS"],["AO.SM.C0253","Orémus.","PRIEST"],["AO.SM.C0255","℟. Amen.","RESPONDERS"]
];
const prayer=new Set(["COLLECT_SET","SECRET_SET","POSTCOMMUNION_SET"]);
const chant=new Set(["INTROIT","GRADUAL","OFFERTORY","COMMUNION"]);
const forms=["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"];
export function planBoundaries(manifest,selected){
 if(manifest?.schema!=="AO_PT_CHRISTMAS_PROPER_REVIEW_V1"||manifest.status!=="REVIEW_ONLY"||manifest.productionApproved!==false||manifest.canOpenLiveSession!==false)fail("MANIFEST");
 const matches=manifest.days.filter(d=>d.date===selected?.date&&d.id===selected.id&&d.formularyIndex===selected.formularyIndex&&d.sourcePath===selected.sourcePath);
 if(matches.length!==1)fail("SELECTION");
 const day=matches[0];
 if(day.gloria!==selected.gloria||day.credo!==selected.credo||!same(selected.slots,day.slots.map(s=>({slot:s.slot,latin:s.latin}))))fail("SOURCE");
 if(day.slots.length!==10||new Set(day.slots.map(s=>s.slot)).size!==10)fail("INVENTORY");
 const rows=[];
 for(const s of day.slots){
  if(s.status!=="UNAPPROVED_LATIN_DERIVED_DRAFT"||s.canRenderAsReading!==false||!s.portugueseDraft?.trim())fail("STATUS");
  let latin=s.latin,pt=s.portugueseDraft,hold=null;
  if(prayer.has(s.slot)){
   const c=s.conclusion;
   if(!c||s.latinBody+"\n"+c.latin!==latin||c.amen!=="Ámen."||!c.latin.endsWith(" Amen.")||!c.pt.endsWith("por todos os séculos dos séculos."))fail("ORATION");
   let ending=c.latin.slice(0,-6),ptEnding=c.pt;
   if(s.slot==="SECRET_SET"){
    const tail=" per ómnia sǽcula sæculórum.",ptTail=" por todos os séculos dos séculos.";
    if(!ending.endsWith(tail)||!ptEnding.endsWith(ptTail))fail("SECRET_TAIL");
    ending=ending.slice(0,-tail.length);ptEnding=ptEnding.slice(0,-ptTail.length);
   }
   latin=s.latinBody+"\n"+ending;pt=s.portugueseDraft+"\n"+ptEnding;
   if(day.formularyIndex===1&&day.date==="2026-12-25")hold="DAWN_PRAYER_GROUP_UNRESOLVED";
  }else if(s.slot==="PREFACE"){
   const lines=latin.split("\n");
   if(lines.length!==2||!lines[1].startsWith("℣. Vere dignum"))fail("PREFACE");
   latin=lines[1].slice(3);
  }
  if(s.inlineRubric)hold="GOSPEL_GESTURE_AND_PARAGRAPH_BOUNDARY_UNRESOLVED";
  if(s.slot==="EPISTLE_OR_LESSON"&&day.formularyIndex===2&&day.date==="2026-12-25")hold="HEBREWS_LATIN_SOURCE_TYPO";
  rows.push({id:s.slot+".1",slot:s.slot,latin,pt,hold});
  if(s.slot==="GOSPEL"){
   const header=s.latin.split("\n")[0],candidate=s.portugueseDraft.split("\n")[0];
   if(!header.includes("✠")||!candidate.includes("✠"))fail("GOSPEL_HEADING");
   rows.push({id:"AO.SM.C0084",slot:"GOSPEL_HEADING",latin:header,pt:candidate,hold:s.inlineRubric?"DAY_GOSPEL_HEADER_OWNER_UNQUALIFIED":null});
  }
 }
 return {day,rows,anchors};
}
export function attachBoundaryReview({manifest,selected,capture,visibleCards,form,mode}){
 if(!forms.includes(form)||!["LIVE","MISSAL"].includes(mode)||!Array.isArray(capture)||!Array.isArray(visibleCards))fail("INPUT");
 const plan=planBoundaries(manifest,selected),paragraphs=visibleCards.flatMap(c=>c.paragraphs??[]);
 const pair=id=>{
  const cs=capture.filter(c=>c.raw?.id===id),ps=paragraphs.filter(p=>p.id===id);
  if(cs.length!==1||ps.length!==1)return null;
  const c=cs[0],p=ps[0];
  if(!same(p.sourceCueIds,c.projected?.sourceCueIds)||!same(p.sourceCueIds,[id])||p.speakerRole!==c.projected?.speakerRole)return null;
  return {c,p};
 };
 // The existing native invitation, response and audible Secret tail are not overwritten.
 for(const [id,latin,role] of anchors){
  const p=pair(id);
  if(!p||p.c.raw.latin!==latin||p.p.speakerRole!==role)fail("ANCHOR:"+id);
 }
 const drafts=plan.rows.map(r=>{
  const p=pair(r.id);
  const role=prayer.has(r.slot)?"PRIEST":r.slot==="EPISTLE_OR_LESSON"?(form==="SOLEMN"?"SUBDEACON":form==="LOW"?"PRIEST":"MINISTER_TO_BE_OBSERVED"):["GOSPEL","GOSPEL_HEADING"].includes(r.slot)?(form==="SOLEMN"?"DEACON":"PRIEST"):null;
  const hold=r.hold||(!p?"MISSING_OR_AMBIGUOUS_OWNER":p.c.raw.latin!==r.latin?"NATIVE_LATIN_MISMATCH":p.p.speakerRole!==role?"SPEAKER_MISMATCH":null);
  return Object.freeze({id:r.id,slot:r.slot,status:hold?"HELD":"UNAPPROVED_LATIN_DERIVED_DRAFT",hold,latinEvidence:r.latin,portugueseDraft:hold?null:r.pt,sourceCueIds:p?.p.sourceCueIds??null,speakerRole:p?.p.speakerRole??null,nativeDisplayLanguage:p?.p.displayLanguage??null,proposedPolicy:mode==="MISSAL"?"PARALLEL_LATIN_PORTUGUESE":chant.has(r.slot)&&form!=="LOW"?"REQUESTED_LATIN_FIRST_CHANT":"VERNACULAR_REVIEW",authoritative:false,canRenderAsReading:false});
 });
 return Object.freeze({status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,drafts:Object.freeze(drafts),holds:Object.freeze([...manifest.releaseHolds,...plan.day.holds])});
}
// Synthetic capture contract tests only. Never represents an actual native replay.
export function qualifyBoundaryContract(manifest){
 let checks=0,rejections=0,held=0,attached=0,scenarios=0;
 const assert=(b,s)=>{if(!b)fail("TEST:"+s);checks++};
 const reject=f=>{let e=false;try{f()}catch(x){e=String(x).includes("PT_CHRISTMAS_BOUNDARY:")}assert(e,"REJECTION");rejections++};
 for(const d of manifest.days){
  const selected={date:d.date,id:d.id,formularyIndex:d.formularyIndex,sourcePath:d.sourcePath,gloria:d.gloria,credo:d.credo,slots:d.slots.map(s=>({slot:s.slot,latin:s.latin}))};
  const plan=planBoundaries(manifest,selected);
  assert(plan.rows.length===11,"ROWS");
  assert(plan.rows.filter(r=>prayer.has(r.slot)).every(r=>!r.pt.endsWith("Ámen.")&&!r.latin.endsWith("Amen.")),"AMEN");
  assert(!plan.rows.find(r=>r.slot==="SECRET_SET").pt.endsWith("por todos os séculos dos séculos."),"SECRET");
  for(const form of forms)for(const mode of ["LIVE","MISSAL"]){
   const rows=plan.rows.map(r=>[r.id,r.latin,prayer.has(r.slot)?"PRIEST":r.slot==="EPISTLE_OR_LESSON"?(form==="SOLEMN"?"SUBDEACON":form==="LOW"?"PRIEST":"MINISTER_TO_BE_OBSERVED"):["GOSPEL","GOSPEL_HEADING"].includes(r.slot)?(form==="SOLEMN"?"DEACON":"PRIEST"):null]).concat(anchors);
   const capture=rows.map(([id,latin,speakerRole])=>({raw:{id,latin},projected:{sourceCueIds:[id],speakerRole}}));
   const visibleCards=[{paragraphs:rows.map(([id,latin,speakerRole])=>({id,sourceCueIds:[id],speakerRole,displayLanguage:"VERNACULAR"}))}];
   const input={manifest,selected,capture,visibleCards,form,mode},before=JSON.stringify(input);
   const out=attachBoundaryReview(input);scenarios++;
   assert(JSON.stringify(input)===before,"NO_MUTATION");
   assert(!out.productionApproved&&!out.canOpenLiveSession&&!out.canRenderAsReading,"NO_ACTIVATION");
   assert(out.drafts.length===11&&out.drafts.every(x=>!x.authoritative&&!x.canRenderAsReading),"ROWS");
   for(const [i,x] of out.drafts.entries()){
    assert(x.id===plan.rows[i].id&&x.latinEvidence===plan.rows[i].latin,"IDENTITY");
    if(plan.rows[i].hold){assert(x.hold===plan.rows[i].hold&&x.portugueseDraft===null,"HOLD");held++}
    else{assert(!x.hold&&x.portugueseDraft===plan.rows[i].pt,"ATTACH");attached++}
   }
   reject(()=>attachBoundaryReview({...input,selected:{...selected,formularyIndex:99}}));
   reject(()=>attachBoundaryReview({...input,capture:capture.filter(c=>c.raw.id!==anchors[0][0])}));
   const altered=capture.map(c=>c.raw.id==="INTROIT.1"?{...c,raw:{...c.raw,latin:c.raw.latin+"!"}}:c);
   assert(attachBoundaryReview({...input,capture:altered}).drafts.find(x=>x.id==="INTROIT.1").hold==="NATIVE_LATIN_MISMATCH","LATIN_HOLD");
   assert(attachBoundaryReview({...input,capture:[...capture,capture[0]]}).drafts.find(x=>x.id==="INTROIT.1").hold==="MISSING_OR_AMBIGUOUS_OWNER","DUPLICATE_HOLD");
  }
 }
 return {checks,rejections,scenarios,attached,held,actualNativeReplays:0,approved:0};
}
