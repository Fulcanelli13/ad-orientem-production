// Attach unapproved drafts to archival compositions; never alter original text.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error("PT_REQUIEM_COLLATION:"+s)};
const norm=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const split=rows=>{const a=[[]];for(const r of rows){if(r.kind==="SEPARATOR")a.push([]);else a.at(-1).push(r)}return a};
const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
const shared=["Introitus","Graduale","Offertorium","Communio","Defunctorum"];
const personal=["1:Oratio","2:Postcommunio","3:Lectio"];
export function attachRequiemCollation(composition,manifest){
 if(composition?.schema!=="AO_PT_ALL_SOULS_COMPOSITION_REVIEW_V1"||composition.status!=="REVIEW_ONLY"||composition.productionApproved!==false||composition.canOpenLiveSession!==false||![1,2,3].includes(composition.massNumber)||composition.sourcePath!=="Sancti/11-02m"+composition.massNumber)fail("INPUT");
 if(manifest?.schema!=="AO_PT_REQUIEM_COLLATION_DRAFT_V1"||manifest.status!=="REVIEW_ONLY"||manifest.productionApproved!==false||manifest.canOpenLiveSession!==false||manifest.sourceAuthority!=="ARCHIVAL_WITNESS_ONLY")fail("MANIFEST");
 const keys=manifest.entries.map(e=>e.scope==="SHARED"?e.slot:e.mass+":"+e.slot).sort();
 if(!same(keys,[...shared,...personal].sort()))fail("INVENTORY");
 const lat=composition.results.Latin.slots,pt=composition.results.Portugues.slots;
 const l=split(lat.Sequentia.rows),p=split(pt.Sequentia.rows),st=manifest.sequence.stanzas;
 if(manifest.sequence.metrical!==false||l.length!==19||p.length!==19||st.length!==19)fail("SEQUENCE_INVENTORY");
 for(let i=0;i<19;i++){
 const s=st[i];
 if(s.ordinal!==i+1||!same(s.latinRows,l[i])||!same(s.historicalPortugueseRows,p[i])||!Array.isArray(s.draftLines)||s.draftLines.length!==l[i].length||s.draftLines.some(x=>typeof x!=="string"||!x.trim()))fail("STANZA:"+(i+1));
 }
 if(norm(st[18].draftLines[2])!=="dai lhes o repouso"||norm(st[18].draftLines[3])!=="amen")fail("FINAL_PETITION");
 const selected=manifest.entries.filter(e=>e.scope==="SHARED"||e.mass===composition.massNumber);
 const drafts={};
 for(const e of selected){
 const witnesses=e.byMass.filter(x=>x.mass===composition.massNumber),w=witnesses[0];
 if(witnesses.length!==1||!same(w.latin,lat[e.slot])||!same(w.historicalPortuguese,pt[e.slot])||!Array.isArray(e.draftLines)||e.draftLines.some(x=>typeof x!=="string"||!x.trim()))fail("SOURCE:"+e.slot);
 if(e.draftLines.length!==lat[e.slot].rows.length)fail("ROWS:"+e.slot);
 if(["Offertorium","Communio"].includes(e.slot)){
 const refrains=e.draftLines.filter(x=>x.startsWith("* "));
 if(refrains.length!==2||refrains[0]!==refrains[1])fail("REFRAIN:"+e.slot);
 }
 if(e.slot==="Graduale"&&e.draftLines.filter(x=>x==="_").length!==1)fail("TRACT");
 if(e.slot==="Introitus"&&e.draftLines[1]!==e.draftLines[4])fail("INTROIT_REPEAT");
 if(w.latin.conclusion&&e.draftLines.some(x=>/(?:^| )amen$/.test(norm(x))))fail("ORATION_RESPONSE");
 if(e.slot==="Lectio"&&e.draftLines[1]!=="Apoc 14:13")fail("READING");
 drafts[e.slot]={status:"UNAPPROVED_LATIN_DERIVED_DRAFT",lines:e.draftLines,conclusionOwner:w.latin.conclusion?.name??null,canRenderAsReading:false};
 }
 drafts.Sequentia={status:"UNAPPROVED_LATIN_DERIVED_DRAFT",stanzas:st.map(s=>s.draftLines),metrical:false,canRenderAsReading:false};
 return freeze({...composition,editorialDrafts:drafts,productionApproved:false,canOpenLiveSession:false});
}

