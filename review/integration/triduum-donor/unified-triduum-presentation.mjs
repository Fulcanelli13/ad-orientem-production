export function unifyGoodFriday({controller,language,mode,form,projectText,bilingual,chants,authority,registry,api}){
 const base=api.createGoodFridayPresentation({controller,language,mode,projectText});
 const texts=api.bilingualGoodFriday({adapter:base,recovered:bilingual,language});
 const adapter=api.ceremonialGoodFriday({adapter:texts,recovered:chants,language});
 const project=()=>{
  const s=adapter.project();
  const decorated=api.bindCeremonialIcons(api.decorateTriduumState({state:s,authority,form}),registry);
  // Source chant rows already recovered by 006P, not the empty 006R GF chant lane.
  const ceremonial=Object.freeze({...decorated.ceremonial,schola:s.card.scholaItinerary,scholaStatus:s.card.scholaActivity,bell:null,bellStatus:"GOOD_FRIDAY_BELL_SILENCE"});
  return Object.freeze({...decorated,ceremonial,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 };
 return Object.freeze({project,next(){adapter.next();return project()},previous(){adapter.previous();return project()},goToRecord(id){adapter.goToRecord(id);return project()},setWillReceiveCommunion(v){adapter.setWillReceiveCommunion(v);return project()}});
}

export function unifyHolyThursdayPost({controller,language,bilingual,api}){
 const adapter=api.bilingualHolyThursdayPost({controller,recovered:bilingual,language});
 const project=()=>{const s=adapter.project(),x=api.decorateHolyThursdayPost({state:s,language});
 return Object.freeze({...x,ceremonial:Object.freeze({...x.ceremonial,bell:null,bellStatus:"HOLY_THURSDAY_POST_GLORIA_SILENCE"}),reviewOnly:true,publishable:false,readerLaunchAllowed:false})};
 return Object.freeze({project,next(){adapter.next();return project()},previous(){adapter.previous();return project()},setJoiningState(v){adapter.setJoiningState(v);return project()}});
}

export function unifyMandatum(model,bilingual,chants,language,api){
 return api.attachMandatumSequence(api.attachMandatumWitnesses(model,bilingual,language),chants,language);
}
