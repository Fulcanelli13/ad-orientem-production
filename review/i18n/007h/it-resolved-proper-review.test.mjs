import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createItalianResolvedProperReview} from './it-resolved-proper-review.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url));
const git=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const replayBytes=read('./advent-iii-resolver-batch-b.json'),doc=JSON.parse(read('./it-advent-iii-resolved-propers.v1.json'));
if(git(replayBytes)!==doc.pins.replay)throw Error('Replay pin mismatch');
const replay=JSON.parse(replayBytes);
const fields={"INTROIT":"introit","COLLECT_SET":"collects","EPISTLE_OR_LESSON":"epistle","GRADUAL":"gradual","GOSPEL":"gospel","OFFERTORY":"offertory","SECRET_SET":"secrets","PREFACE":"preface","COMMUNION":"communion","POSTCOMMUNION_SET":"postcommunions"};
let checks=0;const check=x=>{if(!x)throw Error('assertion '+checks);checks++};
const bind=createItalianResolvedProperReview(doc,{trustedReplayBlob:doc.pins.replay,trustedRuntimeBlob:doc.pins.runtime}),ctx={preview:true,language:'it',production:false,replayBlob:doc.pins.replay,runtimeBlob:doc.pins.runtime};
const result=[];
for(const resolution of replay.raw){
 const before=JSON.stringify(resolution),out=bind(resolution,ctx);check(!!out);check(out.readerLaunchAllowed===false);check(out.productionApproved===false);check(out.slots.length===10);
 check(out.allTenEditorialSlotsPresent===(resolution.date!=='2026-12-13'));check(out.missing.length===(resolution.date==='2026-12-13'?1:0));
 for(const c of [{preview:false},{language:'fr'},{production:true},{replayBlob:'wrong'},{runtimeBlob:'wrong'}])check(bind(resolution,{...ctx,...c})===null);
 for(const c of [{date:'2027-01-01'},{status:'failed'},{day:{...resolution.day,main:{...resolution.day.main,id:'wrong'}}},{diagnostic:{errors:['failure']}}])check(bind({...resolution,...c},ctx)===null);
 for(const c of [{sourcePath:'wrong'},{inheritedProper:!out.inherited},{showGloria:!out.showGloria},{showCredo:!out.showCredo},{calendarCommemorations:[{}]},{riteProfile:'requiem'},{preparatoryLessons:[{}]},{sequence:{lat:'Sequence'}},{preGospelChants:[]}])check(bind({...resolution,proper:{...resolution.proper,data:{...resolution.proper.data,...c}}},ctx)===null);
 for(const s of out.slots){
  const field=fields[s.slot],p=resolution.proper.data,x=p[field],v=Array.isArray(x)?[{...x[0],lat:'wrong'}]:{...x,lat:'wrong',la:'wrong'};
  check(bind({...resolution,proper:{...resolution.proper,data:{...p,[field]:v}}},ctx)===null);
  if(Array.isArray(x))check(bind({...resolution,proper:{...resolution.proper,data:{...p,[field]:[...x,x[0]]}}},ctx)===null);
 }
 check(before===JSON.stringify(resolution));
 result.push({date:out.date,slots:out.slots.length,italian:out.slots.length-out.missing.length,missing:out.missing,gloria:out.showGloria,credo:out.showCredo,inherited:out.inherited});
}
check(result.length===3);check(result.reduce((n,x)=>n+x.italian,0)===29);
let rejected=false;try{createItalianResolvedProperReview(doc,{trustedReplayBlob:'wrong',trustedRuntimeBlob:doc.pins.runtime})}catch{rejected=true}check(rejected);

console.log(JSON.stringify({checks,result},null,2));
