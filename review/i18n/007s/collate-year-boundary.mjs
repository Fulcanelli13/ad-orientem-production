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

export function collateYearBoundary(batch,pkg,christmas){
 const match=(s,raw)=>{
  if(!s||typeof raw!=="string")return {status:"MISSING"};
  const expected=s.latinLines.slice(),it=s.it.slice();
  if(s.directives.includes("&Gloria")){expected.splice(2,0,doxLa);it.splice(2,0,doxIt)}
  for(const directive of s.directives.filter(x=>x!=="&Gloria").map(x=>x==="$Per eumdem"?"$Per eundem":x)){if(!end[directive])return {status:"UNKNOWN_DIRECTIVE",directive};expected.push(end[directive][0]);it.push(end[directive][1])}
  const ref=s.referenceLines.map(x=>x.slice(1).trim()),actual=raw.split("\n").map(x=>x.trim()).filter(Boolean);
  const refs=actual.filter(x=>ref.includes(x)),body=actual.filter(x=>!ref.includes(x));
  const ok=eq(body.map(norm),expected.map(norm))&&eq(refs,ref);
  return {status:ok?"LATIN_MATCH_EDITORIAL_DRAFT":"LATIN_DIFFERENCE",latin:raw,...(ok?{it:it.join("\n")}:{expected,actual:body,expectedReferences:ref,actualReferences:refs}),source:s.redirect??s.source};
 };

 const rows=[],nat=christmas.days.find(d=>d.principalId==="sancti:12-25m3:1:w"),dawn=christmas.days.find(d=>d.principalId==="sancti:12-25m2:1:w");
 const owners={"2026-12-29":["tempora:Nat1-1:2:w","Tempora/Nat1-1","Sancti/12-29"],"2026-12-30":["tempora:Nat1-1:2:w","Tempora/Nat1-1",null],"2026-12-31":["tempora:Nat1-1:2:w","Tempora/Nat1-1","Sancti/12-31"],"2027-01-01":["sancti:01-01:1:w","Sancti/01-01",null],"2027-01-03":["tempora:Nat2-0:2:w","Tempora/Nat2-0",null],"2027-01-06":["sancti:01-06:1:w","Sancti/01-06",null]};
 for(const r of batch.raw){
 const o=owners[r.date],d=r.proper.data,id=r.day.main.id,feria=id==="tempora:Nat1-1:2:w";
 if(!o||r.proper.status!=="ready"||r.diagnostic.errors.length||id!==o[0]||d.sourcePath!==o[1]||d.calendarCommemorations.length!==(o[2]?1:0)||(o[2]&&d.calendarCommemorations[0].prayerSourcePath!==o[2]))throw Error("OWNER");
 const form=pkg.formularies.find(x=>x.id===id);
 const slots=fields.map(([slot,k,key])=>{
 const raw=(Array.isArray(d[k])?d[k][0]:d[k]).lat;
 if(feria){const witness=(["EPISTLE_OR_LESSON","GOSPEL"].includes(slot)?dawn:nat).slots.find(x=>x.slot===slot);
 return {slot,latin:raw,status:raw===witness.latin?"EXACT_REUSED_DRAFT":"LATIN_DIFFERENCE",...(raw===witness.latin?{it:witness.it}:{expected:witness.latin}),source:witness.sourcePath};}
 return {slot,...match(form.sections.find(x=>x.key===key),raw)};
 });
 const lat=d.preface.la??d.preface.lat,pf=nat.slots.find(x=>x.slot==="PREFACE");
 slots.push({slot:"PREFACE",latin:lat,status:lat===pf.latin?"EXACT_REUSED_DRAFT":"PREFACE_DRAFT_NEEDED",...(lat===pf.latin?{it:pf.it}:{})});
 rows.push({date:r.date,id,sourcePath:d.sourcePath,flags:[d.showGloria,d.showCredo],expectedFlags:[true,true],slots,commemoration:d.calendarCommemorations.map(c=>({owner:c.prayerSourcePath,classification:"ORDINARY",groups:["collects","secrets","postcommunions"].map(k=>({key:k,latin:d[k][1]?.lat,english:d[k][1]?.en,french:d[k][1]?.fr}))})),canonOwner:feria||r.date==="2027-01-01"?"CHRISTMAS_DAY":r.date==="2027-01-06"?"EPIPHANY":"ORDINARY",productionApproved:false,readerLaunchAllowed:false});
 }
 return rows;
}
