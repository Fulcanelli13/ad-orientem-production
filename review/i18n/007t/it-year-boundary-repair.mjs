// Exact 007S resolutions only; no production activation.
const owners={"2026-12-29":["tempora:Nat1-1:2:w","Tempora/Nat1-1","Sancti/12-29","CHRISTMAS_DAY"],"2026-12-30":["tempora:Nat1-1:2:w","Tempora/Nat1-1",null,"CHRISTMAS_DAY"],"2026-12-31":["tempora:Nat1-1:2:w","Tempora/Nat1-1","Sancti/12-31","CHRISTMAS_DAY"],"2027-01-01":["sancti:01-01:1:w","Sancti/01-01",null,"CHRISTMAS_DAY"],"2027-01-03":["tempora:Nat2-0:2:w","Tempora/Nat2-0",null,"ORDINARY"],"2027-01-06":["sancti:01-06:1:w","Sancti/01-06",null,"EPIPHANY"]};
const fields={INTROIT:"introit",COLLECT_SET:"collects",EPISTLE_OR_LESSON:"epistle",GRADUAL:"gradual",GOSPEL:"gospel",OFFERTORY:"offertory",SECRET_SET:"secrets",COMMUNION:"communion",POSTCOMMUNION_SET:"postcommunions",PREFACE:"preface"};
const groups=[["collects","collect"],["secrets","secret"],["postcommunions","postcommunion"]];
const check=(x,m)=>{if(!x)throw Error(m)};
const clone=x=>JSON.parse(JSON.stringify(x));
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const exact=(s,a,b)=>{check(typeof s==="string"&&s.split(a).length===2,"ANCHOR:"+a);return s.replace(a,()=>b)};
export function prepareYearBoundary(r,review,drafts,canon,epiphany,c){
 check(c?.preview===true&&c.production===false&&c.language==="it"&&typeof c.conventual==="boolean","REVIEW_CONTEXT");
 check(["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].includes(c.form),"FORM");
 const o=owners[r?.date],d=r?.proper?.data;
 check(o&&r.proper.status==="ready"&&r.diagnostic.errors.length===0&&r.day.main.id===o[0]&&d.sourcePath===o[1]&&d.formularyIndex===0&&d.riteProfile==="ordinary_mass","OWNER");
 check(review?.productionApproved===false&&review.readerLaunchAllowed===false&&review.date===r.date&&review.id===o[0]&&review.sourcePath===o[1]&&review.canonOwner===o[3]&&review.slots.length===10&&new Set(review.slots.map(x=>x.slot)).size===10,"COLLATION");
 check(drafts?.productionApproved===false&&drafts.readerLaunchAllowed===false&&eq([d.showGloria,d.showCredo],review.flags)&&d.showGloria===d.hasGloria&&d.showCredo===d.hasCredo,"FLAGS");
 check(d.calendarCommemorations.length===(o[2]?1:0)&&(!o[2]||d.calendarCommemorations[0].prayerSourcePath===o[2])&&groups.every(([k])=>d[k].length===(o[2]?2:1)),"PRAYER_GROUPS");
 const p=clone(d),changes=[];
 for(const s of review.slots){
 const k=fields[s.slot],old=p[k],row=Array.isArray(old)?old[0]:old;
 check(k&&row&&(row.lat??row.la)===s.latin,"SOURCE_SLOT:"+s.slot);
 let it=s.it;
 if(s.slot==="PREFACE"&&o[3]==="EPIPHANY"){check(s.status==="PREFACE_DRAFT_NEEDED"&&drafts.preface.date===r.date&&drafts.preface.key==="Epi"&&drafts.preface.latin===s.latin,"EPI_PREFACE");it=drafts.preface.it;}
 else check(["EXACT_REUSED_DRAFT","LATIN_MATCH_EDITORIAL_DRAFT"].includes(s.status),"SLOT_STATUS");
 check(typeof it==="string"&&it.trim(),"ITALIAN");
 const next={...row,it:s.slot==="PREFACE"?(o[3]==="EPIPHANY"?"Epifania del Signore":"Natività del Signore")+"\n℣. "+it:it};
 p[k]=Array.isArray(old)?[next,...old.slice(1)]:next;
 }
 check(p.preGospelChants.length===1&&p.preGospelChants[0].text.lat===p.gradual.lat&&!p.sequence?.lat,"CHANT");
 p.preGospelChants=[{...p.preGospelChants[0],text:{...p.gradual}}];
 const include=Boolean(o[2]&&(c.form==="LOW"||c.conventual));
 for(const [k,alias] of groups){
 if(o[2]){
 const w=drafts.commemorations.find(x=>x.date===r.date&&x.owner===o[2]&&x.key===k),original=p[k][1];
 check(w&&w.status==="EDITORIAL_DRAFT"&&original.lat===w.originalLatin&&w.it.trim(),"COMM");
 let row={...original,lat:w.selectedLatin,it:w.it,commemorationId:o[2],sourcePath:o[2]};
 if(o[2]==="Sancti/12-31"&&k==="collects"){
 check(row.lat===exact(original.lat," (Mártyrem tuum atque)",""),"SYLVESTER_LAT");
 row.en=exact(original.en,"Silvestrum thy (Martyr and) Sovereign Pontiff","Sylvester thy Sovereign Pontiff");
 row.fr=exact(original.fr,"Silvestrum, (votre martyr et) souverain pontife","Sylvestre, souverain pontife");
 changes.push("SYLVESTER_NON_MARTYR");
 }else check(row.lat===original.lat,"UNCHANGED_COMM_LAT");
 check(row.lat&&row.en&&row.fr&&row.it,"COMM_LANGUAGES");
 p[k]=include?[p[k][0],row]:[p[k][0]];
 }
 p[alias]=p[k][0];
 }
 if(!include)p.calendarCommemorations=[];
 if(!p.showGloria||!p.showCredo){
 const w=drafts.flagCorrections.find(x=>x.date===r.date&&x.owner===o[0]);
 check(w&&eq(w.original,[false,false])&&eq(w.expected,[true,true])&&p.sourceRules==="Prefatio=Nat","OCTAVE_RULES");
 p.showGloria=p.hasGloria=p.showCredo=p.hasCredo=true;changes.push("OCTAVE_GLORIA_CREDO");
 }
 check(p.showGloria&&p.showCredo,"FINAL_FLAGS");
 check(canon.productionApproved===false&&canon.unchangedClosingCue==="AO.SM.C0160"&&canon.variants.map(x=>x.cueId).join(",")==="AO.SM.C0157,AO.SM.C0158,AO.SM.C0159","CANON");
 let cues=o[3]==="ORDINARY"?[]:clone(canon.variants);
 if(o[3]==="EPIPHANY"){
 check(epiphany?.blob==="607d4f170d72a889c1cdf329a6c501ff8b38b380"&&epiphany.section==="C-Epi1962"&&epiphany.lines[0].trim()==="!In Epiphania Domini dicitur:","EPI_WITNESS");
 const la=epiphany.lines[1].replace(/^v\. /,"");
 const a="Communicántes, et diem sacratíssimum celebrántes, quo Unigénitus tuus, in tua tecum glória coætérnus, in veritáte carnis nostræ visibíliter corporális appáruit: sed et memóriam venerántes, in primis gloriósæ semper Vírginis Maríæ, Genetrícis ejúsdem Dei et Dómini nostri";
 check(la===a+" Jesu Christi: sed et beáti Joseph, ejúsdem Vírginis Sponsi,","EPI_SOURCE_TEXT");
 cues[0].selectedLatin=a;
 cues[0].selectedItalian="In comunione con i santi e celebrando il giorno santissimo in cui il tuo Unigenito, coeterno con te nella tua gloria, apparve visibilmente nella realtà della nostra carne, veneriamo anzitutto la memoria della gloriosa Maria sempre Vergine, Madre del medesimo Dio e nostro Signore";
 changes.push("EPIPHANY_CANON");
 }
 p.principalCelebrationId=o[0];p.selectedMassDate=r.date;
 return {proper:p,canonCues:cues,variant:o[3],normalLastGospel:true,commemorationDecision:{include,classification:o[2]?"ORDINARY":null,form:c.form,conventual:c.conventual},changes,productionApproved:false,readerLaunchAllowed:false};
}
