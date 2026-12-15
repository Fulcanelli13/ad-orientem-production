// Execute native model functions on archive-derived review inputs, not the production calendar.
const map={Introitus:"introit",Oratio:"collect",Lectio:"epistle",Graduale:"gradual",Sequentia:"sequence",Evangelium:"gospel",Offertorium:"offertory",Secreta:"secret",Communio:"communion",Postcommunio:"postcommunion",Defunctorum:"preface"};
const forms=["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"];
const modes=["LIVE","MISSAL"];
const norm=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/æ/g,"ae").replace(/œ/g,"oe").replace(/[^a-z0-9]+/g," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error("PT_ALL_SOULS_NATIVE:"+s)};
function textSlot(s){
 const a=s.rows.map(r=>r.kind==="ANNOTATION"?r.display:r.raw.replace(/^[vV]\.\s*/,"℣. ").replace(/\+\+/g,"✠"));
 if(s.conclusion)a.push(...s.conclusion.rows.map(r=>r.raw.replace(/^r\.\s*/,"").replace(/^R\.\s*Amen\.?$/i,"Amen.")));
 return a.join("\n");
}
export function buildArchivalReplayInput(c,form,mode){
 if(c?.schema!=="AO_PT_ALL_SOULS_COMPOSITION_REVIEW_V1"||c.productionApproved!==false||c.canOpenLiveSession!==false||![1,2,3].includes(c.massNumber)||c.sourcePath!=="Sancti/11-02m"+c.massNumber||!forms.includes(form)||!modes.includes(mode))fail("INPUT");
 const p={sourcePath:c.sourcePath,name:"All Souls — Mass "+c.massNumber,showGloria:false,showCredo:false,hasGloria:false,hasCredo:false,calendarCommemorations:[]};
 for(const [k,d] of Object.entries(map))p[d]={lat:textSlot(c.results.Latin.slots[k]),en:textSlot(c.results.English.slots[k])};
 return {schema:"ao-resolved-mass-v2",date:"2026-11-02",form,presentationMode:mode,overlays:["REQUIEM"],actualCelebration:{type:"REQUIEM"},proper:{status:"ready",data:p}};
}
export function qualifyNativeAllSouls(L,source){
 const m=L.load("src/mass/reader-model.js"),live=L.load("src/mass/reader-live-curated-cards.js"),missal=L.load("src/mass/reader-missal-granularity.js"),rt=L.load("src/mass/reader-text.js"),rq=L.load("src/mass/reader-requiem-conditions.js");
 const data=x=>L.load("data/presentation/"+x+".json");
 const settings={sectionMap:data("reader-section-map.v0.13.1"),lowCorpus:data("reader-text-low.v1"),sungCorpus:data("reader-text-sung.v1"),canonSourceMap:data("reader-canon-source-map.v1"),frenchOrdinary:data("reader-french-ordinary.v1")};
 let checks=0;const assert=(b,s)=>{if(!b)fail(s);checks++};
 const rows=[],fixtures=[],issues=[];
 const refs={1:["1 Cor 15:51-57","Joann 5:25-29"],2:["2 Mach 12:43-46","Joann 6:37-40"],3:["Apoc 14:13","Joann 6:51-55"]};
 const sourceBefore=JSON.stringify(source);
 for(const c of source)for(const form of forms)for(const mode of modes){
 const label=c.massNumber+":"+form+":"+mode,r=buildArchivalReplayInput(c,form,mode),before=JSON.stringify(r);
 rt.resetPTReviewCapture();
 const base=m.createMassReaderModel({...settings,resolvedMass:r,vernacularLanguage:"en"});
 const out=mode==="LIVE"?live.projectCuratedOrdinaryLiveCards(base):missal.projectGranularMissalCards(base);
 const capture=rt.readPTReviewCapture(),ps=out.cards.flatMap(c=>c.paragraphs),ids=new Set(ps.flatMap(p=>p.sourceCueIds??[]));
 assert(JSON.stringify(r)===before,"input mutated "+label);
 assert(out.schema==="ao-mass-reader-presentation-model-v1"&&out.form===form&&out.presentationMode===mode&&out.properSource===c.sourcePath,"model identity "+label);
 assert(out.cards.length===out.totalCards&&new Set(out.cards.map(c=>c.sectionId)).size===out.cards.length,"card inventory "+label);
 for(const [i,card] of out.cards.entries()){assert(card.sequence===i+1,"sequence");assert(out.cardBySequence(i+1)?.sectionId===card.sectionId,"navigation");}
 const omitted=[...new Set([...rq.requiemFootPsalmAndLavaboOmittedCuesForResolvedMass(r),...rq.requiemGospelOmittedCuesForResolvedMass(r),...rq.requiemEntranceIncensationOmittedCuesForResolvedMass(r),...rq.requiemFinalBlessingOmittedCuesForResolvedMass(r),...rq.requiemOmittedOrdinaryCuesForResolvedMass(r)])];
 assert(omitted.length===21,"omission inventory");
 for(const id of omitted)assert(!ids.has(id),"omitted cue present "+label+" "+id);
 const expected={...rq.requiemAgnusVariantsForResolvedMass(r),...rq.requiemDismissalVariantsForResolvedMass(r)};
 for(const [id,e] of Object.entries(expected)){const a=capture.filter(x=>x.raw.id===id);assert(a.length===1&&a[0].raw.latin===e.lat&&ids.has(id),"variant "+label+" "+id);}
 const dynamic=capture.filter(x=>x.properSlot).map(x=>({id:x.raw.id,slot:x.properSlot,latin:x.raw.latin,english:x.raw.vernacular??null,speakerRole:x.raw.speakerRole??null,displayLanguage:x.raw.displayLanguage??null}));
 for(const [i,id] of ["EPISTLE_OR_LESSON.1","GOSPEL.1"].entries()){const row=dynamic.find(x=>x.id===id);assert(row&&norm(row.latin).includes(norm(refs[c.massNumber][i])),"reading reference "+label+" "+id);}
 const seq=dynamic.find(x=>x.id==="ALLELUIA_TRACT_SEQUENCE.1");
 assert(seq&&norm(seq.latin).startsWith("dies irae dies illa")&&norm(seq.latin).endsWith("dona eis requiem amen"),"sequence endpoints "+label);
 assert(seq.latin.split("\n").filter(x=>x==="_").length===18,"stanza boundaries "+label);
 const visibleNames=out.cards.filter(c=>/^(Gloria|Credo)(?:\s|$)/i.test(c.title)&&c.paragraphs.length).map(c=>({id:c.sectionId,title:c.title,count:c.paragraphs.length}));
 // These are underlying model cards, not proven visible UI cards.
 if(visibleNames.length)issues.push({scenario:label,code:"GLORIA_CREDO_PRESENT_IN_UNDERLYING_MODEL",cards:visibleNames});
 if(seq.displayLanguage!=="LATIN"&&form!=="LOW")issues.push({scenario:label,code:"SEQUENCE_RAW_DISPLAY_POLICY_NOT_LATIN",displayLanguage:seq.displayLanguage});
 const cards=out.cards.map(card=>({sectionId:card.sectionId,title:card.title,sequence:card.sequence,stateOnly:card.stateOnly===true,paragraphs:card.paragraphs.map(p=>({id:p.id,sourceCueIds:p.sourceCueIds??[],speakerRole:p.speakerRole??null,displayLanguage:p.displayLanguage??null}))}));
 rows.push({label,mass:c.massNumber,form,mode,sourcePath:c.sourcePath,cardCount:cards.length,paragraphCount:ps.length,omittedCueCount:omitted.length,variantCount:Object.keys(expected).length,dynamicCount:dynamic.length,gloriaCredoUnderlyingCards:visibleNames.length,sequencePolicy:seq.displayLanguage});
 fixtures.push({label,archiveDerived:true,productionApproved:false,canOpenLiveSession:false,cards,dynamic,variantEvidence:capture.filter(x=>Object.hasOwn(expected,x.raw.id)).map(x=>({id:x.raw.id,latin:x.raw.latin,role:x.raw.speakerRole??null}))});
 }
 assert(JSON.stringify(source)===sourceBefore,"source mutated");
 return {rows,fixtures,issues,checks,loadedModules:L.loadedCount()};
}

