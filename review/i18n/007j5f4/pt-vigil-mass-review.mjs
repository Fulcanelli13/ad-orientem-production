// Executed against pinned sources and actual native projector using a synthetic base Mass fixture. {"checks":32,"rejections":12,"fixtureProjections":2,"properRows":10,"alleluiaRows":6,"prefaceRows":1,"canonRows":2,"laudsRows":29,"dismissalRows":2,"actualCompiledMassReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_VIGIL_MASS:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function inspect(lines,payload,donor,m){
 assert(m.schema==="AO_PT_VIGIL_MASS_REVIEW_V1"&&m.status==="REVIEW_ONLY"&&!m.productionApproved&&!m.canOpenLiveSession,"GATE");
 const match=(r,la)=>assert(r&&r.latin===la&&r.pt.trim()&&!r.renderAllowed,"TEXT:"+r?.id);
 assert(eq(m.mass.map(r=>r.id),["COLLECT","EPISTLE_HEADING","EPISTLE","ALLELUIA_VERSE","TRACT_1","TRACT_2","GOSPEL_HEADING","GOSPEL","SECRET","POSTCOMMUNION"]),"MASS");
 for(const r of m.mass){match(r,lines[r.line0]);if(r.conclusion)assert(r.conclusion.macro===lines[r.line0+1]&&r.conclusion.pt.trim()&&r.conclusion.amen==="Ámen.","CONCLUSION");}
 assert(m.alleluia.length===6,"ALLELUIA_COUNT");m.alleluia.forEach((r,i)=>{match(r,lines[r.line0]);assert(r.pair===Math.floor(i/2)+1&&r.pitchStep===r.pair&&r.speaker===(i%2?"ALL":"CELEBRANT"),"ALLELUIA_ROLE");});
 const day=donor.ledger.find(r=>r.date==="2027-03-28").after.preface.la;
 match(m.preface,day.replace("in hac potíssimum die","in hac potíssimum nocte"));assert(m.preface.rawNightWitness===lines[605]&&m.preface.latin.includes("nocte")&&!m.preface.latin.includes("Angus"),"PREFACE");
 const canon=donor.canon.canon.filter(x=>x.language==="la");assert(m.canon.length===2,"CANON");m.canon.forEach((r,i)=>{match(r,canon[i].candidate);assert(r.id===canon[i].slot&&r.latin===lines[r.line0]&&r.nativeBinding==="PENDING","CANON_OWNER");});
 const la=payload.donor.lauds.lat.split("\n").filter(Boolean);assert(m.lauds.length===la.length,"LAUDS");m.lauds.forEach((r,i)=>match(r,la[i]));assert(m.lauds.filter(r=>r.kind==="HEADING").length===4&&m.lauds.filter(r=>r.latin.startsWith("℣. Glória Patri")).length===2,"LAUDS_STRUCTURE");
 assert(m.dismissal.length===2,"DISMISSAL");for(const r of m.dismissal){match(r,donor.vigilVariants[r.id].lat);assert(r.witness===lines[r.line0]&&r.pt.includes("aleluia, aleluia"),"DOUBLE_ALLELUIA");}
 const q=m.policy;assert(q.entry==="KYRIE"&&q.gloria&&q.bells==="AT_GLORIA"&&q.lavaboDoxology&&q.laudsAfterAblutions&&q.finalBlessing&&!q.credo&&!q.introit&&!q.offertoryAntiphon&&!q.agnusDei&&!q.pax&&!q.quiDixisti&&!q.communionAntiphon&&!q.lastGospel&&!q.gospelLights,"POLICY");
 return {canOpenLiveSession:false,canRenderAsReading:false};
}
export function qualify(native,lines,payload,donor,m){let checks=0,rejections=0,fixtureProjections=0;const check=(v,s)=>{assert(v,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_VIGIL_MASS:")}check(ok,"REJECT");rejections++};
 const initial=JSON.stringify([lines,payload,donor]);check(!inspect(lines,payload,donor,m).canOpenLiveSession,"HOLD");
 for(const mode of ["LIVE","MISSAL"]){
 // Explicit fixture only: representative source sequence and removable blocks.
 const cards=Array.from({length:30},(_,i)=>({sectionId:"AO.CARD.FIXTURE."+(i+1),sourceSequence:i+1,sequence:i+1,paragraphs:[{id:"KEEP."+i},{id:"REMOVE."+i}],blocks:[{blockId:i===21?"AO.SM.B069":i===25?"AO.SM.B085":"FIXTURE",firstParagraphIndex:1,paragraphCount:1}]}));
 const base={cards,presentationMode:mode,cardForEvent(id){return {card:cards[21]}}};const snapshot=JSON.stringify(cards);
 const o=native.projectEasterVigilMassModel(base,payload);fixtureProjections++;
 check(o.massEntry==="KYRIE"&&o.easterVigil&&o.cards.length===28,"PROJECTION");check(!o.cards.some(c=>[1,21,30].includes(c.sourceSequence)),"OMISSIONS");
 check(o.cards.find(c=>c.sourceSequence===22).paragraphs.length===1,"BLOCK22");
 const la=o.cards.find(c=>c.sectionId==="SP.EASTER_VIGIL.15");check(la.paragraphs[0].id==="EV-LAUDS"&&la.paragraphs[0].latin===m.lauds.map(r=>r.latin).join("\n\n").replace(/\n\n/g,"\n")||la.paragraphs[0].latin.split("\n").filter(Boolean).join("\n")===m.lauds.map(r=>r.latin).join("\n"),"LAUDS_PARENT");
 check(o.cards[la.sequence-2].sourceSequence===26&&o.cards[la.sequence-2].paragraphs.length===1,"LAUDS_PLACEMENT");
 for(const id of ["MC-COM-150","MC-COM-160","MC-END-010"])check(o.cardForEvent(id)===null,"SUPPRESSED");
 check(JSON.stringify(cards)===snapshot,"FIXTURE_IMMUTABLE");
 }
 for(const mutate of [x=>x.productionApproved=true,x=>x.mass.pop(),x=>x.mass[0].latin="bad",x=>x.mass[0].conclusion.macro="$Per Dominum",x=>x.alleluia.pop(),x=>x.alleluia[0].speaker="ALL",x=>x.preface.latin=x.preface.sourceDayLatin,x=>x.canon.pop(),x=>x.lauds.pop(),x=>x.dismissal[1].pt="Graças a Deus.",x=>x.policy.agnusDei=true,x=>x.policy.lastGospel=true]){const c=JSON.parse(JSON.stringify(m));mutate(c);reject(()=>inspect(lines,payload,donor,c));}
 check(initial===JSON.stringify([lines,payload,donor]),"IMMUTABLE");
 return {checks,rejections,fixtureProjections,properRows:m.mass.length,alleluiaRows:6,prefaceRows:1,canonRows:2,laudsRows:m.lauds.length,dismissalRows:2,actualCompiledMassReplays:0,approvedTexts:0};
}