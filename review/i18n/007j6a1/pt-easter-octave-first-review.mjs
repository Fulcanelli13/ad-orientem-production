// Executed retained resolver qualification: {"checks":70,"rejections":32,"contexts":32,"days":4,"properOccurrences":40,"sequenceStanzaOccurrences":32,"uniqueSequenceStanzas":8,"canonAndDismissalRows":8,"nativeReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_EASTER_OCTAVE:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function inspect(raw,ledger,day,c){
 assert(c.language==="pt"&&c.preview===true&&c.production===false&&["LIVE","MISSAL"].includes(c.mode)&&["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(c.form),"CONTEXT");
 const p=raw.proper.data;assert(raw.status==="ready"&&day.sourceStatus===raw.status&&day.date===raw.date&&p.sourcePath===day.sourcePath&&day.principalId===raw.day.main.id&&day.formularyIndex===p.formularyIndex,"OWNER");
 assert(day.records.length===10&&new Set(day.records.map(r=>r.slot)).size===10,"SLOTS");
 for(const r of day.records){const val=p[r.key];const la=r.key==="preface"?ledger.after.preface.la:Array.isArray(val)?val[0].lat:val?.lat;assert(r.latin===la&&r.pt.trim()&&r.renderAllowed===false,"TEXT:"+r.slot);if(Array.isArray(val))assert(r.conclusion&&r.conclusion.bodyLatin+"\n"+r.conclusion.latin===la&&r.conclusion.pt.trim()&&r.conclusion.amen==="Ámen.","ORATION");}
 const g=day.records.find(r=>r.slot==="GRADUAL");assert(g.parts.length===2&&g.parts[0].kind==="GRADUAL"&&g.parts[1].kind==="ALLELUIA"&&g.parts.every(p=>p.pt.trim()),"CHANT");
 const normalize=s=>s.replace(/\s+/g," ").trim();assert(normalize(g.parts.map(p=>p.latin).join("\n"))===normalize(g.latin),"CHANT_REASSEMBLY");
 const q=day.sequence;assert(q.raw===p.sequence.lat&&q.stanzas.length===8&&q.stanzas.every(r=>r.pt.trim()&&!r.renderAllowed)&&q.stanzas.map(r=>r.latin).join("\n")+"\n"+q.rubric.latin===q.raw&&!q.rubric.spoken,"SEQUENCE");
 assert(day.flags.rawGloria===p.showGloria&&day.flags.gloria===ledger.after.gloria&&day.flags.gloria===true&&day.flags.credo===true&&day.flags.alleluia&&day.flags.sequence&&day.flags.canon==="EASTER_DAY"&&day.flags.dismissal==="DOUBLE_ALLELUIA","FLAGS");
 assert(eq(day.commemorations,p.calendarCommemorations),"COMM");
 return {canRenderAsReading:false,canOpenLiveSession:false};
}
export function qualify(source,canonSource,m){
 let checks=0,rejections=0,contexts=0;const check=(v,s)=>{assert(v,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_EASTER_OCTAVE:")}check(ok,"REJECT");rejections++};
 const before=JSON.stringify([source,canonSource]);check(m.schema==="AO_PT_EASTER_OCTAVE_FIRST_REVIEW_V1"&&m.status==="REVIEW_ONLY"&&!m.productionApproved&&!m.canOpenLiveSession&&m.days.length===4,"GATE");
 check(m.canon.length===3,"CANON_COUNT");for(const r of m.canon){const a=canonSource.records.find(x=>x.key===r.key);check(eq(r.rows,a.rows.map(x=>({cueId:x.cueId,latin:x.latin,pt:x.draft,renderAllowed:false}))),"CANON_SOURCE");}
 for(const day of m.days){const raw=source.raw.find(r=>r.date===day.date),ledger=source.ledger.find(r=>r.date===day.date);
 for(const mode of ["LIVE","MISSAL"])for(const form of ["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"]){const o=inspect(raw,ledger,day,{mode,form,language:"pt",preview:true,production:false});contexts++;check(!o.canRenderAsReading&&!o.canOpenLiveSession,"HOLD");}
 const c={mode:"LIVE",form:"SOLEMN",language:"pt",preview:true,production:false};
 for(const mutate of [x=>x.records.pop(),x=>x.sourcePath="Tempora/Pasc0-0x",x=>x.flags.gloria=false,x=>x.sequence.rubric.spoken=true,x=>x.sequence.stanzas.pop(),x=>x.records.find(r=>r.slot==="GRADUAL").parts.pop(),x=>x.records[0].renderAllowed=true,x=>x.records.find(r=>r.slot==="COLLECT_SET").conclusion.amen=""]){const copy=JSON.parse(JSON.stringify(day));mutate(copy);reject(()=>inspect(raw,ledger,copy,c));}}
 check(before===JSON.stringify([source,canonSource]),"IMMUTABLE");
 return {checks,rejections,contexts,days:m.days.length,properOccurrences:m.days.reduce((a,d)=>a+d.records.length,0),sequenceStanzaOccurrences:m.days.reduce((a,d)=>a+d.sequence.stanzas.length,0),uniqueSequenceStanzas:8,canonAndDismissalRows:m.canon.reduce((a,r)=>a+r.rows.length,0),nativeReplays:0,approvedTexts:0};
}