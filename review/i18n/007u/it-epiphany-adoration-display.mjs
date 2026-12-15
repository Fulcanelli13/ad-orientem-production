// 007U review-only Epiphany Gospel card projection; no change to canonical source/event graph.
// Reuses 007R card-boundary and block-offset design, without applying Christmas Credo rules.
const fail=(ok,m)=>{if(!ok)throw Error(m)};
const freeze=Object.freeze;
const LA="(hic genuflectitur) et procidéntes adoravérunt eum.";
const IT="e prostratisi lo adorarono.";
export const AUTHORITY=freeze({gospel:"Sancti/01-06.txt@14ecd813980527a8e8180d51153b16e1c115d1d7: Matthew 2:11 rubric"});
function splitExact(text,anchor){fail(typeof text==="string"&&text.split(anchor).length===2,"EXACT_INCARNATION_ANCHOR");const [a,b]=text.split(anchor);fail(a.trim()&&b.trim(),"EMPTY_BOUNDARY");return [a,anchor,b]}
function fragment(p,segment,primary,alternate){
 return freeze({...p,id:segment==="BEFORE"?p.id:p.id+".REVIEW."+segment,primary,alternate,reviewSegment:segment,sourceParagraphId:p.id,sourceCueIds:freeze([...p.sourceCueIds]),reviewDisplayOnly:true});
}
function instructions(kind,segment,form){
 const action=segment==="ADORATION"?"GENUFLECT":"STAND";
 return freeze({kind,segment,action,scope:"FAITHFUL_GUIDANCE",labelIt:action==="GENUFLECT"?"Genuflettersi":"In piedi",source:AUTHORITY.gospel,clock:"PUBLIC_GOSPEL",fixedCeremony:segment==="ADORATION",displayOnly:true,canonicalEventCreated:false,
 actorException:form==="SOLEMN"?"DO_NOT_ASSIGN_GESTURE_TO_BOOK_OR_CANDLE_BEARERS":null});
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
  paragraphs:freeze(entries.map(e=>e.p)),blocks:freeze(blocks),reviewAdoration:instructions(kind,segment,form),
  originalPresentationCardId:card.sectionId,reviewDisplayOnly:true,
  displayTitleIt:{BEFORE:"Vangelo",ADORATION:"Adorazione dei Magi",AFTER:"Vangelo — continuazione"}[segment]});
}

export function projectEpiphanyAdoration({model,prepared,context}){
 fail(context?.preview===true&&context.production===false&&context.language==="it","REVIEW_ONLY");
 const mass=prepared?.session?.resolvedMass,p=mass?.proper?.data,form=mass?.form;
 if(p?.principalCelebrationId!=="sancti:01-06:1:w")return model;
 fail(mass.date==="2027-01-06"&&p.sourcePath==="Sancti/01-06"&&p.formularyIndex===0&&mass.provenance?.credo===true,"EPIPHANY_OWNER");
 fail(["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(form),"FORM");
 fail(model?.cards?.length&&!model.reviewAdorationProjected,"MODEL_OR_DUPLICATE");
 let gospels=0;const cards=[];
 for(const card of model.cards){
  const index=card.paragraphs.findIndex(x=>x.id==="GOSPEL.1");
  if(index<0){cards.push(card);continue;}
  gospels++;
  fail(!(card.eventIds?.length)&&!(card.sourceEventIds?.length),"EVENT_BOUNDARY_REQUIRES_NATIVE_OWNER");
  const para=card.paragraphs[index],before=card.paragraphs.slice(0,index).map((p,oldIndex)=>({p,oldIndex})),after=card.paragraphs.slice(index+1).map((p,i)=>({p,oldIndex:index+1+i}));
  fail(para.primary===p.gospel.it&&para.alternate===p.gospel.lat&&para.sourceAnchorCueId==="AO.SM.C0086"&&para.sourceCueIds.join(",")==="GOSPEL.1"&&para.secondary===null,"GOSPEL_SOURCE");
  const it=splitExact(para.primary,IT),la=splitExact(para.alternate,LA);
  fail(la[0].trimEnd().endsWith("cum María Matre ejus,")&&it[0].trimEnd().endsWith("con Maria sua Madre,")&&la[2].trimStart().startsWith("Et, apértis thesáuris suis,")&&it[2].trimStart().startsWith("Aperti i loro tesori,"),"BOUNDARY_ANCHORS");
  before.push({oldIndex:index,p:fragment(para,"BEFORE",it[0],la[0])});
  const middle={oldIndex:index,p:fragment(para,"ADORATION",it[1],la[1])};
  after.unshift({oldIndex:index,p:fragment(para,"AFTER",it[2],la[2])});
  for(const [seg,entries] of [["BEFORE",before],["ADORATION",[middle]],["AFTER",after]])cards.push(cardPart(card,entries,seg,"GOSPEL",form,seg==="BEFORE"));
 }
 fail(gospels===1,"GOSPEL_CARD_COUNT");
 const final=freeze(cards.map((c,i)=>freeze({...c,sequence:i+1}))),index=new Map(final.map(c=>[c.sectionId,c]));
 fail(index.size===final.length,"DUPLICATE_CARD_ID");
 const neighbor=(id,d)=>{const c=index.get(id);return c?final[c.sequence-1+d]??null:null};
 return freeze({...model,cards:final,totalCards:final.length,reviewAdorationProjected:true,sourceAuthorityModel:model,
  nextCard:id=>neighbor(id,1),previousCard:id=>neighbor(id,-1),cardBySequence:n=>final[Number(n)-1]??null,cardForEvent:undefined});
}
export function captureAdorationReviewAnchor(card){const r=card?.reviewAdoration;return r?freeze({kind:r.kind,segment:r.segment,sourceSectionId:card.sourceSectionId}):null}
export function findAdorationReviewCard(model,anchor){if(!anchor)return null;const cards=model.cards.filter(c=>c.reviewAdoration?.kind===anchor.kind&&c.reviewAdoration?.segment===anchor.segment&&c.sourceSectionId===anchor.sourceSectionId);fail(cards.length===1,"REVIEW_ANCHOR");return cards[0]}
