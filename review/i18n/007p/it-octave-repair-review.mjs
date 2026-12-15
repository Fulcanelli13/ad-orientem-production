// 007P review-only, 1962 universal calendar, exact retained dates/formularies.
const clone=x=>JSON.parse(JSON.stringify(x));
const check=(x,m)=>{if(!x)throw Error(m)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const replace=(s,a,b)=>{check(typeof s==="string"&&s.split(a).length===2,"ANCHOR:"+a);return s.replace(a,()=>b)};
const owners={
 "sancti:12-26:2:r":["2026-12-26","Sancti/12-26","Sancti/12-26c",[2,1,1],true],
 "tempora:Nat1-0:2:w":["2026-12-27","Tempora/Nat1-0","Sancti/12-27",[2,2,2],true],
 "sancti:12-28:2:r":["2026-12-28","Sancti/12-28","Sancti/12-28c",[1,1,1],false]
};
const fields={INTROIT:"introit",COLLECT_SET:"collects",EPISTLE_OR_LESSON:"epistle",GRADUAL:"gradual",GOSPEL:"gospel",OFFERTORY:"offertory",SECRET_SET:"secrets",COMMUNION:"communion",POSTCOMMUNION_SET:"postcommunions",PREFACE:"preface"};
const groups=[["COLLECT_SET","collects","collect","Oratio"],["SECRET_SET","secrets","secret","Secreta"],["POSTCOMMUNION_SET","postcommunions","postcommunion","Postcommunio"]];
const ending="Che vive e regna con te nell’unità dello Spirito Santo, Dio, per tutti i secoli dei secoli. Amen.";
const heading=/^\*?Pro Octava Nativitatis\.?\*?$/i;
const translationHeading=/^(?:For (?:the )?Octave of the Nativity\.?|Pro Octava Nativitatis\.?)$/i;
function removeHeading(text,pattern){const lines=text.split("\n");if(pattern.test(lines[0]))lines.shift();return lines.join("\n")}
export function prepareOctaveReview(resolution,review,pkg,canon,context){
 check(context?.preview===true&&context.production===false&&context.language==="it","REVIEW_ONLY");
 const form=context.form;check(["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(form),"MASS_FORM");
 check(typeof context.conventual==="boolean","EXPLICIT_CONVENTUAL_STATUS");
 const id=resolution?.day?.main?.id,o=owners[id],d=resolution?.proper?.data;
 check(o&&d&&resolution.date===o[0]&&resolution.proper.status==="ready"&&resolution.diagnostic.errors.length===0&&d.sourcePath===o[1]&&d.formularyIndex===0&&d.riteProfile==="ordinary_mass","OWNER");
 check(review?.productionApproved===false&&review.readerLaunchAllowed===false&&review.id===id&&review.date===o[0]&&review.sourcePath===o[1]&&review.rows.length===10&&new Set(review.rows.map(s=>s.slot)).size===10&&review.commemoration.length===3,"REVIEW_OWNER");
 check(d.showGloria===o[4]&&d.hasGloria===o[4]&&d.showCredo===true&&d.calendarCommemorations.length===1&&d.calendarCommemorations[0].path===o[2]&&eq(groups.map(([,k])=>d[k].length),o[3]),"SOURCE_FLAGS");
 const p=clone(d),changes=[],sunday=id==="tempora:Nat1-0:2:w",stephen=id==="sancti:12-26:2:r";
 for(const row of review.rows){
  const k=fields[row.slot],original=p[k],base=Array.isArray(original)?original[0]:original;
  check(k&&base&&(base.lat??base.la)===row.latin,"LATIN_SLOT:"+row.slot);
  let it=row.it,lat=base.lat??base.la;
  if(stephen&&row.slot==="COLLECT_SET"){
   check(row.status==="LATIN_DIFFERENCE"&&lat.includes("ejus inventiónem celebrámus"),"STEPHEN_VARIANT");
   const w=pkg.formularies.find(f=>f.id===id).sections.find(s=>s.key==="Oratio");
   check(w.source.blob==="c8dceecb4a4fcb95c3bd6852788d11e250bf4810"&&eq(w.latinLines,[row.expected[0]])&&eq(w.directives,["$Qui tecum"]),"STEPHEN_WITNESS");
   lat=replace(lat,"ejus inventiónem celebrámus","ejus natalícia celebrámus");
   lat=replace(lat,"Jesum Christum, Fílium","Jesum Christum Fílium");
   check(lat===row.expected.join("\n"),"STEPHEN_REPAIR");
   it=w.it.join("\n")+"\n"+ending;changes.push("STEPHEN_NATALICIA");
  }else if(sunday&&row.slot==="GRADUAL"){
   const w=pkg.formularies.find(f=>f.id===id).sections.find(s=>s.key==="Graduale");
   check(row.status==="LATIN_DIFFERENCE"&&eq(w.latinLines,row.expected)&&eq(row.expectedReferences,row.actualReferences),"GRADUAL_WITNESS");
   const normalized=replace(replace(lat,"præ filiis hóminum","præ fíliis hóminum"),"diffúsa est gratia","diffúsa est grátia");
   const refs=w.referenceLines.map(x=>x.slice(1).trim());
   const body=normalized.split("\n").filter(x=>!refs.includes(x)).map(x=>x.replace(/^℣\.\s*/,"V. "));
   check(eq(body,w.latinLines),"GRADUAL_ACCENTS_ONLY");
   // Preserve actual Latin orthography; differences are accents, not wording.
   it=w.it.join("\n");changes.push("GRADUAL_ACCENT_EQUIVALENCE");
  }else check(row.status==="LATIN_MATCH_EDITORIAL_DRAFT","UNMATCHED:"+row.slot);
  check(typeof it==="string"&&it.trim(),"ITALIAN_SLOT");
  const next={...base,it:row.slot==="PREFACE"?"Natività del Signore\n℣. "+it:it};
  if(row.slot!=="PREFACE")next.lat=lat;
  p[k]=Array.isArray(original)?[next,...original.slice(1)]:next;
 }
 check(p.preGospelChants.length===1&&p.preGospelChants[0].text.lat===p.gradual.lat&&!p.sequence?.lat,"CHANT_OWNER");
 p.preGospelChants=[{...p.preGospelChants[0],text:{...p.gradual}}];
 const include=!sunday||form==="LOW"||context.conventual===true;
 const originalCommemorations=clone(p.calendarCommemorations);
 for(const [slot,k,alias,key] of groups){
  const w=review.commemoration.find(x=>x.slot===slot);
  check(w&&w.it,"COMM_WITNESS");
  if(sunday){
   check(w.owner==="sancti:12-27:2:w"&&w.status==="LATIN_MATCH_EDITORIAL_DRAFT"&&p[k][1].lat===w.latin,"JOHN_SOURCE");
   p[k]=include?[p[k][0],{...p[k][1],it:w.it,commemorationId:w.owner}]:[p[k][0]];
  }else{
   const s=p.specialSections.find(x=>x.id==="Commemoratio "+key);
   check(w.owner==="NATIVITY_OCTAVE"&&w.status==="SPECIAL_SECTION_MATCH_EDITORIAL_DRAFT"&&s?.text?.lat===w.latin,"OCTAVE_SOURCE");
   check(heading.test(s.text.lat.split("\n")[0]),"OCTAVE_LABEL");
   const next={lat:removeHeading(s.text.lat,heading),en:removeHeading(s.text.en,translationHeading),fr:removeHeading(s.text.fr,translationHeading),it:replace(w.it,"Per l’Ottava della Natività\n",""),commemorationId:o[2],sourcePath:o[2]};
   check(Object.values(next).every(x=>typeof x==="string"&&x.trim()),"OCTAVE_LANGUAGES");
   if(stephen&&k==="collects")check(p[k][1].lat.startsWith("Omnípotens sempitérne Deus, qui primítias"),"ORATIO1");
   p[k]=[p[k][0],next];
  }
  p[alias]=p[k][0];
 }
 p.calendarCommemorations=include?originalCommemorations:[];
 if(!o[4]){p.showGloria=true;p.hasGloria=true;changes.push("HOLY_INNOCENTS_GLORIA")}
 check(canon.productionApproved===false&&canon.unchangedClosingCue==="AO.SM.C0160"&&canon.variants.map(x=>x.cueId).join(",")==="AO.SM.C0157,AO.SM.C0158,AO.SM.C0159"&&canon.variants[0].selectedLatin.includes("diem sacratíssimum"),"CANON_WITNESS");
 p.principalCelebrationId=id;p.selectedMassDate=o[0];
 return {proper:p,canonCues:clone(canon.variants),variant:"DAY",commemorationDecision:{include,classification:sunday?"ORDINARY":"PRIVILEGED",originalCommemorations,form,conventual:context.conventual,rubrics:[108,109,111]},changes,productionApproved:false,readerLaunchAllowed:false};
}
