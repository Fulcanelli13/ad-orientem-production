// Executed retained-payload qualification: {"checks":114,"rejections":48,"contexts":16,"retainedResolutions":2,"principalMatches":20,"nativePortugueseReplays":0,"approvedTexts":0,"created":13,"reused":7,"donorRows":8}
const fields=[["INTROIT","introit"],["COLLECT_SET","collects"],["EPISTLE_OR_LESSON","epistle"],["GRADUAL","gradual"],["GOSPEL","gospel"],["OFFERTORY","offertory"],["SECRET_SET","secrets"],["COMMUNION","communion"],["POSTCOMMUNION_SET","postcommunions"],["PREFACE","preface"]];
const forms=["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"];
const fail=s=>{throw Error("PT_POST_EPIPHANY:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
export function inspect(r,m,c){
 assert(m?.schema==="AO_PT_POST_EPIPHANY_REVIEW_V1"&&m.status==="REVIEW_ONLY"&&m.productionApproved===false&&m.canOpenLiveSession===false&&c?.language==="pt"&&c.preview===true&&c.production===false&&forms.includes(c.form)&&["LIVE","MISSAL"].includes(c.mode),"CONTEXT");
 const p=r?.proper?.data;
 assert(p&&r.proper.status==="ready"&&r.diagnostic?.errors?.length===0,"RESOLUTION");
 const hits=m.days.filter(d=>d.date===r.date&&d.id===r.day?.main?.id&&d.sourcePath===p.sourcePath&&d.formularyIndex===p.formularyIndex);
 assert(hits.length===1,"OWNER");const d=hits[0];
 assert(p.riteProfile==="ordinary_mass"&&p.showGloria===true&&p.showCredo===true&&p.hasGloria===true&&p.hasCredo===true&&p.calendarCommemorations?.length===0&&p.preparatoryLessons?.length===0&&p.sourceRules===d.rules,"STRUCTURE");
 assert(p.preGospelChants?.length===1&&p.preGospelChants[0].text.lat===p.gradual.lat&&!p.sequence?.lat,"CHANT");
 assert(d.slots.length===10&&new Set(d.slots.map(x=>x.slot)).size===10&&d.canonCandidate==="ORDINARY","SLOTS");
 for(const [slot,f] of fields){const s=d.slots.find(x=>x.slot===slot),v=p[f],row=Array.isArray(v)?v[0]:v;assert(s&&row&&(!Array.isArray(v)||v.length===1)&&(row.lat??row.la)===s.latin&&s.status==="UNAPPROVED_LATIN_DERIVED_DRAFT"&&s.canRenderAsReading===false&&s.portugueseDraft.trim(),"TEXT:"+slot);if(Array.isArray(v))assert(s.conclusion&&s.latinBody+"\n"+s.conclusion.latin===s.latin&&s.conclusion.amen==="Ámen."&&!s.portugueseDraft.endsWith("Ámen."),"ORATION");}
 const pf=d.slots.find(x=>x.slot==="PREFACE");
 assert((d.prefaceOwner==="Epi"&&pf.latin.startsWith("de Epiphania Domini\n"))||(d.prefaceOwner==="Trinitate"&&pf.latin.startsWith("de sanctissima Trinitate\n")),"PREFACE");
 const witness=m.priorNativeStructuralWitness.filter(w=>w.date===r.date&&w.id===d.id&&w.form===c.form&&w.conventual===false);
 assert(witness.length===1&&witness[0].commemoration===false,"PRIOR_WITNESS");
 const model=witness[0].models.find(w=>w.mode===c.mode);
 assert(model&&model.canon==="ORDINARY"&&model.tract.length===0&&model.prayerParagraphs.join(",")==="COLLECT_SET.1,SECRET_SET.1,POSTCOMMUNION_SET.1","PRIOR_MODEL");
 return {status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,id:d.id,mode:c.mode,form:c.form,slots:d.slots,canonCandidate:d.canonCandidate,priorModelCardCount:model.visibleCards,holds:d.holds};
}
export function qualify(rs,m){
 let checks=0,rejections=0,contexts=0;const check=(x,s)=>{assert(x,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_POST_EPIPHANY:")}check(ok,"REJECT");rejections++};
 for(const r of rs){const before=JSON.stringify(r),p=r.proper.data;for(const form of forms)for(const mode of ["LIVE","MISSAL"]){let out=inspect(r,m,{form,mode,language:"pt",preview:true,production:false});contexts++;check(out.slots.length===10,"COUNT");check(!out.productionApproved&&!out.canOpenLiveSession&&!out.canRenderAsReading,"RELEASE");check(out.canonCandidate==="ORDINARY","CANON");check(out.priorModelCardCount===(mode==="LIVE"?(form==="LOW"||form==="MISSA_CANTATA_SIMPLE"?63:64):(form==="LOW"||form==="MISSA_CANTATA_SIMPLE"?66:67)),"PRIOR_COUNT");}
 const c={form:"LOW",mode:"LIVE",language:"pt",preview:true,production:false},patch=delta=>({...r,proper:{...r.proper,data:{...p,...delta}}});
 for(const delta of [{sourcePath:"bad"},{formularyIndex:9},{showGloria:false},{showCredo:false},{calendarCommemorations:[{}]},{preGospelChants:[]},{sourceRules:"bad"},{collects:[]}])reject(()=>inspect(patch(delta),m,c));
 for(const [slot,f] of fields){let v=p[f],bad=Array.isArray(v)?[{...v[0],lat:"bad"}]:{...v,lat:"bad",la:"bad"};reject(()=>inspect(patch({[f]:bad}),m,c));}
 for(const delta of [{language:"it"},{production:true},{preview:false},{mode:"SIMPLE"},{form:"bad"}])reject(()=>inspect(r,m,{...c,...delta}));
 reject(()=>inspect({...r,date:"bad"},m,c));check(before===JSON.stringify(r),"IMMUTABLE");
 }
 return {checks,rejections,contexts,retainedResolutions:rs.length,principalMatches:rs.length*10,nativePortugueseReplays:0,approvedTexts:0};
}