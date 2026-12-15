// Consolidated offline editorial preview, never an operational Mass session.
export function buildPreview({readers,titleSidecar,calendar,baseDev,devExt,req,scripture,ui,pins}){
 const assert=(x,s)=>{if(!x)throw Error("PT_PREVIEW:"+s)};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const checkReview=x=>x?.productionApproved===false;
 assert(readers.length===2&&[...readers,titleSidecar,calendar,baseDev,devExt,scripture,ui].every(checkReview),"approval");
 assert(readers.every(r=>r.canOpenLiveSession===false&&r.sourcePath==="Tempora/Quadp3-0"&&r.form==="SOLEMN"),"reader identity");
 const modes={};
 for(const r of readers){
  assert(["LIVE","MISSAL"].includes(r.presentationMode)&&!modes[r.presentationMode],"mode");
  const titleMap=new Map(titleSidecar.cards.map(c=>[c.sectionId,c]));
  const cards=r.cards.map(c=>{
   const t=titleMap.get(c.sectionId);
   if(r.presentationMode==="MISSAL")assert(t?.nativeTitle===c.originalTitle&&t.sourceSectionId===c.sourceSectionId&&t.ptTitle,"title identity");
   return {id:c.sectionId,title:r.presentationMode==="MISSAL"?t.ptTitle:c.titleCandidate??(c.stateOnly?"Sermão / Homilia":null),nativeTitle:c.originalTitle,optional:c.sourceSectionId==="AO.CARD.024"&&c.paragraphs.some(p=>p.reviewStatus==="OPTIONAL_CUSTOM_REVIEW"),stateOnly:c.stateOnly,paragraphs:c.paragraphs.map(p=>{
    assert(p.authoritative===false&&!(p.portugueseEvidence&&p.editorialDraft),"paragraph");
    const d=p.editorialDraft;
    if(d)assert(d.canRenderAsReading===false&&d.status==="UNAPPROVED_LATIN_DERIVED_DRAFT","draft guard");
    return {id:p.id,latin:p.latinEvidence,pt:d?.text??p.portugueseEvidence??null,status:d?.status??p.reviewStatus,layout:p.reviewLayout,speaker:p.speakerRole,source:d?.provenance??p.source,note:d?.editorialNote??p.note};
   })};
  });
  assert(cards.every(c=>c.title),"all titles");
  assert(new Set(cards.map(c=>c.id)).size===cards.length,"cards unique");
  modes[r.presentationMode]={cards,summary:{cards:cards.length,paragraphs:cards.flatMap(c=>c.paragraphs).length,candidates:cards.flatMap(c=>c.paragraphs).filter(p=>p.pt!==null).length}};
 }
 const titleIndex=Object.fromEntries(calendar.entries.map(e=>[e.id,e.title]));
 assert(Object.keys(titleIndex).length===470&&calendar.dates.length===735,"calendar coverage");
 assert(calendar.dates.every(d=>d.primary.every(id=>Object.hasOwn(titleIndex,id))),"primary title");
 const dev=baseDev.entries.map(e=>{
  const d=devExt.records.find(x=>x.id===e.id);
  if(d)assert(same(e,d.original)&&d.canRenderAsReading===false,"devotional identity");
  return {id:e.id,status:d?.status??e.status,note:d?.note??e.note,rows:d?d.rows.map(x=>({latin:x.latin,pt:x.portugueseDraft,role:x.role})):e.witnesses.map(w=>({pt:w.lines.join("\n"),source:baseDev.upstream.sources[w.key].path+":"+w.startLine+"–"+w.endLine})),reference:e.reference};
 });
 assert(dev.length===23&&dev.every(x=>x.rows.length),"devotional coverage");
 const requiem=req.filter(x=>x.mode==="LIVE").map(x=>{
  assert(x.productionApproved===false&&x.canOpenLiveSession===false&&x.drafts.every(d=>d.canRenderAsReading===false),"requiem guard");
  return {mass:x.mass,rows:x.drafts.map(d=>({id:d.id,slot:d.slot,latin:d.latinEvidence,pt:d.portugueseDraft,status:d.status}))};
 });
 assert(requiem.length===3&&requiem.every(x=>x.rows.length===7),"requiem inventory");
 return {schema:"AO_PT_CONSOLIDATED_PREVIEW_V1",status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,pins,calendar:{titles:titleIndex,dates:calendar.dates.map(d=>({date:d.date,primary:d.primary,secondary:d.secondary})),summary:calendar.summary},modes,dev,requiem,scripture:{edition:scripture.editionCandidate,booksMapped:scripture.mapping.length,actualBooks:0,holds:scripture.releaseHolds,indexUrl:scripture.indexUrl,archiveUrl:scripture.archiveUrl},labels:Object.fromEntries(Object.entries(ui.package.entries).map(([k,v])=>[k,v.text])),limits:["Amostra da Quinquagésima: somente Missa solene, 7 de fevereiro de 2027; não é uma Missa do dia resolvida em tempo real.","Finados: apenas sete secções revistas por formulário, não um leitor completo.","Orações: 23 etapas de revisão, não uma recitação guiada completa.","Traduções provisórias; sem aprovação litúrgica ou textual.","Bíblia: nenhum texto adquirido; sem substituição por outra edição.","Sem temporização, gestos, sinos ou seleção sazonal operacional."]};
}
export function createPreviewState(data){
 if(data?.schema!=="AO_PT_CONSOLIDATED_PREVIEW_V1"||data.productionApproved!==false||data.canOpenLiveSession!==false)throw Error("PREVIEW_GUARD");
 let mode="LIVE",index=0,optional=false;
 const visible=()=>data.modes[mode].cards.filter(c=>optional||!c.optional);
 return {date(value){return data.calendar.dates.find(d=>d.date===value)??null;},selectMode(value){if(!Object.hasOwn(data.modes,value))throw Error("MODE_UNAVAILABLE");mode=value;index=0;return this.current();},setOptional(value){optional=value===true;index=0;return this.current();},go(value){if(!Number.isInteger(value)||value<0||value>=visible().length)throw Error("CARD_OUT_OF_RANGE");index=value;return this.current();},step(delta){if(delta!==1&&delta!==-1)throw Error("INVALID_STEP");index=Math.max(0,Math.min(visible().length-1,index+delta));return this.current();},current(){const cards=visible();return {mode,index,total:cards.length,card:cards[index],cards,optional};}};
}
