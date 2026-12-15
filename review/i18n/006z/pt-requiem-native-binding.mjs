// Review-only draft attachment to exact captured native paragraphs.
const slots={Introitus:"INTROIT.1",Graduale:"GRADUAL.1",Offertorium:"OFFERTORY.1",Communio:"COMMUNION.1",Defunctorum:"PREFACE.1",Oratio:"COLLECT_SET.1",Postcommunio:"POSTCOMMUNION_SET.1",Lectio:"EPISTLE_OR_LESSON.1"};
const fail=s=>{throw Error("PT_REQUIEM_NATIVE_BIND:"+s)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sourceRow=r=>r.kind==="ANNOTATION"?r.display:r.raw.replace(/^[vV]\.\s*/,"℣. ").replace(/\+\+/g,"✠");
export function bindArchivalDrafts({composition,manifest,capture,visibleCards,form,mode}){
 if(composition?.productionApproved!==false||manifest?.productionApproved!==false||manifest?.schema!=="AO_PT_REQUIEM_COLLATION_DRAFT_V1"||!["LIVE","MISSAL"].includes(mode)||!["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(form))fail("INPUT");
 const n=composition.massNumber,paragraphs=visibleCards.flatMap(c=>c.paragraphs),selected=manifest.entries.filter(e=>e.scope==="SHARED"||e.mass===n),entries=[];
 for(const e of selected){
 const w=e.byMass.find(x=>x.mass===n),id=slots[e.slot];
 if(!w||!id||!same(w.latin,composition.results.Latin.slots[e.slot])||!same(w.historicalPortuguese,composition.results.Portugues.slots[e.slot]))fail("WITNESS:"+id);
 const latin=w.latin.rows.map(sourceRow),pt=[...e.draftLines];
 if(e.slot==="Defunctorum"){latin.shift();latin[0]=latin[0].replace(/^℣\.\s*/,"");pt.shift();}
 if(w.latin.conclusion){
 latin.push(...w.latin.conclusion.rows.filter(r=>!/^R\.\s*Amen\.?$/i.test(r.raw)).map(r=>r.raw.replace(/^r\.\s*/,"")));
 pt.push(...w.historicalPortuguese.conclusion.rows.filter(r=>!/^R\.\s*Amen\.?$/i.test(r.raw)).map(r=>r.raw.replace(/^r\.\s*/,"").replace(/\s*~$/,"")));
 }
 entries.push({id,latin:latin.join("\n"),draft:pt.join("\n"),slot:e.slot,conclusionOwner:w.latin.conclusion?.name??null});
 }
 const seq=manifest.sequence.stanzas;
 if(seq.length!==19||!same(seq.flatMap((s,i)=>i?[{kind:"SEPARATOR"},...s.latinRows]:s.latinRows).map(r=>r.kind==="SEPARATOR"?"_":r.raw),composition.results.Latin.slots.Sequentia.rows.map(r=>r.raw)))fail("SEQUENCE_SOURCE");
 entries.push({id:"ALLELUIA_TRACT_SEQUENCE.1",latin:composition.results.Latin.slots.Sequentia.rows.map(sourceRow).join("\n"),draft:seq.map(s=>s.draftLines.join("\n")).join("\n_\n"),slot:"Sequentia",conclusionOwner:null});
 return entries.map(e=>{
 const matches=capture.filter(x=>x.raw.id===e.id),owners=paragraphs.filter(x=>x.id===e.id);
 if(matches.length!==1||owners.length!==1||matches[0].raw.latin!==e.latin)fail("NATIVE_LATIN:"+e.id);
 const p=owners[0],c=matches[0];
 if(!same(p.sourceCueIds,c.projected.sourceCueIds)||p.speakerRole!==c.projected.speakerRole)fail("OWNER:"+e.id);
 const policy=mode==="MISSAL"?"PARALLEL_LATIN_PORTUGUESE":e.slot==="Sequentia"&&form!=="LOW"?"REQUESTED_LATIN_FIRST_CHANT":"VERNACULAR_REVIEW";
 return {id:e.id,slot:e.slot,sourceCueIds:p.sourceCueIds??[],speakerRole:p.speakerRole??null,nativeDisplayLanguage:p.displayLanguage??null,proposedPolicy:policy,latinEvidence:e.latin,portugueseDraft:e.draft,conclusionOwner:e.conclusionOwner,status:"UNAPPROVED_LATIN_DERIVED_DRAFT",canRenderAsReading:false};
 });
}

