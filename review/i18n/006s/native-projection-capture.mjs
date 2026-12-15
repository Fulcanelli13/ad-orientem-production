// Review-only instrumentation of the actual native projection seam. No change to text or ceremony.
export function patchReaderTextCapture(source){
 const anchor='    const projected=raw.length ? projectResolvedReaderText({status:"READY",paragraphs:raw})\n      .map(p=>Object.freeze({...p,sourceBlockId:block.Proper_Slot?null:block.Block_ID})) : [];';
 if(source.split(anchor).length!==2)throw Error("NATIVE_PROJECTION_ANCHOR_DRIFT");
 const declaration='const ptReviewCapture=[];\nexport function resetPTReviewCapture(){ptReviewCapture.length=0;}\nexport function readPTReviewCapture(){return Object.freeze([...ptReviewCapture]);}\n';
 return declaration+source.replace(anchor,()=>anchor+'\n    if(raw.length!==projected.length)throw Error("PT_REVIEW_CAPTURE_OWNERSHIP");\n    for(let i=0;i<raw.length;i++)ptReviewCapture.push(Object.freeze({blockId:block.Block_ID,properSlot:block.Proper_Slot??null,raw:raw[i],projected:projected[i]}));');
}
