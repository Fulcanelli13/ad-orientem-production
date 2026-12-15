// Review projection of already selected principal formularies; not a day resolver.
const norm=s=>s.trim().replace(/^(?:v|V|℣)\.\s*/u,"").replace(/\+\+/g,"✠").replace(/\s+/g," ");
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const doxLa="Glória Patri, et Fílio, et Spirítui Sancto. Sicut erat in princípio, et nunc, et semper, et in sǽcula sæculórum. Amen.";
const doxIt="Gloria al Padre, e al Figlio, e allo Spirito Santo. Come era in principio, ora e sempre, e nei secoli dei secoli. Amen.";
const end={
"$Qui vivis":["Qui vivis et regnas cum Deo Patre in unitáte Spíritus Sancti, Deus, per ómnia sǽcula sæculórum. Amen.","Tu che vivi e regni con Dio Padre nell’unità dello Spirito Santo, Dio, per tutti i secoli dei secoli. Amen."],
"$Qui tecum":["Qui tecum vivit et regnat in unitáte Spíritus Sancti, Deus, per ómnia sǽcula sæculórum. Amen.","Che vive e regna con te nell’unità dello Spirito Santo, Dio, per tutti i secoli dei secoli. Amen."],
"$Per Dominum":["Per Dóminum nostrum Iesum Christum, Fílium tuum: Qui tecum vivit et regnat in unitáte Spíritus Sancti, Deus, per ómnia sǽcula sæculórum. Amen.","Per nostro Signore Gesù Cristo, tuo Figlio, che vive e regna con te nell’unità dello Spirito Santo, Dio, per tutti i secoli dei secoli. Amen."],
"$Per eundem":["Per eúndem Dóminum nostrum Iesum Christum, Fílium tuum: Qui tecum vivit et regnat in unitáte Spíritus Sancti, Deus, per ómnia sǽcula sæculórum. Amen.","Per il medesimo nostro Signore Gesù Cristo, tuo Figlio, che vive e regna con te nell’unità dello Spirito Santo, Dio, per tutti i secoli dei secoli. Amen."]};
const fields=[["INTROIT","introit","Introitus"],["COLLECT_SET","collects","Oratio"],["EPISTLE_OR_LESSON","epistle","Lectio"],["GRADUAL","gradual","Graduale"],["GOSPEL","gospel","Evangelium"],["OFFERTORY","offertory","Offertorium"],["SECRET_SET","secrets","Secreta"],["COMMUNION","communion","Communio"],["POSTCOMMUNION_SET","postcommunions","Postcommunio"]];

export function collateEpiphanyPreLent(batch,pkg,snapshot,christmas){
 const match=(s,raw)=>{
  if(!s||typeof raw!=="string")return {status:"MISSING"};
  const expected=s.latinLines.slice(),it=s.it.slice();
  if(s.directives.includes("&Gloria")){expected.splice(2,0,doxLa);it.splice(2,0,doxIt)}
  for(const directive of s.directives.filter(x=>x!=="&Gloria").map(x=>x==="$Per eumdem"?"$Per eundem":x.replace(/\.$/,""))){if(!end[directive])return {status:"UNKNOWN_DIRECTIVE",directive};expected.push(end[directive][0]);it.push(end[directive][1])}
  const ref=s.referenceLines.map(x=>x.slice(1).trim()),actual=raw.split("\n").map(x=>x.trim()).filter(Boolean);
  const refs=actual.filter(x=>ref.includes(x)),body=actual.filter(x=>!ref.includes(x));
  const ok=eq(body.map(norm),expected.map(norm))&&eq(refs,ref);
  return {status:ok?"LATIN_MATCH_EDITORIAL_DRAFT":"LATIN_DIFFERENCE",latin:raw,...(ok?{it:it.join("\n")}:{expected,actual:body,expectedReferences:ref,actualReferences:refs}),source:s.redirect??s.source};
 };


 const dates=[],epi=snapshot.drafts.preface,tri=christmas.days.find(d=>d.principalId==="tempora:Adv4-0:1:v").slots.find(x=>x.slot==="PREFACE");
 const owners={"2027-01-10":["tempora:Epi1-0:2:w","Tempora/Epi1-0",true],"2027-01-13":["sancti:01-13:2:w","Sancti/01-13",true],"2027-01-17":["tempora:Epi2-0:2:g","Tempora/Epi2-0",true],"2027-01-24":["tempora:Quadp1-0:2:v","Tempora/Quadp1-0",false],"2027-01-31":["tempora:Quadp2-0:2:v","Tempora/Quadp2-0",false],"2027-02-07":["tempora:Quadp3-0:2:v","Tempora/Quadp3-0",false]};
 for(const r of batch.raw){
 const o=owners[r.date],d=r.proper.data,id=r.day.main.id;
 if(!o||r.proper.status!=="ready"||r.diagnostic.errors.length||id!==o[0]||d.sourcePath!==o[1]||d.showGloria!==o[2]||!d.showCredo||d.calendarCommemorations.length)throw Error("OWNER");
 const f=pkg.formularies.find(x=>x.id===id);
 const slots=fields.map(([slot,k,key])=>{const raw=(Array.isArray(d[k])?d[k][0]:d[k]).lat;
 const s=f?.sections.find(x=>x.key===key);
 if(!s)return {slot,latin:raw,status:"NEW_EDITORIAL_DRAFT_REQUIRED"};
 return {slot,...match(s,raw)};
 });
 const lat=d.preface.la??d.preface.lat,w=r.date<="2027-01-13"?epi:tri;
 slots.push({slot:"PREFACE",latin:lat,status:lat===w.latin?"EXACT_REUSED_DRAFT":"PREFACE_DIFFERENCE",...(lat===w.latin?{it:w.it}:{expected:w.latin})});
 const tract=d.gradual.lat.includes("\n_\nTractus\n");
 dates.push({date:r.date,id,sourcePath:d.sourcePath,flags:[d.showGloria,d.showCredo],slots,tract:{combinedSource:tract,sourceChantKinds:d.preGospelChants.map(x=>x.kind),separateProjectionRequired:tract},canonOwner:"ORDINARY",productionApproved:false,readerLaunchAllowed:false});
 }
 return dates;
}
