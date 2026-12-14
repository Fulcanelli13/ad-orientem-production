export function qualify({a,model,curate,missal,gf,ht,projection,bells,load,input}){
 const checks=[],failures=[],dayScenarios=[],htScenarios=[],gfScenarios=[];let scenario="source";
 const check=(name,value)=>{const pass=!!value;checks.push({scenario,name,pass});if(!pass)failures.push({scenario,name})};
 const rejects=(name,fn)=>{let ok=false;try{fn()}catch{ok=true}check(name,ok)};
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),K=x=>"AO.SM."+x;
 const core=load("data/mass/special-days-core.v1.1.json"),ext=load("data/mass/special-days-extension.v1.3.json"),gfPayload=load("data/presentation/reader-good-friday.v1.json"),htPayload=load("data/presentation/reader-holy-thursday-post.v1.json");
 const original=JSON.stringify(input),recovery=a.recoverPaschalVariants(input.paschalBatch,input.canon);
 const htRaw=input.raw.find(r=>r.date==="2027-03-25"),htRow=input.ledger.find(r=>r.date==="2027-03-25"),prepared=a.prepareHolyThursday(htRaw,htRow);
 check("three pinned Canon source witnesses",recovery.witnesses.length===3);
 check("two trilingual canonical cue substitutions",Object.keys(recovery.variants).length===2&&Object.values(recovery.variants).every(v=>["lat","en","fr"].every(l=>v[l].length>100)));
 check("direct French daytime source, no alternate rubric",recovery.variants[K("C0157")].fr.includes("jour très saint")&&!recovery.variants[K("C0157")].fr.includes("la nuit"));
 check("Holy Cross French clause restored",prepared.proper.preface.fr.includes("fût lui aussi vaincu par le bois")&&prepared.editorialPrefaceRepair===true);
 rejects("wrong Holy Thursday owner",()=>a.prepareHolyThursday({...htRaw,day:{...htRaw.day,main:{id:"wrong"}}},htRow));
 rejects("unqualified April day",()=>a.preparePaschalDay({...htRaw,date:"2027-04-01"},htRow,recovery,input.vigilVariants));
 const dayRaw=input.raw.find(r=>r.date==="2027-03-28"),dayRow=input.ledger.find(r=>r.date===dayRaw.date);
 rejects("wrong Paschal source identity",()=>a.preparePaschalDay({...dayRaw,day:{...dayRaw.day,main:{id:"wrong"}}},dayRow,recovery,input.vigilVariants));
 rejects("night Preface cannot leak to day",()=>a.preparePaschalDay(dayRaw,{...dayRow,after:{...dayRow.after,preface:{...dayRow.after.preface,la:dayRow.after.preface.la.replace("die","nocte")}}},recovery,input.vigilVariants));
 const data={sectionMap:load("data/presentation/reader-section-map.v0.13.1.json"),lowCorpus:load("data/presentation/reader-text-low.v1.json"),sungCorpus:load("data/presentation/reader-text-sung.v1.json"),canonSourceMap:load("data/presentation/reader-canon-source-map.v1.json"),frenchOrdinary:load("data/presentation/reader-french-ordinary.v1.json")};
 const dataBefore=JSON.stringify(data);
 const create=(p,language,mode,form,mandatum=false)=>model.createMassReaderModel({resolvedMass:{schema:"ao-resolved-mass-v2",date:p.sourceDate,form,presentationMode:mode,calendarCelebration:{id:p.sourceDate,type:"CALENDAR"},actualCelebration:{id:p.sourceDate,type:"CALENDAR"},explicitlySelectedCelebration:true,proper:{status:"READY",data:p.proper,sourcePath:p.sourcePath},overlays:[],precedingRites:[],followingActions:[],distinctRite:null},...data,vernacularLanguage:language,reviewOrdinaryVariants:p.variants,holyThursdayMandatumPresent:mandatum,holyThursdayMandatumSource:core.optional_inserts.HOLY_THURSDAY_MANDATUM});
 const flat=m=>m.cards.flatMap(c=>c.paragraphs),cue=(m,id)=>flat(m).find(p=>p.sourceCueIds?.includes(K(id))),t=p=>[p?.primary,p?.secondary,p?.alternate].filter(Boolean).join("\n"),blocks=m=>m.cards.flatMap(c=>c.blocks??[]).map(b=>b.blockId),sid=c=>c.sourceSectionId??c.sectionId;
 const nav=m=>m.cards.every((c,i)=>c.sequence===i+1&&m.cardBySequence(i+1)===c&&m.previousCard(c.sectionId)===(m.cards[i-1]??null)&&m.nextCard(c.sectionId)===(m.cards[i+1]??null));
 for(const raw of input.raw.filter(x=>x.date!=="2027-03-25")){
  const p=a.preparePaschalDay(raw,input.ledger.find(x=>x.date===raw.date),recovery,input.vigilVariants);
  for(const language of ["en","fr"])for(const mode of ["LIVE","MISSAL"])for(const form of ["LOW","MISSA_CANTATA_INCENSE","SOLEMN"]){
   scenario=["PASCHAL",raw.date,language,mode,form].join("/");
   try{
    const base=create(p,language,mode,form),display=mode==="LIVE"?curate.projectCuratedOrdinaryLiveCards(base):missal.projectGranularMissalCards(base,{language});
    const b=blocks(display);
    check("actual native model",base.totalCards===(mode==="LIVE"?39:30));
    check("canonical source paragraph parity",eq(flat(display),flat(base)));
    check("day Communicantes",t(cue(display,"C0157")).includes("diem sacratíssimum")&&!t(cue(display,"C0157")).includes("noctem"));
    check("correct vernacular seasonal expression",t(cue(display,"C0157")).includes(language==="fr"?"jour très saint":"most holy day"));
    check("Paschal Hanc igitur",t(cue(display,"C0161")).includes("regeneráre dignátus es ex aqua"));
    check("Hanc conclusion independent",flat(display).filter(r=>r.sourceCueIds?.includes(K("C0162"))).length===1);
    check("day Preface",/hac potíssimum die/.test(t(flat(display).find(x=>x.id==="PREFACE.1"))));
    check("Gloria and Credo retained",!!cue(display,"C0053")&&b.includes(K("B027")));
    check("Agnus, final blessing and Last Gospel retained",b.includes(K("B068"))&&b.includes(K("B092"))&&b.includes(K("B095")));
    check("double Alleluia both sides of dismissal",t(cue(display,"C0259")).includes("allelúia, allelúia")&&t(cue(display,"C0260")).includes("allelúia, allelúia"));
    check("navigation and unique IDs",nav(display)&&new Set(display.cards.map(c=>c.sectionId)).size===display.totalCards);
    dayScenarios.push({date:raw.date,language,mode,form,sourceCards:base.totalCards,cards:display.totalCards,paragraphs:flat(display).length});
   }catch(e){check("native model or presentation failed: "+e.message,false)}
  }
 }
 for(const language of ["en","fr"])for(const mode of ["LIVE","MISSAL"])for(const form of ["LOW","MISSA_CANTATA_INCENSE","SOLEMN"])for(const mandatum of [false,true])for(const second of [false,true]){
  scenario=["HT",language,mode,form,mandatum,second].join("/");
  try{
   const base=create(prepared,language,mode,form,mandatum);
   const display=a.composeHolyThursday({base,prepared,mode,language,curate:curate.projectCuratedOrdinaryLiveCards,missal:missal.projectGranularMissalCards,includeSecondConfiteor:second});
   const b=blocks(display),omit=new Set(["B003","B069","B092","B093","B094","B095",...(!second?["B077","B078","B079"]:[])].map(K));
   const expected=base.cards.filter(c=>sid(c)!=="AO.CARD.030"&&sid(c)!=="AO.CARD.009").flatMap(c=>!c.blocks?.length?c.paragraphs:c.blocks.filter(b=>!omit.has(b.blockId)).flatMap(b=>b.firstParagraphIndex==null?[]:c.paragraphs.slice(b.firstParagraphIndex,b.firstParagraphIndex+b.paragraphCount)).filter(p=>!(p.sourceCueIds??[]).some(c=>[K("C0126"),K("C0127")].includes(c))));
   check("exact retained source rows and order",eq(flat(display),expected));
   check("no Credo or Judica",!b.includes(K("B027"))&&!b.includes(K("B003")));
   check("Lavabo doxology omitted",!cue(display,"C0126")&&!cue(display,"C0127"));
   check("Holy Thursday four Canon substitutions",t(cue(display,"C0157")).includes("tráditus")&&t(cue(display,"C0161")).includes("mystéria celebránda")&&t(cue(display,"C0162")).includes("eúndem")&&t(cue(display,"C0168")).includes("hódie"));
   check("three Agnus miserere",["C0222","C0223","C0224"].every(x=>t(cue(display,x)).includes("miserére nobis")));
   check("Pax Domini retained but peace prayer and exchange omitted",!!cue(display,"C0219")&&!cue(display,"C0225")&&display.peaceExchangeAllowed===false);
   check("Benedicamus dismissal, separate response",t(cue(display,"C0259")).includes("Benedicámus Dómino")&&t(cue(display,"C0260")).includes("Deo grátias"));
   check("Placeat retained, no final blessing or Last Gospel",!!cue(display,"C0261")&&!b.includes(K("B092"))&&!b.includes(K("B095")));
   check("Mandatum follows homily, remains optional",display.cards.some(c=>c.sectionId.includes("AO.HT.MANDATUM"))===mandatum&&(!mandatum||display.cards.findIndex(c=>c.sectionId.includes("AO.HT.MANDATUM"))===display.cards.findIndex(c=>sid(c)==="AO.CARD.008")+1));
   check("second Confiteor selection",b.includes(K("B077"))===second);
   check("navigation and review gate",nav(display)&&display.reviewOnly&&!display.publishable&&!display.readerLaunchAllowed&&display.cardForEvent===undefined);
   const post=ht.createHolyThursdayPostReaderController({graph:ext.graphs.HT_POST,payload:htPayload}),session=a.createHolyThursdayReviewSession({mass:display,post});
   let s=session.project();for(let i=1;i<display.totalCards;i++)s=session.next();
   check("Mass ends with Placeat, not post rite prematurely",s.stage==="MASS"&&s.card.paragraphs.some(r=>r.sourceCueIds?.includes(K("C0261"))));
   s=session.next();check("post-Mass handoff exactly once",s.stage==="POST"&&s.card.id==="HT-R01");
   check("back from transfer to last Mass card",session.previous().card.sectionId===display.cards.at(-1).sectionId);
   session.next();session.next();check("joining action scoped",session.setJoiningState("JOINING").action==="FOLLOW_BEHIND"&&session.setJoiningState("NOT_JOINING").action==="REMAIN_LOCAL");
   session.next();session.next();session.next();s=session.next();check("post rite terminal",s.stage==="POST"&&s.handoff==="POST_MASS_LIFECYCLE");
   htScenarios.push({language,mode,form,mandatum,secondConfiteor:second,sourceCards:base.totalCards,cards:display.totalCards,postCards:post.cards.length,paragraphs:flat(display).length});
  }catch(e){check("native Holy Thursday composition failed: "+e.message,false)}
 }
 for(const language of ["en","fr"])for(const mode of ["LIVE","MISSAL"])for(const jewishPrayerVariant of ["PRINTED_1962","HOLY_SEE_2008"])for(const venerationMode of ["PERSONAL","CORPORATE_SILENT"])for(const willReceiveCommunion of [false,true]){
  scenario=["GF",language,mode,jewishPrayerVariant,venerationMode,willReceiveCommunion].join("/");
  try{
   const controller=gf.createGoodFridayReaderController({graph:core.graphs.GF,payload:gfPayload,jewishPrayerVariant,venerationMode,willReceiveCommunion}),adapter=a.createGoodFridayPresentation({controller,language,mode,projectText:projection.projectResolvedReaderText});
   const ids=[],voices=new Set();let rows=0,gaps=0,parity=true,scope=true,postures=true,previous=null;
   for(let i=0;i<controller.built.steps.length;i++){
    const s=adapter.project(),native=controller.built.steps[i];
    ids.push(s.card.id);rows+=s.card.paragraphs.length;gaps+=s.card.paragraphs.filter(r=>r.translationStatus==="LATIN_ONLY_REVIEW_GAP").length;
    parity&&=s.card.paragraphs.length===native.paragraphs.length&&s.card.paragraphs.every((r,j)=>r.primary===native.paragraphs[j].latin&&r.sourceVoiceRole===(native.paragraphs[j].speaker??null));
    scope&&=!s.ordinaryMassGraphActive&&!s.massHandoffAllowed&&!s.expectedBell&&!s.publishable&&!s.readerLaunchAllowed;
    postures&&=s.card.cardUpdate===(!previous||previous.surfaceKey!==native.surfaceKey||previous.posture!==native.posture);
    if(native.recordId.startsWith("GF-PASS"))for(const r of s.card.paragraphs)if(r.sourceVoiceRole)voices.add(r.sourceVoiceRole);
    previous=native;adapter.next();
   }
   check("all native event identities in exact order",eq(ids,controller.built.steps.map(s=>s.recordId))&&new Set(ids).size===ids.length);
   check("native Latin and voice parity",parity);
   check("posture-driven card boundaries",postures);
   check("no ordinary Mass, bell or launch",scope);
   check("personal/corporate veneration exclusive",ids.includes("GF-VEN-650")===(venerationMode==="CORPORATE_SILENT")&&ids.includes("GF-VEN-600")===(venerationMode==="PERSONAL"));
   check("Communion participation isolated",ids.includes("GF-COM-850")===willReceiveCommunion);
   check("three Passion voices",["CHRONISTA","CHRISTUS","SYNAGOGA"].every(x=>voices.has(x)));
   check("all missing translations explicitly marked",rows===gaps);
   check("terminal is non-Mass",adapter.project().step.recordId==="GF-END-910");
   if(willReceiveCommunion){adapter.goToRecord("GF-COM-850");check("withdraw Communion choice advances to conclusion",adapter.setWillReceiveCommunion(false).step.recordId==="GF-COM-860")}
   gfScenarios.push({language,mode,jewishPrayerVariant,venerationMode,willReceiveCommunion,events:ids.length,rowOccurrences:rows,missingTranslationOccurrences:gaps});
  }catch(e){check("native Good Friday presentation failed: "+e.message,false)}
 }
 scenario="invariants";
 check("source batches immutable",original===JSON.stringify(input));
 check("ordinary corpora immutable",dataBefore===JSON.stringify(data));
 return {schema:"AO_006N_QUALIFICATION_V1",checks,failures,dayScenarios,htScenarios,gfScenarios,recoveredCanonWitnesses:recovery.witnesses,reviewOnly:true,publishable:false,readerLaunchAllowed:false};
}
