// Executed retained-resolver qualification: {"checks":88,"rejections":23,"contexts":16,"properDrafts":9,"passionHistoricalWitnesses":1,"latinRoleSegments":94,"portugueseRoleSegments":94,"processionDraftRecords":17,"nativePortugueseReplays":0,"approvedTexts":0}
const fail=x=>{throw Error("PT_PALM:"+x)};
const assert=(x,s)=>{if(!x)fail(s)};
const fields=[["INTROIT","introit"],["COLLECT_SET","collects"],["EPISTLE_OR_LESSON","epistle"],["GRADUAL","gradual"],["OFFERTORY","offertory"],["SECRET_SET","secrets"],["PREFACE","preface"],["COMMUNION","communion"],["POSTCOMMUNION_SET","postcommunions"]];
export function inspectPalm(p,m,c){
 assert(m?.schema==="AO_PT_PALM_REVIEW_V1"&&m.productionApproved===false&&m.canOpenLiveSession===false&&c?.language==="pt"&&c.preview===true&&c.production===false&&["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(c.form)&&["LIVE","MISSAL"].includes(c.mode)&&["standalone","afterProcession"].includes(c.entry),"CONTEXT");
 assert(p.sourcePath===m.sourcePath&&p.sourcePath==="Tempora/Quad6-0r"&&p.riteProfile===m.riteProfile&&p.formularyIndex===0&&p.showGloria===false&&p.showCredo===true&&p.calendarCommemorations.length===0,"OWNER");
 assert(p.liturgicalColorPlan.primary==="Red"&&p.liturgicalColorPlan.massColor==="Violet","COLOR");
 assert(m.records.length===9&&new Set(m.records.map(r=>r.slot)).size===9,"RECORDS");
 for(const [slot,key] of fields){const s=m.records.find(s=>s.slot===slot),x=p[key],row=Array.isArray(x)?x[0]:x;assert(s&&row&&(!Array.isArray(x)||x.length===1)&&(row.lat??row.la)===s.la&&s.ptDraft.trim()&&s.renderAllowed===false,"SLOT:"+slot);if(Array.isArray(x))assert(s.conclusion&&s.latinBody+"\n"+s.conclusion.la===s.la&&s.conclusion.amen==="Ámen.","ORATION");}
 const g=m.records.find(s=>s.slot==="GRADUAL");assert(g.parts.length===2&&g.parts.map(x=>x.kind).join(",")==="GRADUAL,TRACT"&&g.parts.map(x=>x.la).join("\n_\n")===p.gradual.lat&&g.parts.map(x=>x.pt).join("\n_\nTracto\n")===g.ptDraft&&!/aleluia/i.test(g.ptDraft),"CHANT");
 assert(p.epistle.lat.includes(m.epistleGesture.latinMarker+" "+m.epistleGesture.anchorLatin)&&m.records.find(s=>s.slot==="EPISTLE_OR_LESSON").ptDraft.includes(m.epistleGesture.anchorPortuguese),"EPISTLE_GESTURE");
 const a=m.passion;assert(p.gospel.lat===a.rawLatin&&a.rawLatin.split(a.deathPause.latinRubric).length===2&&a.rawPortuguese.split(a.deathPause.portugueseRubric).length===2&&a.deathPause.kind==="GESTURE_AND_SILENCE_NOT_SPOKEN"&&a.renderAllowed===false&&a.alignment==="DO_NOT_ZIP_BY_INDEX","PASSION");
 assert(a.latinParts.length===2&&a.portugueseParts.length===2&&a.latinParts.every(x=>x.length>0)&&a.portugueseParts.every(x=>x.length>0)&&a.latinParts.flat().every(x=>["C","J","S"].includes(x.role))&&a.portugueseParts.flat().every(x=>["C","J","S"].includes(x.role)),"ROLES");
 assert(a.latinParts[0].map(x=>x.role).join("")!==a.portugueseParts[0].map(x=>x.role).join(""),"ROLE_HOLD");
 const entry=m.handoff[c.entry];assert(entry.lastGospel===(c.entry==="standalone"?"PROPER_MATTHEW_21_1_9":"OMITTED")&&entry.omitFootPrayers===(c.entry==="afterProcession"),"HANDOFF");
 assert(m.procession.historicalRedLanguage==="ENGLISH_NOT_PORTUGUESE"&&m.procession.records.every(x=>x.renderAllowed===false&&x.latinWitness.every(l=>m.procession.rawLatinPrelude.includes(l))),"RITE_WITNESS");
 return {productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,records:m.records,passionStatus:a.status,entry,colors:m.handoff.colors};
}
export function qualify(p,m){
 let checks=0,rejections=0,contexts=0;const check=(x,s)=>{assert(x,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_PALM:")}check(ok,"REJECT");rejections++};
 const before=JSON.stringify(p);
 for(const form of ["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"])for(const mode of ["LIVE","MISSAL"])for(const entry of ["standalone","afterProcession"]){const o=inspectPalm(p,m,{form,mode,entry,language:"pt",preview:true,production:false});contexts++;check(o.records.length===9,"COUNT");check(!o.canRenderAsReading&&!o.canOpenLiveSession&&!o.productionApproved,"HOLD");check(o.entry.omitFootPrayers===(entry==="afterProcession"),"ENTRY");check(o.passionStatus==="HISTORICAL_WITNESS_UNALIGNED","PASSION_HOLD");}
 const c={form:"LOW",mode:"LIVE",entry:"standalone",language:"pt",preview:true,production:false};
 for(const delta of [{sourcePath:"wrong"},{showGloria:true},{showCredo:false},{formularyIndex:1},{gospel:{lat:"bad"}}])reject(()=>inspectPalm({...p,...delta},m,c));
 for(const [slot,key] of fields){const v=p[key];reject(()=>inspectPalm({...p,[key]:Array.isArray(v)?[{...v[0],lat:"bad"}]:{...v,lat:"bad",la:"bad"}},m,c));}
 for(const delta of [{entry:null},{production:true},{preview:false},{mode:"SIMPLE"},{language:"it"}])reject(()=>inspectPalm(p,m,{...c,...delta}));
 for(const mutate of [x=>x.passion.renderAllowed=true,x=>x.passion.alignment="ZIP",x=>x.handoff.standalone.lastGospel="OMITTED",x=>x.procession.historicalRedLanguage="PORTUGUESE"]){const x=JSON.parse(JSON.stringify(m));mutate(x);reject(()=>inspectPalm(p,x,c));}
 check(JSON.stringify(p)===before,"IMMUTABLE");
 return {checks,rejections,contexts,properDrafts:9,passionHistoricalWitnesses:1,latinRoleSegments:m.passion.latinParts.flat().length,portugueseRoleSegments:m.passion.portugueseParts.flat().length,processionDraftRecords:m.procession.records.length,nativePortugueseReplays:0,approvedTexts:0};
}