// Executed retained-resolver qualification: {"checks":320,"rejections":144,"contexts":56,"selectedSecondary":78,"retainedResolutions":8,"principalOccurrences":80,"secondaryOccurrences":15,"nativeReaderReplays":0,"approvedTexts":0,"newPrincipalOccurrences":40,"reusedPrincipalOccurrences":40}
const fields=[["INTROIT","introit"],["COLLECT_SET","collects"],["EPISTLE_OR_LESSON","epistle"],["GRADUAL","gradual"],["GOSPEL","gospel"],["OFFERTORY","offertory"],["SECRET_SET","secrets"],["COMMUNION","communion"],["POSTCOMMUNION_SET","postcommunions"],["PREFACE","preface"]];
const groups=[["COLLECT_SET","collects","Oratio"],["SECRET_SET","secrets","Secreta"],["POSTCOMMUNION_SET","postcommunions","Postcommunio"]];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error("PT_OCTAVE_YEAR:"+s)};
const require=(x,s)=>{if(!x)fail(s)};
const forms=["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"];
export function inspectOctaveYear(r,m,c){
 require(m?.schema==="AO_PT_OCTAVE_YEAR_REVIEW_V1"&&m.status==="REVIEW_ONLY"&&m.productionApproved===false&&m.canOpenLiveSession===false&&forms.includes(c?.form)&&typeof c.conventual==="boolean","CONTEXT");
 const p=r?.proper?.data;
 require(p&&r.proper.status==="ready"&&r.diagnostic?.errors?.length===0&&p.riteProfile==="ordinary_mass","RESOLUTION");
 const hits=m.days.filter(d=>d.date===r.date&&d.id===r.day?.main?.id&&d.sourcePath===p.sourcePath&&d.index===p.formularyIndex);
 require(hits.length===1,"OWNER");const d=hits[0];
 require(same(d.originalFlags,[p.showGloria,p.showCredo])&&same(d.sourceGroupCounts,groups.map(([_,f])=>p[f].length))&&same(d.sourceCommemorationPaths,p.calendarCommemorations.map(c=>({path:c.path??null,prayerSourcePath:c.prayerSourcePath??null}))),"STRUCTURE");
 require(p.preGospelChants.length===1&&p.preGospelChants[0].text.lat===p.gradual.lat&&!p.sequence?.lat,"CHANT");
 require(d.slots.length===10&&new Set(d.slots.map(s=>s.slot)).size===10,"SLOTS");
 for(const [slot,f] of fields){const v=p[f],x=Array.isArray(v)?v[0]:v,s=d.slots.find(s=>s.slot===slot);require(s&&x&&(x.lat??x.la)===s.latin&&s.canRenderAsReading===false&&s.portugueseDraft.trim(),"LATIN:"+slot);if(Array.isArray(v))require(s.latinBody+"\n"+s.conclusion.latin===s.latin&&s.conclusion.amen==="Ámen."&&!s.portugueseDraft.endsWith("Ámen."),"ORATION");}
 require([0,3].includes(d.secondary.length),"SECONDARY");
 for(const s of d.secondary){const g=groups.find(g=>g[0]===s.slot),f=g[1],key=g[2],actual=s.sourceLocation.startsWith("Commemoratio")?p.specialSections.filter(x=>x.id==="Commemoratio "+key).map(x=>x.text.lat):[p[f][1]?.lat];require(actual.length===1&&actual[0]===s.originalLatin&&s.canRenderAsReading===false&&s.latinBody+"\n"+s.conclusion.latin===s.latin,"SECONDARY:"+s.slot);}
 const include=d.secondary.length>0&&(d.secondary[0].classification==="PRIVILEGED"||c.form==="LOW"||c.conventual);
 return {status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,id:d.id,date:d.date,principal:d.slots,secondary:include?d.secondary:[],commemorationDecision:{include,form:c.form,conventual:c.conventual},proposedFlags:d.proposedFlags,canonCandidate:d.canonCandidate,holds:d.holds};
}
export function qualify(rs,m){
 let checks=0,rejections=0,contexts=0,selectedSecondary=0;const check=(b,s)=>{require(b,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_OCTAVE_YEAR:")}check(ok,"REJECT");rejections++};
 for(const r of rs){const p=r.proper.data,before=JSON.stringify(r),d=m.days.find(d=>d.date===r.date);
 for(const form of forms)for(const conventual of (form==="LOW"?[false]:[false,true])){const c={form,conventual},out=inspectOctaveYear(r,m,c);contexts++;check(!out.productionApproved&&!out.canOpenLiveSession&&!out.canRenderAsReading,"RELEASE");check(out.principal.length===10,"PRINCIPAL");const n=d.secondary.length&&(d.secondary[0].classification==="PRIVILEGED"||form==="LOW"||conventual)?3:0;check(out.secondary.length===n,"COMM_DECISION");selectedSecondary+=n;}
 const c={form:"LOW",conventual:false},patch=delta=>({...r,proper:{...r.proper,data:{...p,...delta}}});
 for(const delta of [{sourcePath:"wrong"},{formularyIndex:99},{showGloria:!p.showGloria},{showCredo:!p.showCredo},{collects:[]},{calendarCommemorations:[{}]},{preGospelChants:[]}])reject(()=>inspectOctaveYear(patch(delta),m,c));
 for(const [slot,f] of fields){const v=p[f],bad=Array.isArray(v)?[{...v[0],lat:"wrong"},...v.slice(1)]:{...v,lat:"wrong",la:"wrong"};reject(()=>inspectOctaveYear(patch({[f]:bad}),m,c))}
 reject(()=>inspectOctaveYear(r,m,{form:"LOW"}));check(JSON.stringify(r)===before,"IMMUTABLE");}
 return {checks,rejections,contexts,selectedSecondary,retainedResolutions:rs.length,principalOccurrences:rs.length*10,secondaryOccurrences:m.days.reduce((n,d)=>n+d.secondary.length,0),nativeReaderReplays:0,approvedTexts:0};
}