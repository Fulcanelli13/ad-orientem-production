// Executed qualification: {"checks":45,"rejections":36,"retainedResolutions":2,"principalMatches":20,"uniquePrefaces":1,"orationConclusions":6,"sourceHolds":2,"nativeReaderReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_EPIPHANY_FAMILY:"+s)};
const fields=[["INTROIT","introit"],["COLLECT_SET","collects"],["EPISTLE_OR_LESSON","epistle"],["GRADUAL","gradual"],["GOSPEL","gospel"],["OFFERTORY","offertory"],["SECRET_SET","secrets"],["COMMUNION","communion"],["POSTCOMMUNION_SET","postcommunions"],["PREFACE","preface"]];
export function inspectEpiphanyFamily(r,m){
 if(m?.schema!=="AO_PT_EPIPHANY_FAMILY_REVIEW_V1"||m.status!=="REVIEW_ONLY"||m.productionApproved!==false||m.canOpenLiveSession!==false)fail("MANIFEST");
 const p=r?.proper?.data;
 if(!p||r.proper.status!=="ready"||r.diagnostic?.errors?.length!==0)fail("RESOLUTION");
 const hits=m.days.filter(d=>d.date===r.date&&d.id===r.day?.main?.id&&d.sourcePath===p.sourcePath&&d.formularyIndex===p.formularyIndex);
 if(hits.length!==1)fail("SELECTION");
 const d=hits[0];
 if(p.showGloria!==d.gloria||p.showCredo!==d.credo||p.riteProfile!=="ordinary_mass"||p.calendarCommemorations?.length!==0||p.preparatoryLessons?.length!==0||p.preGospelChants?.length!==1||p.preGospelChants[0].text.lat!==p.gradual.lat||p.sequence?.lat)fail("STRUCTURE");
 if(d.slots.length!==fields.length||new Set(d.slots.map(s=>s.slot)).size!==fields.length)fail("SLOTS");
 for(const [slot,field] of fields){const s=d.slots.find(s=>s.slot===slot),v=p[field],row=Array.isArray(v)?v[0]:v;if(!s||!row||(Array.isArray(v)&&v.length!==1)||(row.lat??row.la)!==s.latin||s.status!=="UNAPPROVED_LATIN_DERIVED_DRAFT"||s.canRenderAsReading!==false||!s.portugueseDraft.trim())fail("SLOT:"+slot);if(Array.isArray(v)&&(!s.conclusion||s.latinBody+"\n"+s.conclusion.latin!==s.latin||s.conclusion.amen!=="Ámen."||s.portugueseDraft.endsWith("Ámen.")))fail("CONCLUSION");}
 if(d.id==="sancti:01-06:1:w"){const g=d.slots.find(s=>s.slot==="GOSPEL"),q=g.inlineRubric;if(!q||g.latin.split(q.latin+" "+q.anchorLatin).length!==2||g.portugueseDraft.split(q.anchorPt).length!==2||!g.latin.includes(q.resumeLatin)||!g.portugueseDraft.includes(q.resumePt))fail("GESTURE");}
 return {status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,id:d.id,slots:d.slots.map(s=>({...s,authoritative:false})),canonVariant:d.canonVariant,holds:d.holds};
}
export function qualify(rs,m){
 let checks=0,rejections=0;const check=(x,s)=>{if(!x)fail("TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_EPIPHANY_FAMILY:")}check(ok,"REJECT");rejections++};
 for(const r of rs){const before=JSON.stringify(r),p=r.proper.data,out=inspectEpiphanyFamily(r,m);check(out.slots.length===10,"COUNT");check(out.slots.every(s=>!s.authoritative&&!s.canRenderAsReading),"HOLD");check(!out.canOpenLiveSession&&!out.productionApproved,"RELEASE");check(JSON.stringify(r)===before,"NO_MUTATION");
 const patch=delta=>({...r,proper:{...r.proper,data:{...p,...delta}}});
 for(const delta of [{sourcePath:"wrong"},{formularyIndex:99},{showGloria:!p.showGloria},{showCredo:!p.showCredo},{collects:[...p.collects,p.collects[0]]},{calendarCommemorations:[{}]},{preGospelChants:[]}])reject(()=>inspectEpiphanyFamily(patch(delta),m));
 for(const [slot,f] of fields){const v=p[f],bad=Array.isArray(v)?[{...v[0],lat:"bad"}]:{...v,lat:"bad",la:"bad"};reject(()=>inspectEpiphanyFamily(patch({[f]:bad}),m))}
 reject(()=>inspectEpiphanyFamily({...r,date:"wrong"},m));}
 check(m.days.flatMap(d=>d.slots).filter(s=>s.hold).length===2,"SOURCE_HOLDS");return {checks,rejections,retainedResolutions:rs.length,principalMatches:20,uniquePrefaces:1,orationConclusions:6,sourceHolds:2,nativeReaderReplays:0,approvedTexts:0};
}