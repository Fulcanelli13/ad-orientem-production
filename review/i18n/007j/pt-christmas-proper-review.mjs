// Trusted committed manifest; no autonomous date/Proper selection.
const fail=s=>{throw Error("PT_CHRISTMAS:"+s)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function inspectChristmasProper(manifest,selected){
 if(manifest?.schema!=="AO_PT_CHRISTMAS_PROPER_REVIEW_V1"||manifest.status!=="REVIEW_ONLY"||manifest.productionApproved!==false||manifest.canOpenLiveSession!==false)fail("MANIFEST");
 const hits=manifest.days.filter(d=>d.date===selected?.date&&d.id===selected.id&&d.formularyIndex===selected.formularyIndex&&d.sourcePath===selected.sourcePath);
 if(hits.length!==1)fail("SELECTION");
 const d=hits[0];
 if(selected.gloria!==d.gloria||selected.credo!==d.credo||!same(selected.slots,d.slots.map(s=>({slot:s.slot,latin:s.latin}))))fail("SOURCE_IDENTITY");
 if(d.slots.length!==10||d.slots.some(s=>s.canRenderAsReading!==false||s.status!=="UNAPPROVED_LATIN_DERIVED_DRAFT"))fail("DRAFT");
 return Object.freeze({date:d.date,id:d.id,status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,rows:Object.freeze(d.slots.map(s=>Object.freeze({slot:s.slot,latin:s.latin,pt:s.portugueseDraft,conclusion:s.conclusion,inlineRubric:s.inlineRubric,authoritative:false}))),holds:Object.freeze([...manifest.releaseHolds,...d.holds])});
}
export function qualifyChristmas(manifest,retained,calendar){
 let checks=0,rejects=0;const assert=(b,s)=>{if(!b)fail(s);checks++};
 assert(manifest.days.length===5,"FORMULARIES");assert(manifest.dawn.length===3,"DAWN");
 const reject=x=>{let ok=false;try{inspectChristmasProper(manifest,x)}catch(e){ok=String(e).includes("PT_CHRISTMAS:")}assert(ok,"NEGATIVE");rejects++};
 for(const [i,d] of manifest.days.entries()){
 const r=retained.days[i],selected={date:r.date,id:r.principalId,formularyIndex:r.formularyIndex,sourcePath:r.path,gloria:r.gloria,credo:r.credo,slots:r.slots.map(s=>({slot:s.slot,latin:s.latin}))};
 assert(calendar.dates.find(x=>x.date===d.date)?.primary.includes(d.id),"CALENDAR");
 const out=inspectChristmasProper(manifest,selected);
 assert(out.rows.length===10&&!out.canRenderAsReading&&!out.canOpenLiveSession,"REVIEW_ONLY");
 for(const [j,s] of d.slots.entries()){
 assert(s.latin===r.slots[j].latin&&s.slot===r.slots[j].slot,"LATIN");assert(s.portugueseDraft.trim().length>0,"PT");assert(s.source.historicalPortuguese.rows.length>0,"ARCHIVE");
 if(s.conclusion){assert(s.latinBody+"\n"+s.conclusion.latin===s.latin,"CONCLUSION");assert(s.conclusion.amen==="Ámen."&&!/Ámen\.$/.test(s.portugueseDraft),"AMEN_SEPARATE");}
 if(s.slot==="INTROIT"){const rows=s.portugueseDraft.split("\n");assert(rows.length===4&&rows[0]===rows[3],"ANTIPHON_REPEAT");}
 }
 reject({...selected,id:"wrong"});reject({...selected,formularyIndex:99});reject({...selected,sourcePath:"wrong"});reject({...selected,gloria:!selected.gloria});reject({...selected,slots:selected.slots.slice(1)});reject({...selected,slots:selected.slots.map((s,j)=>j?s:{...s,latin:s.latin+" altered"})});
 }
 assert(manifest.dawn[2].comparison==="CONTRADICTION"&&manifest.dawn[2].actualLatin!==manifest.dawn[2].expectedLatin,"DAWN_HOLD");
 assert(manifest.dawn.every(x=>x.canRenderAsReading===false),"DAWN_NOT_INSERTED");
 assert(manifest.days[4].slots.find(x=>x.slot==="GOSPEL").inlineRubric?.latin==="(Hic genuflectitur)","RUBRIC");
 assert(!manifest.days[4].slots.some(x=>x.key==="Ultima Evangelium"),"LAST_GOSPEL_HELD");
 return {assertionsPassed:checks,assertionsFailed:0,expectedRejections:rejects,principalFormularies:5,principalSlotDrafts:50,orationsWithSeparateConclusions:15,dawnSpecialDrafts:3,dawnInserted:0,actualApprovedTexts:0};
}
