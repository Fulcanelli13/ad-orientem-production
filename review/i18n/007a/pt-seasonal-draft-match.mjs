// Compare exact cue arrays against a trusted committed manifest, never infer season.
const fail=s=>{throw Error("PT_SEASONAL:"+s)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function matchSeasonalDraft(manifest,{selectedKey,selectedRows}){
 if(manifest?.schema!=="AO_PT_SEASONAL_CANON_REVIEW_V1"||manifest.productionApproved!==false||manifest.status!=="REVIEW_ONLY"||manifest.canOpenLiveSession!==false)fail("MANIFEST");
 const matches=manifest.records.filter(r=>r.key===selectedKey);
 if(matches.length!==1||!Array.isArray(selectedRows))fail("SELECTION");
 const r=matches[0];
 if(r.runtimeAllowed!==false||!same(selectedRows,r.rows.map(x=>({cueId:x.cueId,latin:x.latin}))))fail("LATIN_IDENTITY");
 return Object.freeze({key:r.key,status:r.status,source:"REVIEW_EXACT_TEXT_MATCH_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,rows:Object.freeze(r.rows.map(x=>Object.freeze({cueId:x.cueId,latinEvidence:x.latin,portugueseDraft:x.draft,authoritative:false})))});
}

