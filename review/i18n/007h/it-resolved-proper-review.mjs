// Review-only binding to actual, already resolved date objects. Not a calendar or Mass resolver.
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fields=Object.freeze({INTROIT:'introit',COLLECT_SET:'collects',EPISTLE_OR_LESSON:'epistle',GRADUAL:'gradual',GOSPEL:'gospel',OFFERTORY:'offertory',SECRET_SET:'secrets',PREFACE:'preface',COMMUNION:'communion',POSTCOMMUNION_SET:'postcommunions'});
const getLatin=(data,key)=>{let x=data[fields[key]];if(Array.isArray(x)){if(x.length!==1)return null;x=x[0]}return x?.lat??x?.la??null};
export function createItalianResolvedProperReview(doc,{trustedReplayBlob,trustedRuntimeBlob}={}){
 if(doc?.schema!=='AO_IT_RESOLVED_PROPER_REVIEW_V1'||doc.locale!=='it'||doc.productionApproved!==false||doc.readerLaunchAllowed!==false||!trustedReplayBlob||!trustedRuntimeBlob||doc.pins.replay!==trustedReplayBlob||doc.pins.runtime!==trustedRuntimeBlob)throw Error('UNTRUSTED_REVIEW_PACKAGE');
 const by=new Map(doc.days.map(d=>[d.date,d]));
 if(by.size!==doc.days.length||doc.days.some(d=>d.readerLaunchAllowed!==false||d.productionApproved!==false||d.slots.length!==Object.keys(fields).length||new Set(d.slots.map(s=>s.slot)).size!==Object.keys(fields).length))throw Error('INVALID_DAY_PACKAGE');
 return function bind(resolution,context){
  if(context?.preview!==true||context.language!=='it'||context.production!==false||context.replayBlob!==trustedReplayBlob||context.runtimeBlob!==trustedRuntimeBlob)return null;
  const row=by.get(resolution?.date),p=resolution?.proper?.data;
  if(!row||resolution.status!=='ready'||resolution.proper.status!=='ready'||!p||resolution.diagnostic?.errors?.length!==0||resolution.day?.main?.id!==row.principalId||p.sourcePath!==row.path||p.inheritedProper!==row.inherited||p.showGloria!==row.showGloria||p.showCredo!==row.showCredo||!Array.isArray(p.calendarCommemorations)||p.calendarCommemorations.length!==0||p.riteProfile!=='ordinary_mass'||p.preparatoryLessons?.length!==0)return null;
  if(p.sequence?.lat||p.preGospelChants?.length!==1||p.preGospelChants[0].kind!=='graduale'||p.preGospelChants[0].text?.lat!==p.gradual?.lat)return null;
  for(const s of row.slots)if(!Object.hasOwn(fields,s.slot)||getLatin(p,s.slot)!==s.latin||s.it!==null&&(typeof s.it!=='string'||!s.it.trim()||/[<>]/.test(s.it)))return null;
  const missing=row.slots.filter(s=>!s.it).map(s=>s.slot);
  return Object.freeze({date:row.date,principalId:row.principalId,sourcePath:row.path,inherited:row.inherited,showGloria:row.showGloria,showCredo:row.showCredo,slots:Object.freeze(row.slots.map(s=>Object.freeze({...s}))),missing:Object.freeze(missing),allTenEditorialSlotsPresent:missing.length===0,holds:Object.freeze([...row.holds]),productionApproved:false,readerLaunchAllowed:false});
 };
}
