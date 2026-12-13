// Trusted retained source projection, never live availability or membership.
export function createRetainedPilot(data,communities,resolveIdentity){
 if(data?.schema!=="AO_RETAINED_PILOT_V1"||!Array.isArray(communities)||typeof resolveIdentity!=="function")throw TypeError("INVALID_RETAINED_PILOT");
 const sources=[...data.directorySources.map(s=>({source_id:s.source_id})),...data.shrineSources.map(s=>({source_id:s.id}))];
 if(new Set(sources.map(s=>s.source_id)).size!==sources.length)throw TypeError("AMBIGUOUS_SOURCE_REGISTRY");
 const registry={communities,sources,venues:data.venues,ministries:data.ministries,places:data.places,directoryPlaceLinks:data.directoryPlaceLinks};
 function identity(venueId,ministryId){return resolveIdentity({venueId,ministryId},registry);}
 function datedProgramme(cl2Anchor,eventId){
  const matches=data.programmes.filter(p=>p.cl2_anchor===cl2Anchor);
  if(matches.length!==1)return null;
  const p=matches[0];
  if(p.publication!=="FIRST_PARTY_PRINTED_FUTURE_DATES_NOT_LIVE_AVAILABILITY"||p.subject_scope!=="ONE_NAMED_CHAPEL_DATED_PROGRAMME_NOT_WHOLE_DISTRICT")return null;
  const rows=p.events.filter(e=>e.event_id===eventId);
  if(rows.length!==1)return null;
  const e=rows[0];
  if(e.service_type!=="MASS"||e.printed_status!=="SOURCE_LISTED_DATE_CONFIRM_LOCALLY")return null;
  return Object.freeze({cl2Anchor,eventId,localDate:e.local_date,localTime:e.local_time,timezone:p.timezone,massType:e.mass_type,sourceIds:Object.freeze([...p.canonical_source_ids]),status:"RETAINED_PRINTED_PLAN",localCommunityId:null,occurrenceId:null,actualMass:null,readerLaunchAllowed:false,publishable:false,reviewOnly:true});
 }
 return Object.freeze({identity,datedProgramme});
}
