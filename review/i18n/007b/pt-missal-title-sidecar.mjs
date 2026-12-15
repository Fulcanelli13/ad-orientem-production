// Display-only editorial title evidence; no native mutation or runtime activation.
const fail=s=>{throw Error("PT_MISSAL_TITLE:"+s)};
const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
export function inspectPTMissalTitles(model,manifest){
 if(manifest?.schema!=="AO_PT_MISSAL_TITLE_REVIEW_V1"||manifest.productionApproved!==false||manifest.status!=="REVIEW_ONLY"||model?.presentationMode!=="MISSAL"||!["en","fr"].includes(model.vernacularLanguage)||!Array.isArray(model.cards))fail("INPUT");
 const seen=new Set();
 const cards=model.cards.map(c=>{
 if(!c.sectionId||seen.has(c.sectionId)||typeof c.title!=="string")fail("CARD");seen.add(c.sectionId);
 const sourceSectionId=c.sourceSectionId??c.sectionId;
 const hits=manifest.rows.filter(r=>r.sectionId===c.sectionId&&r.sourceSectionId===sourceSectionId&&r.nativeTitle===c.title&&r.stateOnly===Boolean(c.stateOnly)&&r.nativeLanguage===model.vernacularLanguage);
 if(hits.length>1)fail("AMBIGUOUS");
 const row=hits[0];
 return {sectionId:c.sectionId,sourceSectionId,nativeTitle:c.title,stateOnly:Boolean(c.stateOnly),ptTitle:row?.ptTitle??null,status:row?"EDITORIAL_UI_TITLE_CANDIDATE":"UNMAPPED_NATIVE_TITLE",witnesses:row?.witnesses??[]};
 });
 return freeze({schema:"AO_PT_MISSAL_TITLE_SIDECAR_V1",status:"REVIEW_ONLY",productionApproved:false,canRenderAsReading:false,canOpenLiveSession:false,cards});
}

