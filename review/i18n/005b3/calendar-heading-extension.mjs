// AO-I18N-005B3: strict heading extension and explicitly editorial display candidates.
// This module must not select formularies, change rank/colour, or return canonical prayer text.
export function strictHeading(section){
 if(typeof section!=="string")return {status:"INVALID_BLOB",heading:null};
 const lines=section.replace(/^\uFEFF/,"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const headers=lines.filter(x=>/^\[Officium\](?:\s+.*)?$/.test(x));
 if(headers.length!==1||headers[0]!=="[Officium]")return {status:headers.length?"CONDITIONAL_OR_MULTIPLE_OFFICIUM":"NO_OFFICIUM",heading:null};
 if(lines.length!==2||lines[0]!=="[Officium]")return {status:"COMPLEX_OFFICIUM",heading:null};
 const heading=lines[1];
 if(heading.length>350||/^[@!#$&]/.test(heading)||/[<>\x00-\x1f]/.test(heading))return {status:"HELD_DIRECTIVE_OR_MARKUP",heading:null};
 return {status:"HEADING_CANDIDATE",heading};
}
// Source-name mismatches independently observed against the integrated 005B donor.
export const REVIEW_HOLDS=Object.freeze({
 "Sancti/12-29.txt":"Latin heading in Spanish tree; not a Spanish translation",
 "Sancti/01-01.txt":"Source Circumcision title differs from canonical Octave Day of Christmas display title",
 "Sancti/01-05.txt":"Source Vigil of Epiphany title does not establish the secondary 1962 commemoration identity"
});
// These are editorial labels, not source-recovered translations. Exact English label match
// required even for repeated IDs; generic feria's actual colour is supplied by the existing day.
export const EDITORIAL=Object.freeze([
 [":feria:4:w","Feria","Feria",4,null],
 [":feria:4:w","Feria after the Fifth Sunday of Easter","Feria después del V Domingo de Pascua",4,null],
 ["tempora:Nat1-1:2:w","Feria in the Octave of Christmas","Feria dentro de la octava de Navidad",2,"w"],
 ["commune:C10b:4:w","II Mass of the B. V. M. – Vultum Tuum","II Misa de la Santísima Virgen María – Vultum Tuum",4,"w"],
 ["commune:C10c:4:w","III Mass of the B. V. M. – Salve, Sancta Parens","III Misa de la Santísima Virgen María – Salve, Sancta Parens",4,"w"],
 ["commune:C10Pasc:4:w","IV Mass of the B. V. M. – Salve, Sancta Parens","IV Misa de la Santísima Virgen María – Salve, Sancta Parens",4,"w"],
 ["commune:C10t:4:w","V Mass of the B. V. M. – Salve, Sancta Parens","V Misa de la Santísima Virgen María – Salve, Sancta Parens",4,"w"]
].map(Object.freeze));
export function editorialLabel(id,display,{preview=false}={}){
 if(preview!==true||!Array.isArray(display))return null;
 const r=EDITORIAL.find(x=>x[0]===id&&x[1]===display[0]&&x[3]===display[1]&&(x[4]===null||x[4]===display[2]));
 if(!r)return null;
 return Object.freeze({id,text:r[2],language:"es",status:"PROVISIONAL_EDITORIAL",source:"005B donor display label / 003 terminology; not a liturgical text witness"});
}
export function extendLedger(prior,witnesses){
 if(prior?.locale!=="es"||prior.productionApproved!==false||!Array.isArray(prior.identities)||!Array.isArray(prior.dates)||!Array.isArray(witnesses))throw Error("INVALID_LEDGER");
 const byPath=new Map();
 for(const x of prior.identities)if(x[2]){if(byPath.has(x[1]))throw Error("AMBIGUOUS_PATH");byPath.set(x[1],x);}
 const seen=new Set(),updates=new Map();
 for(const w of witnesses){
  const a=byPath.get(w.path);
  if(!a||a[2]!==w.blobSha||seen.has(w.path)||a[3]!=="PATH_PRESENT_NOT_READ")throw Error("WITNESS_MISMATCH");
  seen.add(w.path);
  const h=strictHeading(w.content);
  if(Object.hasOwn(REVIEW_HOLDS,w.path))updates.set(w.path,{status:"IDENTITY_OR_LANGUAGE_REVIEW",heading:null,observedHeading:h.heading,reason:REVIEW_HOLDS[w.path]});
  else updates.set(w.path,h);
 }
 const identities=prior.identities.map(a=>{const u=updates.get(a[1]);return u?[a[0],a[1],a[2],u.status,u.heading]:[...a]});
 const ready=i=>identities[i]?.[3]==="HEADING_CANDIDATE";
 const dates=prior.dates.map(x=>[x[0],[...x[1]],[...x[2]],x[3],x[4],x[1].every(ready),[...x[1],...x[2]].every(ready)]);
 const counts={};for(const a of identities)counts[a[3]]=(counts[a[3]]??0)+1;
 return {...prior,identities,dates,summary:{...prior.summary,uniqueWitnesses:prior.summary.uniqueWitnesses+witnesses.length,identityStatus:counts,primaryHeadingsRead:dates.filter(x=>x[5]).length,allHeadingsRead:dates.filter(x=>x[6]).length},extensionReview:[...updates].filter(([,u])=>u.status!=="HEADING_CANDIDATE").map(([path,u])=>({path,...u})),productionApproved:false};
}
