export function qualifyItalianRitualChannels(files){
 const events=files.slice(0,6).flatMap(f=>JSON.parse(f.content).events);
 function load(index,names){return new Function(files[index].content.replace(/^export /gm,"")+"\nreturn {"+names.join(",")+"};")()}
 const tr=load(6,["validateReaderTransientBindings","createReaderTransientController","resolveCanonStageBellCinematic"]),low=load(7,["projectLowMassCommunionWarning"]),scene=load(8,["projectLiveCinematicScene"]),station=load(9,["projectCurated65PriestStation"]);
 const audit=tr.validateReaderTransientBindings(events);
 let checks=0;const check=(x,m)=>{if(!x)throw Error(m+" "+checks);checks++};
 const forms=["LOW","MISSA_CANTATA_INCENSE","SOLEMN"],rows=[];
 for(const form of forms)for(const faithful of [false,true]){
  const conditions=faithful?["FAITHFUL_COMMUNICANTS_PRESENT"]:[];
  const prepared={session:{resolvedMass:{form,conditions},plan:{blessingAllowed:true}}};
  const c=tr.createReaderTransientController({events,prepared});
  const projected=[];
  for(const id of audit.cueIds){
   const p=c.project(id);
   const q=id==="AO.SM.C0225"&&form==="LOW"?low.projectLowMassCommunionWarning({form,activeCueId:id,conditions,canonicalTransient:p}):p;
   if(id==="AO.SM.C0225")check(!!q.bell===faithful,"communion condition");else check(!!q.bell,"expected bell");
   if(q.bell){check(q.bell.status==="EXPECTED_NOT_OBSERVED","expectation");check(q.bell.actuallyHeard==="UNKNOWN","no sound detection");}
   if(["AO.SM.C0174","AO.SM.C0181"].includes(id)){
    check(p.bell.phases.length===3,"three stages");check(p.bell.phases[2].additionalCanonicalSoundEvent===false,"no extra event");
    const s=scene.projectLiveCinematicScene({mode:"LIVE",cueId:id,cueNative:true,cinematic:p.cinematic});
    check(s?.id===(id.endsWith("174")?"HOST_ELEVATION":"CHALICE_ELEVATION"),"scene");
    check(!s.observedNow&&!s.canonicalAuthority,"no observation claim");
    check(scene.projectLiveCinematicScene({mode:"MISSAL",cueId:id,cueNative:true,cinematic:p.cinematic})===null,"missal no scene");
    check(scene.projectLiveCinematicScene({mode:"LIVE",cueId:id,cueNative:false,cinematic:p.cinematic})===null,"no unowned cue");
    const observed=tr.resolveCanonStageBellCinematic({cueId:id,expectedBell:p.bell,expectedCinematic:p.cinematic,observedCanon:{cueId:id,status:"NO_ACTIVE_CANON_STAGE",observedNow:false}});
    check(observed.observationOverrides&&!observed.bell&&!observed.cinematic,"no fallback to expected");
   }
   projected.push({cueId:id,bell:!!q.bell,owner:q.bell?.owner??null});
  }
  for(const id of ["AO.SM.C0173","AO.SM.C0179"])check(c.project(id).bell===null,"no bell at formula");
  if(form==="LOW"){
   const p=c.project("AO.SM.C0225");
   check(p.bell===null,"uncertified canonical Low");
   check(low.projectLowMassCommunionWarning({form,activeCueId:"AO.SM.C0229",conditions,canonicalTransient:p}).applies===false,"no priest Domine warning");
   check(!low.projectLowMassCommunionWarning({form,activeCueId:"AO.SM.C0225",conditions,canonicalTransient:p,transitionPending:true}).bell,"transition guard");
  }
  rows.push({form,faithful,projected});
 }
 const at=(cueId,observedPriestEventId=null)=>station.projectCurated65PriestStation({form:"SOLEMN",enabled:true,cueId,observedPriestEventId});
 check(at("AO.SM.C0075").priestPosition.station==="UNCONFIRMED","subdeacon ownership");
 check(at("AO.SM.C0084").priestPosition.station==="ALTAR_EPISTLE_SIDE","solemn Gospel");
 check(at("AO.SM.C0112").priestPosition.station==="ALTAR_EPISTLE_MISSAL","water");
 check(at("AO.SM.C0249").priestPosition.station==="UNCONFIRMED","communion not observed");
 check(at("AO.SM.C0249","MC-END-010").priestPosition.station==="ALTAR_EPISTLE_MISSAL","communion observed");
 check(at("AO.SM.C0250","MC-OBS-PC-TURN").priestPosition.station==="ALTAR_CENTER","return centre");
 return {checks,eventCount:events.length,audit,rows,productionApproved:false,readerLaunchAllowed:false};
}
