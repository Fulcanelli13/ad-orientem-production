export function qualify({a,p,model,curate,missal,gf,ht,projection,load}){
 const checks=[],failures=[],goodFriday=[],holyThursday=[],post=[],seen=new Set();let scope="source";const check=(name,value)=>{const pass=!!value;checks.push({scope,name,pass});if(!pass)failures.push({scope,name});};const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);const reject=(name,fn)=>{let caught=false;try{fn()}catch{caught=true}check(name,caught)};
 const input=load("bilingual-rite-source-inputs.json"),core=load("data/mass/special-days-core.v1.1.json"),ext=load("data/mass/special-days-extension.v1.3.json"),g=load("data/presentation/reader-good-friday.v1.json"),h=load("data/presentation/reader-holy-thursday-post.v1.json");const initial=JSON.stringify([input,g,h]);
 const r=a.recoverBilingualRites(input,g,h);
 check("69 unique aligned source candidates",Object.keys(r.map).length===69);
 check("all candidate languages present",Object.values(r.map).every(x=>x.latin.trim()&&x.en.trim()&&x.fr.trim()&&x.sourceRanges));
 check("eight antiphon groups and conclusion",r.mandatum.length===9&&r.mandatum.filter(x=>x.alignment==="ANTIPHON_GROUP").length===8);
 check("Ubi caritas mandatory only when optional rite occurs",r.mandatum.filter(x=>x.mandatoryIfRiteCelebrated).map(x=>x.id).join("")==="AO.HT.MANDATUM.A8");
 check("unexpanded Pater reference explicitly marked",r.mandatum.at(-1).alignment==="SOURCE_CONTROL_REVIEW"&&r.mandatum.at(-1).en.includes("$Pater noster"));
 check("six hymn stanza pairs",r.hymns.length===6&&r.hymns.every(x=>x.en&&x.fr&&x.latin));
 check("Pian/Vulgate variant cannot cross-fill",r.psalm21.status==="PIAN_VULGATE_SOURCE_CONFLICT"&&!r.psalm21.displayTranslationAllowed&&!r.psalm21.frenchWitnessAvailable);
 check("both prayer alternatives held separately",r.variants.PRINTED_1962.status==="UNALIGNED_DISTINCT_VARIANT"&&r.variants.HOLY_SEE_2008.status.includes("REVIEW")&&!r.map["GF-SOP-08-I"]&&!r.map["GF-SOP-08-P"]);
 reject("wrong source day",()=>a.recoverBilingualRites({...input,goodFriday:{...input.goodFriday,date:"2027-03-25"}},g,h));
 for(const language of ["en","fr"])for(const mode of ["LIVE","MISSAL"])for(const jewishPrayerVariant of ["PRINTED_1962","HOLY_SEE_2008"])for(const venerationMode of ["PERSONAL","CORPORATE_SILENT"])for(const willReceiveCommunion of [false,true]){
  scope=["GF",language,mode,jewishPrayerVariant,venerationMode,willReceiveCommunion].join("/");
  const controller=gf.createGoodFridayReaderController({graph:core.graphs.GF,payload:g,jewishPrayerVariant,venerationMode,willReceiveCommunion});const adapter=a.bilingualGoodFriday({adapter:p.createGoodFridayPresentation({controller,language,mode,projectText:projection.projectResolvedReaderText}),recovered:r,language});
  let mapped=0,total=0,gaps=0,qualified=0,conditional=0,parallel=0,previous=null;
  for(const native of controller.built.steps){
   const s=adapter.project();const rows=s.card.paragraphs;
   check("native event identity and exact Latin/role parity",s.step.recordId===native.recordId&&rows.length===native.paragraphs.length&&rows.every((x,i)=>x.primary===native.paragraphs[i].latin&&x.sourceVoiceRole===(native.paragraphs[i].speaker??null)));
   check("card boundary parity",s.card.cardUpdate===(!previous||previous.surfaceKey!==native.surfaceKey||previous.posture!==native.posture));
   check("all rows have correct witness or explicit gap",rows.every(x=>{const source=r.map[x.id];return source&&source.latin===x.primary?x.secondary===source[language]&&x.translationStatus===source.status:!x.secondary&&x.translationStatus==="LATIN_ONLY_REVIEW_GAP"}));
   check("publication and Mass handoff blocked",!s.publishable&&!s.readerLaunchAllowed&&!s.ordinaryMassGraphActive&&!s.massHandoffAllowed&&!s.card.translationComplete);
   for(const x of rows){total++;if(x.secondary){mapped++;seen.add(x.id);if(x.translationStatus==="ALIGNED_SOURCE_REVIEW")qualified++;else conditional++;}else gaps++;}
   if(s.card.parallelPassion){parallel++;check("parallel witness not assigned to translated voice rows",s.card.parallelPassion.alignment==="PASSAGE_LEVEL_ONLY"&&!s.card.parallelPassion.translatedVoiceAssignments&&rows.every(x=>!x.secondary));}
   if(s.step.recordId.startsWith("GF-SOP-08"))check("selected Jewish-prayer variant remains unmodified",rows.filter(x=>/-[IP]$/.test(x.id)).every(x=>!x.secondary));
   previous=native;adapter.next();
  }
  check("three Passion event surfaces have separate source passage",parallel===3);
  check("terminal retained",adapter.project().step.recordId==="GF-END-910");
  check("counts reconcile",mapped+gaps===total&&qualified+conditional===mapped);
  goodFriday.push({language,mode,jewishPrayerVariant,venerationMode,willReceiveCommunion,events:controller.built.steps.length,total,mapped,alignedSourceReview:qualified,conclusionDifferenceReview:conditional,gaps,parallel});
 }
 scope="GF unique coverage";check("every recovered candidate actually used",seen.size===Object.keys(r.map).length);
 for(const language of ["en","fr"]){
  scope="HT post/"+language;
  const controller=ht.createHolyThursdayPostReaderController({graph:ext.graphs.HT_POST,payload:h}),adapter=a.bilingualHolyThursdayPost({controller,recovered:r,language});let aligned=0,unresolved=0;
  for(const native of controller.cards){
   const s=adapter.project();check("native post card identity",s.card.id===native.id&&s.card.paragraphs.length===native.paragraphs.length);
   check("post Latin preserved",s.card.paragraphs.every((x,i)=>x.primary===native.paragraphs[i].latin));
   check("post exact hymn match or explicit gap",s.card.paragraphs.every(x=>{const source=r.hymns.find(y=>y.id===x.id);return source?x.primary===source.latin&&x.secondary===source[language]:!x.secondary&&x.translationStatus==="LATIN_ONLY_REVIEW_GAP"}));
   aligned+=s.card.paragraphs.filter(x=>x.secondary).length;unresolved+=s.card.paragraphs.filter(x=>!x.secondary).length;
   if(s.card.id==="HT-R02")check("participant action retains native control",adapter.setJoiningState("JOINING").action==="FOLLOW_BEHIND"&&adapter.setJoiningState("NOT_JOINING").action==="REMAIN_LOCAL");
   adapter.next();
  }
  check("six stanzas and all 15 stripping rows remain distinct",aligned===6&&unresolved===15);check("terminal post lifecycle",adapter.project().handoff==="POST_MASS_LIFECYCLE");
  post.push({language,cards:controller.cards.length,aligned,unresolved});
 }
 const inputs=load("paschal-triduum-source-inputs.json"),raw=inputs.raw.find(x=>x.date==="2027-03-25"),row=inputs.ledger.find(x=>x.date===raw.date),prepared=p.prepareHolyThursday(raw,row);
 const data={sectionMap:load("data/presentation/reader-section-map.v0.13.1.json"),lowCorpus:load("data/presentation/reader-text-low.v1.json"),sungCorpus:load("data/presentation/reader-text-sung.v1.json"),canonSourceMap:load("data/presentation/reader-canon-source-map.v1.json"),frenchOrdinary:load("data/presentation/reader-french-ordinary.v1.json")};const before=JSON.stringify(data);
 for(const language of ["en","fr"])for(const mode of ["LIVE","MISSAL"])for(const form of ["LOW","MISSA_CANTATA_INCENSE","SOLEMN"])for(const mandatum of [false,true]){
  scope=["HT",language,mode,form,mandatum].join("/");
  const base=model.createMassReaderModel({resolvedMass:{schema:"ao-resolved-mass-v2",date:prepared.sourceDate,form,presentationMode:mode,calendarCelebration:{id:prepared.sourceDate,type:"CALENDAR"},actualCelebration:{id:prepared.sourceDate,type:"CALENDAR"},explicitlySelectedCelebration:true,proper:{status:"READY",data:prepared.proper,sourcePath:prepared.sourcePath},overlays:[],precedingRites:[],followingActions:[],distinctRite:null},...data,vernacularLanguage:language,reviewOrdinaryVariants:prepared.variants,holyThursdayMandatumPresent:mandatum,holyThursdayMandatumSource:core.optional_inserts.HOLY_THURSDAY_MANDATUM});
  const display=p.composeHolyThursday({base,prepared,mode,language,curate:curate.projectCuratedOrdinaryLiveCards,missal:missal.projectGranularMissalCards});const final=a.attachMandatumWitnesses(display,r,language),panels=final.cards.flatMap(c=>c.sourceTextPanels??[]);
  check("native Mass card count and paragraphs unchanged",final.totalCards===display.totalCards&&eq(final.cards.flatMap(c=>c.paragraphs),display.cards.flatMap(c=>c.paragraphs)));
  check("optional Mandatum exact insertion only",panels.length===(mandatum?9:0));
  check("no false completeness",final.cards.filter(c=>c.sourceTextPanels).every(c=>!c.sourceTextComplete));
  check("correct localized witness data",panels.every((x,i)=>x.latin===r.mandatum[i].lat&&x.vernacular===r.mandatum[i][language]));
  check("bidirectional navigation and unknown IDs",final.cards.every((c,i)=>final.cardBySequence(i+1)===c&&final.previousCard(c.sectionId)===(final.cards[i-1]??null)&&final.nextCard(c.sectionId)===(final.cards[i+1]??null))&&final.nextCard("unknown")===null);
  holyThursday.push({language,mode,form,mandatum,cards:final.totalCards,panels:panels.length});
 }
 scope="invariants";check("source payloads immutable",initial===JSON.stringify([input,g,h]));check("ordinary corpora immutable",before===JSON.stringify(data));
 return {schema:"AO_006O_BILINGUAL_QUALIFICATION_V1",checks,failures,goodFriday,holyThursday,post,uniqueMappedRows:seen.size,reviewOnly:true,publishable:false,readerLaunchAllowed:false};
}
