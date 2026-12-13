import { createPersonalContext } from './personal-context.mjs';
function runPersonalChecks(create) {
 const checks=[];
 const test=(name,fn)=>{if(!fn())throw Error(name);checks.push(name);};
 function fixture(){
  const bindingA={venueId:"fixture:venue-a",ministryId:"fixture:ministry-a"};
  const bindingB={venueId:"fixture:venue-b",ministryId:"fixture:ministry-b"};
  const bindingC={venueId:"fixture:venue-a",ministryId:"fixture:ministry-c"};
  const locals=new Map([["fixture:local-a",{localCommunityId:"fixture:local-a",status:"REVIEW_APPROVED",bindings:[bindingA]}],["fixture:local-b",{localCommunityId:"fixture:local-b",status:"REVIEW_APPROVED",bindings:[bindingB]}],["fixture:local-c",{localCommunityId:"fixture:local-c",status:"REVIEW_APPROVED",bindings:[bindingC]}]]);
  const identities=new Map([bindingA,bindingB,bindingC].map(b=>[b.ministryId,{ok:true,reviewOnly:true,publishable:false,...b,placeId:b.venueId.replace("venue","place"),sourceCommunityId:"fixture:institute"}]));
  const ctx=create({lookupLocalCommunity:id=>locals.get(id),resolveDirectoryIdentity:req=>identities.get(req.ministryId)});
  return {ctx,locals,identities,a:bindingA,b:bindingB,c:bindingC};
 }
 const a="fixture:local-a",b="fixture:local-b",c="fixture:local-c";
 test("anonymous initial state",()=>{const {ctx}=fixture();return ctx.snapshot().activeStatus==="UNSET"&&ctx.snapshot().membership==="NOT_ASSERTED";});
 test("home does not imply following",()=>{const {ctx}=fixture();return ctx.setHome(a).ok&&ctx.snapshot().homeCommunityId===a&&ctx.snapshot().followedCommunityIds.length===0;});
 test("multiple communities independently followed",()=>{const {ctx}=fixture();ctx.follow(a);ctx.follow(b);return ctx.snapshot().followedCommunityIds.length===2;});
 test("same institute and venue do not collapse distinct local communities",()=>{const {ctx}=fixture();ctx.follow(a);ctx.follow(c);return ctx.snapshot().followedCommunityIds.length===2;});
 test("duplicate follow idempotent",()=>{const {ctx}=fixture();ctx.follow(a);return ctx.follow(a).code==="ALREADY_FOLLOWED"&&ctx.snapshot().followedCommunityIds.length===1;});
 test("unfollow does not remove home",()=>{const {ctx}=fixture();ctx.setHome(a);ctx.follow(a);ctx.unfollow(a);return ctx.snapshot().homeCommunityId===a&&ctx.snapshot().followedCommunityIds.length===0;});
 test("clear home preserves follows",()=>{const {ctx}=fixture();ctx.setHome(a);ctx.follow(b);ctx.clearHome();return ctx.snapshot().homeCommunityId===null&&ctx.snapshot().followedCommunityIds[0]===b;});
 test("temporary visit preserves home and follows",()=>{const f=fixture();f.ctx.setHome(a);f.ctx.follow(a);f.ctx.beginVisit({localCommunityId:b,...f.b});const s=f.ctx.snapshot();return s.homeCommunityId===a&&s.followedCommunityIds[0]===a&&s.activeContext.localCommunityId===b&&s.activeStatus==="VISIT_READY";});
 test("visit ends and returns to home",()=>{const f=fixture();f.ctx.setHome(a);f.ctx.beginVisit({localCommunityId:b,...f.b});f.ctx.endVisit();return f.ctx.snapshot().activeStatus==="HOME_READY";});
 test("visit without home supported",()=>{const f=fixture();return f.ctx.beginVisit({localCommunityId:b,...f.b}).ok&&f.ctx.snapshot().homeCommunityId===null;});
 test("cross-community visit rejected",()=>{const f=fixture();return !f.ctx.beginVisit({localCommunityId:a,...f.b}).ok;});
 test("same venue wrong ministry rejected",()=>{const f=fixture();return !f.ctx.beginVisit({localCommunityId:a,...f.c}).ok;});
 test("institute ID alone cannot become home",()=>{const {ctx}=fixture();return !ctx.setHome("fixture:institute").ok;});
 test("local ID cannot equal source institute identity",()=>{const f=fixture();f.locals.set("fixture:institute",{localCommunityId:"fixture:institute",status:"REVIEW_APPROVED",bindings:[f.a]});return !f.ctx.follow("fixture:institute").ok;});
 test("unapproved local mapping held",()=>{const f=fixture();f.locals.get(a).status="PENDING";return !f.ctx.follow(a).ok;});
 test("missing directory evidence adapter result denied",()=>{const f=fixture();f.identities.delete(f.a.ministryId);return !f.ctx.setHome(a).ok;});
 test("mismatched directory result denied",()=>{const f=fixture();f.identities.get(f.a.ministryId).venueId="other";return !f.ctx.setHome(a).ok;});
 test("duplicate bindings denied",()=>{const f=fixture();f.locals.get(a).bindings.push(f.a);return !f.ctx.setHome(a).ok;});
 test("revoked visit held without silent home fallback",()=>{const f=fixture();f.ctx.setHome(a);f.ctx.beginVisit({localCommunityId:b,...f.b});f.locals.delete(b);const s=f.ctx.snapshot();return s.activeStatus==="VISIT_HELD"&&s.activeContext===null&&s.homeCommunityId===a;});
 test("revoked home not presented as active",()=>{const f=fixture();f.ctx.setHome(a);f.locals.delete(a);return f.ctx.snapshot().activeStatus==="HOME_HELD"&&f.ctx.snapshot().homeCommunityId===null;});
 test("held follows suppressed but explicitly removable",()=>{const f=fixture();f.ctx.follow(a);f.locals.delete(a);const s=f.ctx.snapshot();f.ctx.unfollow(a);return s.heldFollowCount===1&&s.followedCommunityIds.length===0&&f.ctx.snapshot().heldFollowCount===0;});
 test("failed visit does not replace existing visit",()=>{const f=fixture();f.ctx.beginVisit({localCommunityId:a,...f.a});f.ctx.beginVisit({localCommunityId:a,...f.b});return f.ctx.snapshot().activeContext.localCommunityId===a;});
 test("home changes do not alter active visit",()=>{const f=fixture();f.ctx.beginVisit({localCommunityId:b,...f.b});f.ctx.setHome(a);return f.ctx.snapshot().activeContext.localCommunityId===b;});
 test("reset removes all in-memory references",()=>{const f=fixture();f.ctx.setHome(a);f.ctx.follow(b);f.ctx.beginVisit({localCommunityId:b,...f.b});f.ctx.reset();const s=f.ctx.snapshot();return s.activeStatus==="UNSET"&&s.followedCommunityIds.length===0&&s.homeCommunityId===null;});
 test("no permissions or attendance from preference",()=>{const f=fixture();f.ctx.beginVisit({localCommunityId:b,...f.b,role:"admin",attended:true});const s=f.ctx.snapshot();return s.authorization==="NOT_GRANTED"&&s.membership==="NOT_ASSERTED"&&s.celebrationId===null&&!Object.hasOwn(s.activeContext,"role")&&!Object.hasOwn(s.activeContext,"attended")&&Object.isFrozen(s.activeContext);});
 test("adapter exceptions fail closed",()=>{const ctx=create({lookupLocalCommunity:()=>{throw Error("offline");},resolveDirectoryIdentity:()=>null});return !ctx.setHome(a).ok;});
 test("separate instances have no shared state",()=>{const f=fixture(),g=fixture();f.ctx.follow(a);return g.ctx.snapshot().followedCommunityIds.length===0;});
 test("snapshot immutable and nonpublishable",()=>{const f=fixture();f.ctx.follow(a);const s=f.ctx.snapshot();return Object.isFrozen(s)&&Object.isFrozen(s.followedCommunityIds)&&s.publishable===false;});
 test("missing adapters rejected",()=>{try{create();return false}catch{return true}});
 test("review-only follow limit enforced",()=>{const f=fixture();for(let i=0;i<100;i++){const id="fixture:limit"+i;f.locals.set(id,{localCommunityId:id,status:"REVIEW_APPROVED",bindings:[f.a]});if(!f.ctx.follow(id).ok)return false;}return f.ctx.follow(a).code==="FOLLOW_REVIEW_LIMIT"&&f.ctx.snapshot().followedCommunityIds.length===100;});
 return checks;
}
const checks=runPersonalChecks(createPersonalContext);
for(const name of checks) console.log('PASS',name);
console.log(`${checks.length} personal context checks passed`);
