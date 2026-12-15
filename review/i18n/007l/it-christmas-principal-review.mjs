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
const owners=Object.freeze({
"tempora:Adv4-0:1:v":{date:"2026-12-20",index:0,path:"Tempora/Adv4-0",preface:"Trinitate",gloria:false,credo:true},
"sancti:12-24:1:v":{date:"2026-12-24",index:0,path:"Sancti/12-24",preface:"Communis",gloria:false,credo:false},
"sancti:12-25m1:1:w":{date:"2026-12-25",index:0,path:"Sancti/12-25m1",preface:"Nat",gloria:true,credo:true},
"sancti:12-25m2:1:w":{date:"2026-12-25",index:1,path:"Sancti/12-25m2",preface:"Nat",gloria:true,credo:true},
"sancti:12-25m3:1:w":{date:"2026-12-25",index:2,path:"Sancti/12-25m3",preface:"Nat",gloria:true,credo:true}
});
export function projectChristmasPrincipalReview(resolution,properPackage,prefaces,context){
 if(context?.preview!==true||context.language!=="it"||context.production!==false||properPackage?.productionApproved!==false||prefaces?.productionApproved!==false)return null;
 const id=resolution?.day?.main?.id,o=owners[id],d=resolution?.proper?.data;
 if(!o||resolution.date!==o.date||resolution.proper.status!=="ready"||resolution.diagnostic?.errors?.length!==0||!d||d.sourcePath!==o.path||d.formularyIndex!==o.index||d.showGloria!==o.gloria||d.showCredo!==o.credo||d.calendarCommemorations?.length!==0||d.preparatoryLessons?.length!==0||d.riteProfile!=="ordinary_mass")return null;
 const form=properPackage.formularies.find(z=>z.id===id);if(!form||form.productionApproved!==false)return null;
 const slots=[];
 for(const [slot,field,key] of fields){
  const s=form.sections.find(z=>z.key===key),values=d[field];if(!s||!Array.isArray(s.it)||!s.it.length||(Array.isArray(values)&&values.length!==1))return null;
  const value=Array.isArray(values)?values[0]:values,raw=value?.lat;if(typeof raw!=="string")return null;
  const expected=s.latinLines.slice(),it=s.it.slice();
  if(s.directives.includes("&Gloria")){expected.splice(2,0,doxLa);it.splice(2,0,doxIt)}
  for(const directive of s.directives.filter(x=>x!=="&Gloria")){if(!end[directive])return null;expected.push(end[directive][0]);it.push(end[directive][1])}
  const ref=s.referenceLines.map(x=>x.slice(1).trim()),actual=raw.split("\n").map(x=>x.trim()).filter(Boolean);
  const actualRefs=actual.filter(x=>ref.includes(x)),actualText=actual.filter(x=>!ref.includes(x));
  if(!eq(actualText.map(norm),expected.map(norm))||!eq(actualRefs,ref))return null;
  slots.push({slot,key,latin:raw,it:it.join("\n"),sourceBlob:(s.redirect??s.source).blob,sourcePath:(s.redirect??s.source).path,sourceRef:s.redirect?.ref??null,status:"RESOLVED_LATIN_MATCH_EDITORIAL_DRAFT"});
 }
 const w=prefaces.rows.find(x=>x.key===o.preface),lat=d.preface?.lat??d.preface?.la;if(!w||typeof lat!=="string"||!eq(lat.split("\n").map(norm),w.sourceLines.map(x=>norm(x.replace(/^!/,"")))))return null;
 slots.push({slot:"PREFACE",key:o.preface,latin:lat,it:w.it,sourceBlob:prefaces.source.blob,status:"RESOLVED_LATIN_MATCH_EDITORIAL_DRAFT"});
 const holds=["HISTORICAL_EDITION_EDITORIAL_AND_BROWSER_REVIEW"];
 if(id==="sancti:12-24:1:v")holds.push("COMMON_PREFACE_RUBRICAL_OWNER_REVIEW");
 if(id.startsWith("sancti:12-25"))holds.push("SEASONAL_COMMUNICANTES_CUE_COMPOSITION");
 if(id==="sancti:12-25m2:1:w")holds.push("ST_ANASTASIA_COMMEMORATION_NOT_COMPOSED","ST_ANASTASIA_LATIN_POSTCOMMUNION_WRONG_COMMON");
 if(id==="sancti:12-25m3:1:w")holds.push("HEBREWS_LATIN_SOURCE_TYPO","INCARNATION_GENUFLECTION_AND_LAST_GOSPEL_OMISSION");
 return Object.freeze({date:resolution.date,principalId:id,formularyIndex:o.index,path:o.path,gloria:o.gloria,credo:o.credo,slots:Object.freeze(slots),holds:Object.freeze(holds),productionApproved:false,readerLaunchAllowed:false});
}
