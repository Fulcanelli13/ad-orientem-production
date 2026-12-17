const norm=s=>typeof s==="string"?s.normalize("NFC").trim().replace(/\s+/gu," "):"";
const ordinaryKey=(form,block,id)=>JSON.stringify([form,block,id]);
const latinOf=p=>p.displayLanguage==="LATIN"||p.secondary!=null?p.primary:p.alternate??null;
const heading={
 "Sequéntia ✠ sancti Evangélii secúndum Matthǽum":"Continuação ✠ do santo Evangelho segundo São Mateus.",
 "Sequéntia ✠ sancti Evangélii secúndum Marcum":"Continuação ✠ do santo Evangelho segundo São Marcos.",
 "Sequéntia ✠ sancti Evangélii secúndum Lucam":"Continuação ✠ do santo Evangelho segundo São Lucas.",
 "Sequéntia ✠ sancti Evangélii secúndum Ioánnem":"Continuação ✠ do santo Evangelho segundo São João.",
 "Sequéntia ✠ sancti Evangélii":"Continuação ✠ do santo Evangelho."
};
const fixed={
 "AO.SM.C0074":["AO.SM.B019","℟. Amen.","Ámen."],
 "AO.SM.C0255":["AO.SM.B088","℟. Amen.","Ámen."],
 "AO.SM.C0076":["AO.SM.B020","℟. Deo grátias.","Graças a Deus."],
 "AO.SM.C0087":["AO.SM.B026","℟. Laus tibi, Christe.","Louvor a Vós, ó Cristo."],
 "AO.SM.C0088":["AO.SM.B026","Per evangélica dicta deleántur nostra delícta.","Pelas palavras do Evangelho sejam apagados os nossos pecados."]
};
function createSessionReviewProjector(registry,resolutions,intake,properAdapter,expansionAdapter){
 const rows=new Map(registry.rows.map(r=>[ordinaryKey(r.form,r.blockId,r.id),r]));
 for(const r of resolutions.changes)rows.set(ordinaryKey(r.form,r.blockId,r.id),r);
 return Object.freeze({project({authorization,model,nativeSource,formulary,nativeGospelVariant}){
  if(authorization!=="review")throw Error("PRODUCTION_BLOCKED");
  if(!["LIVE","MISSAL"].includes(model.mode)||model.form!==nativeSource.form||model.sourceBlob!==nativeSource.sourceBlob||model.properSource!==nativeSource.properSource)throw Error("SESSION_SOURCE_MISMATCH");
  const original=new Map();
  for(const card of nativeSource.cards)for(const block of card.blocks)for(const p of card.paragraphs.slice(block.firstParagraphIndex??0,(block.firstParagraphIndex??0)+block.paragraphCount)){
    const id=JSON.stringify([p.sourceBlockId,p.id,p.sourceCueIds,p.sourcePath]);
    if(original.has(id))throw Error("AMBIGUOUS_NATIVE_PARAGRAPH");
    original.set(id,{p,block});
  }
  const cards=model.cards.map(card=>({...card,paragraphs:card.paragraphs.map(p=>{
    const id=JSON.stringify([p.sourceBlockId,p.id,p.sourceCueIds,p.sourcePath]),hit=original.get(id);
    if(!hit||JSON.stringify([p.primary,p.secondary,p.alternate,p.speakerRole])!==JSON.stringify([hit.p.primary,hit.p.secondary,hit.p.alternate,hit.p.speakerRole]))throw Error("NATIVE_PARAGRAPH_DRIFT");
    const la=latinOf(p);let pt=null,status="EDITORIAL_HOLD";
    const b=hit.block;
    if(p.sourceBlockId){
      const r=rows.get(ordinaryKey(model.corpusFamily,p.sourceBlockId,p.id));
      if(r&&r.blob===model.sourceBlob&&JSON.stringify(r.sourceCueIds)===JSON.stringify(p.sourceCueIds)){
        if(r.status==="CEREMONIAL_METADATA"){status="CEREMONIAL_METADATA";}
        else if(r.id==="AO.SM.C0084"&&nativeGospelVariant?.lat===la&&Object.hasOwn(heading,la)){pt=heading[la];status="PROVISIONAL_DYNAMIC_HEADING";}
        else if(r.speakerRole===p.speakerRole&&norm(la)===norm(r.latin)&&r.pt){pt=r.pt;status="PROVISIONAL_ORDINARY";}
        else if(norm(la)!==norm(r.latin)||r.speakerRole!==p.speakerRole)status="NATIVE_BOUNDARY_OR_SPEAKER_HOLD";
      }
    }else if(b.properSlot){
      const f=fixed[p.id];
      if(f&&b.blockId===f[0]&&la===f[1]&&p.sourceCueIds.length===1&&p.sourceCueIds[0]===p.id){pt=f[2];status="PROVISIONAL_FIXED";}
      else {
       const candidates=intake.rows.filter(r=>r.formulary===formulary&&r.scope==="PRINCIPAL"&&r.slot===b.properSlot&&r.formularySource===nativeSource.properSource);
       const nativeRow=nativeSource.nativeRows[b.properSlot],group=nativeSource.slots[b.properSlot]?.data?.paragraphs??[],idx=group.findIndex(x=>x.id===p.id&&x.sourcePath===p.sourcePath&&norm(x.latin)===norm(la));
       if(candidates.length===1&&nativeRow&&idx>=0){
        const q={authorization:"review",slot:b.properSlot,scope:"PRINCIPAL",nativeSourcePath:nativeSource.properSource,nativeRow,paragraph:group[idx],binding:candidates[0],nativeGroup:group,groupIndex:idx};
        const v=properAdapter.project(q),e=v.status==="PROVISIONAL"?null:expansionAdapter.resolve(q);
        pt=v.portuguese??e?.pt??null;status=pt?"PROVISIONAL_PROPER":v.status;
       }
      }
    }
    if(status==="CEREMONIAL_METADATA")return {...p,primary:null,secondary:null,alternate:null,replaceOnToggle:false,review:{status,latin:null,portuguese:null}};
    const review={status,latin:la,portuguese:pt};
    if(model.mode==="MISSAL")return {...p,primary:la,secondary:pt,alternate:null,replaceOnToggle:false,review};
    if(!pt)return {...p,primary:la,secondary:null,alternate:null,replaceOnToggle:false,review};
    if(p.secondary!=null)return {...p,primary:la,secondary:pt,alternate:null,replaceOnToggle:false,review};
    if(p.displayLanguage==="LATIN")return {...p,primary:la,secondary:null,alternate:pt,replaceOnToggle:true,review};
    return {...p,primary:pt,secondary:null,alternate:la,replaceOnToggle:!!la,review};
  })}));
  return Object.freeze({schema:"AO_PT_SESSION_REVIEW_V1",status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,mode:model.mode,form:model.form,structureOwner:model.structureOwner,totalCards:cards.length,cards});
 }});
}
export {createSessionReviewProjector};
