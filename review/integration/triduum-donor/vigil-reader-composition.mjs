// AO-INTEGRATION-006M: review-only composition from pinned original reader modules.
// No production launch permission. Source controls are removed at exact owned boundaries.
const freeze=Object.freeze;
const fail=m=>{throw Error(m)};
const requireThat=(p,m)=>{if(!p)fail(m)};
const uniq=(s,anchor)=>{const i=s.indexOf(anchor);requireThat(i>=0&&s.indexOf(anchor,i+anchor.length)<0,"Unverified source anchor: "+anchor);return i};
const before=(s,a)=>s.slice(0,uniq(s,a)).trimEnd();
const after=(s,a)=>s.slice(uniq(s,a)+a.length).trimStart();
const tail=s=>s.replace(/(?:\n_)+\s*$/u,"").trim();
const prefix=(s,a)=>{requireThat(s.startsWith(a),"Unexpected source prefix: "+a);return s.slice(a.length)};
const cleanVerse=s=>s.replace(/^(?:v\. |V\. |℣\. )/u,"");
const key=(p)=>"AO.SM."+p;
const exactOwner="tempora:Quad6-6r:1:vw", exactPath="Tempora/Quad6-6r";
export function prepareVigilReview(raw,ledger,french,canon,ceremonial,batch,payload){
 requireThat(raw?.date==="2027-03-27"&&raw.status==="ready"&&raw.day?.main?.id===exactOwner&&raw.proper?.data?.sourcePath===exactPath&&!raw.proper.data.inheritedProper,"Exact recovered Vigil required");
 requireThat(ledger?.date===raw.date&&ledger.principalId===exactOwner&&ledger.path===exactPath&&ledger.after?.profile==="easter_vigil_1962"&&ledger.after.gloria===true&&ledger.after.credo===false,"Corrected 006K identity required");
 requireThat(french?.date===raw.date&&french.principalId===exactOwner&&french.sourcePath===exactPath,"French source owner mismatch");
 const p=structuredClone(raw.proper.data);
 const slots=new Map(french.slots.map(x=>[x.slot,x]));
 requireThat(slots.size===6&&french.slots.length===6,"Six unique French witnesses required");
 const witness=slot=>{const w=slots.get(slot);requireThat(w?.candidate&&w.normalizedTargetPreviouslyMissing===true,"Missing French witness "+slot);return w.candidate};
 for(const [plural,singular,slot] of [["collects","collect","COLLECT_SET"],["secrets","secret","SECRET_SET"],["postcommunions","postcommunion","POSTCOMMUNION_SET"]]){
   requireThat(p[plural]?.length===1&&!p[plural][0].fr,"Unexpected oration source change "+slot);
   let x={...p[plural][0],fr:witness(slot)};
   x.lat=tail(x.lat);x.en=tail(x.en);x.fr=tail(x.fr);
   if(slot!=="SECRET_SET"){
     x.lat=prefix(x.lat,"&DominusVobiscum\n℣. Orémus.\n");
     x.en=prefix(x.en,"℣. The Lord be with you.\n℟. And with thy spirit.\n℣. Let us pray\n");
   }else{x.lat=cleanVerse(x.lat);x.fr=cleanVerse(x.fr);}
   p[plural]=[x];p[singular]=x;
 }
 const oldEpistle={...p.epistle};
 requireThat(!p.epistle.fr&&!p.gradual.fr&&!p.gospel.fr,"Unexpected recovered reading source change");
 p.epistle={lat:before(oldEpistle.lat,"\n℟. Deo gratias."),en:before(oldEpistle.en,"\n℟. Deo gratias."),fr:witness("EPISTLE_OR_LESSON")};
 p.gradual={lat:tail(p.gradual.lat),en:tail(p.gradual.en),fr:witness("GRADUAL")};
 // Remove source headings and directions that are already owned by canonical Gospel cues.
 const refBody=(s,ref)=>{const i=uniq(s,ref);return tail(s.slice(i).split("\n_\n")[0])};
 p.gospel={lat:refBody(p.gospel.lat,"Matt. 28. 1-7"),en:refBody(p.gospel.en,"Matt 28:1-7"),fr:refBody(witness("GOSPEL"),"Matt, 28. 1-7")};
 requireThat(p.preGospelChants?.length===1&&p.preGospelChants[0].kind==="tractus","Vigil tract owner mismatch");
 p.preGospelChants=[{...p.preGospelChants[0],text:p.gradual}];
 p.preface={...ledger.after.preface};
 p.riteProfile=ledger.after.profile;p.showGloria=p.hasGloria=true;p.showCredo=p.hasCredo=false;
 const section=(language,id)=>{const a=ceremonial.ceremonialSegments.filter(x=>x.date===raw.date&&x.language===language);requireThat(a.length===1,"Ceremony witness missing");const b=a[0].sections.filter(x=>x.id===id);requireThat(b.length===1,"Ceremony section missing");return b[0].text.split("\n")};
 const frMass=section("fr","VIGIL_MASS"),frLauds=section("fr","LAUDS");
 const alleluiaPairs=(s,role,answer)=>{const calls=s.split("\n").filter(x=>x===role),responses=s.split("\n").filter(x=>x===answer);requireThat(calls.length===3&&responses.length===3,"Expected exactly three Alleluia calls/responses");return [role.slice(3),answer.slice(3)]};
 const laPair=alleluiaPairs(oldEpistle.lat,"S. Allelúia.","C. Allelúia."),enPair=alleluiaPairs(oldEpistle.en,"S. Alleluia!","C. Alleluia!"),frPair=alleluiaPairs(frMass.join("\n"),"S. Alléluia.","C. Alléluia.");
 const alleluia={lat:laPair,en:enPair,fr:frPair};
 const psalm=(s,a)=>after(s,a);
 const frVerse=frMass.find(x=>x.startsWith("℣. Célébrez le Seigneur, parce qu’il est bon"));
 requireThat(frVerse&&frMass.filter(x=>x===frVerse).length===1,"French Psalm 117 verse unverified");
 const verse={lat:psalm(oldEpistle.lat,"Ps. 117, 1\n"),en:psalm(oldEpistle.en,"Ps 117, 1\n"),fr:frVerse};
 requireThat(frLauds[2].startsWith("Ant. Alléluia")&&frLauds[3]==="Psalmus 150."&&frLauds[15].startsWith("Ant. De grand matin")&&frLauds[17]==="Benedictus"&&frLauds[32]===frLauds[15]&&frLauds[36]==="Postcommunio seu oratio","French Lauds witness boundaries changed");
 const splitDonor=lang=>{const l=payload.donor.lauds[lang].split("\n");requireThat(l[0].startsWith("Ant.")&&l[10]===l[0]&&l[13].startsWith("Ant.")&&l[15]==="BENEDICTUS"&&l[31]===l[13],"Lauds donor boundary changed "+lang);return [l.slice(0,11).join("\n"),l.slice(13,32).join("\n")]};
 const la=splitDonor("lat"),en=splitDonor("en");
 const lauds=[{lat:la[0],en:en[0],fr:frLauds.slice(2,12).join("\n")},{lat:la[1],en:en[1],fr:[frLauds[15],...frLauds.slice(17,33)].join("\n")}];
 const cw=(lang,slot)=>{const a=canon.canon.filter(x=>x.language===lang&&x.slot===slot);requireThat(a.length===1&&a[0].candidate,"Canon witness missing "+lang+" "+slot);return a[0].candidate.trim()};
 const latC=before(cleanVerse(cw("la","COMMUNICANTES"))," Iesu Christi: sed et");
 const enC=before(cleanVerse(cw("en","COMMUNICANTES"))," Jesus Christ: as also");
 // French witness has a duplicated 'Jésus' in the common tail. Retain the exact seasonal
 // clause; use the already recovered HT translation's same-God tail (editorial stitching).
 const frC=before(cleanVerse(cw("fr","COMMUNICANTES")),", et vénérant la mémoire");
 const latH=before(cleanVerse(cw("la","HANC_IGITUR"))," Per Christum Dóminum nostrum. Amen.");
 const enH=before(cw("en","HANC_IGITUR")," Through Christ our Lord. Amen.");
 const frH=before(cleanVerse(cw("fr","HANC_IGITUR"))," Par le Christ notre Seigneur. Ainsi soit-il.");
 const engSources=Object.entries(batch.sources).filter(([u,x])=>x&&u.includes("DivinumOfficium/")&&u.endsWith("/English/Tempora/Quad6-6r.txt"));
 requireThat(engSources.length===1&&engSources[0][1].sha==="bcaac0dc5a406003896501a23c4e13f5c707061e","English dismissal source drift");
 const eng=engSources[0][1].content.split(/\r?\n/);
 requireThat(eng[676]==="!!DISMISSAL"&&eng[677].endsWith("alleluia, alleluia.")&&eng[678].endsWith("alleluia, alleluia."),"English dismissal anchors changed");
 const ld=section("lat","DISMISSAL"),fd=section("fr","DISMISSAL");
 const variants={
  [key("C0157")]:{lat:latC,en:enC,fr:frC+", nous vénérons aussi la mémoire, d’abord de la glorieuse Marie toujours Vierge, Mère de ce même Dieu et de notre Seigneur"},
  [key("C0161")]:{lat:latH,en:enH,fr:frH},
  [key("C0259")]:{lat:ld[1],en:eng[677].replace(/^V\. /,"℣. "),fr:fd[1]},
  [key("C0260")]:{lat:ld[2],en:eng[678].replace(/^R\. /,"℟. "),fr:fd[2]}
 };
 requireThat(latC.includes("noctem sacratíssimam")&&enC.includes("most holy night")&&frC.includes("nuit très sainte"),"Vigil night Canon not selected");
 return freeze({proper:p,variants:freeze(variants),alleluia,verse,lauds,reviewOnly:true,publishable:false,readerLaunchAllowed:false,sourceDate:raw.date,sourcePrincipalId:exactOwner,sourcePath:exactPath,frenchSlotsRecovered:[...slots.keys()],notApplicableSlots:["INTROIT","OFFERTORY","COMMUNION"],limitations:["French Communicantes common tail editorially stitched from recovered Holy Thursday donor; independent printed collation required.","No source rights or actual-form approval."]});
}
// Exact original model anchor, limited to the isolated review module.
// No original corpus file is modified and original Cue IDs remain stable.
export function patchReviewReaderModel(source){
 const a="  sourceMacrosOnly=false,\n",b="  const ordinaryVariants=Object.freeze({\n";
 requireThat(source.split(a).length===2&&source.split(b).length===2,"Pinned reader-model anchor drift");
 return source.replace(a,a+"  reviewOrdinaryVariants=null,\n").replace(b,b+"    ...(reviewOrdinaryVariants??{}),\n");
}
function blockProjection(card,ids){
 const paragraphs=[],blocks=[];
 for(const b of card.blocks??[]){
  if(!ids.includes(b.blockId))continue;
  const rows=b.firstParagraphIndex==null?[]:card.paragraphs.slice(b.firstParagraphIndex,b.firstParagraphIndex+b.paragraphCount);
  blocks.push({...b,firstParagraphIndex:rows.length?paragraphs.length:null,paragraphCount:rows.length});
  paragraphs.push(...rows);
 }
 return {...card,paragraphs,blocks};
}
function sourceId(c){return c.sourceSectionId??c.sectionId}
const wholeOmissions=new Set(["AO.CARD.001","AO.CARD.009","AO.CARD.021","AO.CARD.030"]);
const blockOmissions=new Set(["AO.SM.B030","AO.SM.B069","AO.SM.B085"]);
const confiteorBlocks=new Set(["AO.SM.B077","AO.SM.B078","AO.SM.B079"]);
export function composeVigilReview({controller,prepared,base,language,mode,curatedCuts,granularMissal,projectText,includeSecondConfiteor=false}){
 requireThat(controller?.built?.schema==="ao-r33-easter-vigil-reader-v1"&&controller.project()?.step?.recordId==="EV-MASS-700"&&controller.project().handoffToMass===true,"Native Vigil Kyrie handoff required");
 requireThat(prepared?.sourcePath===exactPath&&prepared.sourcePrincipalId===exactOwner&&base?.properSource===exactPath,"Mismatched Vigil Proper/model");
 requireThat(["en","fr"].includes(language)&&["LIVE","MISSAL"].includes(mode)&&base.presentationMode===mode&&typeof includeSecondConfiteor==="boolean","Invalid presentation settings");
 requireThat(mode==="LIVE"?base.structureOwner.includes("SOURCE_FIRST"):base.structureOwner==="BASE_30_MACROS","Original native reader model required");
 const source=mode==="MISSAL"?granularMissal(base,{language}):base;
 const result=[],suppressed=[];
 requireThat(typeof projectText==="function","Original reader text projection required");
 const display=rows=>projectText({status:"READY",paragraphs:rows});
 const added=(id,title,text,speakerRole)=>({schema:"ao-reader-section-card-v1",sectionId:id,sourceSectionId:id,title,part:"Easter Vigil",paragraphs:display([{id:id+".1",kind:"TEXT",latin:text.lat,vernacular:text[language],sourceCueIds:[],speakerRole,displayLanguage:"LATIN",speakerEvidence:"PINNED_VIGIL_SOURCE"}]),blocks:[],reviewOnly:true,stateOnly:false,provenance:{sourceOwner:"PINNED_1962_VIGIL_WITNESS"}});
 const alleluiaCards=()=>{
  for(let i=1;i<=3;i++){
   const id="EV.MASS.ALLELUIA."+i;
   const row=(j,role)=>({id:id+"."+j,kind:j===1?"VERSICLE":"RESPONSE",latin:prepared.alleluia.lat[j-1],vernacular:prepared.alleluia[language][j-1],speakerRole:role,sourceCueIds:[],displayLanguage:"LATIN_CUE"});
   result.push({schema:"ao-reader-section-card-v1",sectionId:id,sourceSectionId:id,title:(language==="fr"?"Alléluia":"Alleluia")+" · "+i,part:"Easter Vigil",paragraphs:display([row(1,"PRIEST"),row(2,"ALL")]),blocks:[],reviewOnly:true,posture:"STAND",pitchDirection:i===1?"INITIAL":"HIGHER",expectedNotObserved:true,provenance:{sourceOwner:"PINNED_1962_VIGIL_WITNESS"}});
  }
  result.push(added("EV.MASS.PS117",language==="fr"?"Alléluia · Psaume 117":"Alleluia · Psalm 117",prepared.verse,"SCHOLA"));
 };
 let chantInserted=false,laudsInserted=false;
 for(const c of source.cards){
  const sid=sourceId(c);
  if(wholeOmissions.has(sid)){suppressed.push(...c.paragraphs.map(p=>p.id));continue}
  if(sid==="AO.CARD.006"&&!chantInserted){alleluiaCards();chantInserted=true}
  let chunks;
  if(mode==="MISSAL")chunks=[c];
  else if(sid==="AO.CARD.010"){
    // B030 has no text at the Vigil; use the original curated Offertory
    // boundaries, with the suppressed antiphon removed from the first group.
    const groups=[["B028","B029"],["B031"],["B032","B033"],["B034","B035"],["B036"],["B037","B038"]];
    const titles=["Offertory · Invitation","Offertory · Offering of the Bread","Offertory · Preparing and Offering the Chalice","Offertory · Humility and Invocation","Offertory · Incensation","Offertory · Lavabo and Offering to the Trinity"];
    chunks=groups.map((g,i)=>({...blockProjection(c,g.map(key)),title:titles[i],sectionId:"AO.LIVECURATED."+sid+"."+(i+1),sourceSectionId:sid}));
  }else if(sid==="AO.CARD.026"){
    chunks=[{...blockProjection(c,["B083","B084"].map(key)),sectionId:"AO.LIVECURATED."+sid+".1",sourceSectionId:sid,title:"Ablutions"}];
  }else chunks=(c.paragraphs.length?curatedCuts(c,base.corpusFamily):[{title:c.title,paragraphs:c.paragraphs,blocks:c.blocks,ordinal:1}]).map(k=>({...c,...k,sectionId:"AO.LIVECURATED."+c.sectionId.replace(/[^A-Za-z0-9.-]/g,"-")+"."+k.ordinal,sourceSectionId:sid}));
  for(const chunk of chunks){
   const ids=(chunk.blocks??[]).map(b=>b.blockId);
   const kept=ids.filter(id=>!blockOmissions.has(id)&&(includeSecondConfiteor||!confiteorBlocks.has(id)));
   const projected=ids.length?blockProjection(chunk,kept):chunk;
   suppressed.push(...chunk.paragraphs.filter(p=>!projected.paragraphs.includes(p)).map(p=>p.id));
   if(!projected.paragraphs.length&&ids.length&&sid!=="AO.CARD.008")continue;
   const title=sid==="AO.CARD.006"?language==="fr"?"Trait · Psaume 116":"Tract · Psalm 116":projected.title;
   result.push({...projected,title,sourceSectionId:sid,reviewOnly:true,...(sid==="AO.CARD.008"?{stateOnly:true,optionalHomily:true}:{} )});
  }
  const next=source.cards[source.cards.indexOf(c)+1];
  if(sid==="AO.CARD.026"&&sourceId(next??{})!==sid&&!laudsInserted){
   result.push(added("EV.MASS.LAUDS.PS150",language==="fr"?"Laudes · Psaume 150":"Lauds · Psalm 150",prepared.lauds[0],"SCHOLA"));
   result.push(added("EV.MASS.LAUDS.BENEDICTUS",language==="fr"?"Laudes · Benedictus":"Lauds · Benedictus",prepared.lauds[1],"SCHOLA"));
   laudsInserted=true;
  }
 }
 requireThat(chantInserted&&laudsInserted&&sourceId(result[0])==="AO.CARD.002","Vigil Mass entry/chant/Lauds boundary missing");
 const cards=freeze(result.map((c,i)=>freeze({...c,sequence:i+1,paragraphs:freeze(c.paragraphs),blocks:freeze(c.blocks??[])})));
 const byId=new Map(cards.map(c=>[c.sectionId,c]));requireThat(byId.size===cards.length,"Duplicate Vigil card identity");
 requireThat(cards.every(c=>c.paragraphs.every(p=>typeof p.primary==="string"&&p.primary.trim())),"Native reader paragraph projection incomplete");
 const bySequence=n=>Number.isInteger(n)?cards[n-1]??null:null;
 const neighbor=(id,delta)=>bySequence((byId.get(id)?.sequence??NaN)+delta);
 return freeze({...base,structureOwner:"006M_REVIEW_VIGIL_"+mode,cards,totalCards:cards.length,sourceModelTotalCards:base.totalCards,cardBySequence:bySequence,previousCard:id=>neighbor(id,-1),nextCard:id=>neighbor(id,1),cardForEvent:undefined,sourceAuthorityModel:base,reviewOnly:true,publishable:false,readerLaunchAllowed:false,suppressedParagraphIds:freeze(suppressed),massEntry:"KYRIE",laudsSectionIds:["EV.MASS.LAUDS.PS150","EV.MASS.LAUDS.BENEDICTUS"]});
}

// A review navigation session crosses the donor EV-MASS-700 boundary once.
// The handoff record is a navigation signal, never a duplicate Kyrie card.
export function createVigilReviewSession({controller,buildMass}){
 requireThat(controller?.built?.schema==="ao-r33-easter-vigil-reader-v1"&&controller.project().atStart&&typeof buildMass==="function","Fresh native Vigil controller required");
 let mass=null,index=0;
 const project=()=>mass?freeze({stage:"MASS",card:mass.cards[index],index,total:mass.cards.length,atStart:false,atEnd:index===mass.cards.length-1,reviewOnly:true,readerLaunchAllowed:false}):freeze({stage:"VIGIL",...controller.project(),reviewOnly:true,readerLaunchAllowed:false});
 const next=()=>{
   if(mass){index=Math.min(index+1,mass.cards.length-1);return project()}
   const step=controller.next();
   if(step.handoffToMass){mass=buildMass();requireThat(mass?.massEntry==="KYRIE"&&mass.readerLaunchAllowed===false,"Unqualified review handoff");index=0;}
   return project();
 };
 const previous=()=>{
   if(mass&&index>0){index--;return project()}
   if(mass){mass=null;index=0;controller.previous();return project()}
   controller.previous();return project();
 };
 return freeze({project,next,previous});
}
