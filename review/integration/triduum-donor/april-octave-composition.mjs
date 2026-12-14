export function prepareAprilOctave({raw,corrected,recovery,vigilVariants,assessExactRecovery,unresolvedRequests=[]}){
 const n=["2027-04-01","2027-04-02","2027-04-03"].indexOf(raw?.date)+4;
 if(n<4||n>6)throw Error("Only recovered April Octave owners");
 const date=raw.date,path="Tempora/Pasc0-"+n,principalId="tempora:Pasc0-"+n+":1:w",expected={date,path,principalId,commemorations:[]};
 for(const value of [raw,corrected]){
  const result=assessExactRecovery(value,expected,{unresolvedRequests});
  if(!result.sourceAccepted)throw Error(result.errors.join(","));
  const x=value.proper.data;
  if(x.composedSourceIntegrity?.clean!==true||!x.languageCoverage?.en?.complete||!x.languageCoverage?.fr?.complete||x.rank!=="I class"||x.canonicalColor!=="White")throw Error("Source coverage or rank mismatch");
 }
 const proper=JSON.parse(JSON.stringify(corrected.proper.data));
 for(const k of ["introit","collects","epistle","gradual","preGospelChants","sequence","gospel","offertory","secrets","communion","postcommunions"])if(JSON.stringify(raw.proper.data[k])!==JSON.stringify(proper[k]))throw Error("Unrelated source content changed "+k);
 if(!proper.hasGloria||!proper.hasCredo||!proper.preface?.la?.includes("hac potíssimum die")||!/day/i.test(proper.preface.en)||!/jour/i.test(proper.preface.fr))throw Error("Day seasonal correction required");
 const variants={...recovery.variants,"AO.SM.C0259":vigilVariants["AO.SM.C0259"],"AO.SM.C0260":vigilVariants["AO.SM.C0260"]};
 if(!Object.values(variants).every(x=>["lat","en","fr"].every(k=>x?.[k]?.trim()))||!variants["AO.SM.C0157"].lat.includes("diem sacratíssimum")||!["AO.SM.C0259","AO.SM.C0260"].every(k=>variants[k].lat.includes("allelúia, allelúia")))throw Error("Paschal variants incomplete");
 return Object.freeze({proper,variants:Object.freeze(variants),sourcePath:path,sourceDate:date,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
