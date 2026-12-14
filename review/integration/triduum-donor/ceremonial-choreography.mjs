export function recoverCeremonialAuthority(vigilBatch,bilingualInput){
 const F=Object.freeze;
 const get=(sources,suffix,sha)=>{const a=Object.entries(sources).filter(([u,x])=>u.includes("DivinumOfficium/")&&u.endsWith(suffix)&&x?.sha===sha);if(a.length!==1)throw Error("Pinned source required "+suffix);return {url:a[0][0],blob:sha,lines:a[0][1].content.split(/\r?\n/)}};
 const ev=get(vigilBatch.sources,"/Latin/Tempora/Quad6-6r.txt","99bde667a9b0b2b70f5d7e50d5e7006f6483e73c"),gf=get(bilingualInput.goodFriday.sources,"/Latin/Tempora/Quad6-5r.txt","42304b04375b189a573eba0dc0dd1cfc985864a0");
 const anchor=(source,line,word)=>{if(!source.lines[line]?.includes(word))throw Error("Source drift "+line+" "+word);return F({url:source.url,blob:source.blob,line0:line})};
 const E=(n,w)=>anchor(ev,n,w),G=(n,w)=>anchor(gf,n,w);
 const vest=(role,colour,garment,evidence,stage="EXPECTED_PHASE_NOT_OBSERVED")=>F({role,colour,garment,evidence,stage});
 const act=(role,action,evidence,phase="EXPECTED_WITHIN_PHASE")=>F({role,action,evidence,phase,iconStatus:"SEMANTIC_ACTION_ONLY_NO_ASSET_CERTIFICATION"});
 const vf=E(14,"violacei coloris"),vp=E(60,"dalmatica albi coloris"),vs=E(122,"assumit violacea"),vr=E(371,"pluviale albi coloris"),vm=E(406,"paramentis albi coloris");
 const g0=G(13,"stolam nigram"),g1=G(81,"pluviale nigri coloris"),g2=G(162,"deponit pluviale"),g3=G(370,"paramenta violacea");
 return F({
  ev:{initial:[vest("CELEBRANT","VIOLET","COPE_AND_STOLE",vf),vest("DEACON","VIOLET","DALMATIC_AND_STOLE",vf),vest("SUBDEACON","VIOLET","TUNICLE",vf)],
   procession:[vest("CELEBRANT","VIOLET","COPE_AND_STOLE",vf),vest("DEACON","WHITE","DALMATIC_AND_STOLE",vp),vest("SUBDEACON","VIOLET","TUNICLE",vf)],
   prophecies:[vest("CELEBRANT","VIOLET","COPE_AND_STOLE",vf),vest("DEACON","VIOLET","DALMATIC_AND_STOLE",vs),vest("SUBDEACON","VIOLET","TUNICLE",vf)],
   renewal:[vest("CELEBRANT","WHITE","COPE_AND_STOLE",vr),vest("DEACON",null,null,vr,"NOT_SPECIFIED_BY_TRANSITION_RUBRIC"),vest("SUBDEACON",null,null,vr,"NOT_SPECIFIED_BY_TRANSITION_RUBRIC")],
   litanyII:[vest("SACRED_MINISTERS","WHITE","MASS_VESTMENTS",vm,"CHANGE_DURING_LITANY_NOT_INSTANTANEOUS")],
   mass:[vest("SACRED_MINISTERS","WHITE","MASS_VESTMENTS",vm)],
   actions:{
    "EV-FIRE-010":[act("CELEBRANT","BLESS_NEW_FIRE",E(18,"benedicit novum ignem")),act("ACOLYTE","PLACE_BLESSED_COALS_IN_THURIBLE",E(26,"ponit in thuribulo")),act("CELEBRANT","INCENSE_NEW_FIRE",E(26,"ter adolet incenso"))],
    "EV-FIRE-020":[act("CELEBRANT","INSCRIBE_PASCHAL_CANDLE",E(30,"incidit crucem")),act("DEACON","PRESENT_INCENSE_GRAINS",E(40,"præbet celebranti grana")),act("CELEBRANT","INSERT_FIVE_INCENSE_GRAINS",E(40,"quinque grana")),act("DEACON","PRESENT_LIGHTED_CANDLE",E(47,"porrigit celebranti")),act("CELEBRANT","LIGHT_PASCHAL_CANDLE",E(47,"cereum accendit"))],
    "EV-PROC-100":[act("THURIFER","LEAD_PROCESSION",vp),act("SUBDEACON","CARRY_PROCESSIONAL_CROSS",vp),act("DEACON","CARRY_PASCHAL_CANDLE",vp)],
    "EV-EXS-200":[act("DEACON","REQUEST_BLESSING",E(89,"petit benedictionem")),act("DEACON","INCENSE_BOOK_AND_PASCHAL_CANDLE",E(99,"illum thurificat")),act("DEACON","CHANT_EXSULTET",E(100,"diaconus cantat"))],
    "EV-FONT-420":[act("CELEBRANT","BLESS_BAPTISMAL_WATER",E(265,"In benedicenda aqua baptismali"))],
    "EV-FONT-440":[act("CELEBRANT_WITH_MINISTERS","PROCEED_TO_SEPARATE_BAPTISTERY",E(365,"descenditur ad fontem"))],
    "EV-FONT-450":[act("THURIFER","LEAD_WATER_PROCESSION",E(347,"præcedit thuriferarius"),"IN_CHURCH_FONT_ONLY"),act("DEACON","CARRY_BLESSED_WATER_UNLESS_ACOLYTES_CARRY",E(347,"diaconus cum vase"),"IN_CHURCH_FONT_ONLY")],
    "EV-REN-500":[act("CELEBRANT","INCENSE_PASCHAL_CANDLE",vr),act("CELEBRANT","LEAD_BAPTISMAL_RENEWAL",vr)],
    "EV-LIT2-600":[act("SACRED_MINISTERS","VEST_FOR_MASS_DURING_LITANY",vm)],
    "EV-MASS-700":[act("CELEBRANT","REVERENCE_KISS_AND_INCENSE_ALTAR",E(452,"osculatur illud in medio"))]
   },chant:{lumen:E(64,"cantat solus"),exsultet:E(100,"cantat præconium"),canticles:E(135,"cum suis canticis"),litanyI:E(202,"duobus cantoribus"),font:E(347,"interim cantatur"),separate:E(365,"prosequuntur cantum Litaniarum"),litanyII:E(404,"alteram partem Litaniarum"),kyrie:E(452,"cantores solemniter incipiunt Kyrie"),gloria:E(471,"pulsantur campanæ"),alleluia:E(498,"ter, elevando"),verse:E(507,"cantores prosequuntur")}},
  gf:{initial:[vest("CELEBRANT","BLACK","STOLE_OVER_ALB",g0),vest("DEACON","BLACK","STOLE_OVER_ALB",g0),vest("SUBDEACON",null,"ALB_NO_COLOURED_VESTMENT_SPECIFIED",g0)],
   prayers:[vest("CELEBRANT","BLACK","COPE",g1),vest("DEACON","BLACK","DALMATIC",g1),vest("SUBDEACON","BLACK","TUNICLE",g1)],
   adoration:[vest("CELEBRANT","BLACK","STOLE_OVER_ALB",g2),vest("DEACON","BLACK","STOLE_OVER_ALB",g2),vest("SUBDEACON",null,"ALB",g2)],
   communion:[vest("CELEBRANT","VIOLET","CHASUBLE_AND_STOLE",g3),vest("DEACON","VIOLET","DALMATIC_AND_STOLE",g3),vest("SUBDEACON","VIOLET","TUNICLE",g3)],
   actions:{"GF-OPEN-020":[act("CELEBRANT_AND_SACRED_MINISTERS","PROSTRATE",G(15,"in faciem procumbunt"))],"GF-SOP-400":[act("CELEBRANT","ASSUME_BLACK_COPE",g1),act("ACOLYTES","PLACE_SINGLE_ALTAR_CLOTH",g1)],"GF-XPREP-500":[act("SACRED_MINISTERS","REMOVE_COPE_DALMATIC_TUNICLE",g2)],"GF-X-510":[act("DEACON","BRING_VEILED_CROSS",G(163,"diaconus cum Cruce")),act("CELEBRANT","RECEIVE_AND_PARTIALLY_UNVEIL_CROSS",G(165,"a summitate parum detegit"))],"GF-X-531":[act("CELEBRANT","UNVEIL_RIGHT_ARM_NEXT",G(165,"bracchium dextrum"))],"GF-X-532":[act("CELEBRANT","UNVEIL_ENTIRE_CROSS_NEXT",G(165,"detegit Crucem totaliter"))],"GF-X-533":[act("CELEBRANT_THEN_SACRED_MINISTERS","VENERATE_CROSS_WITH_THREE_GENUFLECTIONS",G(173,"ter repetita"))],"GF-X-700":[act("ACOLYTES","RETURN_CROSS_AND_CANDLES_TO_ALTAR",G(369,"reportatur ad altare"))],"GF-COM-800":[act("SACRED_MINISTERS","ASSUME_VIOLET_VESTMENTS",g3),act("DEACON","SPREAD_CORPORAL",G(371,"extendit corporale"))],"GF-COM-810":[act("DEACON","RETURN_BLESSED_SACRAMENT_WITH_WHITE_HUMERAL_VEIL",G(373,"velo humerali albi coloris"))],"GF-COM-820":[act("DEACON","PLACE_CIBORIUM_ON_CORPORAL",G(382,"super corporale"))],"GF-COM-840":[act("CELEBRANT","RECEIVE_COMMUNION",G(403,"sumit Corpus")),act("DEACON","RECITE_CONFITEOR",G(404,"diaconus facit confessionem"))],"GF-COM-860":[act("CELEBRANT","PURIFY_FINGERS_AND_RESERVE_CIBORIUM",G(419,"digitos abluit"))]}},
  reviewOnly:true,publishable:false,readerLaunchAllowed:false
 });
}

export function decorateTriduumState({state,authority,form="SOLEMN",fontMode=null}){
 const F=Object.freeze,step=state?.step,id=step?.recordId;
 if(!authority?.reviewOnly||authority.publishable!==false||!id||!["SOLEMN","SIMPLE_REVIEW"].includes(form))throw Error("Native review state required");
 let colour=[],actions=[],chant=[],status="NO_SPECIAL_CHANT_BOUND",source=null;
 const rows=step.paragraphs??state.card?.paragraphs??[];
 const item=(row,role,kind,evidence)=>F({id:row.id,role,kind,latin:row.latin??row.primary,english:row.english??null,french:row.french??null,evidence,sourceRecordId:id,expectedNotObserved:true});
 const nativeRows=(filter,role,kind,evidence)=>rows.filter(filter).map(row=>item(row,typeof role==="function"?role(row):role,kind,evidence));
 if(id.startsWith("EV-")){
  const a=authority.ev;
  colour=id==="EV-MASS-700"?a.mass:id==="EV-LIT2-600"?a.litanyII:id.startsWith("EV-REN-")&&id!=="EV-REN-490"?a.renewal:id==="EV-PROC-100"||id.startsWith("EV-LUM-")||id==="EV-EXS-200"?a.procession:id==="EV-FIRE-010"||id==="EV-FIRE-020"?a.initial:a.prophecies;
  actions=a.actions[id]??[];
  if(id.startsWith("EV-LUM-")){source=a.chant.lumen;chant=nativeRows(()=>true,"DEACON_AND_RESPONDERS","DIALOGUE_GROUP",source)}
  if(id==="EV-EXS-200"){source=a.chant.exsultet;chant=nativeRows(()=>true,"DEACON","PROCLAMATION",source)}
  if(/^EV-LESS-0[234]-READ$/.test(id)){source=a.chant.canticles;chant=nativeRows(x=>x.kind==="CANTICLE","CANTICLE_PERFORMER_REVIEW","CANTICLE",source)}
  if(id==="EV-LIT1-400"||id==="EV-LIT2-600"){source=id==="EV-LIT1-400"?a.chant.litanyI:a.chant.litanyII;chant=nativeRows(x=>["CANTORS","ALL"].includes(x.speaker),x=>x.speaker,"LITANY",source)}
  if(id==="EV-FONT-440"){source=a.chant.separate;chant=nativeRows(x=>/-P[123]$/.test(x.id),"PROCESSION_CHANT_PERFORMER_REVIEW","SICUT_CERVUS",source);status="PARALLEL_CHURCH_LITANY_CONTINUES_NOT_RETIMED"}
  if(id==="EV-FONT-450"&&fontMode==="IN_CHURCH"){source=a.chant.font;chant=nativeRows(x=>/-P[123]$/.test(x.id),"PROCESSION_CHANT_PERFORMER_REVIEW","SICUT_CERVUS",source)}
  if(id==="EV-FONT-450"&&fontMode==="SEPARATE_BAPTISTERY"){actions=[];status="SILENT_RETURN"}
  if(id==="EV-MASS-700"){source=a.chant.kyrie;chant=nativeRows(()=>true,"CANTORS","KYRIE_HANDOFF",source)}
 }else if(id.startsWith("GF-")){
  const a=authority.gf;
  colour=id.startsWith("GF-COM-")||id.startsWith("GF-END-")?a.communion:id.startsWith("GF-X")||id.startsWith("GF-VEN-")?a.adoration:id.startsWith("GF-SOP-")?a.prayers:a.initial;
  actions=a.actions[id]??[];
 }else throw Error("Unsupported native source event");
 if(form!=="SOLEMN"){
  // The simpler restored rite is not a mechanical transfer of every sacred-minister office.
  colour=colour.filter(x=>x.role==="CELEBRANT"||x.role==="SACRED_MINISTERS").map(x=>F({...x,stage:"SIMPLE_FORM_VESTMENT_REVIEW"}));
  actions=actions.filter(x=>x.role==="CELEBRANT").map(x=>F({...x,phase:"SIMPLE_FORM_REVIEW"}));
  chant=chant.map(x=>F({...x,role:"SIMPLE_FORM_PERFORMER_REVIEW"}));
 }
 if(chant.length&&status==="NO_SPECIAL_CHANT_BOUND")status="EXPECTED_SEQUENCE_NOT_OBSERVED";
 return F({...state,ceremonial:F({colour:F(colour),ministerActions:F(actions),schola:F(chant),scholaStatus:status,automaticAdvance:false,observed:false,formQualified:false,reviewOnly:true}),reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}

export function decorateHolyThursdayPost({state,language="en"}){
 const F=Object.freeze,card=state?.card,id=card?.id;
 if(!/^HT-R0[1-6]$/.test(id)||!["en","fr"].includes(language))throw Error("Native HT_POST required");
 const source=card.sourceRecordIds?.[0];
 const row=(p,role,kind)=>F({id:p.id,latin:p.latin??p.primary,vernacular:p.secondary??null,role,kind,sourceRecordId:source,expectedNotObserved:true});
 const schola=id==="HT-R01"||id==="HT-R03"?card.paragraphs.map(p=>row(p,"HYMN_PERFORMERS","PROCESSION_HYMN")):[];
 const psalm=id==="HT-R05"?card.paragraphs.map((p,i)=>row(p,i===0?"CELEBRANT":"CLERICAL_RECITATION_REVIEW","PSALM_21_PIAN")):[];
 return F({...state,ceremonial:F({schola:F(schola),psalm:F(psalm),psalmTranslationHold:id==="HT-R05",scholaStatus:id==="HT-R02"?"PROCESSION_CONTINUES_INDEPENDENT_OF_PERSONAL_JOINING":id==="HT-R04"?"RESERVATION_AND_SILENT_ADORATION":id==="HT-R05"?"STRIPPING_RECITATION_NOT_SCHOLA_ASSUMPTION":schola.length?"EXPECTED_SEQUENCE_NOT_OBSERVED":"NO_SPECIAL_CHANT_BOUND",automaticAdvance:false,observed:false,reviewOnly:true}),reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
