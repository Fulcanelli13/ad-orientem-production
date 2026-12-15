// Exact native visibility functions extracted from the pinned browser reader.
// No replacement liturgical omission rules. Closure dependencies explicitly supplied.
export const NATIVE_VISIBILITY_BLOB="c4fe4ec92deb8831eb06cdf17d61647d782b688d";
export function createItalianVisibilityReview({readerModel,prepared,secondConfiteor=false}={}){
 if(!readerModel?.cards||prepared?.session?.resolvedMass?.provenance?.gloria===undefined||prepared?.session?.resolvedMass?.provenance?.credo===undefined)throw Error("RESOLVED_VISIBILITY_FLAGS_REQUIRED");
 if(typeof secondConfiteor!=="boolean")throw Error("EXPLICIT_CUSTOMARY_CHOICE_REQUIRED");
 const customaryPrefs={secondConfiteor};
  function planAwareCard(card){
    if(!card)return null;
    // Purple II-class Rogation votives always omit Gloria. Under 1960
    // General Rubrics §343(a), Credo is retained if the occurring
    // Sunday prescribes it. Keep the canonical 48-card source unchanged.
    const resolved=prepared?.session?.resolvedMass;
    const isRogation=resolved?.actualCelebration?.id==="rogation-mass-1962";
    const sourceSection=String(card.sourceSectionId??card.sectionId??"");
    const prov=resolved?.provenance??{};
    if(isRogation && sourceSection==="AO.CARD.003" && prov.gloria!==false)
      throw new Error("ROGATION_GLORIA_OMISSION_NOT_CERTIFIED");
    // The selected Mass, not a generic season or civil date, owns whether
    // Gloria and Credo are prescribed. A Requiem omits both; the canonical
    // source model and original cards remain intact for another Mass.
    // Unknown flags keep the source text visible (fail without invention).
    const isRequiem=resolved?.isRequiem===true || resolved?.provenance?.isRequiem===true ||
      ["REQUIEM","MASS_FOR_THE_DEAD"].includes(
        String(resolved?.actualCelebration?.type??"").toUpperCase()) ||
      ["REQUIEM","MASS_FOR_THE_DEAD"].includes(
        String(resolved?.actualCelebration?.kind??"").toUpperCase()) ||
      (resolved?.overlays??[]).some(value=>
        ["REQUIEM","MASS_FOR_THE_DEAD"].includes(
          String(value?.id??value?.type??value??"").toUpperCase()));
    if(sourceSection==="AO.CARD.003" && (isRequiem||prov.gloria===false))return null;
    if(sourceSection==="AO.CARD.009" && (isRequiem||prov.credo===false))return null;
    const plan=prepared?.session?.plan;
    if(plan?.blessingAllowed!==false)return card;
    const blessing=card.blocks?.find?.(value=>value.blockId==="AO.SM.B092");
    if(!blessing || blessing.firstParagraphIndex==null || !blessing.paragraphCount)return card;
    const start=blessing.firstParagraphIndex;
    const end=start+blessing.paragraphCount;
    if(!Number.isInteger(start)||start<0||end>card.paragraphs.length)
      throw new Error("INVALID_FINAL_BLESSING_SOURCE_BOUNDARY");
    const paragraphs=card.paragraphs.filter((_,index)=>index<start||index>=end);
    if(!paragraphs.length && !card.stateOnly)return null;
    // The closing prayer and the optional final blessing have distinct
    // source owners. Removing B092 must also rebase the displayed block
    // offsets, otherwise LIVE reading-section ownership points past the
    // remaining paragraphs during Requiem/Corpus following-action handoff.
    const blocks=(card.blocks??[]).map(block=>{
      if(block.blockId==="AO.SM.B092")return Object.freeze({...block,
        firstParagraphIndex:null,paragraphCount:0,omittedByPlan:true});
      if(block.firstParagraphIndex==null||!block.paragraphCount)return block;
      const first=block.firstParagraphIndex,last=first+block.paragraphCount;
      if(first>=end)return Object.freeze({...block,firstParagraphIndex:first-blessing.paragraphCount});
      if(first<end&&last>start)
        throw new Error("FINAL_BLESSING_SOURCE_BLOCK_OVERLAP:"+block.blockId);
      return block;
    });
    return Object.freeze({...card,title:"Placeat tibi, sancta Trinitas",
      paragraphs:Object.freeze(paragraphs),blocks:Object.freeze(blocks),
      planFilteredBlocks:Object.freeze(["AO.SM.B092"])});
  }

  function isLastGospelCard(card){
    if(!card)return false;
    if(Number(card.sourceSequence)===30)return true;
    const sourceId=String(card.sourceSectionId??card.sectionId??"");
    return sourceId==="AO.CARD.030";
  }

  function visibleCardAllowed(card){
    if(!card)return false;
    // The source graph preserves an omitted rite's original indexed card,
    // but no blank "omitted" screen belongs in linear Mass navigation or
    // direct jumps. This protects the fixed 48/64 structural source map.
    if(card.stateOnly===true &&
       ["RITUS_XIII_1_REQUIEM","RITUS_XIII_2_REQUIEM","1962_FORM_NO_INCENSE"]
         .includes(card.omittedByRite))return false;
    // This prayer survived only as a local/older practice; its C0235-C0241
    // source paragraphs remain auditable in the 65-card review, but are
    // never inserted into the ordinary faithful's swipe path by default.
    const isOptionalCommunionConfiteor=card.curatedPresentationReview===true &&
      (card.blocks??[]).some(block=>block.blockId==="AO.SM.B077") &&
      (card.blocks??[]).every(block=>["AO.SM.B077","AO.SM.B078","AO.SM.B079"].includes(block.blockId));
    if(isOptionalCommunionConfiteor &&
       customaryPrefs.secondConfiteor!==true)return false;
    if(prepared?.session?.plan?.normalLastGospel===false && isLastGospelCard(card))return false;
    return Boolean(planAwareCard(card));
  }

  function visibleProgress(card){
    const visible=readerModel.cards.filter(visibleCardAllowed);
    const at=visible.findIndex(candidate=>candidate.sectionId===card?.sectionId);
    return at<0 ? null : String(at+1)+" / "+String(visible.length);
  }

  function nextVisibleCard(from,direction){
    let probe=from;
    while(probe){
      const candidate=direction==="previous"
        ? readerModel.previousCard(probe.sectionId)
        : readerModel.nextCard(probe.sectionId);
      if(!candidate)return null;
      if(visibleCardAllowed(candidate))return candidate;
      probe=candidate;
    }
    return null;
  }


 const visible=Object.freeze(readerModel.cards.filter(visibleCardAllowed).map(planAwareCard));
 return Object.freeze({visible,visibleCardAllowed,visibleProgress,nextVisibleCard,productionApproved:false,readerLaunchAllowed:false});
}
export function italianCardDisplay(card,titles){
 const matches=[...titles.baselineLive,...titles.macroTitles,...titles.variants].filter(r=>r.id===card.sectionId&&r.en===card.title);
 if(matches.length!==1)return null;
 return Object.freeze({...card,displayTitle:matches[0].it,displayLanguage:"it",productionApproved:false});
}
