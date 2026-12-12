// Read-only classification adapter, not community membership or ecclesial recognition.
export function adaptCommunityRegistry(document){
 const id=x=>typeof x==="string"&&/^[A-Z][A-Z0-9_]{0,127}$/.test(x);
 if(document?.schema!=="AO_DIRECTORY_COMMUNITIES_V1"||document.version!=="1.0.0"||!Array.isArray(document.communities)||!document.communities.length||document.communities.length>1000)throw TypeError("UNSUPPORTED_DIRECTORY_COMMUNITY_REGISTRY");
 const seen=new Set(),categories=new Set(["diocesan","institute","society","community","personal_apostolic_administration","religious_community","religious_order","independent","other","unknown"]);
 const rows=[];
 for(const r of document.communities){
  if(!id(r?.id)||!categories.has(r.category)||seen.has(r.id)||Object.hasOwn(r,"community_id"))throw TypeError("INVALID_DIRECTORY_COMMUNITY");
  seen.add(r.id);
  rows.push(Object.freeze({community_id:r.id,category:r.category,scope:"DIRECTORY_CLASSIFICATION_ONLY",localCommunityId:null}));
 }
 return Object.freeze(rows);
}
