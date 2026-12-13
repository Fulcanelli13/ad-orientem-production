import {createEditorialReview} from './editorial-review.mjs';
function runEditorialChecks(create){
 const tests=[];const test=(n,f)=>{if(!f())throw Error(n);tests.push(n);};
 const A="fixture:community-a",B="fixture:community-b",author="fixture:editor",reviewer="fixture:reviewer",operator="fixture:operator",person="fixture:person";
 function fixture(){
  let who=author,now="2026-12-12T12:00:00.000Z",claimGood=true,proposalGood=true,targetGood=true,base="r1",allow=true;
  const claim={claimId:"fixture:claim",communityId:A,evidenceIds:["fixture:evidence"]};
  const proposal={proposalId:"fixture:proposal",claimId:claim.claimId,communityId:A,targetType:"SCHEDULE",targetId:"fixture:site-a",baseRevision:"r1",candidateRevision:"r2",evidenceIds:["fixture:source"]};
  const report={reportId:"fixture:report",communityId:A,targetType:"SCHEDULE",targetId:proposal.targetId,category:"TIME_INCORRECT"};
  const svc=create({readActor:()=>who?{actorId:who,status:"VERIFIED_REVIEW_ACTOR"}:null,readClock:()=>now,
   authorize:q=>allow&&q.communityId===A&&(
    q.operation==="CLAIM_SUBMIT"&&q.actorId===author||
    q.operation==="CLAIM_REVIEW"&&[author,reviewer].includes(q.actorId)||
    q.operation==="CLAIM_REVOKE"&&q.actorId===operator||
    q.operation==="PROPOSAL_SUBMIT"&&q.actorId===author&&q.requiredRole==="SCHEDULE_EDITOR"&&q.targetId==="fixture:site-a"||
    q.operation==="PROPOSAL_REVIEW"&&[author,reviewer].includes(q.actorId)||
    q.operation==="PUBLICATION_QUALIFY"&&[author,operator].includes(q.actorId)||
    q.operation==="REPORT_SUBMIT"&&q.actorId===person||
    ["MODERATE","HOLD_RELEASE","AUDIT_READ"].includes(q.operation)&&q.actorId===operator),
   verifyClaim:()=>claimGood,verifyProposal:()=>proposalGood,readTargetRevision:()=>base,verifyReportTarget:()=>targetGood});
  const claimOk=()=>{who=author;svc.submitClaim(claim);who=reviewer;const r=svc.reviewClaim({claimId:claim.claimId,decision:"VERIFY"});who=author;return r;};
  const submit=()=>svc.submitProposal(proposal);
  const review=()=>{who=reviewer;return svc.reviewProposal({proposalId:proposal.proposalId,expectedVersion:1,decision:"VALIDATE"});};
  const publish=()=>{who=operator;return svc.qualifyPublication({proposalId:proposal.proposalId,expectedVersion:2});};
  const submitReport=()=>{who=person;return svc.report(report);};
  const moderate=()=>{who=operator;return svc.moderate({reportId:report.reportId,decision:"HOLD"});};
  return {svc,claim,proposal,report,claimOk,submit,review,publish,submitReport,moderate,who:x=>who=x,now:x=>now=x,denyClaim:()=>claimGood=false,denyProposal:()=>proposalGood=false,denyTarget:()=>targetGood=false,base:x=>base=x,deny:()=>allow=false};
 }
 test("anonymous claim denied",()=>{const f=fixture();f.who(null);return f.svc.submitClaim(f.claim).code==="REVIEW_ACTOR_REQUIRED"});
 test("unscoped claim denied",()=>{const f=fixture();f.claim.communityId=B;return f.svc.submitClaim(f.claim).code==="SCOPE_DENIED"});
 test("no free text or personal contact details accepted",()=>{const f=fixture();f.claim.phone="123";return f.svc.submitClaim(f.claim).code==="INVALID_CLAIM"});
 test("evidence required for claim",()=>{const f=fixture();f.claim.evidenceIds=[];return f.svc.submitClaim(f.claim).code==="INVALID_CLAIM"});
 test("claim submitted not verified",()=>{const f=fixture();return f.svc.submitClaim(f.claim).claim.state==="SUBMITTED"});
 test("self-verification denied despite role",()=>{const f=fixture();f.svc.submitClaim(f.claim);return f.svc.reviewClaim({claimId:f.claim.claimId,decision:"VERIFY"}).code==="CLAIM_REVIEW_DENIED"});
 test("independent evidence verification",()=>fixture().claimOk().claim.state==="VERIFIED_IN_REVIEW");
 test("claim evidence failure held",()=>{const f=fixture();f.denyClaim();return f.claimOk().code==="CLAIM_EVIDENCE_HELD"});
 test("pending claim cannot propose",()=>{const f=fixture();f.svc.submitClaim(f.claim);return f.submit().code==="PROPOSAL_SCOPE_DENIED"});
 test("verified claim alone not another community permission",()=>{const f=fixture();f.claimOk();f.proposal.communityId=B;return f.submit().code==="PROPOSAL_SCOPE_DENIED"});
 test("verified claim not whole institute or other site permission",()=>{const f=fixture();f.claimOk();f.proposal.targetId="fixture:site-b";return f.submit().code==="PROPOSAL_SCOPE_DENIED"});
 test("schedule editor cannot change chant",()=>{const f=fixture();f.claimOk();f.proposal.targetType="CHANT_PROGRAMME";return f.submit().code==="PROPOSAL_SCOPE_DENIED"});
 test("unrecognized role target denied",()=>{const f=fixture();f.claimOk();f.proposal.targetType="CANONICAL_MASS_TEXT";return f.submit().code==="INVALID_PROPOSAL"});
 test("no arbitrary payload or URLs",()=>{const f=fixture();f.claimOk();f.proposal.url="https://example.com";return f.submit().code==="INVALID_PROPOSAL"});
 test("stale base rejected",()=>{const f=fixture();f.claimOk();f.base("r3");return f.submit().code==="BASE_REVISION_CHANGED"});
 test("proposal evidence checked",()=>{const f=fixture();f.claimOk();f.denyProposal();return f.submit().code==="PROPOSAL_EVIDENCE_HELD"});
 test("valid scoped proposal remains submitted",()=>{const f=fixture();f.claimOk();const p=f.submit();return p.proposal.state==="SUBMITTED"&&!p.publishable});
 test("duplicate proposal ID denied",()=>{const f=fixture();f.claimOk();f.submit();return f.submit().code==="INVALID_PROPOSAL"});
 test("self-review denied",()=>{const f=fixture();f.claimOk();f.submit();return f.svc.reviewProposal({proposalId:f.proposal.proposalId,expectedVersion:1,decision:"VALIDATE"}).code==="PROPOSAL_REVIEW_DENIED"});
 test("independent review validates",()=>{const f=fixture();f.claimOk();f.submit();return f.review().proposal.state==="VALIDATED"});
 test("stale review version denied",()=>{const f=fixture();f.claimOk();f.submit();f.review();return f.review().code==="STALE_PROPOSAL_VERSION"});
 test("revoked claim blocks validation",()=>{const f=fixture();f.claimOk();f.submit();f.who(operator);f.svc.revokeClaim(f.claim.claimId);return f.review().code==="CLAIM_REVOKED"});
 test("revoked claim blocks qualification",()=>{const f=fixture();f.claimOk();f.submit();f.review();f.who(operator);f.svc.revokeClaim(f.claim.claimId);return f.publish().code==="CLAIM_REVOKED"});
 test("changed target after review blocks qualification",()=>{const f=fixture();f.claimOk();f.submit();f.review();f.base("r3");return f.publish().code==="BASE_REVISION_CHANGED"});
 test("changed evidence after review blocks qualification",()=>{const f=fixture();f.claimOk();f.submit();f.review();f.denyProposal();return f.publish().code==="PROPOSAL_EVIDENCE_HELD"});
 test("no self-publication",()=>{const f=fixture();f.claimOk();f.submit();f.review();f.who(author);return f.svc.qualifyPublication({proposalId:f.proposal.proposalId,expectedVersion:2}).code==="PUBLICATION_DENIED"});
 test("qualification is not publication",()=>{const f=fixture();f.claimOk();f.submit();f.review();const p=f.publish();return p.code==="QUALIFIED_NOT_PUBLISHED"&&p.proposal.state==="QUALIFIED_FOR_REVIEW"&&!p.publishable});
 test("cannot qualify unreviewed proposal",()=>{const f=fixture();f.claimOk();f.submit();f.who(operator);return f.svc.qualifyPublication({proposalId:f.proposal.proposalId,expectedVersion:1}).code==="INVALID_TRANSITION"});
 test("structured correction accepted privately",()=>{const f=fixture();const r=f.submitReport();return r.ok&&r.report.state==="OPEN"&&!Object.hasOwn(r.report,"reporterId")});
 test("free-text report rejected",()=>{const f=fixture();f.report.text="private details";return f.submitReport().code==="INVALID_REPORT"});
 test("duplicate open report rejected",()=>{const f=fixture();f.submitReport();f.report.reportId="fixture:second";return f.submitReport().code==="DUPLICATE_OPEN_REPORT"});
 test("unverified report target held",()=>{const f=fixture();f.denyTarget();return f.submitReport().code==="REPORT_TARGET_HELD"});
 test("report alone does not suppress content",()=>{const f=fixture();f.submitReport();return !f.svc.visibility(f.report).held});
 test("authorized moderator can hold exact target",()=>{const f=fixture();f.submitReport();f.moderate();return f.svc.visibility(f.report).held});
 test("hold does not propagate to another community",()=>{const f=fixture();f.submitReport();f.moderate();return !f.svc.visibility({...f.report,communityId:B}).held});
 test("ordinary reporter cannot moderate",()=>{const f=fixture();f.submitReport();return f.svc.moderate({reportId:f.report.reportId,decision:"HOLD"}).code==="MODERATION_DENIED"});
 test("hold cannot clear without verified correction",()=>{const f=fixture();f.submitReport();f.moderate();f.denyTarget();return f.svc.releaseHold(f.report.reportId).code==="CORRECTION_NOT_VERIFIED"&&f.svc.visibility(f.report).held});
 test("verified correction permits scoped hold release",()=>{const f=fixture();f.submitReport();f.moderate();return f.svc.releaseHold(f.report.reportId).ok&&!f.svc.visibility(f.report).held});
 test("multiple reports retain separate holds",()=>{const f=fixture();f.submitReport();f.moderate();const first=f.report.reportId;f.report.reportId="fixture:second";f.report.category="CANCELLATION";f.submitReport();f.moderate();f.svc.releaseHold(first);return f.svc.visibility(f.report).held});
 test("audit private and immutable",()=>{const f=fixture();f.claimOk();f.submit();f.who(operator);const r=f.svc.auditFor(A);return r.ok&&r.entries.length===3&&Object.isFrozen(r.entries)&&Object.isFrozen(r.entries[0])&&r.entries.every((e,i)=>e.sequence===i+1)});
 test("audit cross community denied",()=>{const f=fixture();f.who(operator);return f.svc.auditFor(B).code==="AUDIT_DENIED"});
 test("ordinary editor cannot read audit",()=>{const f=fixture();return f.svc.auditFor(A).code==="AUDIT_DENIED"});
 test("revoked external authority blocks mutation",()=>{const f=fixture();f.claimOk();f.deny();return f.submit().code==="PROPOSAL_SCOPE_DENIED"});
 test("clock rollback denied",()=>{const f=fixture();f.claimOk();f.now("2026-12-12T11:00:00.000Z");return f.submit().code==="REVIEW_ACTOR_REQUIRED"});
 return tests;
}
const passed=runEditorialChecks(createEditorialReview);
for(const name of passed) console.log('PASS',name);
console.log(`${passed.length} editorial checks passed`);
