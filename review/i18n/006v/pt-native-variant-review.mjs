// Native selector evidence only, not a Mass Reader or independent calendar.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=s=>{throw Error("PT_NATIVE_VARIANT:"+s)};
const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
const forms=new Set(["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"]);
const rqIds=["AO.SM.C0222","AO.SM.C0223","AO.SM.C0224","AO.SM.C0259","AO.SM.C0260"];
const htIds=["AO.SM.C0157","AO.SM.C0161","AO.SM.C0162","AO.SM.C0168"];
export function reviewNativeVariants({resolvedMass,authority,manifest}){
 if(!resolvedMass||!forms.has(resolvedMass.form)||manifest?.schema!=="AO_PT_NATIVE_VARIANT_REVIEW_V1"||manifest.status!=="REVIEW_ONLY"||manifest.productionApproved!==false)fail("INPUT");
 const {requiem:R,holyThursday:H,allSouls:A}=authority;
 const explicit=R.isExplicitRequiemMass({session:{resolvedMass}});
 const allSouls=A.allSouls1962RequiemOverlay(resolvedMass);
 const rq=explicit||allSouls.includes("REQUIEM");
 const selected=rq?{...resolvedMass,overlays:[...new Set([...(resolvedMass.overlays??[]),"REQUIEM"])]}:resolvedMass;
 const ht=H.holyThursdayCanonVariantsForProper(selected);
 if(rq&&ht)fail("CONFLICTING_RITES");
 const raw=rq?{...R.requiemAgnusVariantsForResolvedMass(selected),...R.requiemDismissalVariantsForResolvedMass(selected)}:ht??{};
 const ids=rq?rqIds:ht?htIds:[];
 if(!same(Object.keys(raw).sort(),[...ids].sort()))fail("NATIVE_INVENTORY");
 if(!Array.isArray(manifest.records)||!same(manifest.records.map(e=>e.cueId).sort(),[...rqIds,...htIds].sort()))fail("MANIFEST_INVENTORY");
 const rows=ids.map(id=>{
 const e=manifest.records.find(x=>x.cueId===id);
 if(e.latin!==raw[id].lat||e.authoritative!==false||e.canRenderAsReading!==false||!["UNAPPROVED_LATIN_DERIVED_DRAFT","PROVISIONAL_VARIANT_WITNESS"].includes(e.status)||typeof e.pt!=="string"||!e.pt.trim())fail("TEXT:"+id);
 // Only the dismissal pair can retain witness status; all other text remains drafted.
 if((id==="AO.SM.C0259"||id==="AO.SM.C0260")!==(e.status==="PROVISIONAL_VARIANT_WITNESS"))fail("STATUS:"+id);
 return {cueId:id,latin:raw[id].lat,portugueseDraft:e.pt,status:e.status,authoritative:false,canRenderAsReading:false};
 });
 const omitted=rq?[...new Set([
 ...R.requiemFootPsalmAndLavaboOmittedCuesForResolvedMass(selected),
 ...R.requiemGospelOmittedCuesForResolvedMass(selected),
 ...R.requiemEntranceIncensationOmittedCuesForResolvedMass(selected),
 ...R.requiemFinalBlessingOmittedCuesForResolvedMass(selected),
 ...R.requiemOmittedOrdinaryCuesForResolvedMass(selected)
 ])]:[];
 if(rows.some(e=>omitted.includes(e.cueId)))fail("OMITTED_VARIANT");
 const actions=rq?{introitCross:R.requiemIntroitCrossActionForResolvedMass(selected),offertoryIncensation:R.requiemOffertoryIncensationVariantsForResolvedMass(selected),agnusBreastStrikeOmitted:rqIds.slice(0,3).map(id=>R.isRequiemAgnusBreastStrikeOmitted(id,{session:{resolvedMass:selected}})),altarFacingDismissal:R.isRequiemAltarFacingDismissal("AO.SM.C0259",{session:{resolvedMass:selected}})}:null;
 return freeze({schema:"AO_PT_NATIVE_VARIANT_SELECTOR_EVIDENCE_V1",status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,form:selected.form,rite:rq?"REQUIEM":ht?"HOLY_THURSDAY":"NO_VARIANT_SELECTED",sourcePath:selected.proper?.data?.sourcePath??selected.proper?.sourcePath??selected.properSource??null,rows,omittedCueIds:omitted,sourceActionEvidence:actions,holyThursdayDismissal:ht?"HELD_FOLLOWING_RITE_SELECTION":null,seasonalCanonStatus:"HELD_CANON_SELECTION_AND_BOUNDARY"});
}
