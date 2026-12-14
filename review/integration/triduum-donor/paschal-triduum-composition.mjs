// AO-INTEGRATION-006N — review-only Paschal octave and Holy Thursday composition.
const freeze=Object.freeze, K=x=>"AO.SM."+x;
const req=(p,m)=>{if(!p)throw Error(m)};
const before=(s,a)=>{const i=s.indexOf(a);req(i>=0&&s.indexOf(a,i+1)<0,"Source anchor drift: "+a);return s.slice(0,i).trim()};
const owner=(raw,row,path,id,date)=>{req(raw?.date===date&&raw.status==="ready"&&raw.day?.main?.id===id&&raw.proper?.data?.sourcePath===path&&!raw.proper.data.inheritedProper,"Exact source owner required");req(row?.date===date&&row.principalId===id&&row.path===path,"Corrected runtime owner mismatch")};
const texts=(row)=>[row.primary,row.secondary,row.alternate].filter(Boolean).join("\n");
export function recoverPaschalVariants(batch,canon){
 const result={},witnesses=[];
 const witness=(lang,slot)=>{const a=canon.canon.filter(x=>x.language===lang&&x.slot===slot);req(a.length===1,"Missing Canon witness");return a[0].candidate.trim()};
 for(const [lang,name,sha,ci,hi,split,hEnd] of [
 ["lat","Latin","607d4f170d72a889c1cdf329a6c501ff8b38b380",142,127," Jesu Christi:"," Per Christum Dóminum nostrum. Amen."],
 ["en","English","859cb9b6eb04bd15018e824ad8c5c941d63db9c8",128,114," Jesus Christ:"," Through Christ our Lord. Amen."],
 ["fr","Francais","57b1e0374bb42e877d5ac2f8853cf3fab875f8bd",157,142," Jésus-Christ,"," Par le Christ notre Seigneur. Ainsi soit-il."]
 ]){
  const a=Object.entries(batch.sources).filter(([u,x])=>x&&u.includes("DivinumOfficium/")&&u.endsWith("/"+name+"/Ordo/Prefationes.txt"));
  req(a.length===1&&a[0][1].sha===sha,"Pinned Paschal source mismatch "+name);
  const [url,file]=a[0],l=file.content.split(/\r?\n/);
  req(l[ci-2]==="[C-Pasc1962]"&&l[hi-2]==="[H-Pent]","Named Canon sections changed");
  let commun=l[ci].replace(/^v\. /,"").trim();
  if(lang==="fr"){const alt=" (la nuit de Pâques, on dit : la nuit très sainte)";req(commun.includes(alt),"French night/day marker missing");commun=commun.replace(alt,"")}
  const language=lang==="lat"?"la":lang;
  const h=before(witness(language,"HANC_IGITUR").replace(/^v\. /,""),hEnd);
  const c=before(commun,split);
  req(lang==="lat"?c.includes("diem sacratíssimum"):lang==="en"?c.includes("most holy day"):c.includes("jour très saint"),"Paschal day marker missing");
  const hPart=l[hi].trim().replace(/[,:]\s*$/,"");
  const normalized=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
  req(normalized(h).includes(normalized(hPart)),"Day Hanc supplement differs from Vigil witness: "+lang);
  result[lang]={communicantes:c,hanc:h};
  witnesses.push({language:lang,url,blob:sha,communicantesLine0:ci,hancLine0:hi,sourceCommunicantes:l[ci],sourceHancSupplement:l[hi]});
 }
 const variants={};
 for(const [cue,field] of [["C0157","communicantes"],["C0161","hanc"]])variants[K(cue)]=freeze(Object.fromEntries(Object.entries(result).map(([k,v])=>[k,v[field]])));
 return freeze({variants:freeze(variants),witnesses:freeze(witnesses),reviewOnly:true});
}
export function preparePaschalDay(raw,row,recovery,vigilVariants){
 const n=["2027-03-28","2027-03-29","2027-03-30","2027-03-31"].indexOf(raw?.date);
 req(n>=0,"Date not recovered and qualified in 006K");
 const path="Tempora/Pasc0-"+n,id="tempora:Pasc0-"+n+":1:w";
 owner(raw,row,path,id,raw.date);
 req(row.after?.profile==="ordinary_mass"&&row.after.gloria===true&&row.after.credo===true&&row.after.preface?.la?.includes("hac potíssimum die"),"Paschal day runtime variant missing");
 req(vigilVariants?.[K("C0259")]?.lat?.includes("allelúia, allelúia")&&vigilVariants?.[K("C0260")]?.lat?.includes("allelúia, allelúia"),"Verified Paschal dismissal required");
 const proper=structuredClone(raw.proper.data);
 proper.preface={...row.after.preface};proper.showGloria=proper.hasGloria=true;proper.showCredo=proper.hasCredo=true;
 return freeze({proper,variants:freeze({...recovery.variants,[K("C0259")]:vigilVariants[K("C0259")],[K("C0260")]:vigilVariants[K("C0260")]}),sourcePath:path,sourceDate:raw.date,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
export function prepareHolyThursday(raw,row){
 owner(raw,row,"Tempora/Quad6-4r","tempora:Quad6-4r:1:w","2027-03-25");
 req(row.after?.profile==="holy_thursday_1962"&&row.after.gloria&&!row.after.credo,"Holy Thursday profile mismatch");
 const proper=structuredClone(raw.proper.data),rules=new Set(proper.sourceRules.split("\n"));
 for(const r of ["Gloria","Post Missam","Maundi","Ter miserere","no Pax","no Qui dixisti","Benedicamus Domino","no Benedictio","no Ultima Evangelium"])req(rules.has(r),"Missing Holy Thursday rule "+r);
 proper.preface={...row.after.preface};proper.riteProfile=row.after.profile;proper.showGloria=proper.hasGloria=true;proper.showCredo=proper.hasCredo=false;
 // Explicit editorial translation restoration, not claimed as a complete independent historical witness.
 const broken="et que celui qui triomphait sur un arbre par le Christ notre Seigneur.";
 req(proper.preface.fr.includes(broken),"French Holy Cross defect anchor drift");
 proper.preface.fr=proper.preface.fr.replace(broken,"et que celui qui triomphait sur un arbre fût lui aussi vaincu par le bois. Par le Christ notre Seigneur.");
 const variants={
 [K("C0224")]:{lat:"Agnus Dei, qui tollis peccáta mundi: miserére nobis.",en:"Lamb of God, who takest away the sins of the world: have mercy on us.",fr:"Agneau de Dieu, qui enlevez les péchés du monde, ayez pitié de nous."},
 [K("C0259")]:{lat:"℣. Benedicámus Dómino.",en:"℣. Let us bless the Lord.",fr:"℣. Bénissons le Seigneur."}
 };
 return freeze({proper,variants:freeze(variants),reviewOnly:true,publishable:false,readerLaunchAllowed:false,sourcePath:proper.sourcePath,sourceDate:raw.date,editorialPrefaceRepair:true});
}
const sid=c=>c.sourceSectionId??c.sectionId;
function rebuild(model,cards,extra={}){
 const final=freeze(cards.map((c,i)=>freeze({...c,sequence:i+1,paragraphs:freeze(c.paragraphs??[]),blocks:freeze(c.blocks??[])})));
 const map=new Map(final.map(c=>[c.sectionId,c]));req(map.size===final.length,"Duplicate reader card identity");
 const at=n=>Number.isInteger(n)?final[n-1]??null:null;
 const neighbor=(id,d)=>at((map.get(id)?.sequence??NaN)+d);
 return freeze({...model,...extra,cards:final,totalCards:final.length,cardBySequence:at,previousCard:id=>neighbor(id,-1),nextCard:id=>neighbor(id,1),cardForEvent:undefined,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
function filterBlocks(card,excluded,excludedCues=new Set()){
 if(!card.blocks?.length)return card;
 const paragraphs=[],blocks=[];
 for(const b of card.blocks){
  if(excluded.has(b.blockId))continue;
  const rows=(b.firstParagraphIndex==null?[]:card.paragraphs.slice(b.firstParagraphIndex,b.firstParagraphIndex+b.paragraphCount)).filter(p=>!(p.sourceCueIds??[]).some(c=>excludedCues.has(c)));
  blocks.push({...b,firstParagraphIndex:rows.length?paragraphs.length:null,paragraphCount:rows.length});
  paragraphs.push(...rows);
 }
 return {...card,paragraphs,blocks};
}
export function composeHolyThursday({base,prepared,mode,language,curate,missal,includeSecondConfiteor=false}){
 req(base?.properSource==="Tempora/Quad6-4r"&&prepared?.sourcePath===base.properSource&&base.holyThursday&&base.credoOmitted,"Original Holy Thursday model required");
 req(base.presentationMode===mode&&["LIVE","MISSAL"].includes(mode)&&["en","fr"].includes(language)&&typeof includeSecondConfiteor==="boolean","Invalid presentation config");
 const presentation=mode==="LIVE"?curate(base):missal(base,{language});
 const exclude=new Set(["AO.SM.B003","AO.SM.B069","AO.SM.B092","AO.SM.B093","AO.SM.B094","AO.SM.B095"]);
 if(!includeSecondConfiteor)for(const b of ["B077","B078","B079"])exclude.add(K(b));
 const cues=new Set(["AO.SM.C0126","AO.SM.C0127"]);
 const cards=[];
 for(const c of presentation.cards){
  if(sid(c)==="AO.CARD.030"||sid(c)==="AO.CARD.009")continue;
  let p=filterBlocks(c,exclude,cues);
  if(!p.paragraphs.length&&c.blocks?.length&&sid(c)!=="AO.CARD.008")continue;
  if(/Psalm 42/i.test(p.title))p={...p,title:"At the Foot of the Altar · Introibo"};
  if(sid(c)==="AO.CARD.028"||p.blocks?.some(b=>b.blockId===K("B090")))p={...p,title:language==="fr"?"Benedicamus Domino · Conclusion":"Benedicamus Domino · Dismissal"};
  cards.push(p);
 }
 req(cards.some(c=>c.paragraphs.some(p=>p.sourceCueIds?.includes(K("C0261")))),"Placeat tibi must remain");
 return rebuild(presentation,cards,{structureOwner:"006N_REVIEW_HOLY_THURSDAY_"+mode,sourceAuthorityModel:base,endingPolicy:freeze({blessingAllowed:false,lastGospelAllowed:false,followingRite:"HOLY_THURSDAY_POST"}),peaceExchangeAllowed:false,editorialPrefaceRepair:true});
}
export function createHolyThursdayReviewSession({mass,post}){
 req(mass?.structureOwner?.startsWith("006N_REVIEW_HOLY_THURSDAY_")&&post?.project()?.atStart,"Exact review Mass and fresh native post controller required");
 let stage="MASS",index=0;
 const project=()=>stage==="MASS"?freeze({stage,card:mass.cards[index],index,total:mass.totalCards,atStart:index===0,atEnd:false,reviewOnly:true}):freeze({...post.project(),stage,reviewOnly:true});
 return freeze({project,next(){if(stage==="POST")post.next();else if(index===mass.totalCards-1)stage="POST";else index++;return project()},previous(){if(stage==="POST"){if(post.project().atStart)stage="MASS";else post.previous()}else index=Math.max(0,index-1);return project()},setJoiningState(value){req(stage==="POST","Procession preference only during following rite");post.setJoiningState(value);return project()}});
}
export function createGoodFridayPresentation({controller,language,mode,projectText}){
 req(controller?.built?.schema==="ao-r28-good-friday-reader-v1"&&["en","fr"].includes(language)&&["LIVE","MISSAL"].includes(mode),"Native Good Friday controller required");
 const project=()=>{
  const state=controller.project(),s=state.step;
  req(!state.ordinaryMassGraphActive&&s.recordId.startsWith("GF-"),"Non-Mass source identity required");
  const previous=controller.built.steps[s.index-1];
  const boundary=!previous||previous.surfaceKey!==s.surfaceKey||previous.posture!==s.posture;
  const rows=s.paragraphs.map(p=>{
   const vernacular=language==="fr"?p.french??p.fr:p.english??p.en;
   const role=p.speaker??null;
   const projected=projectText({status:"READY",paragraphs:[{id:p.id,kind:p.kind,latin:p.latin,vernacular:vernacular??null,displayLanguage:vernacular&&["VERSICLE","RESPONSE"].includes(p.kind)?"LATIN_CUE":"LATIN",speakerRole:role,speakerEvidence:role?"NATIVE_DISTINCT_RITE_SOURCE":null,sourceCueIds:[]} ]})[0];
   return freeze({...projected,sourceRecordIds:p.sourceIds??[],sourceVoiceRole:role,translationStatus:vernacular?"SOURCE_TEXT_PRESENT":"LATIN_ONLY_REVIEW_GAP",sourceBlockIndex:p.sourceBlockIndex??null,voiceSegmentIndex:p.voiceSegmentIndex??null});
  });
  return freeze({...state,mode,language,card:freeze({...state.card,id:s.recordId,surfaceId:s.surfaceKey,cardUpdate:boundary,paragraphs:freeze(rows),translationComplete:rows.every(r=>r.translationStatus==="SOURCE_TEXT_PRESENT")}),ordinaryMassGraphActive:false,massHandoffAllowed:false,expectedBell:null,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 };
 return freeze({project,next(){controller.next();return project()},previous(){controller.previous();return project()},goToRecord(id){controller.goToRecord(id);return project()},setWillReceiveCommunion(value){req(typeof value==="boolean","Explicit participation required");controller.setWillReceiveCommunion(value);return project()}});
}
