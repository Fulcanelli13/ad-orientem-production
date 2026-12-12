// AO-CONTEXT-002: review-only directory reference adapter. Not authorization or publication.
// Registry inputs must be supplied by trusted source-owner adapters; never accept client registries on a server.
export function resolveIdentity(selection, registry) {
  const fail = code => Object.freeze({ok:false,code,reviewOnly:true,publishable:false});
  const id = v => typeof v === "string" && v.length > 0 && v.length <= 256 && v.trim() === v && !/[\s\u0000-\u001f\u007f]/u.test(v);
  const rows = (key,field,value) => Array.isArray(registry?.[key]) ? registry[key].filter(r=>r?.[field]===value) : [];
  const one = (key,field,value) => { const a=rows(key,field,value); return a.length===1?a[0]:null; };
  const evidence = record => {
    const s=record?.source_ids??record?.sourceIds;
    return Array.isArray(s)&&s.length>0&&new Set(s).size===s.length&&s.every(x=>id(x)&&one("sources","source_id",x));
  };
  if(!selection || !id(selection.venueId)||!id(selection.ministryId))return fail("EXPLICIT_VENUE_AND_MINISTRY_REQUIRED");
  const venue=one("venues","venue_id",selection.venueId);
  if(!venue)return fail("VENUE_MISSING_OR_AMBIGUOUS");
  const ministry=one("ministries","ministry_id",selection.ministryId);
  if(!ministry||ministry.venue_id!==venue.venue_id||ministry.active!==true)return fail("MINISTRY_NOT_ACTIVE_AT_VENUE");
  if(!evidence(venue)||!evidence(ministry))return fail("DIRECTORY_EVIDENCE_MISSING");
  const communityId=ministry.community_id;
  if(!id(communityId)||["OTHER","UNKNOWN"].includes(communityId.toUpperCase())||ministry.affiliation_confidence!=="DIRECT")return fail("COMMUNITY_IDENTITY_UNRESOLVED");
  const community=one("communities","community_id",communityId);
  if(!community)return fail("COMMUNITY_MISSING_OR_AMBIGUOUS");
  const links=rows("directoryPlaceLinks","venue_id",venue.venue_id).filter(x=>x.relationship==="LOCATED_AT"&&x.confidence==="CONFIRMED");
  if(links.length!==1)return fail("PLACE_LINK_MISSING_OR_AMBIGUOUS");
  const link=links[0];
  if(link.identity_equivalent===true||!id(link.link_id)||!id(link.place_id)||link.place_id===venue.venue_id||!evidence(link))return fail("PLACE_LINK_INVALID");
  const place=one("places","place_id",link.place_id);
  if(!place)return fail("PLACE_MISSING_OR_AMBIGUOUS");
  if(selection.placeId!==undefined&&selection.placeId!==place.place_id)return fail("PLACE_SELECTION_MISMATCH");
  if(selection.communityId!==undefined&&selection.communityId!==communityId)return fail("COMMUNITY_SELECTION_MISMATCH");
  return Object.freeze({ok:true,reviewOnly:true,publishable:false,
    venueId:venue.venue_id,placeId:place.place_id,ministryId:ministry.ministry_id,sourceCommunityId:communityId,
    communityScope:"DIRECTORY_IDENTITY_ONLY",localCommunityId:null,celebrationId:null,
    sourceIds:Object.freeze([...new Set([...(venue.source_ids??venue.sourceIds),...(ministry.source_ids??ministry.sourceIds),...(link.source_ids??link.sourceIds)])]),
    linkId:link.link_id});
}
