/* Adapter for existing review-only navigation model; does not activate or render any text. */
export function selectPassionLedger(id,john,synoptic){
 if(john.productionApproved!==false||synoptic.productionApproved!==false||john.schema!=="AO_PL_JOHN_PASSION_REVIEW_V1"||synoptic.schema!=="AO_PL_SYNOPTIC_PASSION_BOUNDARIES_V1")throw Error("Review-only source ledgers required");
 if(!["MT","MK","LK","JN"].includes(id))throw Error("Unknown Passion");
 if(id==="JN")return john;
 const r=synoptic.records.filter(x=>x.id===id);
 if(r.length!==1)throw Error("Missing or duplicate Passion");
 const t=r[0].turns;
 if(!t.every(x=>x.id.startsWith(id+"-")&&["C","J","S","PAUSE"].includes(x.role)&&Array.isArray(x.la)&&Array.isArray(x.pl)))throw Error("Invalid turn");
 // Compatibility envelope for the existing isolated review model, not a John-source claim.
 return {schema:"AO_PL_JOHN_PASSION_REVIEW_V1",productionApproved:false,rightsStatus:synoptic.rightsStatus,passionId:id,sourceSchema:synoptic.schema,turns:t};
}
