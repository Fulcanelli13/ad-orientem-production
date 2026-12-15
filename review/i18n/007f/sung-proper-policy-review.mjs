// Review donor patch; never applied to production files.
const SLOT_BLOCK=Object.freeze({INTROIT:"AO.SM.B014",GRADUAL:"AO.SM.B021",ALLELUIA_TRACT_SEQUENCE:"AO.SM.B022",OFFERTORY:"AO.SM.B030",COMMUNION:"AO.SM.B085"});
const SUNG=new Set(["MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"]);
export function projectSungProperLanguage(block,rows,form){
 if(!Array.isArray(rows))throw Error("PT_PROPER_ROWS");
 if(!SUNG.has(String(form).toUpperCase())||!Object.hasOwn(SLOT_BLOCK,block.Proper_Slot))return rows;
 if(SLOT_BLOCK[block.Proper_Slot]!==block.Block_ID)throw Error("PT_PROPER_BLOCK_IDENTITY");
 return rows.map(p=>{
 // Only dynamic text in the five exact schola-owned Proper blocks.
 // No extra actors, clock, cue, response, rubric or text edits.
 if(p.kind!=="TEXT"||p.role==="FIXED_RESPONSE"||p.role==="PRIEST_PRIVATE"||p.prayerRole||!p.latin||!p.vernacular)return p;
 return Object.freeze({...p,displayLanguage:"LATIN"});
 });
}
export function patchSungProperReview(source){
 const anchor='    const raw=block.Proper_Slot\n      ? properParagraphs(block,properSlots,{language:vernacularLanguage,form:actualForm??corpus.form,\n          omitFixedCueIds:omitGospelBookKiss?["AO.SM.C0088"]:[]})\n      : ordinaryParagraphs(projectedBlock,{language:vernacularLanguage,frenchOrdinary,ordinaryVariants,form:actualForm??corpus.form});';
 if(source.split(anchor).length!==2)throw Error("PT_PROPER_PATCH_ANCHOR_DRIFT");
 const helper='const SLOT_BLOCK='+JSON.stringify(SLOT_BLOCK)+';\\nconst SUNG=new Set('+JSON.stringify([...SUNG])+');\\n'+projectSungProperLanguage.toString()+'\\n';
 return helper.replaceAll("\\n","\n")+source.replace(anchor,anchor.replace("const raw=","const sourceRaw=")+"\n    const raw=projectSungProperLanguage(block,sourceRaw,actualForm??corpus.form);");
}
