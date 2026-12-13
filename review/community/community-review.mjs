// Review presentation controller. Actual retained data never enters the fictional gateway.
export function createCommunityReview({pilot,liturgical,pilotData,liturgyData,gateway}){
 const tabs=["atlas","calendar","mass","schola","prayer","participation"];
 let language="en",tab="atlas",site=null,plan=null,ordo=null,form="angelus",scholaForm="MISSA_CANTATA_SIMPLE",track="INTROIT",actor="guest",consent=false,message="";
 const sid="fixture:session",eid="fixture:event";
 const names={"place:US:st-alphonsus-baltimore":"National Shrine of St Alphonsus Liguori — Baltimore","place:NG:nne-enyemaka-umuaka":"Nne Enyemaka Shrine — Umuaka"};
 const planNames={"RG-51BC2B17C91F":"Saint-Joseph — Païta","RG-874DCE028C98":"Notre-Dame de Bel Air — Tarare"};
 const call=(operation,payload={})=>gateway.dispatch({authorization:actor==="host"?"Bearer "+"a".repeat(43):actor==="participant"?"Bearer "+"b".repeat(43):null,operation,payload});
 function view(){
  const sites=pilotData.ministries.map(m=>{const r=pilot.identity(m.venue_id,m.ministry_id);return {venueId:m.venue_id,ministryId:m.ministry_id,name:names[r.placeId]??"Unresolved site",identity:r};});
  const plans=pilotData.programmes.flatMap(p=>p.events.map(e=>({label:planNames[p.cl2_anchor]??p.cl2_anchor,anchor:p.cl2_anchor,eventId:e.event_id,date:e.local_date,time:e.local_time})));
  const selectedSite=sites.find(x=>x.venueId===site)??null;
  const selectedPlan=plans.find(x=>x.eventId===plan)??null;
  const detail=selectedPlan?pilot.datedProgramme(selectedPlan.anchor,selectedPlan.eventId):null;
  const ordoDetail=ordo?liturgical.particularOrdo(ordo,"ICRSP_FRANCE_PARTICULAR_ORDO"):null;
  let participation=null;
  if(tab==="participation"){
   const events=call("events.discover",{communityIds:["fixture:community"],from:"2026-12-12T00:00:00.000Z",to:"2026-12-31T00:00:00.000Z"});
   participation={event:events.events?.[0]??null,registration:actor==="guest"?null:call("events.myRegistration",{eventId:eid}),session:actor==="guest"?null:call("prayer.snapshot",{sessionId:sid})};
  }
  return {language,tab,tabs,sites,selectedSite,plans,selectedPlan,detail,ordoDates:liturgyData.ordo.map(r=>r.date),ordoDetail,form,prayer:liturgical.prayerReference("pray.angelus_regina",form),scholaForm,track,trackIds:liturgyData.scholaTracks.map(t=>t.id),schola:liturgical.scholaReference(track,scholaForm),actor,consent,message,participation,readerLaunchAllowed:false,publishable:false};
 }
 function act(action,value){
  message="";
  if(action==="language"&&["en","fr"].includes(value))language=value;
  else if(action==="tab"&&tabs.includes(value))tab=value;
  else if(action==="site"&&pilotData.ministries.some(m=>m.venue_id===value)){site=value;plan=null;ordo=null;tab="atlas";}
  else if(action==="plan"&&pilotData.programmes.some(p=>p.events.some(e=>e.event_id===value))){plan=value;site=null;ordo=null;tab="mass";}
  else if(action==="ordo"&&liturgyData.ordo.some(r=>r.date===value)){ordo=value;site=null;plan=null;tab="calendar";}
  else if(action==="prayerForm"&&["angelus","regina"].includes(value))form=value;
  else if(action==="scholaForm"&&["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(value))scholaForm=value;
  else if(action==="track"&&liturgyData.scholaTracks.some(t=>t.id===value))track=value;
  else if(action==="actor"&&["guest","host","participant"].includes(value)){actor=value;consent=false;}
  else if(action==="consent"){consent=value===true;}
  else if(tab==="participation"&&["rsvp","withdraw","join","leave","command"].includes(action)){
   let r;
   if(action==="rsvp")r=call("events.rsvp",{eventId:eid,revision:"r1",consent});
   if(action==="withdraw")r=call("events.withdraw",{eventId:eid});
   if(action==="join")r=call("prayer.join",{sessionId:sid,locale:actor==="participant"?"fr":"en",consent,inviteCode:"fixture:invite",prayerRevision:"p1"});
   if(action==="leave")r=call("prayer.leave",{sessionId:sid});
   if(action==="command"){
    const snap=call("prayer.snapshot",{sessionId:sid});
    r=snap.ok?call("prayer.command",{sessionId:sid,action:value,expectedSequence:snap.state.sequence}):snap;
   }
   message=r.code;
  }else message="ACTION_NOT_AVAILABLE";
  return view();
 }
 return Object.freeze({view,act});
}
