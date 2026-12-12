// AO-CONTEXT-008: isolated institutional editorial review; no real grants or publication writes.
export function createEditorialReview({readActor,readClock,authorize,verifyClaim,verifyProposal,readTargetRevision,verifyReportTarget}={}){
 if([readActor,readClock,authorize,verifyClaim,verifyProposal,readTargetRevision,verifyReportTarget].some(x=>typeof x!=="function"))throw TypeError("EDITORIAL_OWNER_ADAPTERS_REQUIRED");
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(x);
 const instant=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
 const evidence=x=>Array.isArray(x)&&x.length>0&&x.length<=50&&x.every(id)&&new Set(x).size===x.length;
 const roles=Object.freeze({PROFILE:"COMMUNITY_REPRESENTATIVE",SCHEDULE:"SCHEDULE_EDITOR",CHANT_PROGRAMME:"SCHOLA_EDITOR",LITURGICAL_FACT:"LITURGICAL_EDITOR",CUSTOMARY_CUE:"LITURGICAL_EDITOR",EVENT:"ORGANIZER",PRAYER_PROGRAMME:"PRAYER_EDITOR"});
 const reportsAllowed=new Set(["TIME_INCORRECT","CANCELLATION","WRONG_RITE_MISSAL","MISATTRIBUTED_AFFILIATION","WRONG_CHANT","MEDIA_RIGHTS","SAFETY_CONCERN"]);
 const claims=new Map(),proposals=new Map(),reports=new Map(),holds=new Map(),audit=[];
 let lastClock=null,sequence=0;
 const fail=code=>Object.freeze({ok:false,code,reviewOnly:true,publishable:false});
 const ok=(code,extra={})=>Object.freeze({ok:true,code,reviewOnly:true,publishable:false,...extra});
 function context(){
  try{const a=readActor(),now=readClock();
   if(a?.status!=="VERIFIED_REVIEW_ACTOR"||!id(a.actorId)||!instant(now)||lastClock!==null&&now<lastClock)return null;
   lastClock=now;return Object.freeze({actorId:a.actorId,now});
  }catch{return null;}
 }
 function permitted(c,operation,scope){
  try{return !!c&&authorize(Object.freeze({actorId:c.actorId,operation,...scope}),c.now)===true;}catch{return false;}
 }
 function append(c,operation,recordId,communityId,state){
  audit.push(Object.freeze({sequence:++sequence,actorId:c.actorId,at:c.now,operation,recordId,communityId,state}));
 }
 const claimView=r=>Object.freeze({claimId:r.claimId,communityId:r.communityId,state:r.state});
 const proposalView=r=>Object.freeze({proposalId:r.proposalId,communityId:r.communityId,targetType:r.targetType,targetId:r.targetId,baseRevision:r.baseRevision,candidateRevision:r.candidateRevision,state:r.state,version:r.version});
 const reportView=r=>Object.freeze({reportId:r.reportId,communityId:r.communityId,targetType:r.targetType,targetId:r.targetId,category:r.category,state:r.state});
 function strict(x,keys){return x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k));}
 function submitClaim(input){
  const c=context();if(!c)return fail("REVIEW_ACTOR_REQUIRED");
  if(!strict(input,["claimId","communityId","evidenceIds"])||!id(input.claimId)||!id(input.communityId)||!evidence(input.evidenceIds)||claims.has(input.claimId))return fail("INVALID_CLAIM");
  if(!permitted(c,"CLAIM_SUBMIT",{communityId:input.communityId}))return fail("SCOPE_DENIED");
  const r={claimId:input.claimId,communityId:input.communityId,applicantId:c.actorId,evidenceIds:Object.freeze([...input.evidenceIds]),state:"SUBMITTED"};
  claims.set(r.claimId,r);append(c,"CLAIM_SUBMIT",r.claimId,r.communityId,r.state);return ok("CLAIM_SUBMITTED",{claim:claimView(r)});
 }
 function reviewClaim({claimId,decision}={}){
  const c=context(),r=claims.get(claimId);
  if(!r||!permitted(c,"CLAIM_REVIEW",{communityId:r.communityId})||c.actorId===r.applicantId)return fail("CLAIM_REVIEW_DENIED");
  if(r.state!=="SUBMITTED"||!["VERIFY","REJECT"].includes(decision))return fail("INVALID_TRANSITION");
  if(decision==="VERIFY"){try{if(verifyClaim(Object.freeze({...r}),c.now)!==true)return fail("CLAIM_EVIDENCE_HELD");}catch{return fail("CLAIM_EVIDENCE_HELD");}}
  r.state=decision==="VERIFY"?"VERIFIED_IN_REVIEW":"REJECTED";append(c,"CLAIM_REVIEW",claimId,r.communityId,r.state);
  return ok("CLAIM_REVIEWED",{claim:claimView(r)});
 }
 function revokeClaim(claimId){
  const c=context(),r=claims.get(claimId);
  if(!r||!permitted(c,"CLAIM_REVOKE",{communityId:r.communityId}))return fail("CLAIM_REVOKE_DENIED");
  if(r.state!=="VERIFIED_IN_REVIEW")return fail("INVALID_TRANSITION");
  r.state="REVOKED";append(c,"CLAIM_REVOKE",claimId,r.communityId,r.state);
  return ok("CLAIM_REVOKED");
 }
 function scope(r){return {communityId:r.communityId,targetType:r.targetType,targetId:r.targetId,requiredRole:roles[r.targetType]};}
 function validClaim(r){
  const claim=claims.get(r.claimId);return claim?.state==="VERIFIED_IN_REVIEW"&&claim.applicantId===r.authorId&&claim.communityId===r.communityId;
 }
 function current(r){
  try{return readTargetRevision(Object.freeze(scope(r)))===r.baseRevision;}catch{return false;}
 }
 function validated(r,c,stage){
  try{return verifyProposal(Object.freeze({...r}),stage,c.now)===true;}catch{return false;}
 }
 function submitProposal(input){
  const c=context();if(!c)return fail("REVIEW_ACTOR_REQUIRED");
  if(!strict(input,["proposalId","claimId","communityId","targetType","targetId","baseRevision","candidateRevision","evidenceIds"])||
   !["proposalId","claimId","communityId","targetId","baseRevision","candidateRevision"].every(k=>id(input[k]))||
   !Object.hasOwn(roles,input.targetType)||input.baseRevision===input.candidateRevision||!evidence(input.evidenceIds)||proposals.has(input.proposalId))return fail("INVALID_PROPOSAL");
  const r={...input,evidenceIds:Object.freeze([...input.evidenceIds]),authorId:c.actorId,state:"SUBMITTED",version:1,reviewerId:null};
  if(!validClaim(r)||!permitted(c,"PROPOSAL_SUBMIT",scope(r)))return fail("PROPOSAL_SCOPE_DENIED");
  if(!current(r))return fail("BASE_REVISION_CHANGED");
  if(!validated(r,c,"SUBMISSION"))return fail("PROPOSAL_EVIDENCE_HELD");
  proposals.set(r.proposalId,r);append(c,"PROPOSAL_SUBMIT",r.proposalId,r.communityId,r.state);
  return ok("PROPOSAL_SUBMITTED",{proposal:proposalView(r)});
 }
 function reviewProposal({proposalId,expectedVersion,decision}={}){
  const c=context(),r=proposals.get(proposalId);
  if(!r||!permitted(c,"PROPOSAL_REVIEW",scope(r))||c.actorId===r.authorId)return fail("PROPOSAL_REVIEW_DENIED");
  if(r.version!==expectedVersion)return fail("STALE_PROPOSAL_VERSION");
  if(r.state!=="SUBMITTED"||!["VALIDATE","REJECT"].includes(decision))return fail("INVALID_TRANSITION");
  if(decision==="VALIDATE"){
   if(!validClaim(r))return fail("CLAIM_REVOKED");
   if(!current(r))return fail("BASE_REVISION_CHANGED");
   if(!validated(r,c,"REVIEW"))return fail("PROPOSAL_EVIDENCE_HELD");
  }
  r.state=decision==="VALIDATE"?"VALIDATED":"REJECTED";r.reviewerId=c.actorId;r.version++;
  append(c,"PROPOSAL_REVIEW",r.proposalId,r.communityId,r.state);return ok("PROPOSAL_REVIEWED",{proposal:proposalView(r)});
 }
 function qualifyPublication({proposalId,expectedVersion}={}){
  const c=context(),r=proposals.get(proposalId);
  if(!r||!permitted(c,"PUBLICATION_QUALIFY",scope(r))||c.actorId===r.authorId)return fail("PUBLICATION_DENIED");
  if(r.version!==expectedVersion)return fail("STALE_PROPOSAL_VERSION");
  if(r.state!=="VALIDATED"||!r.reviewerId)return fail("INVALID_TRANSITION");
  if(!validClaim(r))return fail("CLAIM_REVOKED");
  if(!current(r))return fail("BASE_REVISION_CHANGED");
  if(!validated(r,c,"PUBLICATION"))return fail("PROPOSAL_EVIDENCE_HELD");
  r.state="QUALIFIED_FOR_REVIEW";r.version++;
  append(c,"PUBLICATION_QUALIFY",r.proposalId,r.communityId,r.state);
  return ok("QUALIFIED_NOT_PUBLISHED",{proposal:proposalView(r)});
 }
 function report(input){
  const c=context();if(!c)return fail("REVIEW_ACTOR_REQUIRED");
  if(!strict(input,["reportId","communityId","targetType","targetId","category"])||!["reportId","communityId","targetId"].every(k=>id(input[k]))||
   !Object.hasOwn(roles,input.targetType)||!reportsAllowed.has(input.category)||reports.has(input.reportId))return fail("INVALID_REPORT");
  if(!permitted(c,"REPORT_SUBMIT",{communityId:input.communityId,targetType:input.targetType,targetId:input.targetId}))return fail("REPORT_SCOPE_DENIED");
  try{if(verifyReportTarget(Object.freeze({...input}),c.now)!==true)return fail("REPORT_TARGET_HELD");}catch{return fail("REPORT_TARGET_HELD");}
  if([...reports.values()].some(r=>r.reporterId===c.actorId&&r.communityId===input.communityId&&r.targetType===input.targetType&&r.targetId===input.targetId&&r.category===input.category&&r.state==="OPEN"))return fail("DUPLICATE_OPEN_REPORT");
  const r={...input,reporterId:c.actorId,state:"OPEN"};reports.set(r.reportId,r);append(c,"REPORT_SUBMIT",r.reportId,r.communityId,r.state);
  return ok("REPORT_RECEIVED",{report:reportView(r)});
 }
 function key(r){return JSON.stringify([r.communityId,r.targetType,r.targetId]);}
 function moderate({reportId,decision}={}){
  const c=context(),r=reports.get(reportId);
  if(!r||!permitted(c,"MODERATE",{communityId:r.communityId,targetType:r.targetType,targetId:r.targetId})||c.actorId===r.reporterId)return fail("MODERATION_DENIED");
  if(r.state!=="OPEN"||!["HOLD","DISMISS"].includes(decision))return fail("INVALID_TRANSITION");
  if(decision==="HOLD"){const active=holds.get(key(r))??new Set();active.add(r.reportId);holds.set(key(r),active);}
  r.state=decision==="HOLD"?"HELD_FOR_REVIEW":"DISMISSED";
  append(c,"MODERATE",r.reportId,r.communityId,r.state);return ok("MODERATED_IN_REVIEW");
 }
 function releaseHold(reportId){
  const c=context(),r=reports.get(reportId);
  if(!r||!permitted(c,"HOLD_RELEASE",{communityId:r.communityId,targetType:r.targetType,targetId:r.targetId}))return fail("HOLD_RELEASE_DENIED");
  if(r.state!=="HELD_FOR_REVIEW")return fail("INVALID_TRANSITION");
  try{if(verifyReportTarget(Object.freeze({...r}),c.now,"RESOLVED")!==true)return fail("CORRECTION_NOT_VERIFIED");}catch{return fail("CORRECTION_NOT_VERIFIED");}
  const active=holds.get(key(r));active?.delete(reportId);if(active?.size===0)holds.delete(key(r));
  r.state="RESOLVED";append(c,"HOLD_RELEASE",r.reportId,r.communityId,r.state);return ok("HOLD_RELEASED_IN_REVIEW");
 }
 function visibility({communityId,targetType,targetId}={}){
  if(!id(communityId)||!Object.hasOwn(roles,targetType)||!id(targetId))return fail("INVALID_SCOPE");
  return ok("REVIEW_HOLD_STATUS",{held:holds.has(key({communityId,targetType,targetId}))});
 }
 function auditFor(communityId){
  const c=context();if(!id(communityId)||!permitted(c,"AUDIT_READ",{communityId}))return fail("AUDIT_DENIED");
  return ok("PRIVATE_REVIEW_AUDIT",{entries:Object.freeze(audit.filter(x=>x.communityId===communityId))});
 }
 return Object.freeze({submitClaim,reviewClaim,revokeClaim,submitProposal,reviewProposal,qualifyPublication,report,moderate,releaseHold,visibility,auditFor});
}
