// Review only: selected Christmas formularies. No release or reader launch.
const clone=x=>JSON.parse(JSON.stringify(x));
const require=(x,m)=>{if(!x)throw Error(m)};
const exact=(s,a,b)=>{require(typeof s==="string"&&s.split(a).length===2,"ANCHOR:"+a);return s.replace(a,()=>b)};
const owners={
 "tempora:Adv4-0:1:v":["2026-12-20","Tempora/Adv4-0",0,"Trinitate",false,true],
 "sancti:12-24:1:v":["2026-12-24","Sancti/12-24",0,"Communis",false,false],
 "sancti:12-25m1:1:w":["2026-12-25","Sancti/12-25m1",0,"Nat",true,true],
 "sancti:12-25m2:1:w":["2026-12-25","Sancti/12-25m2",1,"Nat",true,true],
 "sancti:12-25m3:1:w":["2026-12-25","Sancti/12-25m3",2,"Nat",true,true]};
const fields={INTROIT:"introit",COLLECT_SET:"collects",EPISTLE_OR_LESSON:"epistle",GRADUAL:"gradual",GOSPEL:"gospel",OFFERTORY:"offertory",SECRET_SET:"secrets",PREFACE:"preface",COMMUNION:"communion",POSTCOMMUNION_SET:"postcommunions"};
const groups=[["collects","collect","Commemoratio Oratio"],["secrets","secret","Commemoratio Secreta"],["postcommunions","postcommunion","Commemoratio Postcommunio"]];
const names={Trinitate:"Santissima Trinità",Communis:"Prefazio comune",Nat:"Natività del Signore"};
const preview=c=>require(c?.preview===true&&c.language==="it"&&c.production===false,"REVIEW_ONLY");
export function selectCanonCues(w,variant,id,c){
 preview(c);require(w?.productionApproved===false&&w.unchangedClosingCue==="AO.SM.C0160"&&w.variants?.map(v=>v.cueId).join(",")==="AO.SM.C0157,AO.SM.C0158,AO.SM.C0159","CANON_WITNESS");
 require((variant==="NIGHT"&&id==="sancti:12-25m1:1:w")||(variant==="DAY"&&w.candidateIdentities.includes(id)),"CANON_OWNER");
 const rows=clone(w.variants);
 if(variant==="NIGHT"){rows[0].selectedLatin=exact(rows[0].selectedLatin,"diem sacratíssimum celebrántes, quo","noctem sacratíssimam celebrántes, qua");rows[0].selectedItalian=exact(rows[0].selectedItalian,"il giorno santissimo in cui","la notte santissima in cui");}
 return rows;
}
export function prepareChristmasReview(r,day,dawn,canon,c){
 preview(c);
 const id=r?.day?.main?.id,o=owners[id],d=r?.proper?.data;
 require(o&&d&&r.date===o[0]&&r.proper.status==="ready"&&r.diagnostic?.errors?.length===0,"RESOLUTION");
 require(day?.productionApproved===false&&day.readerLaunchAllowed===false&&day.principalId===id&&day.date===o[0]&&day.formularyIndex===o[2]&&day.path===o[1]&&day.gloria===o[4]&&day.credo===o[5],"REVIEW_OWNER");
 require(d.sourcePath===o[1]&&d.formularyIndex===o[2]&&d.showGloria===o[4]&&d.showCredo===o[5]&&d.riteProfile==="ordinary_mass"&&d.calendarCommemorations?.length===0&&d.preparatoryLessons?.length===0,"PROPER_OWNER");
 require(day.slots.length===10&&new Set(day.slots.map(s=>s.slot)).size===10,"SLOT_SET");
 const p=clone(d),changes=[];
 for(const s of day.slots){
  const k=fields[s.slot],old=p[k],row=Array.isArray(old)?old[0]:old;
  require(k&&row&&(!Array.isArray(old)||old.length===1)&&(row.lat??row.la)===s.latin&&typeof s.it==="string"&&s.it.trim(),"SLOT:"+s.slot);
  if(s.slot==="PREFACE")require(s.key===o[3],"PREFACE_OWNER");
  const next={...row,it:s.slot==="PREFACE"?names[o[3]]+"\n℣. "+s.it:s.it};p[k]=Array.isArray(old)?[next]:next;
 }
 require(p.preGospelChants?.length===1&&p.preGospelChants[0].text.lat===p.gradual.lat&&!p.sequence?.lat,"CHANT_OWNER");
 p.preGospelChants=[{...p.preGospelChants[0],text:{...p.gradual}}];
 if(id==="sancti:12-25m2:1:w"){
  require(dawn?.productionApproved===false&&dawn.id===id&&dawn.selectedIndex===1&&dawn.rows?.length===3,"DAWN_WITNESS");
  for(const [plural,singular,key] of groups){
   const row=dawn.rows.find(r=>r.key===key),special=p.specialSections.filter(s=>s.id===key);
   require(row&&special.length===1&&special[0].text.lat===row.actualLatin&&special[0].text.en===row.actualEnglish&&special[0].text.fr===row.actualFrench&&p[plural].length===1,"DAWN_SOURCE:"+key);
   const fixed={...special[0].text,lat:row.expectedLatin,it:row.it,sourcePath:row.source.path,commemorationId:"st-anastasia"};
   require(!/N\. et N\./.test(fixed.lat)&&fixed.it&&fixed.en&&fixed.fr,"DAWN_TEXT");
   special[0].text={...fixed};p[plural].push(fixed);changes.push(key);
  }
 }
 for(const [plural,singular] of groups)p[singular]=p[plural][0];
 let gospelGesture=null;
 if(id==="sancti:12-25m3:1:w"){
  p.epistle.lat=exact(p.epistle.lat,"substántia? ejus","substántiæ ejus");changes.push("HEBREWS_1_3");
  require(p.sourceRules.split("\n").includes("(rubrica 1960) no Ultima Evangelium"),"LAST_GOSPEL_RULE");
  require(p.gospel.lat.split("(Hic genuflectitur) Et Verbum caro factum est").length===2&&p.gospel.it.split("E il Verbo si è fatto carne,").length===2,"INCARNATION_ANCHOR");
  gospelGesture={slot:"GOSPEL",scripture:"John 1:14",latin:"Et Verbum caro factum est",it:"E il Verbo si è fatto carne,",action:"GENUFLECT",resumeAt:"et habitávit in nobis",status:"ANCHOR_VERIFIED_NOT_MOUNTED"};
 }
 const variant=o[3]==="Nat"?(o[2]===0?"NIGHT":"DAY"):null;
 p.principalCelebrationId=id;p.selectedMassDate=o[0];
 return {proper:p,canonCues:variant?selectCanonCues(canon,variant,id,c):[],variant,gospelGesture,changes,normalLastGospel:id!=="sancti:12-25m3:1:w",productionApproved:false,readerLaunchAllowed:false};
}
export function patchChristmasPlan(source,blob){
 require(blob==="e9e7597b8271b024996df5d4be80d3aac5138719"&&!source.includes("const christmasProper ="),"DONOR_PIN_OR_ALREADY_PATCHED");
 const anchor="  state.objectiveContext = resolvedObjectiveContext(resolvedMass, state);";
 return exact(source,anchor,`  const christmasProper = properData(resolvedMass.proper);
  if (resolvedMass.date.slice(5)==="12-25" &&
      christmasProper?.sourcePath==="Sancti/12-25m3" &&
      christmasProper.formularyIndex===2 &&
      String(christmasProper.sourceRules??"").split("\\n").includes("(rubrica 1960) no Ultima Evangelium")) {
    state.normalLastGospel = false;
  }
`+anchor);
}
