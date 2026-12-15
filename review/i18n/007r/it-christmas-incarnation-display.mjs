// Review-only source-bound display segmentation. Does not add canonical ritual events.
const OWNER={"sancti:12-25m1:1:w":["Sancti/12-25m1",0],"sancti:12-25m2:1:w":["Sancti/12-25m2",1],"sancti:12-25m3:1:w":["Sancti/12-25m3",2]};
const fail=(ok,m)=>{if(!ok)throw Error(m)};
const freeze=Object.freeze;
const LA="(Hic genuflectitur) Et Verbum caro factum est,";
const IT="E il Verbo si è fatto carne,";
const CREED="Et incarnátus est de Spíritu Sancto ex María Vírgine: et homo factus est.";
const CREDO_IT="E si è incarnato per opera dello Spirito Santo da Maria Vergine, e si è fatto uomo.";
export const AUTHORITY=freeze({gospel:"Sancti/12-25m3.txt@0aa08651eac53b13abeee330d1de44ee09b69918: John 1:14 rubric",credo:"1960 General Rubrics 519(b); Ritus servandus VI; 1962 Ordo Nativity",sources:["https://ordo.fsspx.org/en/missal/rubricae/missalis","https://1962ordo.today/day/the-nativity-of-the-lord/"]});
function splitExact(text,anchor){fail(typeof text==="string"&&text.split(anchor).length===2,"EXACT_INCARNATION_ANCHOR");const [a,b]=text.split(anchor);fail(a.trim()&&b.trim(),"EMPTY_BOUNDARY");return [a,anchor,b]}
function fragment(p,segment,primary,alternate){
 return freeze({...p,id:segment==="BEFORE"?p.id:p.id+".REVIEW."+segment,primary,alternate,reviewSegment:segment,sourceParagraphId:p.id,sourceCueIds:freeze([...p.sourceCueIds]),reviewDisplayOnly:true});
}
function instructions(kind,segment,form){
 const gospel=kind==="GOSPEL",low=form==="LOW";
 const action=gospel?(segment==="BEFORE"?"STAND":segment==="INCARNATION"?"GENUFLECT":"STAND"):
 segment==="INCARNATION"?(low?"GENUFLECT":"KNEEL"):"RESUME_SOURCE_POSTURE";
 return freeze({kind,segment,action,scope:gospel?"FAITHFUL_GUIDANCE":"FAITHFUL_GUIDANCE",labelIt:{STAND:"In piedi",GENUFLECT:"Genuflettersi",KNEEL:"In ginocchio",RESUME_SOURCE_POSTURE:"Riprendere la postura precedente"}[action],source:gospel?AUTHORITY.gospel:AUTHORITY.credo,clock:gospel?"PUBLIC_GOSPEL":low?"RECITED_CREDO":"SUNG_CREDO",fixedCeremony:segment==="INCARNATION",displayOnly:true,canonicalEventCreated:false,
 celebrantRecitation:gospel?null:"GENUFLECT_AT_RECITED_INCARNATION",
 actorException:gospel&&form==="SOLEMN"?"DO_NOT_ASSIGN_GESTURE_TO_BOOK_OR_CANDLE_BEARERS":null});
}
function cardPart(card,entries,segment,kind,form,first){
 fail(entries.length>0,"EMPTY_CARD_PART");
 // Entries retain original paragraph indices; a single Gospel text can yield
 // three display slices. Only source block overlaps are projected.
 const blocks=[];
 for(const b of card.blocks??[]){
  fail(Number.isInteger(b.firstParagraphIndex)&&Number.isInteger(b.paragraphCount)&&b.paragraphCount>0,"UNQUALIFIED_BLOCK_BOUNDARY");
  const local=entries.map((e,i)=>e.oldIndex>=b.firstParagraphIndex&&e.oldIndex<b.firstParagraphIndex+b.paragraphCount?i:-1).filter(i=>i>=0);
  if(local.length){fail(local.every((n,i)=>n===local[0]+i),"NONCONTIGUOUS_BLOCK");blocks.push(freeze({...b,firstParagraphIndex:local[0],paragraphCount:local.length}));}
 }
 fail(blocks.reduce((n,b)=>n+b.paragraphCount,0)===entries.length,"BLOCK_COVERAGE");
 const sourceId=card.sourceSectionId??card.sectionId;
 return freeze({...card,sectionId:first?card.sectionId:card.sectionId+".REVIEW."+segment,sourceSectionId:sourceId,sourceSequence:card.sourceSequence??card.sequence,
  paragraphs:freeze(entries.map(e=>e.p)),blocks:freeze(blocks),reviewIncarnation:instructions(kind,segment,form),
  originalPresentationCardId:card.sectionId,reviewDisplayOnly:true,
  displayTitleIt:kind==="GOSPEL"?{BEFORE:"Vangelo",INCARNATION:"Il Verbo si fece carne",AFTER:"Vangelo — continuazione"}[segment]:{BEFORE:"Credo",INCARNATION:"Incarnazione",AFTER:"Credo — continuazione"}[segment]});
}
export function projectChristmasIncarnation({model,prepared,context}){
 fail(context?.preview===true&&context.production===false&&context.language==="it","REVIEW_ONLY");
 const mass=prepared?.session?.resolvedMass,p=mass?.proper?.data,form=mass?.form,id=p?.principalCelebrationId,owner=OWNER[id];
 if(!owner)return model;
 fail(mass.date==="2026-12-25"&&p.sourcePath===owner[0]&&p.formularyIndex===owner[1]&&mass.provenance?.credo===true,"CHRISTMAS_OWNER");
 fail(["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(form),"FORM");
 fail(model?.cards?.length&&!model.reviewIncarnationProjected,"MODEL_OR_DUPLICATE");
 let credos=0,gospels=0;const cards=[];
 for(const card of model.cards){
  const ci=card.paragraphs.findIndex(x=>x.id==="AO.SM.C0096"),gi=owner[1]===2?card.paragraphs.findIndex(x=>x.id==="GOSPEL.1"):-1;
  if(ci<0&&gi<0){cards.push(card);continue;}
  fail(!(ci>=0&&gi>=0)&&!(card.eventIds?.length)&&!(card.sourceEventIds?.length),"EVENT_BOUNDARY_REQUIRES_NATIVE_OWNER");
  const index=ci>=0?ci:gi,kind=ci>=0?"CREDO":"GOSPEL",para=card.paragraphs[index],before=card.paragraphs.slice(0,index).map((p,oldIndex)=>({p,oldIndex})),after=card.paragraphs.slice(index+1).map((p,i)=>({p,oldIndex:index+1+i}));
  let middle;
  if(kind==="GOSPEL"){
   gospels++;
   fail(para.primary===p.gospel.it&&para.alternate===p.gospel.lat&&para.sourceAnchorCueId==="AO.SM.C0086"&&para.sourceCueIds.join(",")==="GOSPEL.1"&&para.secondary===null,"GOSPEL_SOURCE");
   const it=splitExact(para.primary,IT),la=splitExact(para.alternate,LA);
   fail(la[2].trimStart().startsWith("et habitávit in nobis")&&it[2].trimStart().startsWith("e abitò fra noi"),"RESUME_ANCHOR");
   before.push({oldIndex:index,p:fragment(para,"BEFORE",it[0],la[0])});
   middle={oldIndex:index,p:fragment(para,"INCARNATION",it[1],la[1])};
   after.unshift({oldIndex:index,p:fragment(para,"AFTER",it[2],la[2])});
  }else{
   credos++;
   fail(para.sourceCueIds.join(",")==="AO.SM.C0096"&&para.sourceBlockId==="AO.SM.B027"&&((form==="LOW"&&para.primary===CREDO_IT&&para.alternate===CREED)||(form!=="LOW"&&para.primary===CREED&&para.alternate===CREDO_IT)),"CREDO_SOURCE");
   fail(after[0]?.p.id==="AO.SM.C0097","CREDO_RESUME");
   middle={oldIndex:index,p:para};
  }
  for(const [seg,entries] of [["BEFORE",before],["INCARNATION",[middle]],["AFTER",after]])cards.push(cardPart(card,entries,seg,kind,form,seg==="BEFORE"));
 }
 fail(credos===1&&gospels===(owner[1]===2?1:0),"INCARNATION_CARD_COUNT");
 const final=freeze(cards.map((c,i)=>freeze({...c,sequence:i+1}))),index=new Map(final.map(c=>[c.sectionId,c]));
 fail(index.size===final.length,"DUPLICATE_CARD_ID");
 const neighbor=(id,d)=>{const c=index.get(id);return c?final[c.sequence-1+d]??null:null};
 return freeze({...model,cards:final,totalCards:final.length,reviewIncarnationProjected:true,sourceAuthorityModel:model,
  nextCard:id=>neighbor(id,1),previousCard:id=>neighbor(id,-1),cardBySequence:n=>final[Number(n)-1]??null,cardForEvent:undefined});
}
// The original source cue is shared by the three Gospel slices. Explicit
// display-segment identity avoids a mode switch jumping to the first slice.
export function captureIncarnationReviewAnchor(card){const r=card?.reviewIncarnation;return r?freeze({kind:r.kind,segment:r.segment,sourceSectionId:card.sourceSectionId}):null}
export function findIncarnationReviewCard(model,anchor){if(!anchor)return null;const cards=model.cards.filter(c=>c.reviewIncarnation?.kind===anchor.kind&&c.reviewIncarnation?.segment===anchor.segment&&c.sourceSectionId===anchor.sourceSectionId);fail(cards.length===1,"REVIEW_ANCHOR");return cards[0]}
