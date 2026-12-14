export function qualify({a,model,curate,missal,ev,projection,load,batch,ledger,french,canon,ceremonial}){
 const payload=load("data/presentation/reader-easter-vigil.v1.json"),core=load("data/mass/special-days-core.v1.1.json"),raw=batch.raw.find(x=>x.date==="2027-03-27"),row=ledger.rows.find(x=>x.date==="2027-03-27");
 const rawBefore=JSON.stringify(raw),p=a.prepareVigilReview(raw,row,french,canon,ceremonial,batch,payload);
 const checks=[],scenarios=[],failures=[];let scenario="source";
 const check=(name,value)=>{const pass=!!value;checks.push({scenario,name,pass});if(!pass)failures.push({scenario,name});};
 const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const rejects=(name,fn)=>{let rejected=false;try{fn()}catch{rejected=true}check(name,rejected)};
 check("six French source slots",p.frenchSlotsRecovered.length===6);
 check("raw resolver unchanged",rawBefore===JSON.stringify(raw));
 rejects("wrong date",()=>a.prepareVigilReview({...raw,date:"2027-03-28"},row,french,canon,ceremonial,batch,payload));
 rejects("ordinary profile rejected",()=>a.prepareVigilReview(raw,{...row,after:{...row.after,profile:"ordinary_mass"}},french,canon,ceremonial,batch,payload));
 rejects("missing French source slot",()=>a.prepareVigilReview(raw,row,{...french,slots:french.slots.slice(1)},canon,ceremonial,batch,payload));
 check("source language ownership",p.sourcePath==="Tempora/Quad6-6r"&&p.sourcePrincipalId==="tempora:Quad6-6r:1:vw");
 check("three absent Propers",eq(p.notApplicableSlots,["INTROIT","OFFERTORY","COMMUNION"]));
 check("threefold chant moved out of Epistle",!p.proper.epistle.lat.includes("Allelúia")&&!p.proper.epistle.en.includes("Alleluia!")&&p.alleluia.lat.length===2);
 const data={sectionMap:load("data/presentation/reader-section-map.v0.13.1.json"),lowCorpus:load("data/presentation/reader-text-low.v1.json"),sungCorpus:load("data/presentation/reader-text-sung.v1.json"),canonSourceMap:load("data/presentation/reader-canon-source-map.v1.json"),frenchOrdinary:load("data/presentation/reader-french-ordinary.v1.json")};
 const sourceBefore=JSON.stringify(data);
 const whole=new Set(["AO.CARD.001","AO.CARD.009","AO.CARD.021","AO.CARD.030"]),omitted=new Set(["AO.SM.B030","AO.SM.B069","AO.SM.B085"]),optional=new Set(["AO.SM.B077","AO.SM.B078","AO.SM.B079"]);
 const sid=c=>c.sourceSectionId??c.sectionId;
 const texts=r=>[r.primary,r.secondary,r.alternate].filter(Boolean).join("\n");
 const create=(language,mode,form)=>model.createMassReaderModel({resolvedMass:{schema:"ao-resolved-mass-v2",date:"2027-03-27",form,presentationMode:mode,calendarCelebration:{id:"holy-saturday",type:"CALENDAR"},actualCelebration:{id:"easter-vigil",type:"CALENDAR"},explicitlySelectedCelebration:true,proper:{status:"READY",data:p.proper,sourcePath:p.sourcePath},overlays:[],precedingRites:[],followingActions:[],distinctRite:null},...data,properNotApplicableSlots:p.notApplicableSlots,vernacularLanguage:language,reviewOrdinaryVariants:p.variants});
 const build=(controller,base,language,mode,includeSecondConfiteor)=>a.composeVigilReview({controller,prepared:p,base,language,mode,curatedCuts:curate.curatedSourceCardCuts,granularMissal:missal.projectGranularMissalCards,projectText:projection.projectResolvedReaderText,includeSecondConfiteor});
 const makeController=(fontMode="IN_CHURCH",baptismPresent=false)=>ev.createEasterVigilReaderController({graph:core.graphs.EV,payload,fontMode,baptismPresent});
 for(const language of ["en","fr"])for(const mode of ["LIVE","MISSAL"])for(const form of ["LOW","MISSA_CANTATA_INCENSE","SOLEMN"]){
   scenario=[language,mode,form].join("/");
   let base;try{base=create(language,mode,form);}catch(e){check("actual original reader model: "+e.message,false);continue}
   check("actual native source model count",base.totalCards===(mode==="LIVE"?39:30));
   const noHandoff=makeController();rejects("no premature Mass composition",()=>build(noHandoff,base,language,mode,false));
   for(const include of [false,true]){
    scenario=[language,mode,form,include?"CONFITEOR_ON":"CONFITEOR_OFF"].join("/");
    const controller=makeController();controller.goToRecord("EV-MASS-700");
    let final;try{final=build(controller,base,language,mode,include)}catch(e){check("composition: "+e.message,false);continue}
    const cards=final.cards,all=cards.flatMap(c=>c.paragraphs),native=cards.filter(c=>!c.sectionId.startsWith("EV.MASS.")).flatMap(c=>c.paragraphs);
    const ids=cards.map(c=>c.sectionId),blocks=cards.flatMap(c=>c.blocks??[]).map(b=>b.blockId);
    const expected=base.cards.filter(c=>!whole.has(sid(c))).flatMap(c=>{if(!c.blocks?.length)return c.paragraphs;return c.blocks.filter(b=>!omitted.has(b.blockId)&&(include||!optional.has(b.blockId))).flatMap(b=>b.firstParagraphIndex==null?[]:c.paragraphs.slice(b.firstParagraphIndex,b.firstParagraphIndex+b.paragraphCount))});
    check("ordinary source rows exact parity, order and content",eq(native,expected));
    check("unique card IDs",new Set(ids).size===ids.length);
    check("native paragraph display contract",all.every(x=>typeof x.primary==="string"&&x.primary.trim()));
    check("correct first card",sid(cards[0])==="AO.CARD.002"&&cards[0].title==="Kyrie");
    check("no omitted whole sections",cards.every(c=>!whole.has(sid(c))));
    check("no suppressed proper/peace blocks",blocks.every(b=>!omitted.has(b)));
    check("optional second Confiteor isolated",blocks.some(b=>optional.has(b))===include);
    check("homily state-only card retained",cards.some(c=>sid(c)==="AO.CARD.008"&&c.optionalHomily&&c.stateOnly));
    check("six Proper slots each exactly once",["COLLECT_SET","EPISTLE_OR_LESSON","GRADUAL","GOSPEL","SECRET_SET","POSTCOMMUNION_SET"].every(slot=>all.filter(x=>x.id===slot+".1").length===1));
    check("one Gloria source cue",all.filter(x=>x.sourceCueIds?.includes("AO.SM.C0053")).length===1);
    const alleluia=cards.filter(c=>/^EV\.MASS\.ALLELUIA\./.test(c.sectionId));
    check("three independently focusable intonations",alleluia.length===3&&alleluia.every(c=>c.paragraphs.length===2&&c.posture==="STAND"));
    check("intonation roles and native bilingual cue display",alleluia.every(c=>eq(c.paragraphs.map(r=>r.speakerRole),["PRIEST","ALL"])&&c.paragraphs.every(r=>r.primary&&r.secondary&&!r.replaceOnToggle)));
    check("pitch ascends",eq(alleluia.map(c=>c.pitchDirection),["INITIAL","HIGHER","HIGHER"]));
    const at=(x)=>ids.indexOf(x),sectionIndex=x=>cards.findIndex(c=>sid(c)===x);
    check("Epistle > three Alleluias > Psalm 117 > Tract > Gospel",sectionIndex("AO.CARD.005")<at("EV.MASS.ALLELUIA.1")&&at("EV.MASS.ALLELUIA.1")+1===at("EV.MASS.ALLELUIA.2")&&at("EV.MASS.ALLELUIA.2")+1===at("EV.MASS.ALLELUIA.3")&&at("EV.MASS.ALLELUIA.3")+1===at("EV.MASS.PS117")&&at("EV.MASS.PS117")<sectionIndex("AO.CARD.006")&&sectionIndex("AO.CARD.006")<sectionIndex("AO.CARD.007"));
    const lastAblution=cards.findLastIndex(c=>sid(c)==="AO.CARD.026");
    check("Ablutions > Psalm 150 > Benedictus > Postcommunion",lastAblution+1===at("EV.MASS.LAUDS.PS150")&&at("EV.MASS.LAUDS.PS150")+1===at("EV.MASS.LAUDS.BENEDICTUS")&&at("EV.MASS.LAUDS.BENEDICTUS")+1===sectionIndex("AO.CARD.027"));
    const lauds=cards.filter(c=>c.sectionId.startsWith("EV.MASS.LAUDS."));
    check("complete bilingual Lauds, not French explanatory placeholder",lauds.length===2&&lauds.every(c=>c.paragraphs[0].primary.length>400&&c.paragraphs[0].alternate.length>400)&&/Benedíctus/.test(lauds[1].paragraphs[0].primary)&&(!language.startsWith("fr")||/Béni soit/.test(lauds[1].paragraphs[0].alternate)));
    const cue=id=>all.find(x=>x.sourceCueIds?.includes("AO.SM."+id));
    check("night Communicantes",/noctem sacratíssimam/.test(texts(cue("C0157")))&&!/(?:rubrica 1960)/.test(texts(cue("C0157"))));
    check("proper Hanc igitur, separate conclusion",/regeneráre dignátus es ex aqua/.test(texts(cue("C0161")))&&all.filter(x=>x.sourceCueIds?.includes("AO.SM.C0162")).length===1);
    check("double Alleluia dismissal and response",/allelúia, allelúia/.test(cue("C0259").primary)&&/allelúia, allelúia/.test(cue("C0260").primary));
    check("final blessing retained, Last Gospel omitted",blocks.includes("AO.SM.B092")&&!blocks.includes("AO.SM.B095"));
    check("Paschal night Preface",/hac potíssimum nocte/.test(texts(all.find(x=>x.id==="PREFACE.1")))&&!/hac potíssimum die/.test(texts(all.find(x=>x.id==="PREFACE.1"))));
    check("sequence lookup and bidirectional navigation",cards.every((c,i)=>c.sequence===i+1&&final.cardBySequence(i+1)===c&&final.previousCard(c.sectionId)===(cards[i-1]??null)&&final.nextCard(c.sectionId)===(cards[i+1]??null)));
    check("no production or ordinary event-router activation",final.reviewOnly&&!final.publishable&&!final.readerLaunchAllowed&&final.cardForEvent===undefined);
    scenarios.push({language,mode,form,includeSecondConfiteor:include,sourceCards:base.totalCards,projectedCards:final.totalCards,canonicalParagraphs:native.length,addedParagraphs:all.length-native.length});
   }
 }
 scenario="navigation";
 const base=create("en","LIVE","SOLEMN");
 for(const [fontMode,baptismPresent] of [["NONE",false],["IN_CHURCH",false],["IN_CHURCH",true],["SEPARATE_BAPTISTERY",false],["SEPARATE_BAPTISTERY",true]]){
  scenario="navigation/"+fontMode+"/"+baptismPresent;
  const controller=makeController(fontMode,baptismPresent),session=a.createVigilReviewSession({controller,buildMass:()=>build(controller,base,"en","LIVE",false)});
  const observed=[];let state=session.project();let remaining=100;
  while(state.stage==="VIGIL"&&remaining--){observed.push(state.step.recordId);state=session.next()}
  check("native prelude runs into actual Kyrie exactly once",state.stage==="MASS"&&state.card.title==="Kyrie"&&!observed.includes("EV-MASS-700")&&eq(observed,controller.built.steps.slice(0,-1).map(s=>s.recordId)));
  check("previous from Kyrie returns to second Litany",session.previous().step.recordId==="EV-LIT2-600");
  check("repeat handoff remains single Kyrie",session.next().card.title==="Kyrie");
  check("following card Gloria",session.next().card.sourceSectionId==="AO.CARD.003");
 }
 scenario="invariants";check("original ordinary corpora unchanged",sourceBefore===JSON.stringify(data));check("raw resolver unchanged after all scenarios",rawBefore===JSON.stringify(raw));
 return {schema:"AO_006M_VIGIL_COMPOSITION_QUALIFICATION_V1",checks,failures,scenarios,sourceRef:"14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a",publishable:false,readerLaunchAllowed:false};
}
