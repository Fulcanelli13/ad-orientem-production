// Pins: {"principal":{"path":"review/i18n/007l/christmas-resolver-batch-c.json","blob":"4489b5a06d0a8687e5f425c9239c73d72829b0dc"},"options":{"path":"review/i18n/007l/christmas-options-batch-b.json","blob":"c310a0bf1f22592e35e7d736f41bbbcc796d9af1"},"advent":{"path":"review/i18n/007l/it-advent-iv-preface-repair.v1.json","blob":"3ed693d64c902abc492872e42db92ce03a6ff68e"},"dawn":{"path":"review/i18n/007l/it-dawn-commemoration-review.v1.json","blob":"1905cd46f58cefce1b093f09f8a7416635b93607"},"pt":{"path":"review/i18n/007j/pt-christmas-proper-review.json","blob":"c4ea8bc44e1c724eeccf7fc321dbd59b9ff1a69c"}}
// Isolated V8 result: {"checks":127,"rejections":102,"rows":[{"id":"tempora:Adv4-0:1:v","principal":10,"secondary":0,"repairs":0,"normalLastGospel":null,"canonVariant":null,"gesture":null},{"id":"sancti:12-24:1:v","principal":10,"secondary":0,"repairs":0,"normalLastGospel":null,"canonVariant":null,"gesture":null},{"id":"sancti:12-25m1:1:w","principal":10,"secondary":0,"repairs":0,"normalLastGospel":null,"canonVariant":"NIGHT","gesture":null},{"id":"sancti:12-25m2:1:w","principal":10,"secondary":3,"repairs":0,"normalLastGospel":null,"canonVariant":"DAY","gesture":null},{"id":"sancti:12-25m3:1:w","principal":10,"secondary":0,"repairs":1,"normalLastGospel":false,"canonVariant":"DAY","gesture":"ANCHOR_VERIFIED_NOT_MOUNTED"}],"actualRetainedResolverPayloads":5,"principalMatches":50,"secondaryCandidates":3,"nativeReaderReplays":0,"approvedTexts":0}
// Portuguese Christmas: actual retained resolver payload -> non-launchable editorial sidecar.
// No mutation or native reader execution. No Italian translation content consumed.
const fail=s=>{throw Error("PT_CHRISTMAS_REPLAY:"+s)};
const require=(b,s)=>{if(!b)fail(s)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fields={INTROIT:"introit",COLLECT_SET:"collects",EPISTLE_OR_LESSON:"epistle",GRADUAL:"gradual",GOSPEL:"gospel",OFFERTORY:"offertory",SECRET_SET:"secrets",COMMUNION:"communion",POSTCOMMUNION_SET:"postcommunions",PREFACE:"preface"};
const groups=[["COLLECT_SET","Commemoratio Oratio"],["SECRET_SET","Commemoratio Secreta"],["POSTCOMMUNION_SET","Commemoratio Postcommunio"]];
const exact=(s,a,b)=>{require(typeof s==="string"&&s.split(a).length===2,"ANCHOR:"+a);return s.replace(a,b)};
export function preparePortugueseChristmasReview(r,m,dawn){
 require(m?.schema==="AO_PT_CHRISTMAS_PROPER_REVIEW_V1"&&m.productionApproved===false&&m.canOpenLiveSession===false,"MANIFEST");
 const p=r?.proper?.data,id=r?.day?.main?.id;
 require(p&&r.proper.status==="ready"&&r.diagnostic?.errors?.length===0,"RESOLUTION");
 const hits=m.days.filter(d=>d.date===r.date&&d.id===id&&d.formularyIndex===p.formularyIndex&&d.sourcePath===p.sourcePath);
 require(hits.length===1,"SELECTION");
 const d=hits[0];
 require(p.riteProfile==="ordinary_mass"&&p.showGloria===d.gloria&&p.showCredo===d.credo&&p.calendarCommemorations?.length===0&&p.preparatoryLessons?.length===0,"FLAGS");
 require(d.slots.length===10&&new Set(d.slots.map(s=>s.slot)).size===10,"SLOTS");
 const slots=d.slots.map(s=>{
  const f=fields[s.slot],v=p[f],row=Array.isArray(v)?v[0]:v;
  require(f&&row&&(!Array.isArray(v)||v.length===1)&&(row.lat??row.la)===s.latin&&s.status==="UNAPPROVED_LATIN_DERIVED_DRAFT"&&s.canRenderAsReading===false&&s.portugueseDraft?.trim(),"LATIN:"+s.slot);
  return {slot:s.slot,latin:s.latin,pt:s.portugueseDraft,conclusion:s.conclusion??null,authoritative:false,canRenderAsReading:false};
 });
 require(p.preGospelChants?.length===1&&p.preGospelChants[0].text.lat===p.gradual.lat&&!p.sequence?.lat,"CHANT");
 const commemoration=[],repairs=[];
 let normalLastGospel=null,gesture=null,canonVariant=null;
 if(id==="sancti:12-25m2:1:w"){
  require(dawn?.productionApproved===false&&dawn.id===id&&dawn.selectedIndex===1&&dawn.rows?.length===3&&m.dawn.length===3,"DAWN_WITNESS");
  for(const [slot,key] of groups){
   const pt=m.dawn.find(x=>x.key===key),w=dawn.rows.find(x=>x.key===key),special=p.specialSections.filter(x=>x.id===key);
   require(pt&&w&&special.length===1&&special[0].text.lat===pt.actualLatin&&pt.actualLatin===w.actualLatin&&pt.expectedLatin===w.expectedLatin&&special[0].text.en===w.actualEnglish&&special[0].text.fr===w.actualFrench,"DAWN_SOURCE:"+key);
   require(pt.conclusion?.amen==="Ámen."&&pt.expectedLatin.endsWith(pt.conclusion.latin)&&!pt.expectedLatin.includes("N. et N."),"DAWN_PRAYER");
   const repair=pt.expectedLatin!==pt.actualLatin;
   require(repair===(key==="Commemoratio Postcommunio"),"DAWN_REPAIR");
   const lines=pt.expectedLatin.split("\n"),heading=lines[0].startsWith("Pro S.")?lines.shift():null;
   const conclusion=lines.pop();
   require(conclusion===pt.conclusion.latin&&lines.length===1,"DAWN_BOUNDARY");
   commemoration.push({slot,key,identity:"st-anastasia",title:"Comemoração de Santa Anastácia",latinHeading:heading,latinBody:lines[0],portugueseBody:pt.portugueseDraft,conclusion:pt.conclusion,source:w.source,actualLatin:pt.actualLatin,repair,authoritative:false,canRenderAsReading:false,status:"PROPOSED_SECOND_GROUP_NOT_INSERTED"});
  }
 }
 if(id==="sancti:12-25m3:1:w"){
  const ep=slots.find(s=>s.slot==="EPISTLE_OR_LESSON"),g=slots.find(s=>s.slot==="GOSPEL");
  repairs.push({slot:ep.slot,originalLatin:ep.latin,proposedLatin:exact(ep.latin,"substántia? ejus","substántiæ ejus"),status:"PROPOSED_CANONICAL_CORRECTION"});
  require(String(p.sourceRules).split("\n").includes("(rubrica 1960) no Ultima Evangelium"),"LAST_GOSPEL_RULE");
  normalLastGospel=false;
  require(g.latin.split("(Hic genuflectitur) Et Verbum caro factum est").length===2&&g.pt.split("E o Verbo fez-se carne,").length===2,"INCARNATION");
  gesture={slot:"GOSPEL",action:"GENUFLECT",latin:"Et Verbum caro factum est",pt:"E o Verbo fez-se carne",resumeLatin:"et habitávit in nobis",resumePt:"e habitou entre nós",status:"ANCHOR_VERIFIED_NOT_MOUNTED"};
 }
 if(["sancti:12-25m1:1:w","sancti:12-25m2:1:w","sancti:12-25m3:1:w"].includes(id))canonVariant=p.formularyIndex===0?"NIGHT":"DAY";
 return {id,date:r.date,formularyIndex:p.formularyIndex,status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,slots,commemoration,repairs,normalLastGospel,gesture,canonVariant,holds:[...m.releaseHolds,...d.holds,"NATIVE_CHRISTMAS_REPLAY_NOT_EXECUTED"]};
}
export function qualifyRetainedChristmas(resolutions,m,dawn){
 let checks=0,rejections=0;const check=(b,s)=>{require(b,"TEST:"+s);checks++};
 const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_CHRISTMAS_REPLAY:")}check(ok,"REJECT");rejections++};
 const rows=[];
 for(const r of resolutions){
  const before=JSON.stringify(r),out=preparePortugueseChristmasReview(r,m,dawn),p=r.proper.data;
  check(out.slots.length===10,"SLOTS");check(out.slots.every(s=>!s.authoritative&&!s.canRenderAsReading),"HOLD");check(!out.productionApproved&&!out.canOpenLiveSession&&!out.canRenderAsReading,"RELEASE");check(JSON.stringify(r)===before,"IMMUTABLE");
  const withProper=delta=>({...r,proper:{...r.proper,data:{...p,...delta}}});
  for(const delta of [{sourcePath:"wrong"},{formularyIndex:99},{showGloria:!p.showGloria},{showCredo:!p.showCredo},{collects:[...p.collects,p.collects[0]]},{calendarCommemorations:[{}]},{preparatoryLessons:[{}]},{preGospelChants:[]}])reject(()=>preparePortugueseChristmasReview(withProper(delta),m,dawn));
  for(const field of Object.values(fields)){const v=p[field],bad=Array.isArray(v)?[{...v[0],lat:"altered"}]:{...v,lat:"altered",la:"altered"};reject(()=>preparePortugueseChristmasReview(withProper({[field]:bad}),m,dawn))}
  reject(()=>preparePortugueseChristmasReview({...r,date:"1900-01-01"},m,dawn));
  reject(()=>preparePortugueseChristmasReview({...r,diagnostic:{errors:["bad"]}},m,dawn));
  if(out.commemoration.length){check(out.commemoration.length===3,"DAWN");check(out.commemoration.filter(x=>x.repair).length===1,"REPAIR");check(out.commemoration.every(x=>!x.authoritative&&!x.canRenderAsReading),"DAWN_HOLD");reject(()=>preparePortugueseChristmasReview(withProper({specialSections:[]}),m,dawn));}
  if(out.gesture){check(out.normalLastGospel===false&&out.repairs.length===1,"DAY");reject(()=>preparePortugueseChristmasReview(withProper({sourceRules:"Gloria"}),m,dawn))}
  rows.push({id:out.id,principal:out.slots.length,secondary:out.commemoration.length,repairs:out.repairs.length,normalLastGospel:out.normalLastGospel,canonVariant:out.canonVariant,gesture:out.gesture?.status??null});
 }
 check(rows.length===5&&new Set(rows.map(x=>x.id)).size===5,"FIVE");
 return {checks,rejections,rows,actualRetainedResolverPayloads:5,principalMatches:50,secondaryCandidates:3,nativeReaderReplays:0,approvedTexts:0};
}
