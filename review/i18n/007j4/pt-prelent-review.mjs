// Executed qualification: {"checks":177,"rejections":78,"contexts":24,"retainedResolutions":3,"principalMatches":30,"tractParts":3,"proposedLatinRepairs":1,"nativePortugueseReplays":0,"approvedTexts":0}
const fields=[["INTROIT","introit"],["COLLECT_SET","collects"],["EPISTLE_OR_LESSON","epistle"],["GRADUAL","gradual"],["GOSPEL","gospel"],["OFFERTORY","offertory"],["SECRET_SET","secrets"],["COMMUNION","communion"],["POSTCOMMUNION_SET","postcommunions"],["PREFACE","preface"]];
const forms=["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"],modes=["LIVE","MISSAL"];
const fail=s=>{throw Error("PT_PRELENT:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
export function inspectPreLent(r,m,c){
 assert(m?.schema==="AO_PT_PRELENT_REVIEW_V1"&&m.productionApproved===false&&m.canOpenLiveSession===false&&c?.language==="pt"&&c.preview===true&&c.production===false&&forms.includes(c.form)&&modes.includes(c.mode),"CONTEXT");
 const p=r?.proper?.data;assert(p&&r.proper.status==="ready"&&r.diagnostic?.errors?.length===0,"RESOLUTION");
 const hits=m.days.filter(d=>d.id===r.day?.main?.id&&d.date===r.date&&d.sourcePath===p.sourcePath&&d.formularyIndex===p.formularyIndex);
 assert(hits.length===1,"OWNER");const d=hits[0];
 assert(p.riteProfile==="ordinary_mass"&&p.showGloria===false&&p.hasGloria===false&&p.showCredo===true&&p.hasCredo===true&&p.calendarCommemorations?.length===0&&p.preparatoryLessons?.length===0&&p.sourceRules===d.sourceRules,"FLAGS");
 assert(p.preGospelChants?.length===1&&p.preGospelChants[0].kind==="graduale"&&p.preGospelChants[0].text.lat===p.gradual.lat&&!p.sequence?.lat,"CHANT_SOURCE");
 assert(d.slots.length===10&&new Set(d.slots.map(s=>s.slot)).size===10,"SLOTS");
 for(const [slot,f] of fields){const x=p[f],row=Array.isArray(x)?x[0]:x,s=d.slots.find(x=>x.slot===slot);
 assert(s&&row&&(!Array.isArray(x)||x.length===1)&&(row.lat??row.la)===s.originalLatin&&s.canRenderAsReading===false&&s.portugueseDraft.trim(),"TEXT:"+slot);
 if(s.latin!==s.originalLatin)assert(r.date==="2027-01-24"&&slot==="SECRET_SET"&&s.repair==="SEPTUAGESIMA_SECRET_REPLACEMENT_PROPOSED"&&s.originalLatin.startsWith("Accépta sit")&&s.latin.startsWith("Munéribus nostris, quǽsumus"),"REPAIR");
 if(Array.isArray(x))assert(s.conclusion&&s.latinBody+"\n"+s.conclusion.latin===s.latin&&s.conclusion.amen==="Ámen."&&!s.portugueseDraft.endsWith("Ámen."),"ORATION");
 }
 const g=d.slots.find(s=>s.slot==="GRADUAL"),parts=g.chantParts;
 assert(parts?.map(x=>x.kind).join(",")==="GRADUAL,TRACT"&&parts.map(x=>x.latin).join("\n_\nTractus\n")===p.gradual.lat&&parts.map(x=>x.pt).join("\n_\nTracto\n")===g.portugueseDraft,"EXACT_SPLIT");
 assert(parts.every(x=>x.pt.trim()&&x.latin.trim()&&!/allel[úu]ja|aleluia/i.test(x.latin+" "+x.pt)&&x.sourceRef===d.sourcePath+":Graduale#"+x.kind),"CHANT_CONTENT");
 const w=m.priorNativeStructuralWitness.filter(w=>w.date===r.date&&w.id===d.id&&w.form===c.form);
 assert(w.length===1,"PRIOR_WITNESS");const model=w[0].models.find(m=>m.mode===c.mode);
 assert(model&&model.canon==="ORDINARY"&&model.tract.length===1&&model.tract[0].id===parts[1].paragraphCandidate&&model.tract[0].sourcePath===parts[1].sourceRef,"PRIOR_TRACT");
 assert(d.preface==="Trinitate"&&d.canonCandidate==="ORDINARY"&&d.dismissalCandidate==="DISMISSAL_ORDINARY","SEASON_POLICY");
 return {status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,id:d.id,slots:d.slots,chants:parts,gloria:false,alleluia:false,credo:true,canonCandidate:d.canonCandidate,dismissalCandidate:d.dismissalCandidate,priorModelCardCount:model.visibleCards,holds:d.holds};
}
export function qualify(rs,m){
 let checks=0,rejections=0,contexts=0;const check=(x,s)=>{assert(x,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_PRELENT:")}check(ok,"REJECT");rejections++};
 for(const r of rs){let before=JSON.stringify(r),p=r.proper.data;
 for(const form of forms)for(const mode of modes){const out=inspectPreLent(r,m,{form,mode,language:"pt",preview:true,production:false});contexts++;check(out.slots.length===10,"COUNT");check(out.chants.length===2,"CHANT");check(!out.gloria&&!out.alleluia&&out.credo,"SEASON");check(!out.productionApproved&&!out.canOpenLiveSession&&!out.canRenderAsReading,"RELEASE");}
 const c={form:"LOW",mode:"LIVE",language:"pt",preview:true,production:false},patch=delta=>({...r,proper:{...r.proper,data:{...p,...delta}}});
 for(const delta of [{sourcePath:"bad"},{formularyIndex:9},{showGloria:true},{showCredo:false},{calendarCommemorations:[{}]},{preGospelChants:[]},{sourceRules:"bad"},{collects:[]}])reject(()=>inspectPreLent(patch(delta),m,c));
 for(const [slot,f] of fields){const v=p[f],bad=Array.isArray(v)?[{...v[0],lat:"bad"}]:{...v,lat:"bad",la:"bad"};reject(()=>inspectPreLent(patch({[f]:bad}),m,c));}
 for(const delta of [{language:"it"},{production:true},{preview:false},{mode:"SIMPLE"},{form:"bad"}])reject(()=>inspectPreLent(r,m,{...c,...delta}));
 for(const kind of ["DROP_TRACT","ADD_ALLELUIA","DUPLICATE_TRACT"]){const copy=JSON.parse(JSON.stringify(m)),g=copy.days.find(d=>d.date===r.date).slots.find(s=>s.slot==="GRADUAL");if(kind==="DROP_TRACT")g.chantParts.pop();else if(kind==="ADD_ALLELUIA"){g.chantParts[1].pt+=" Aleluia.";g.portugueseDraft+=" Aleluia.";}else g.chantParts.push(g.chantParts[1]);reject(()=>inspectPreLent(r,copy,c));}
 check(JSON.stringify(r)===before,"IMMUTABLE");
 }
 return {checks,rejections,contexts,retainedResolutions:rs.length,principalMatches:rs.length*10,tractParts:rs.length,proposedLatinRepairs:1,nativePortugueseReplays:0,approvedTexts:0};
}