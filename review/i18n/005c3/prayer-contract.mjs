// AO-I18N-005C3 — fixed reader slot contract; not an approval or prayer text source.
// TEXT rows may represent multiple paragraphs. V/R must remain separate. Regina's
// four antiphon lines are two paired exchanges in the existing reader.
const specs={
 "rosary.sign":["TEXT"],"rosary.credo":["TEXT","TEXT","TEXT"],"rosary.pater":["TEXT"],
 "rosary.ave":["TEXT"],"rosary.gloria":["V","R"],"rosary.fatima":["TEXT"],
 "rosary.salve":["TEXT","TEXT","TEXT","TEXT","TEXT","TEXT","TEXT","TEXT","TEXT","TEXT"],"rosary.salveVR":["V","R"],
 "angelus.announcement":["V","R"],"angelus.ecce":["V","R"],"angelus.verbum":["V","R"],
 "angelus.ave":["TEXT"],"angelus.intercession":["V","R"],"angelus.oremus":["TEXT"],"angelus.collect":["TEXT"],
 "angelus.gloria":["V","R"],"angelus.fidelium":["V","R"],"angelus.divinum":["V","R"],
 "regina.antiphon":["TEXT","TEXT","TEXT","TEXT"],"regina.gaude":["V","R"],"regina.oremus":["TEXT"],"regina.collect":["TEXT"]
};
export const SLOT_ROLES=Object.freeze(Object.fromEntries(Object.entries(specs).map(([id,roles])=>[id,Object.freeze(roles)])));
export const FORMS=Object.freeze({
 rosary:Object.freeze(Object.keys(specs).filter(k=>k.startsWith("rosary."))),
 angelus:Object.freeze(Object.keys(specs).filter(k=>k.startsWith("angelus.")&&!["angelus.gloria","angelus.fidelium","angelus.divinum"].includes(k))),
 regina:Object.freeze(Object.keys(specs).filter(k=>k.startsWith("regina."))),
 conclusion:Object.freeze(["angelus.gloria","angelus.fidelium","angelus.divinum"])
});
const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const pins=/^[a-f0-9]{40}$/;
export function validLines(id,lines){
 const roles=SLOT_ROLES[id];
 return Object.hasOwn(SLOT_ROLES,id)&&Array.isArray(lines)&&lines.length===roles.length&&lines.every((l,i)=>plain(l)&&l.role===roles[i]&&nonempty(l.text)&&!/[<>\u0000-\u001f{}$]/.test(l.text));
}
export function compileReview(base,supplement){
 if(base?.schema!=="AO_PRAYER_STAGE_WITNESS_MAP_V1"||base.productionApproved!==false||
 supplement?.schema!=="AO_PRAYER_SUPPLEMENTAL_WITNESSES_V1"||supplement.productionApproved!==false||
 !Array.isArray(base.entries)||!Array.isArray(supplement.entries))throw Error("INVALID_SOURCE_MAP");
 const index=new Map();
 for(const [list,type] of [[base.entries,"PINNED_OFFICE"],[supplement.entries,"SUPPLEMENTAL"]]){
  for(const e of list){
   if(!plain(e)||index.has(e.id)||!validLines(e.id,e.lines))throw Error("INVALID_SLOT:"+e?.id);
   if(type==="PINNED_OFFICE"&&(!plain(e.witness)||!pins.test(e.witness.blobSha)||!nonempty(e.witness.path)||!nonempty(e.witness.key)||!Number.isInteger(e.witness.startLine)||!Number.isInteger(e.witness.endLine)||e.witness.startLine<1||e.witness.endLine<e.witness.startLine||e.runtimeAllowed!==false))throw Error("INVALID_PIN:"+e.id);
   if(type==="SUPPLEMENTAL"&&(!plain(e.source)||!nonempty(e.source.url)||e.pageImageVerified!==false))throw Error("INVALID_SUPPLEMENT:"+e.id);
   // Keep source evidence and reviewer notes outside renderable packages.
   index.set(e.id,{id:e.id,roles:[...SLOT_ROLES[e.id]],sourceType:type,source:type==="PINNED_OFFICE"?e.witness:e.source,status:"HELD",runtimeAllowed:false,reason:type==="PINNED_OFFICE"?"EDITION_RIGHTS_TEXT_REVIEW":"SOURCE_VERIFICATION_RIGHTS_TEXT_REVIEW"});
  }
 }
 const slots=Object.keys(SLOT_ROLES).map(id=>index.get(id)??{id,roles:[...SLOT_ROLES[id]],sourceType:null,source:null,status:"MISSING",runtimeAllowed:false,reason:"NO_MATCHING_WITNESS"});
 return {schema:"AO_PRAYER_REVIEW_LEDGER_V1",language:"es",productionApproved:false,slots,summary:{total:slots.length,withWitness:slots.filter(s=>s.status==="HELD").length,missing:slots.filter(s=>s.status==="MISSING").length,approved:0}};
}
// Atomic form policy: optional conclusion is an additional complete group. No language
// fallback, partial release, per-row substitution, or URL-controlled approval.
export function requiredSlots(form,conclusion=false){
 if(!["rosary","angelus","regina"].includes(form)||typeof conclusion!=="boolean"||(form==="rosary"&&conclusion))return null;
 return [...FORMS[form],...(conclusion?FORMS.conclusion:[])];
}
