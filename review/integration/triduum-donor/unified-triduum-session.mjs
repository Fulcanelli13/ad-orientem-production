export function createUnifiedTriduumSession({rite,language,mode,form,api,authority,registry,warningAuthority,mass=null,post=null,controller=null,buildMass=null,bilingual=null,chants=null,projectText=null,communicantsPresent=null}){
 const F=Object.freeze,req=(v,m)=>{if(!v)throw Error(m)};
 req(["HOLY_THURSDAY","GOOD_FRIDAY","EASTER_VIGIL"].includes(rite)&&["en","fr"].includes(language)&&["LIVE","MISSAL"].includes(mode),"Explicit review route and language/mode required");
 req(["LOW","SOLEMN","MISSA_CANTATA_INCENSE","MISSA_CANTATA_SIMPLE"].includes(form),"Explicit Mass form required");
 req(communicantsPresent===null||typeof communicantsPresent==="boolean","Explicit or unknown communicant condition");
 let native,activeMass=mass,revision=0,focus=null,communicants=communicantsPresent;
 const review=(v)=>v?.reviewOnly===true&&v.publishable===false&&v.readerLaunchAllowed===false;
 if(rite==="HOLY_THURSDAY"){
  req(review(mass)&&mass.structureOwner==="006N_REVIEW_HOLY_THURSDAY_"+mode&&mass.properSource==="Tempora/Quad6-4r"&&post&&bilingual&&chants&&!controller&&!buildMass,"Exact Holy Thursday review inputs required");
  activeMass=api.unifyMandatum(mass,bilingual,chants,language,api);
  native=api.createHolyThursdayReviewSession({mass:activeMass,post:api.unifyHolyThursdayPost({controller:post,language,bilingual,api})});
 }else if(rite==="GOOD_FRIDAY"){
  req(!mass&&!post&&!buildMass&&controller&&bilingual&&chants&&controller.project().atStart,"Fresh distinct Good Friday controller required");
  native=api.unifyGoodFriday({controller,language,mode,form:form==="SOLEMN"?"SOLEMN":"SIMPLE_REVIEW",projectText,bilingual,chants,authority,registry,api});
 }else{
  req(!mass&&!post&&controller&&typeof buildMass==="function","Fresh Vigil controller and builder required");
  native=api.createVigilReviewSession({controller,buildMass:()=>{const result=buildMass();req(review(result)&&result.structureOwner==="006M_REVIEW_VIGIL_"+mode,"Exact Vigil review Mass required");activeMass=result;return result}});
 }
 const empty=status=>F({bell:null,cinematic:null,status,observed:false,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 const current=()=>native.project();
 const stageOf=s=>rite==="GOOD_FRIDAY"?"DISTINCT_RITE":s.stage;
 const project=()=>{
  const s=current(),stage=stageOf(s);let ceremonial=s.ceremonial??null,signal=empty("NO_FOCUSED_EVENT");
  if(rite==="EASTER_VIGIL"&&stage==="VIGIL"){
   ceremonial=api.bindCeremonialIcons(api.decorateTriduumState({state:s,authority,form:form==="SOLEMN"?"SOLEMN":"SIMPLE_REVIEW",fontMode:controller.built.fontMode}),registry).ceremonial;
   signal=empty("PRE_MASS_SILENCE");
  }else if(rite==="EASTER_VIGIL"&&stage==="MASS"){
   signal=api.projectVigilBellWithEvent({session:s,model:activeMass,activeCueId:focus?.kind==="CUE"?focus.id:null,activeEventId:focus?.kind==="EVENT"?focus.id:null,form,communicantsPresent:communicants,registry,authority:warningAuthority,baseProjector:api.projectVigilBellReview,gloriaBellProjector:api.projectEasterVigilGloriaBell});
  }else if(rite==="HOLY_THURSDAY"&&stage==="MASS"){
   if(focus?.kind==="CUE"&&focus.id==="AO.SM.C0053"){
    const x=api.projectHolyThursdayBell({resolvedMass:{date:"2027-03-25",proper:{sourcePath:"Tempora/Quad6-4r"}},cueId:focus.id});
    req(x.applies&&x.bell,"Holy Thursday Gloria authority missing");
    signal=F({...x,status:"EXPECTED_GLORIA_BELLS",observed:false,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
   }else signal=empty("HOLY_THURSDAY_NO_ORDINARY_BELL");
  }else signal=empty(rite==="GOOD_FRIDAY"?"GOOD_FRIDAY_BELL_SILENCE":"HOLY_THURSDAY_POST_GLORIA_SILENCE");
  const card=s.card;
  return F({...s,rite,stage,language,mode,form,card,revision,focus,communicantsPresent:communicants,ceremonial,bellProjection:signal,atEnd:rite==="HOLY_THURSDAY"?stage==="POST"&&s.atEnd===true:s.atEnd===true,ordinaryMassGraphActive:stage==="MASS",automaticAdvance:false,observed:false,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 };
 const clear=()=>{revision++;focus=null};
 const move=method=>{native[method]();clear();return project()};
 const select=({kind,id,expectedRevision}={})=>{
  req(expectedRevision===revision,"Stale event focus rejected");
  req(["CUE","EVENT"].includes(kind)&&typeof id==="string","Explicit cue or canonical event required");
  const s=current(),stage=stageOf(s);
  req(stage==="MASS","Mass event cannot enter distinct rite");
  if(kind==="CUE")req(s.card.paragraphs.some(p=>p.sourceCueIds?.includes(id)),"Cue not on current card");
  else req(rite==="EASTER_VIGIL"&&id==="MC-COM-185","Canonical event not owned by this review route");
  focus=F({kind,id,revision,source:"EXPLICIT_REVIEW_DISPATCH",observed:false});
  try{return project()}catch(e){focus=null;throw e}
 };
 return F({project,next(){return move("next")},previous(){return move("previous")},focus:select,clearFocus(){clear();return project()},setCommunicantsPresent(v){req(rite==="EASTER_VIGIL"&&(v===null||typeof v==="boolean"),"Vigil communicant condition only");communicants=v;clear();return project()},setJoiningState(v){req(rite==="HOLY_THURSDAY"&&stageOf(current())==="POST","Joining only in Holy Thursday post rite");native.setJoiningState(v);clear();return project()},setWillReceiveCommunion(v){req(rite==="GOOD_FRIDAY"&&typeof v==="boolean","Personal Good Friday Communion choice only");native.setWillReceiveCommunion(v);clear();return project()}});
}
