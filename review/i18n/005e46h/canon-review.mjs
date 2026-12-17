export function selectCanonReview(ledger,{window,rite="ORDINARY",form,sourcePath,contextualLatin,mode="REVIEW"}){
 if(mode!=="REVIEW"||ledger.schema!=="AO_ES_E46H_CONDITIONAL_CANON_V1"||ledger.productionApproved!==false||ledger.releaseAuthorized!==false||ledger.runtimeAllowed!==false||!["LOW","SUNG"].includes(form))throw Error("ES_CANON_REVIEW_GATE");
 const result={productionApproved:false,runtimeAllowed:false,rite,form,groups:[],held:[]};
 if(rite==="REQUIEM"){result.held.push("REQUIEM_CANON_NOT_QUALIFIED");return result}
 if(rite==="HOLY_THURSDAY"){
  if(sourcePath!=="Tempora/Quad6-4r"||window!==null)throw Error("ES_HT_IDENTITY");
  for(const row of ledger.holyThursday){if(row.runtimeAllowed!==false||!row.latinMatch||contextualLatin?.[row.id]!==row.la)throw Error("ES_HT_DRIFT");result.groups.push({id:row.id,la:row.la,es:row.esProposal,status:"HT_EDITORIAL_ONLY",runtimeAllowed:false})}result.held.push("FULL_HT_CANON_ASSEMBLY_HELD");return result;
 }
 if(rite!=="ORDINARY")throw Error("ES_UNSUPPORTED_RITE");
 const k=window?.k??"common",v=ledger.variants.find(x=>x.k===k);
 if(!v||!v.latinMatch||v.runtimeAllowed!==false||contextualLatin?.communicantes!==v.nativeLA)throw Error("ES_COMMUNICANTES_DRIFT");
 if(window&&window.hanc!==["pasc","pent"].includes(k))throw Error("ES_HANC_CONTEXT");
 if(window&&k==="common")throw Error("ES_WINDOW_INVALID");
 const c=ledger.continuation,h=ledger.hanc;
 if(!c.latinMatch||!h.baseMatch||c.runtimeAllowed!==false||h.runtimeAllowed!==false||contextualLatin.continuation?.join("\n")!==c.la.join("\n"))throw Error("ES_CANON_CONTINUATION_DRIFT");
 const expected=window?.hanc?h.baseLA.replace("famíliæ tuæ, ","famíliæ tuæ, "+h.insertLA+" "):h.baseLA;
 if(contextualLatin.hanc!==expected||contextualLatin.hancEnd!==h.endLA)throw Error("ES_HANC_DRIFT");
 // Native seasonal record is day-form only. Remove older witness's inline night instructions.
 const es=v.esProposal.replace(/\s*\([^)]*\)/g,"");
 result.groups.push({id:"COMMUNICANTES",la:v.nativeLA,es,status:"EDITORIAL_ONLY",runtimeAllowed:false},{id:"COMMUNICANTES_CONTINUATION",la:c.la.join("\n"),es:c.esProposal,status:"GROUP_REVIEW_ONLY",runtimeAllowed:false});
 // Explicit Spanish syntactic integration, not interpolation at an arbitrary point.
 const hancES=window?.hanc?h.baseES.replace("toda tu familia:","toda tu familia, "+h.insertionES.replace(/,$/,"")+":"):h.baseES;
 result.groups.push({id:"HANC_IGITUR",la:expected,es:hancES,status:"EDITORIAL_ONLY",runtimeAllowed:false},{id:"HANC_CONCLUSION",la:h.endLA,es:h.endES,status:"EDITORIAL_ONLY",runtimeAllowed:false});
 result.held.push("CONSECRATION_PUBLICATION_HELD");return result;
}
