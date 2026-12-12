// AO-CONTEXT-003: isolated device/session preferences; trusted synchronous owner adapters only.
// No storage, account, authorization, membership, attendance or liturgical resolution.
export function createPersonalContext({lookupLocalCommunity,resolveDirectoryIdentity}={}) {
 if(typeof lookupLocalCommunity!=="function"||typeof resolveDirectoryIdentity!=="function")throw new TypeError("SOURCE_OWNER_ADAPTERS_REQUIRED");
 const validId=x=>typeof x==="string"&&x.length>0&&x.length<=256&&x.trim()===x&&!/[\s\u0000-\u001f\u007f]/u.test(x);
 const result=(ok,code)=>Object.freeze({ok,code,reviewOnly:true,publishable:false});
 let home=null,followed=new Set(),visit=null;
 function resolveBinding(binding){
  try {
   if(!validId(binding?.venueId)||!validId(binding?.ministryId))return null;
   const identity=resolveDirectoryIdentity({venueId:binding.venueId,ministryId:binding.ministryId});
   if(identity?.ok!==true||identity.reviewOnly!==true||identity.publishable!==false||
      identity.venueId!==binding.venueId||identity.ministryId!==binding.ministryId||
      !validId(identity.placeId)||!validId(identity.sourceCommunityId))return null;
   return identity;
  }catch{return null;}
 }
 function lookup(id){
  if(!validId(id))return null;
  try{
   const local=lookupLocalCommunity(id);
   if(local?.localCommunityId!==id||local.status!=="REVIEW_APPROVED"||!Array.isArray(local.bindings)||!local.bindings.length)return null;
   const bindings=[];
   for(const b of local.bindings){
    const identity=resolveBinding(b);
    if(!identity||id===identity.sourceCommunityId||id===identity.venueId||id===identity.ministryId||id===identity.placeId)return null;
    if(bindings.some(x=>x.venueId===identity.venueId&&x.ministryId===identity.ministryId))return null;
    bindings.push(Object.freeze({venueId:identity.venueId,ministryId:identity.ministryId,placeId:identity.placeId,sourceCommunityId:identity.sourceCommunityId}));
   }
   return Object.freeze({localCommunityId:id,bindings:Object.freeze(bindings)});
  }catch{return null;}
 }
 function visitBinding(request){
  const local=lookup(request?.localCommunityId);
  return local?.bindings.find(x=>x.venueId===request.venueId&&x.ministryId===request.ministryId)??null;
 }
 function setHome(id){
  if(!lookup(id))return result(false,"LOCAL_COMMUNITY_UNRESOLVED");
  home=id;return result(true,"HOME_SELECTED");
 }
 function clearHome(){home=null;return result(true,"HOME_CLEARED");}
 function follow(id){
  if(!lookup(id))return result(false,"LOCAL_COMMUNITY_UNRESOLVED");
  if(followed.has(id))return result(true,"ALREADY_FOLLOWED");
  if(followed.size>=100)return result(false,"FOLLOW_REVIEW_LIMIT");
  followed.add(id);return result(true,"FOLLOWED");
 }
 function unfollow(id){
  if(!validId(id))return result(false,"INVALID_LOCAL_COMMUNITY_ID");
  followed.delete(id);return result(true,"UNFOLLOWED");
 }
 function beginVisit(request){
  if(!visitBinding(request))return result(false,"VISIT_BINDING_UNRESOLVED");
  visit=Object.freeze({localCommunityId:request.localCommunityId,venueId:request.venueId,ministryId:request.ministryId});
  return result(true,"VISIT_SELECTED");
 }
 function endVisit(){visit=null;return result(true,"VISIT_CLEARED");}
 function reset(){home=null;followed.clear();visit=null;return result(true,"CONTEXT_CLEARED");}
 function snapshot(){
  const homeReady=home!==null&&lookup(home)!==null;
  const validFollows=[...followed].filter(x=>lookup(x)!==null);
  const visitReady=visit!==null?visitBinding(visit):null;
  const active=visit!==null?(visitReady?Object.freeze({kind:"VISIT",localCommunityId:visit.localCommunityId,...visitReady}):null)
    :(homeReady?Object.freeze({kind:"HOME",localCommunityId:home}):null);
  return Object.freeze({schema:"AO_PERSONAL_CONTEXT_REVIEW_V1",reviewOnly:true,publishable:false,
   homeCommunityId:homeReady?home:null,followedCommunityIds:Object.freeze(validFollows),
   homeStatus:home===null?"UNSET":homeReady?"READY":"HELD",
   heldFollowCount:followed.size-validFollows.length,
   visitStatus:visit===null?"UNSET":visitReady?"READY":"HELD",
   activeContext:active,activeStatus:visit!==null?(visitReady?"VISIT_READY":"VISIT_HELD"):home!==null?(homeReady?"HOME_READY":"HOME_HELD"):"UNSET",
   membership:"NOT_ASSERTED",authorization:"NOT_GRANTED",celebrationId:null});
 }
 return Object.freeze({setHome,clearHome,follow,unfollow,beginVisit,endVisit,reset,snapshot});
}
