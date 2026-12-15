// Executed qualification against pinned stabilization projections: {"checks":305,"rejections":110,"contexts":48,"sourceDays":5,"principalRecords":55,"ashSpecialRecords":5,"ashesRiteDraftRecords":13,"nativePortugueseReplays":0,"approvedTexts":0}
const fields=["INTROIT","COLLECT_SET","EPISTLE_OR_LESSON","GRADUAL","ALLELUIA_TRACT_SEQUENCE","GOSPEL","OFFERTORY","SECRET_SET","PREFACE","COMMUNION","POSTCOMMUNION_SET"];
const fail=s=>{throw Error("PT_LENT:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
export function inspect(source,m,ctx){
 assert(m?.schema==="AO_PT_LENT_REVIEW_V1"&&m.productionApproved===false&&m.canOpenLiveSession===false&&ctx?.language==="pt"&&ctx.preview===true&&ctx.production===false&&["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(ctx.form)&&["LIVE","MISSAL"].includes(ctx.mode),"CONTEXT");
 const hits=m.days.filter(d=>d.date===source.date&&d.sourcePath===source.sourcePath&&d.formularyIndex===source.formulary.index);assert(hits.length===1,"OWNER");const d=hits[0],ash=d.date==="2027-02-10",key=ctx.form==="LOW"?"LOW":"SUNG";
 assert(source.riteProfile==="ordinary_mass"&&!source.isRequiem&&source.commemorations.length===0&&source.showGloria===false&&source.showCredo===!ash&&source.preface.heading==="de Quadragesima"&&source.color===d.color,"FLAGS");
 assert(d.records.length===11&&new Set(d.records.map(r=>r.slot)).size===11,"SLOTS");
 for(const k of fields){const r=d.records.find(r=>r.slot===k),p=source.slots[k]?.paras?.[key]?.find(p=>p.id===r?.id);assert(r&&p&&r.latin===p.la&&p.kind===r.kind&&p.group===r.group&&p.speaker===r.roles[key]&&r.ptDraft.trim()&&!r.renderAllowed,"PARAGRAPH:"+k);
 if(k.endsWith("_SET"))assert(r.conclusion&&r.latinBody+"\n"+r.conclusion.la===r.latin&&r.conclusion.amenCue&&(!r.conclusion.audibleTailCue||k==="SECRET_SET"),"CONCLUSION");}
 const chants=d.records.filter(r=>["GRADUAL","ALLELUIA_TRACT_SEQUENCE"].includes(r.slot));assert(chants.length===2&&chants.every(x=>!/allel[úu]ja|aleluia/i.test(x.latin+" "+x.ptDraft)),"CHANTS");
 let special=null;if(ash){assert(["standalone-mass","mass-after-blessing-and-imposition"].includes(ctx.entry),"EXPLICIT_ASH_ENTRY");
 const s=m.ashSpecial;assert(source.special.tractLast.la===s.tractLast.la&&s.tractLast.gestureScope==="UNQUALIFIED"&&s.superPopulum.length===4,"ASH_SPECIAL");
 for(let i=0;i<4;i++){const r=s.superPopulum[i],p=source.special.superPopulum[i];assert(r.id===p.id&&r.la===p.la&&r.kind===p.kind&&JSON.stringify(r.speakerByForm)===JSON.stringify(p.speakerByForm)&&r.pt.trim(),"SUPER_POPULUM");}
 special={tractLast:s.tractLast,superPopulum:s.superPopulum.map(r=>({...r,selectedSpeaker:r.speakerByForm?r.speakerByForm[ctx.form==="SOLEMN"?"solemn":ctx.form==="LOW"?"low":"cantata"]:r.speaker})),omitFootPrayers:ctx.entry==="mass-after-blessing-and-imposition",entry:ctx.entry};
 }else assert(!ctx.entry,"UNEXPECTED_ASH_ENTRY");
 return {status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,records:d.records,chants,special,gloria:false,credo:!ash,alleluia:false};
}
export function qualify(sources,m){
 let checks=0,rejections=0,contexts=0;const check=(x,s)=>{assert(x,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_LENT:")}check(ok,"REJECT");rejections++};
 for(const s of sources){const before=JSON.stringify(s),ash=s.date==="2027-02-10";
 for(const form of ["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"])for(const mode of ["LIVE","MISSAL"])for(const entry of (ash?["standalone-mass","mass-after-blessing-and-imposition"]:[null])){const o=inspect(s,m,{form,mode,entry,language:"pt",preview:true,production:false});contexts++;check(o.records.length===11&&o.chants.length===2,"RECORDS");check(!o.gloria&&!o.alleluia&&o.credo===!ash,"FLAGS");check(!o.productionApproved&&!o.canOpenLiveSession&&!o.canRenderAsReading,"HOLD");if(ash){check(o.special.omitFootPrayers===(entry==="mass-after-blessing-and-imposition"),"HANDOFF");check(o.special.superPopulum[1].selectedSpeaker===(form==="SOLEMN"?"DEACON":"PRIEST"),"INVITATION");}}
 const c={form:"LOW",mode:"LIVE",entry:ash?"standalone-mass":null,language:"pt",preview:true,production:false};
 for(const delta of [{date:"wrong"},{sourcePath:"wrong"},{showGloria:true},{showCredo:ash},{color:"wrong"},{commemorations:[{}]}])reject(()=>inspect({...s,...delta},m,c));
 for(const k of fields){const bad=JSON.parse(JSON.stringify(s));bad.slots[k].paras.LOW[0].la="wrong";reject(()=>inspect(bad,m,c));}
 for(const delta of [{production:true},{preview:false},{language:"it"},{mode:"SIMPLE"},{entry:ash?null:"standalone-mass"}])reject(()=>inspect(s,m,{...c,...delta}));check(JSON.stringify(s)===before,"IMMUTABLE");
 }
 const rite=m.ashesRite;check(rite.records.length===13&&new Set(rite.records.map(r=>r.id)).size===13,"RITE_COUNT");for(const r of rite.records)check(rite.rawPrelude.includes(r.la)&&r.pt.trim()&&!r.renderAllowed,"RITE_ANCHOR");
 return {checks,rejections,contexts,sourceDays:sources.length,principalRecords:sources.length*11,ashSpecialRecords:5,ashesRiteDraftRecords:13,nativePortugueseReplays:0,approvedTexts:0};
}