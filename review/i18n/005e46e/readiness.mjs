export function assessSession(pack,{date,form,sourcePath,mode="REVIEW"}){
 const reject=reason=>({ready:false,reviewAvailable:false,reason,productionApproved:false,runtimeAllowed:false});
 if(mode!=="REVIEW")return reject("PRODUCTION_HELD");
 if(pack.schema!=="AO_ES_E46E_SESSION_READINESS_V1"||pack.productionApproved!==false||pack.releaseAuthorized!==false||pack.runtimeAllowed!==false)return reject("INVALID_REVIEW_LEDGER");
 const matches=pack.sessions.filter(s=>s.date===date&&s.form===form&&s.sourcePath===sourcePath);
 if(matches.length!==1)return reject("NATIVE_SESSION_NOT_EVIDENCED");
 const s=matches[0],ordinary=pack.ordinary[form];
 if(!ordinary||s.runtimeAllowed!==false||[...ordinary,...s.proper].some(x=>x.runtimeAllowed!==false))return reject("UNGUARDED_TEXT");
 const ordinaryHolds=ordinary.filter(x=>x.la&&x.es===null).map(x=>x.cueId);
 const properHolds=s.proper.filter(x=>x.es===null).map(x=>x.reviewId);
 if(ordinaryHolds.length!==s.readiness.ordinaryTextHolds||properHolds.length!==s.readiness.properTextHolds)return reject("HOLD_COUNT_DRIFT");
 return {ready:false,reviewAvailable:true,reason:"UNAPPROVED_TEXT_AND_NATIVE_SESSION_HOLDS",ordinaryHolds,properHolds,productionApproved:false,runtimeAllowed:false};
}
