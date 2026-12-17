export function composeSpanishReview({date,form,sourcePath,blob,slots,mode="REVIEW"},evidence){
 if(mode!=="REVIEW")throw Error("ES_PUBLICATION_HELD");
 const {ledger,boundaries,proofs,corpus}=evidence,f=ledger.files[date];
 if(!f||f.blob!==blob||f.sourcePath!==sourcePath||!["LOW","SUNG"].includes(form))throw Error("ES_NATIVE_IDENTITY_HELD");
 const bindings=ledger.bindings.filter(b=>b.date===date&&b.form===form);
 if(bindings.length!==10)throw Error("ES_FORMULARY_HELD");
 const proof=proofs.proofs.find(x=>x.date===date&&x.form===form&&x.nativeBlob===blob);
 const result=[],seen=new Set();
 const clean=x=>String(x).replace(/\s+/gu," ").trim();
 for(const [slot,entry] of Object.entries(f.slots)){
  const expected=entry.paras[form]??[],actual=slots[slot]?.paras?.[form]??[];
  if(JSON.stringify(actual.map(({id,kind,group,speaker,la})=>({id,kind,group,speaker,la})))!==JSON.stringify(expected))throw Error("ES_NATIVE_PARAGRAPH_DRIFT:"+slot);
  for(const para of actual){
   const matched=bindings.filter(b=>b.nativeSlot===slot&&b.nativeParagraphId===para.id);
   const common={nativeId:para.id,nativeSlot:slot,kind:para.kind,group:para.group,speaker:para.speaker,runtimeAllowed:false};
   if(matched.length===2){
    if(slot!=="GRADUAL"||!proof||proof.proof.sourcePath!==sourcePath||clean(proof.proof.parts.map(x=>x.lat).join("\n"))!==clean(para.la))throw Error("ES_CHANT_PROOF_HELD");
    for(const [i,part] of proof.proof.parts.entries()){
     const b=matched.find(x=>x.semanticId===proof.spanishParts[i].semanticId);
     if(!b||!b.translationCandidate)throw Error("ES_SPLIT_BINDING_HELD");
     result.push({...common,reviewId:b.semanticId,la:part.lat,es:b.translationCandidate,liturgicalSlot:part.kind,status:"CERTIFIED_BOUNDARY_EDITORIAL_ES",nativeParagraphIdIsShared:true});seen.add(b.semanticId);
    }
   }else if(matched.length===1){
    const b=matched[0];let es=null,status=b.status;
    if(b.nativeLatin!==para.la)throw Error("ES_LATIN_DRIFT");
    if(status==="NATIVE_TEXT_MATCH_CANDIDATE")es=b.translationCandidate;
    else if(status==="CONTEXTUAL_PRAYER_ENDING_HELD"){
     const w=boundaries.prayers.find(x=>x.date===date&&x.form===form&&x.slot===slot&&x.id===para.id&&x.nativeLatin===para.la&&x.normalizedMatch);
     const e=corpus.endings.find(x=>x.formulary===b.formulary&&x.slot===b.semanticId.split("/")[1]);
     if(w&&e&&b.translationCandidate){es=b.translationCandidate+"\n"+(slot==="SECRET_SET"?e.delivery.private.es:e.es).trim();status="CONTEXTUAL_ENDING_REVIEW_CANDIDATE";}
    }
    result.push({...common,reviewId:b.semanticId,la:para.la,es,status});seen.add(b.semanticId);
   }else if(matched.length===0){
    const fixed={"AO.SM.C0074":"℟. Amén.","AO.SM.C0255":"℟. Amén.","AO.SM.C0076":"℟. Demos gracias a Dios.","AO.SM.C0087":"℟. Gloria a ti, Cristo.","AO.SM.C0088":"Por las palabras del Evangelio sean borradas nuestras culpas."};
    result.push({...common,reviewId:date+"/"+slot+"/"+para.id,la:para.la,es:fixed[para.id]??null,status:fixed[para.id]?"FIXED_CUE_EDITORIAL_CANDIDATE":"NO_SPANISH_CANDIDATE_HELD"});
   }else throw Error("ES_AMBIGUOUS_BINDING");
  }
 }
 if(seen.size!==10)throw Error("ES_INCOMPLETE_BINDING");
 return {date,form,sourcePath,formulary:bindings[0].formulary,rows:result,productionApproved:false,runtimeAllowed:false};
}
