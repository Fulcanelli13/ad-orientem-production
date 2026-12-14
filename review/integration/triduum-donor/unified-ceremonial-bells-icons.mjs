export function buildCeremonialBindings({inventory,canonical,lock}){
 const F=Object.freeze;
 if(inventory.schema!=="ao-cross-rite-auditory-cues-review-v1"||canonical.schema!=="ao-mass-icon-canonical-set-v1"||lock.schema!=="ao-mass-final-icon-user-lock-v1")throw Error("Pinned review registries required");
 const denied=new Set([...lock.permanentlyRejectedExactArtwork.map(x=>x.id),...lock.previouslyExcludedExactArtwork]);
 const mapping={
  "CELEBRANT:RECEIVE_COMMUNION":"priest.action.receive_host",
  "CELEBRANT:REVERENCE_KISS_AND_INCENSE_ALTAR":null,
  "CELEBRANT:PURIFY_FINGERS_AND_RESERVE_CIBORIUM":null,
  "CELEBRANT:BLESS_NEW_FIRE":"rite.new_fire"
 };
 // Whole-phase scenes do not assert a particular gesture; composite actions are text-only.
 const bind=meaning=>{if(!meaning)return null;const x=canonical.meanings.find(x=>x.meaningId===meaning);if(!x||x.status!=="locked"||x.lockStatus!=="approved"||denied.has(x.assetId)||!x.path||!x.sha256)throw Error("Unapproved or excluded asset "+meaning);return F({meaningId:meaning,assetId:x.assetId,path:x.path,sha256:x.sha256,userName:x.userName,lane:x.lane,reviewOnly:true})};
 const actions=Object.fromEntries(Object.entries(mapping).map(([k,v])=>[k,bind(v)]));
 const scenes={ "EV-PROC-100":bind("rite.procession"),"GF-X-510":null,"GF-VEN-600":bind("rite.veneration_of_cross") };
 const ordinary=inventory.ordinaryMass.map(x=>F({...x}));
 if(ordinary.length!==5||new Set(ordinary.map(x=>x.sourceCueId)).size!==5||!ordinary.every(x=>x.enableAfterHolyWeekTransition))throw Error("Ordinary inventory drift");
 return F({actions:F(actions),scenes:F(scenes),altarBell:bind("bell.altar_bells"),ordinary:F(ordinary),reviewOnly:true,publishable:false});
}

export function bindCeremonialIcons(state,registry){
 const F=Object.freeze;
 if(!state?.ceremonial?.reviewOnly||!registry?.reviewOnly)throw Error("Review state required");
 const c=state.ceremonial;
 const actions=c.ministerActions?.map(a=>F({...a,icon:registry.actions[a.role+":"+a.action]??null,iconStatus:registry.actions[a.role+":"+a.action]?"USER_LOCKED_REFERENCE_REVIEW":"TEXT_ONLY_NO_EXACT_ASSET"}))??[];
 const scene=registry.scenes[state.step?.recordId]??null;
 return F({...state,ceremonial:F({...c,ministerActions:F(actions),sceneIcon:scene}),reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}

export function projectVigilBellReview({session,model=null,activeCueId=null,form=null,communicantsPresent=null,registry,gloriaBellProjector}){
 const F=Object.freeze,empty=(reason)=>F({bell:null,cinematic:null,status:reason,observed:false,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 if(!registry?.reviewOnly||typeof gloriaBellProjector!=="function"||!session?.reviewOnly)throw Error("Review session required");
 if(session.stage==="VIGIL")return empty("PRE_MASS_SILENCE");
 if(session.stage!=="MASS"||model?.reviewOnly!==true||model.readerLaunchAllowed!==false||!model.structureOwner?.startsWith("006M_REVIEW_VIGIL_")||model.massEntry!=="KYRIE"||!Array.isArray(model.cards))throw Error("Exact composed Vigil Mass required");
 const card=model.cards[session.index];
 if(!card||card!==session.card)throw Error("Current card identity mismatch");
 const cues=c=>new Set((c.paragraphs??[]).flatMap(r=>r.sourceCueIds??[]));
 if(!activeCueId||!cues(card).has(activeCueId))return empty("NO_EXACT_ACTIVE_CUE");
 const gloria="AO.SM.C0053",g=model.cards.findIndex(c=>cues(c).has(gloria));
 if(g<0||model.cards.filter(c=>cues(c).has(gloria)).length!==1)throw Error("Gloria ownership drift");
 if(activeCueId===gloria){const p=gloriaBellProjector({distinctRite:"EASTER_VIGIL",massStarted:true,card});return F({...p,status:"EXPECTED_GLORIA_RESTORATION",icon:null,iconStatus:"NO_CHURCH_BELL_ASSET_CERTIFIED",observed:false,reviewOnly:true,publishable:false,readerLaunchAllowed:false})}
 const entry=registry.ordinary.find(x=>x.sourceCueId===activeCueId);
 if(!entry||session.index<=g)return empty("NO_POST_GLORIA_ORDINARY_BELL");
 if(!["SOLEMN","MISSA_CANTATA_INCENSE","MISSA_CANTATA_SIMPLE"].includes(form))return empty("VIGIL_FORM_UNQUALIFIED");
 if(entry.conditional==="FAITHFUL_COMMUNICANTS_PRESENT"&&communicantsPresent!==true)return empty("COMMUNICANTS_NOT_CONFIRMED");
 return F({bell:F({cueId:entry.sourceCueId,label:entry.id,instrument:entry.instrument,canonicalEventIds:entry.canonicalEventIds,sourceTiming:F({rubricalWindow:entry.window,timingPrecision:entry.precision}),status:"EXPECTED_NOT_OBSERVED",actuallyHeard:"UNKNOWN",observedNow:false,notAnObservation:true,owner:"REVIEW_ORDINARY_BELL_INVENTORY",formEvidence:entry.forms[form]}),icon:registry.altarBell,cinematic:null,status:"EXPECTED_POST_GLORIA_ORDINARY_BELL_REVIEW",observed:false,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
