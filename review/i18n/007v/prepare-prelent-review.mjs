// 007V: exact reviewed principal texts; review projection only.
const owners={"2027-01-10":"tempora:Epi1-0:2:w","2027-01-13":"sancti:01-13:2:w","2027-01-17":"tempora:Epi2-0:2:g","2027-01-24":"tempora:Quadp1-0:2:v","2027-01-31":"tempora:Quadp2-0:2:v","2027-02-07":"tempora:Quadp3-0:2:v"};
const refs={"2027-01-24":"Ps 129:1-4","2027-01-31":"Ps 59:4; 59:6","2027-02-07":"Ps 99:1-2"};
const fields={INTROIT:"introit",COLLECT_SET:"collects",EPISTLE_OR_LESSON:"epistle",GRADUAL:"gradual",GOSPEL:"gospel",OFFERTORY:"offertory",SECRET_SET:"secrets",COMMUNION:"communion",POSTCOMMUNION_SET:"postcommunions",PREFACE:"preface"};
const check=(x,m)=>{if(!x)throw Error(m)};
const clone=x=>JSON.parse(JSON.stringify(x));
const split=(s,marker)=>{check(typeof s==="string"&&s.split(marker).length===2,"EXACT_TRACT_MARKER");const [a,b]=s.split(marker);check(a.trim()&&b.trim(),"EMPTY_CHANT");return [a,b]};
export function preparePreLentReview(r,review,c){
 check(c?.preview===true&&c.production===false&&c.language==="it","REVIEW_ONLY");
 const d=r?.proper?.data,id=owners[r.date],pre=!!refs[r.date];
 check(id&&r.day.main.id===id&&r.proper.status==="ready"&&r.diagnostic.errors.length===0&&d.formularyIndex===0&&d.riteProfile==="ordinary_mass","OWNER");
 check(review.productionApproved===false&&review.readerLaunchAllowed===false&&review.date===r.date&&review.id===id&&review.sourcePath===d.sourcePath&&review.rows.length===10&&new Set(review.rows.map(x=>x.slot)).size===10,"REVIEW_OWNER");
 check(d.showGloria===!pre&&d.showCredo===true&&d.calendarCommemorations.length===0&&["collects","secrets","postcommunions"].every(k=>d[k].length===1),"FLAGS_GROUPS");
 const p=clone(d);
 for(const s of review.rows){
 const k=fields[s.slot],old=p[k],row=Array.isArray(old)?old[0]:old;
 check(k&&row&&(row.lat??row.la)===s.originalLatin&&s.it.trim(),"SLOT");
 const next={...row,it:s.it};
 if(s.slot==="PREFACE"){
 check(s.selectedLatin===s.originalLatin,"PREFACE_LAT");
 next.it=(r.date<="2027-01-13"?"Epifania del Signore":"Santissima Trinità")+"\n℣. "+s.it;
 }else if(r.date==="2027-01-24"&&s.slot==="SECRET_SET"){
 check(s.status==="CORRECTED_LATIN_NEW_EDITORIAL_DRAFT"&&s.originalLatin.startsWith("Accépta sit in conspéctu")&&s.selectedLatin.startsWith("Munéribus nostris, quǽsumus"),"SECRET_REPAIR");
 next.lat=s.selectedLatin;
 // Fresh editorial candidates translated from selected Latin; not historical witnesses.
 next.en="Receive our gifts and prayers, we beseech Thee, O Lord; cleanse us by the heavenly mysteries and mercifully hear us.\nThrough our Lord Jesus Christ, Thy Son, Who liveth and reigneth with Thee in the unity of the Holy Ghost, God, world without end. Amen.";
 next.fr="Reçois, nous t’en prions, Seigneur, nos dons et nos prières ; purifie-nous par les mystères célestes et exauce-nous avec bonté.\nPar Notre-Seigneur Jésus-Christ, ton Fils, qui vit et règne avec toi dans l’unité du Saint-Esprit, Dieu, pour tous les siècles des siècles. Ainsi soit-il.";
 }else check(s.selectedLatin===s.originalLatin,"LATIN_UNCHANGED");
 p[k]=Array.isArray(old)?[next]:next;
 }
 for(const [plural,singular] of [["collects","collect"],["secrets","secret"],["postcommunions","postcommunion"]])p[singular]=p[plural][0];
 check(d.preGospelChants.length===1&&d.preGospelChants[0].text.lat===d.gradual.lat&&!d.sequence?.lat,"SOURCE_CHANT");
 let splitWitness=null;
 if(pre){
 const originals={...p.gradual},ref=refs[r.date];
 const pairs={lat:split(originals.lat,"\n_\nTractus\n"),en:split(originals.en,"\n_\nTract\n"),fr:split(originals.fr,"\n"+ref+"\n"),it:split(originals.it,"\n_\nTratto\n")};
 pairs.fr[1]=ref+"\n"+pairs.fr[1];
 check(pairs.lat[1].startsWith(ref+"\n")&&pairs.en[1].startsWith((r.date==="2027-01-31"?"Ps 59:4,6":ref)+"\n"),"TRACT_REFERENCE");
 const parts=["GRADUAL","TRACT"].map((kind,i)=>({kind,sourceSectionId:"Graduale#"+kind,sourceRef:p.sourcePath+":Graduale#"+kind,...Object.fromEntries(Object.entries(pairs).map(([k,v])=>[k,v[i]]))}));
 const marker={lat:"\n_\nTractus\n",en:"\n_\nTract\n",fr:"\n",it:"\n_\nTratto\n"};
 for(const k of Object.keys(pairs))check(parts.map(x=>x[k]).join(marker[k])===originals[k],"ORIGINAL_RECONSTRUCTION_"+k);
 // Explicitly retain the unmodified aggregate in review evidence. Remove only the
 // presentation separator in this cloned proper; the native validator checks parity.
 p.gradual=Object.fromEntries(Object.keys(pairs).map(k=>[k,parts.map(x=>x[k]).join("\n")]));
 p.readerChantSourceProof={status:"SOURCE_VERIFIED_EXACT",sourceMode:"INTRA_SECTION_TRILINGUAL_BOUNDARY",sourcePath:p.sourcePath,sourceOrder:parts.map(x=>x.sourceSectionId),aggregateVerifiedLanguages:["la","en","fr"],parts};
 p.preGospelChants=parts.map(x=>({kind:x.kind==="TRACT"?"tractus":"graduale",text:Object.fromEntries(Object.keys(pairs).map(k=>[k,x[k]]))}));
 splitWitness={originals,markers:marker,parts,scope:"EXACT_PINNED_REVIEW_PAYLOAD; no broad source parser change"};
 }else p.preGospelChants=[{...d.preGospelChants[0],text:{...p.gradual}}];
 p.principalCelebrationId=id;p.selectedMassDate=r.date;
 return {proper:p,canonCues:[],variant:"ORDINARY",splitWitness,normalLastGospel:true,productionApproved:false,readerLaunchAllowed:false};
}
