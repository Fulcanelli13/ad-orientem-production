import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {projectChristmasPrincipalReview} from "./it-christmas-principal-review.mjs";
const pins={"principal":"4489b5a06d0a8687e5f425c9239c73d72829b0dc","options":"c310a0bf1f22592e35e7d736f41bbbcc796d9af1","proper":"5e0ab8e171c4d2bee21b68a9305a81a179f02662","prefaces":"e8e179699188f3b65dc50ad0440e3fe3fbacb311","adventRepair":"3ed693d64c902abc492872e42db92ce03a6ff68e"};
const read=(path,pin)=>{const b=readFileSync(new URL(path,import.meta.url));if(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==pin)throw Error("pin "+path);return JSON.parse(b)};
const A=read("./christmas-resolver-batch-c.json",pins.principal),B=read("./christmas-options-batch-b.json",pins.options),P=read("../007g/it-proper-cumulative.v3.json",pins.proper),F=read("../007e/it-preface-editorial.v1.json",pins.prefaces),Z=read("./it-advent-iv-preface-repair.v1.json",pins.adventRepair);
const resolutions=[Z.correctedResolution,...A.raw.slice(1),...B.raw],ctx={preview:true,language:"it",production:false};
let checks=0;const check=x=>{if(!x)throw Error("check "+checks);checks++};
const days=[];
for(const r of resolutions){
 const before=JSON.stringify(r),hit=projectChristmasPrincipalReview(r,P,F,ctx);check(!!hit);check(hit.slots.length===10);check(hit.slots.every(s=>s.it&&s.latin));check(hit.productionApproved===false);check(hit.readerLaunchAllowed===false);
 for(const delta of [{date:"wrong"},{day:{main:{id:"wrong"}}},{diagnostic:{errors:["bad"]}}])check(projectChristmasPrincipalReview({...r,...delta},P,F,ctx)===null);
 const d=r.proper.data;
 for(const delta of [{formularyIndex:9},{sourcePath:"wrong"},{showGloria:!d.showGloria},{showCredo:!d.showCredo},{calendarCommemorations:[{}]},{preparatoryLessons:[{}]},{riteProfile:"wrong"},{collects:[...d.collects,d.collects[0]]}])check(projectChristmasPrincipalReview({...r,proper:{...r.proper,data:{...d,...delta}}},P,F,ctx)===null);
 for(const [slot,field] of [["INTROIT","introit"],["COLLECT_SET","collects"],["EPISTLE_OR_LESSON","epistle"],["GRADUAL","gradual"],["GOSPEL","gospel"],["OFFERTORY","offertory"],["SECRET_SET","secrets"],["COMMUNION","communion"],["POSTCOMMUNION_SET","postcommunions"],["PREFACE","preface"]]){
  const x=d[field],v=Array.isArray(x)?[{...x[0],lat:"wrong"}]:{...x,lat:"wrong",la:"wrong"};
  check(projectChristmasPrincipalReview({...r,proper:{...r.proper,data:{...d,[field]:v}}},P,F,ctx)===null);
 }
 for(const delta of [{preview:false},{language:"fr"},{production:true}])check(projectChristmasPrincipalReview(r,P,F,{...ctx,...delta})===null);
 check(JSON.stringify(r)===before);days.push(hit);
}
check(days.length===5);check(new Set(days.map(d=>d.principalId)).size===5);
check(days.filter(d=>d.date==="2026-12-25").map(d=>d.formularyIndex).join(",")==="0,1,2");
console.log(JSON.stringify({checks,days:days.map(d=>({id:d.principalId,slots:d.slots.length,holds:d.holds}))},null,2));