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

export function collateOctave(batch,packageV3,christmas){
 const checks=[],dates=[];
 const match=(s,raw)=>{
  if(!s||typeof raw!=="string")return {status:"MISSING"};
  const expected=s.latinLines.slice(),it=s.it.slice();
  if(s.directives.includes("&Gloria")){expected.splice(2,0,doxLa);it.splice(2,0,doxIt)}
  for(const directive of s.directives.filter(x=>x!=="&Gloria")){if(!end[directive])return {status:"UNKNOWN_DIRECTIVE",directive};expected.push(end[directive][0]);it.push(end[directive][1])}
  const ref=s.referenceLines.map(x=>x.slice(1).trim()),actual=raw.split("\n").map(x=>x.trim()).filter(Boolean);
  const refs=actual.filter(x=>ref.includes(x)),body=actual.filter(x=>!ref.includes(x));
  const ok=eq(body.map(norm),expected.map(norm))&&eq(refs,ref);
  return {status:ok?"LATIN_MATCH_EDITORIAL_DRAFT":"LATIN_DIFFERENCE",latin:raw,...(ok?{it:it.join("\n")}:{expected,actual:body,expectedReferences:ref,actualReferences:refs}),source:s.redirect??s.source};
 };
 const nat=christmas.days.find(d=>d.principalId==="sancti:12-25m3:1:w"),prayers=nat.slots.filter(x=>["COLLECT_SET","SECRET_SET","POSTCOMMUNION_SET"].includes(x.slot));
 const pf=nat.slots.find(x=>x.slot==="PREFACE");
 const groups=[["COLLECT_SET","collects","Oratio"],["SECRET_SET","secrets","Secreta"],["POSTCOMMUNION_SET","postcommunions","Postcommunio"]];
 for(const r of batch.raw){
  const id=r.day.main.id,d=r.proper.data,form=packageV3.formularies.find(x=>x.id===id);
  if(r.proper.status!=="ready"||!form||d.sourcePath+".txt"!==form.path)throw Error("OWNER");
  const rows=fields.map(([slot,field,key])=>({slot,...match(form.sections.find(x=>x.key===key),Array.isArray(d[field])?d[field][0]?.lat:d[field]?.lat)}));
  const lat=d.preface.lat??d.preface.la;
  rows.push({slot:"PREFACE",status:lat===pf.latin?"LATIN_MATCH_EDITORIAL_DRAFT":"LATIN_DIFFERENCE",latin:lat,...(lat===pf.latin?{it:pf.it}:{expected:pf.latin})});
  const commemoration=[];
  const isSunday=id==="tempora:Nat1-0:2:w";
  for(const [slot,field,key] of groups){
   if(isSunday){
    const owner=packageV3.formularies.find(x=>x.id==="sancti:12-27:2:w");
    commemoration.push({slot,owner:owner.id,...match(owner.sections.find(x=>x.key===key),d[field][1]?.lat)});
   }else{
    const special=d.specialSections.find(x=>x.id==="Commemoratio "+key),witness=prayers.find(x=>x.slot===slot);
    const body=special?.text?.lat?.split("\n").slice(1).join("\n");
    const ok=body===witness.latin;
    commemoration.push({slot,owner:"NATIVITY_OCTAVE",status:ok?"SPECIAL_SECTION_MATCH_EDITORIAL_DRAFT":"LATIN_DIFFERENCE",latin:special?.text?.lat, ...(ok?{it:"Per l’Ottava della Natività\n"+witness.it}:{expected:witness.latin}),presentInActualGroup:d[field].some(x=>x.lat===special?.text?.lat||x.lat===body)});
   }
  }
  dates.push({date:r.date,id,sourcePath:d.sourcePath,gloria:d.showGloria,credo:d.showCredo,counts:groups.map(([s,k])=>d[k].length),rows,commemoration,productionApproved:false,readerLaunchAllowed:false});
 }
 return dates;
}
