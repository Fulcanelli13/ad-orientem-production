import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {bindTriduumReview,reviewEventCards} from "./bridge.mjs";
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
const manifest=load("./manifest.json");
for(const f of manifest.sourceFiles){const b=readFileSync(new URL(f.path,import.meta.url));const sha=createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");if(sha!==f.blob)throw Error("Donor drift "+f.path);}
const donor={core:load("./data/mass/special-days-core.v1.1.json"),extension:load("./data/mass/special-days-extension.v1.3.json"),gf:load("./data/presentation/reader-good-friday.v1.json"),ev:load("./data/presentation/reader-easter-vigil.v1.json"),ht:load("./data/presentation/reader-holy-thursday-post.v1.json")};
const ledger=load("../coverage-candidates/march-006k-runtime-qualification.json");
function qualify(bindTriduumReview,reviewEventCards,donor,ledger){
 const checks=[];const check=(name,pass)=>{checks.push({name,pass:!!pass});if(!pass)throw Error(name)};
 const rejects=(name,fn)=>{let ok=false;try{fn()}catch{ok=true}check(name,ok)};
 const ht=ledger.rows.find(x=>x.date==="2027-03-25"),gf=ledger.rows.find(x=>x.date==="2027-03-26"),ev=ledger.rows.find(x=>x.date==="2027-03-27");
 const summaries=[];
 for(const mode of ["LIVE","MISSAL"])for(const form of ["LOW","SUNG","SOLEMN"]){
   const o={mode,form};
   for(const jewishPrayerVariant of ["PRINTED_1962","HOLY_SEE_2008"])for(const venerationMode of ["PERSONAL","CORPORATE_SILENT"])for(const willReceiveCommunion of [false,true]){
     const name=[mode,form,jewishPrayerVariant,venerationMode,willReceiveCommunion].join("/");
     const result=bindTriduumReview(gf,donor,{...o,jewishPrayerVariant,venerationMode,willReceiveCommunion});
     const c=result.controller,s=reviewEventCards(c.built.steps),ids=s.map(x=>x.recordId);
     check(name+" non-Mass isolation",result.kind==="DISTINCT_NON_MASS"&&!result.ordinaryMassGraphActive&&!result.massHandoffAllowed&&!result.readerLaunchAllowed&&!c.built.ordinaryMassGraphActive&&ids.every(x=>x.startsWith("GF-")));
     check(name+" veneration",ids.includes("GF-VEN-650")===(venerationMode==="CORPORATE_SILENT")&&ids.includes("GF-VEN-600")===(venerationMode==="PERSONAL"));
     check(name+" communion choice",ids.includes("GF-COM-850")===willReceiveCommunion);
     check(name+" Passion posture",s.find(x=>x.recordId==="GF-PASS-320").posture==="KNEEL"&&s.find(x=>x.recordId==="GF-PASS-330").posture==="STAND");
     for(let i=1;i<=9;i++){const n=String(i).padStart(2,"0");const k=s.find(x=>x.recordId==="GF-SOP-"+n+"-K"),r=s.find(x=>x.recordId==="GF-SOP-"+n+"-R");check(name+" solemn prayer "+n,k.posture==="KNEEL"&&r.posture==="STAND"&&k.cardUpdate&&r.cardUpdate);}
     check(name+" terminal",ids.at(-1)==="GF-END-910");
     summaries.push({name,rite:"GF",events:ids.length});
   }
   for(const fontMode of ["NONE","IN_CHURCH","SEPARATE_BAPTISTERY"])for(const baptismPresent of [false,true]){
     const name=[mode,form,fontMode,baptismPresent].join("/");
     if(fontMode==="NONE"&&baptismPresent){rejects(name+" contradictory baptism",()=>bindTriduumReview(ev,donor,{...o,fontMode,baptismPresent}));continue}
     const r=bindTriduumReview(ev,donor,{...o,fontMode,baptismPresent}),c=r.controller,s=reviewEventCards(c.built.steps),ids=s.map(x=>x.recordId);
     check(name+" branch exclusivity",["EV-FONT-410","EV-FONT-420","EV-FONT-440"].filter(x=>ids.includes(x)).length===1&&ids.includes({"NONE":"EV-FONT-410","IN_CHURCH":"EV-FONT-420","SEPARATE_BAPTISTERY":"EV-FONT-440"}[fontMode]));
     check(name+" baptism choice",ids.includes("EV-BAPT-430")===baptismPresent);
     if(baptismPresent)check(name+" blessing before baptism",ids.indexOf(fontMode==="IN_CHURCH"?"EV-FONT-420":"EV-FONT-440")<ids.indexOf("EV-BAPT-430"));
     check(name+" two litanies",s.find(x=>x.recordId==="EV-LIT1-400").paragraphs.length===92&&s.find(x=>x.recordId==="EV-LIT2-600").paragraphs.length===60);
     check(name+" ordered Kyrie handoff",ids.at(-1)==="EV-MASS-700"&&s.at(-1).handoffToMass&&ids.indexOf("EV-LIT2-600")<ids.indexOf("EV-MASS-700"));
     rejects(name+" premature Mass",()=>r.projectMass({cards:[{}]}));
     check(name+" pre-Mass bells withheld",r.expectedBell({paragraphs:[{id:"AO.SM.C0053"}]}).bell===null);
     c.goToRecord("EV-MASS-700");
     check(name+" expected Gloria bell only",r.expectedBell({paragraphs:[{id:"AO.SM.C0053"}]}).bell?.observedNow===false&&r.expectedBell({paragraphs:[{id:"other"}]}).bell===null);
     check(name+" review gate",!r.readerLaunchAllowed&&!r.publishable&&!r.formQualified);
     summaries.push({name,rite:"EV",events:ids.length});
   }
   for(const mandatumPresent of [false,true]){
     const name=[mode,form,mandatumPresent].join("/");
     const r=bindTriduumReview(ht,donor,{...o,mandatumPresent,mandatumParticipant:false,language:"fr"});
     check(name+" Canon substitutions",Object.keys(r.canonOverrides).length===4&&r.canonOverrides["AO.SM.C0168"].lat.includes("hódie"));
     check(name+" transfer not ordinary ending",!r.endingPolicy.blessingAllowed&&!r.endingPolicy.lastGospelAllowed&&r.postMass.project().card.id==="HT-R01");
     check(name+" optional Mandatum",Boolean(r.mandatum)===mandatumPresent);
     if(mandatumPresent){r.mandatum.next();check(name+" participant action isolated",r.mandatum.project().action===null);r.mandatum.setParticipant(true);check(name+" chosen participant action",r.mandatum.project().action==="REMOVE_RIGHT_SHOE_AND_SOCK");}
     check(name+" Gloria expected",r.expectedBell("AO.SM.C0053",null,null).bell?.observedNow===false);
     check(name+" post-Gloria bell suppression",r.expectedBell("AO.SM.C0174",{ordinary:true},{elevation:true}).bell===null&&r.expectedBell("AO.SM.C0174",{ordinary:true},{elevation:true}).cinematic.elevation===true);
     summaries.push({name,rite:"HT",events:6});
   }
 }
 const o={mode:"LIVE",form:"SOLEMN",jewishPrayerVariant:"PRINTED_1962",venerationMode:"PERSONAL",willReceiveCommunion:false};
 rejects("wrong owner",()=>bindTriduumReview({...gf,principalId:"wrong"},donor,o));
 rejects("wrong profile",()=>bindTriduumReview({...gf,after:{...gf.after,profile:"ordinary_mass"}},donor,o));
 rejects("wrong date",()=>bindTriduumReview({...gf,date:"2027-03-28"},donor,o));
 rejects("inherited source",()=>bindTriduumReview({...gf,inherited:true},donor,o));
 rejects("Good Friday Preface",()=>bindTriduumReview({...gf,after:{...gf.after,preface:{la:"Communis"}}},donor,o));
 rejects("implicit prayer choice",()=>bindTriduumReview(gf,donor,{...o,jewishPrayerVariant:undefined}));
 rejects("implicit communion choice",()=>bindTriduumReview(gf,donor,{...o,willReceiveCommunion:"false"}));
 return {checks,summaries};
}
console.log(JSON.stringify(qualify(bindTriduumReview,reviewEventCards,donor,ledger),null,2));
