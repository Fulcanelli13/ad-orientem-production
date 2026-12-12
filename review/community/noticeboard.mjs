// AO-CONTEXT-005: curated-only review projection; no publication mutations or account authority.
// Trusted owner adapters MUST provide current complete revisions, source approval, target and scope verification.
export function createNoticeboard({readPersonalContext,verifyCommunity,listCurrentNotices,verifyPublication,verifyTarget}={}){
 if([readPersonalContext,verifyCommunity,listCurrentNotices,verifyPublication,verifyTarget].some(x=>typeof x!=="function"))throw TypeError("NOTICE_OWNER_ADAPTERS_REQUIRED");
 const types=Object.freeze({
  MASS_CHANGE:{target:"CELEBRATION",action:"VIEW_SCHEDULE",role:"SCHEDULE_EDITOR"},
  CONFESSION_CHANGE:{target:"SCHEDULE",action:"VIEW_SCHEDULE",role:"SCHEDULE_EDITOR"},
  RETREAT:{target:"EVENT",action:"VIEW_EVENT",role:"ORGANIZER"},
  SCHOLA:{target:"CHANT_PROGRAMME",action:"PREPARE_CHANT",role:"SCHOLA_EDITOR"},
  PILGRIMAGE:{target:"EVENT",action:"VIEW_EVENT",role:"ORGANIZER"},
  PROCESSION:{target:"EVENT",action:"VIEW_EVENT",role:"ORGANIZER"},
  CATECHESIS:{target:"EVENT",action:"VIEW_EVENT",role:"ORGANIZER"},
  CONFERENCE:{target:"EVENT",action:"VIEW_EVENT",role:"ORGANIZER"},
  DEVOTION:{target:"PRAYER_PROGRAMME",action:"VIEW_PRAYER_PROGRAMME",role:"PRAYER_EDITOR"},
  HOLY_HOUR:{target:"PRAYER_PROGRAMME",action:"VIEW_PRAYER_PROGRAMME",role:"PRAYER_EDITOR"},
  LOCAL_CUSTOM:{target:"REVIEWED_PRACTICE",action:"VIEW_REVIEWED_PRACTICE",role:"CUSTOMS_EDITOR"}
 });
 const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(x);
 const instant=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
 const sourceIds=x=>Array.isArray(x)&&x.length>0&&x.length<=50&&new Set(x).size===x.length&&x.every(id);
 const held=code=>Object.freeze({status:"HELD",code,reviewOnly:true,publishable:false,notices:Object.freeze([])});
 const fields=new Set(["noticeId","revision","communityId","category","targetType","targetId","targetRevision","state","publicationMode","editorId","editorRole","approvalId","sourceIds","publishedAt","visibleFrom","visibleUntil"]);
 function project(row,communityId,asOf){
  try{
   if(!row||Object.keys(row).some(k=>!fields.has(k)))return null;
   const type=Object.hasOwn(types,row.category)?types[row.category]:null;
   if(!type||row.communityId!==communityId||row.state!=="PUBLISHED"||row.publicationMode!=="CENTRAL_CURATED"||
      row.targetType!==type.target||row.editorRole!==type.role||!["noticeId","revision","communityId","targetId","targetRevision","editorId","approvalId"].every(k=>id(row[k]))||!sourceIds(row.sourceIds))return null;
   if(!["publishedAt","visibleFrom","visibleUntil"].every(k=>instant(row[k]))||
      row.publishedAt>asOf||row.visibleFrom>asOf||row.visibleUntil<=asOf||row.visibleFrom>=row.visibleUntil||row.publishedAt>=row.visibleUntil)return null;
   const authority=Object.freeze({...row,sourceIds:Object.freeze([...row.sourceIds])});
   if(verifyPublication(authority)!==true)return null;
   const targetScope=Object.freeze({communityId,category:row.category,targetType:row.targetType,targetId:row.targetId,targetRevision:row.targetRevision});
   if(verifyTarget(targetScope,asOf)!==true)return null;
   return Object.freeze({noticeId:row.noticeId,revision:row.revision,communityId,category:row.category,targetType:row.targetType,targetId:row.targetId,targetRevision:row.targetRevision,
    action:type.action,visibleUntil:row.visibleUntil,publishedAt:row.publishedAt,sourceIds:authority.sourceIds,reviewOnly:true,publishable:false});
  }catch{return null;}
 }
 function read({mode="PERSONAL",communityId=null,asOf}={}){
  if(!instant(asOf)||!["PERSONAL","COMMUNITY"].includes(mode))return held("INVALID_REQUEST");
  let ids=[];
  try{
   if(mode==="COMMUNITY"){if(!id(communityId)||verifyCommunity(communityId)!==true)return held("COMMUNITY_UNRESOLVED");ids=[communityId];}
   else{
    const p=readPersonalContext();
    if(p?.reviewOnly!==true||p.publishable!==false||!Array.isArray(p.followedCommunityIds))return held("PERSONAL_CONTEXT_UNAVAILABLE");
    ids=[...new Set([p.homeCommunityId,...p.followedCommunityIds,p.activeStatus==="VISIT_READY"?p.activeContext?.localCommunityId:null].filter(id))];
    if(ids.length>102)return held("REVIEW_SCOPE_LIMIT");
    ids=ids.filter(x=>verifyCommunity(x)===true);
   }
  }catch{return held("COMMUNITY_OWNER_UNAVAILABLE");}
  let candidates=[];
  try{
   for(const cid of ids){
    const rows=listCurrentNotices(cid);
    if(!Array.isArray(rows)||rows.length>500)return held("NOTICE_REGISTRY_UNAVAILABLE");
    // Count duplicate notice IDs before filtering publication state; never resurrect an older revision.
    for(const row of rows)candidates.push({cid,row});
   }
  }catch{return held("NOTICE_REGISTRY_UNAVAILABLE");}
  const counts=new Map();
  for(const {row} of candidates){if(id(row?.noticeId))counts.set(row.noticeId,(counts.get(row.noticeId)??0)+1);}
  const visible=[];
  for(const {cid,row} of candidates){
   if(counts.get(row?.noticeId)!==1)continue;
   const p=project(row,cid,asOf);if(p)visible.push(p);
  }
  visible.sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)||a.noticeId.localeCompare(b.noticeId));
  return Object.freeze({status:"REVIEW_READY",reviewOnly:true,publishable:false,notices:Object.freeze(visible.slice(0,100)),truncated:visible.length>100});
 }
 return Object.freeze({read});
}
