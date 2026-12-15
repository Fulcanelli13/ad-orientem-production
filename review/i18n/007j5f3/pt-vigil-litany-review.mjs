// Executed against retained native controller and graph; ESM import/export and unused loader import.meta.url adapted for isolated JS execution. {"checks":393,"rejections":8,"nativeControllerReplays":5,"nativeStateVisits":352,"uniquePortugueseRows":152,"invocationResponsePairs":76,"attachedReviewRowOccurrences":760,"productionActivations":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_VIGIL_LITANY:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function attachReview(step,m){
 assert(m.schema==="AO_PT_VIGIL_LITANY_REVIEW_V1"&&m.status==="REVIEW_ONLY"&&m.productionApproved===false&&m.canOpenLiveSession===false,"GATE");
 const part=m.parts.find(p=>p.stateId===step.recordId);assert(part&&step.posture==="KNEEL"&&step.action==="RESPOND_LITANY","STATE");
 assert(part.rows.length===step.paragraphs.length,"COUNT");
 return part.rows.map((r,i)=>{const p=step.paragraphs[i];assert(r.id===p.id&&r.latin===p.latin&&r.kind===p.kind&&r.speaker===p.speaker&&eq(r.sourceIds,p.sourceIds)&&r.pt.startsWith(i%2?"℟. ":"℣. ")&&r.pt.length>3&&r.renderAllowed===false,"ROW:"+r.id);return {...r,canRenderAsReading:false,productionApproved:false};});
}
export function qualify(native,payload,graph,m){
 let checks=0,rejections=0,replays=0,visits=0,attached=0;const check=(v,s)=>{assert(v,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_VIGIL_LITANY:")}check(ok,"REJECT");rejections++};
 const before=JSON.stringify([payload,graph]);const q=m.policy;
 check(m.parts.length===2&&eq(m.parts.map(p=>p.rows.length),[92,60]),"LENGTH");
 check(q.latinFirst&&q.retainGreekKyrie&&q.noAutomaticOrdinaryMassActivation,"POLICY");
 for(const fontMode of ["NONE","IN_CHURCH","SEPARATE_BAPTISTERY"])for(const baptismPresent of (fontMode==="NONE"?[false]:[false,true])){
 const c=native.createEasterVigilReaderController({graph,payload,fontMode,baptismPresent});replays++;
 const steps=c.built.steps,ids=steps.map(s=>s.recordId);
 check(c.built.ordinaryMassGraphActive===false&&steps.at(-1).recordId==="EV-MASS-700","HANDOFF");
 check(ids.indexOf("EV-LIT1-400")<ids.indexOf("EV-REN-500")&&ids.indexOf("EV-REN-500")<ids.indexOf("EV-LIT2-600")&&ids.indexOf("EV-LIT2-600")<ids.indexOf("EV-MASS-700"),"ORDER");
 let seen=0;
 for(let i=0;i<steps.length;i++){const state=c.project();check(state.step.recordId===ids[i]&&state.index===i,"FORWARD");visits++;
 if(m.parts.some(p=>p.stateId===state.step.recordId)){const out=attachReview(state.step,m);check(out.every(r=>!r.productionApproved&&!r.canRenderAsReading),"HOLD");seen++;attached+=out.length;}
 c.next();}
 check(seen===2&&c.project().atEnd&&c.project().handoffToMass,"END");
 for(let i=steps.length-1;i>=0;i--){check(c.project().step.recordId===ids[i],"BACKWARD");visits++;c.previous();}
 check(c.project().atStart,"START");
 }
 const built=native.buildEasterVigilReader({graph,payload,fontMode:"NONE"});const step=built.steps.find(s=>s.recordId==="EV-LIT1-400");
 for(const mutate of [x=>x.productionApproved=true,x=>x.canOpenLiveSession=true,x=>x.parts[0].rows.pop(),x=>x.parts[0].rows[0].speaker="ALL",x=>x.parts[0].rows[1].pt="℣. wrong",x=>x.parts[0].rows[2].latin="wrong",x=>x.parts[0].rows[3].renderAllowed=true,x=>x.parts[0].rows[4].sourceIds=["EV-LIT2-600"]]){const copy=JSON.parse(JSON.stringify(m));mutate(copy);reject(()=>attachReview(step,copy));}
 check(before===JSON.stringify([payload,graph]),"IMMUTABLE");
 return {checks,rejections,nativeControllerReplays:replays,nativeStateVisits:visits,uniquePortugueseRows:152,invocationResponsePairs:76,attachedReviewRowOccurrences:attached,productionActivations:0,approvedTexts:0};
}