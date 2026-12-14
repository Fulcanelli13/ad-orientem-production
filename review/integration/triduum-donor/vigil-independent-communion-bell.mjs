export function projectVigilBellWithEvent({session,model=null,activeCueId=null,activeEventId=null,form=null,communicantsPresent=null,registry,gloriaBellProjector,authority,baseProjector}){
 const F=Object.freeze;
 if(typeof baseProjector!=="function")throw Error("Base bell projector required");
 const base=baseProjector({session,model,activeCueId,form,communicantsPresent,registry,gloriaBellProjector});
 if(activeEventId==null)return base;
 const empty=status=>F({bell:null,cinematic:null,status,observed:false,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 if(activeEventId!=="MC-COM-185")return base;
 if(session.stage!=="MASS")return empty("PRE_MASS_SILENCE");
 if(!authority?.reviewOnly||authority.event?.id!=="MC-COM-185"||authority.event.contentRef!==null||authority.event.conditions?.join("")!=="FAITHFUL_COMMUNICANTS_PRESENT")throw Error("Exact non-text event authority required");
 // C0225 is absent by rite. No replacement prayer cue, synthetic paragraph or card.
 const cards=model.cards,card=cards[session.index],has=(c,cue)=>c.paragraphs.some(p=>p.sourceCueIds?.includes(cue));
 if(cards.some(c=>has(c,"AO.SM.C0225")))throw Error("Suppressed Vigil peace prayer unexpectedly present");
 const after=cards.findIndex(c=>has(c,"AO.SM.C0227")),before=cards.findIndex(c=>has(c,"AO.SM.C0228"));
 if(after<0||before<after)throw Error("Communion window source boundary absent");
 if(session.index<after||session.index>before)return empty("OUTSIDE_COMMUNION_WARNING_WINDOW");
 if(activeCueId!==null)return empty("INDEPENDENT_EVENT_NOT_PRAYER_CUE");
 if(communicantsPresent!==true)return empty("COMMUNICANTS_NOT_CONFIRMED");
 const supported=["SOLEMN","MISSA_CANTATA_INCENSE","MISSA_CANTATA_SIMPLE"];
 if(!supported.includes(form))return empty("VIGIL_FORM_UNQUALIFIED");
 const sound=authority.event.soundEvents[0];
 return F({bell:F({cueId:null,canonicalEventIds:F([authority.event.id]),label:"BEFORE_FAITHFUL_COMMUNION",instrument:sound.type,sourceTiming:F({rubricalWindow:sound.timing,timingPrecision:"EXPLICIT_EVENT_WITHIN_RETAINED_PRAYER_CARD_WINDOW",recommendedAnchor:sound.recommended_anchor.value}),owner:"CANONICAL_COMMUNION_EVENT_REVIEW",formEvidence:form==="SOLEMN"?authority.event.forms.SOLEMN:"SUPPORTED_TRANSIENT_PROJECTION_REVIEW",status:"EXPECTED_NOT_OBSERVED",observedNow:false,actuallyHeard:"UNKNOWN",notAnObservation:true}),icon:registry.altarBell,cinematic:null,status:"EXPECTED_INDEPENDENT_COMMUNION_WARNING",observed:false,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
