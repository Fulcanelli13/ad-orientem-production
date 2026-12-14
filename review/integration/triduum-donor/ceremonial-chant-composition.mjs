export function recoverCeremonialChants(input,g,prior){
 const assert=(v,m)=>{if(!v)throw Error(m)},F=Object.freeze;
 assert(prior?.reviewOnly&&!prior.publishable,"006O review required");
 const lines={},sources={};
 for(const [lang,name,sha] of [["lat","Latin","42304b04375b189a573eba0dc0dd1cfc985864a0"],["en","English","fea19c65f7a3c322b7e3ffdd85d48cf96d83566c"],["fr","Francais","62caff1a1ab3296210519280f9965dd59ccd9a38"]]){
  const matches=Object.entries(input.goodFriday.sources).filter(([u,x])=>u.endsWith("/"+name+"/Tempora/Quad6-5r.txt")&&x.sha===sha);
  assert(matches.length===1,"GF witness identity "+lang);const [url,v]=matches[0];lines[lang]=v.content.split(/\r?\n/);sources[lang]={url,blob:sha};
 }
 const read=(lang,range)=>{if(range===null)return null;const [a,b]=Array.isArray(range)?range:[range,range];const q=lines[lang].slice(a,b+1);assert(q.length===b-a+1&&q.every(x=>x.trim()&&!/^\s*[!_]/.test(x)),"Invalid source text "+lang+":"+a);return q.map(x=>x.replace(/^(?:V|R|Ant)\.\s*/u,"").trim()).join("\n")};
 const witness=(l,e,f)=>({lat:read("lat",l),en:read("en",e),fr:read("fr",f),sourceRanges:{lat:l,en:e,fr:f}});
 const seq=[],map={};
 const add=(id,role,l,e,f,group,status="ALIGNED_SOURCE_REVIEW",extra={})=>{assert(!seq.some(x=>x.id===id),"Duplicate "+id);seq.push(F({id,role,group,...witness(l,e,f),status,...extra}))};
 const native=(id,latin,l,e,f,status="ALIGNED_SOURCE_REVIEW")=>{assert(!map[id]&&latin?.trim(),"Native row missing "+id);map[id]=F({id,latin,...witness(l,e,f),status})};
 assert(lines.lat[176]==="!IMPROPERIA"&&lines.en[207]==="!CRUX FIDELIS"&&lines.fr[260]==="!CRUX FIDELIS"&&lines.lat[356].includes("numquam omittenda"),"Ceremonial anchors drift");
 for(let i=0;i<3;i++){
  const l=167+2*i,e=144+3*i,f=165+2*i;
  add("GF.SCHOLA.UNVEIL."+(i+1)+".V","CELEBRANT_WITH_MINISTERS",l,e,f,"UNVEILING");
  add("GF.SCHOLA.UNVEIL."+(i+1)+".R","SCHOLA_WITH_FAITHFUL",l+1,e+1,f+1,"UNVEILING");
  native("GF-X-"+(i+1)+"-V",g.cross.unveiling.versicle,l,e,f,"ALIGNED_SOURCE_REVIEW");
  native("GF-X-"+(i+1)+"-R",g.cross.unveiling.response,l+1,e+1,f+1);
 }
 native("GF-X-V",g.cross.unveiling.versicle,167,144,165);
 native("GF-X-R",g.cross.unveiling.response,168,145,166);
 add("GF.SCHOLA.IMP.OPEN","BOTH_CHOIRS",179,155,177,"IMPROPERIA");
 native("GF-IMP-1",g.cross.improperia[0],179,155,177);
 const major=[[180,156,178,[182,184,186,188,190,192],157,[180,182,184,186,188,190]],[194,164,192,[196,198,200,202,204,206],165,[194,196,198,200,202,204]],[208,172,206,[209,210,211,212,213,214],173,[207,208,209,210,211,212]]];
 for(let i=0;i<3;i++){
  const [l,e,f,ls,es,fs]=major[i];
  add("GF.SCHOLA.IMP.M"+(i+1),"BOTH_CHOIRS",l,e,f,"IMPROPERIA");
  native("GF-IMP-"+[2,4,5][i],g.cross.improperia[[1,3,4][i]],l,e,f,i===0?"ALIGNED_SOURCE_REVIEW":"ALIGNED_SOURCE_REVIEW");
  for(let j=0;j<6;j++)add("GF.SCHOLA.TRIS."+(i+1)+"."+(j+1),j%2?"CHOIR_2":"CHOIR_1",ls[j],es+j,fs[j],"TRISAGION",j===2||j===3?"FRENCH_EXTRA_EPITHET_REVIEW":"ALIGNED_SOURCE_REVIEW",{sungLanguage:j%2?"lat":"grc",roleEvidence:i===2?"REPEATED_PATTERN_REVIEW":"EXPLICIT_CHOIR_MARKER"});
 }
 // Combined native Trisagion has rubric lines between Latin/French turns.
 const tri=seq.filter(x=>x.group==="TRISAGION").slice(0,6);
 map["GF-IMP-3"]=F({id:"GF-IMP-3",latin:g.cross.improperia[2],lat:tri.map(x=>x.lat).join("\n"),en:tri.map(x=>x.en).join("\n"),fr:tri.map(x=>x.fr).join("\n"),sourceRanges:tri.map(x=>x.sourceRanges),status:"FRENCH_EXTRA_EPITHET_REVIEW"});
 for(let i=0;i<9;i++){
  const l=218+4*i,e=182+2*i,f=216+4*i;
  add("GF.SCHOLA.IMP.MIN."+(i+1),"CHOIR_1",l,e,f,"IMPROPERIA");
  native("GF-IMP-"+(i+6),g.cross.improperia[i+5],l,e,f,i===3?"FRENCH_WORDING_REVIEW":"ALIGNED_SOURCE_REVIEW");
  add("GF.SCHOLA.IMP.REP."+(i+1),"CHOIR_2",l+2,e+1,i===8?null:f+2,"IMPROPERIA",i===8?"FRENCH_REFRAIN_MISSING":"ALIGNED_SOURCE_REVIEW");
 }
 for(const [i,l,e,f,role] of [[1,254,201,251,"BOTH_CHOIRS"],[2,256,203,253,"CHOIR_1"],[3,258,203,255,"CHOIR_2"],[4,260,204,257,"BOTH_CHOIRS"]])add("GF.SCHOLA.CRUCEM."+i,role,l,e,f,"CRUCEM_TUAM",i===2||i===3?"ENGLISH_COMBINED_VERSE_REVIEW":"ALIGNED_SOURCE_REVIEW",i===2||i===3?{englishDisplayGroup:"GF.CRUCEM.PS66"}:{});
 native("GF-CRUCEM-1",g.cross.crucemTuam[0],254,201,251);
 const ps=seq.filter(x=>x.group==="CRUCEM_TUAM").slice(1,3);
 map["GF-CRUCEM-2"]=F({id:"GF-CRUCEM-2",latin:g.cross.crucemTuam[1],lat:ps.map(x=>x.lat).join("\n"),en:ps[0].en,fr:ps.map(x=>x.fr).join("\n"),sourceRanges:ps.map(x=>x.sourceRanges),status:"ALIGNED_SOURCE_REVIEW"});
 native("GF-CRUCEM-3",g.cross.crucemTuam[2],260,204,257);
 add("GF.SCHOLA.CRUX.A0","BOTH_CHOIRS",265,209,262,"CRUX_FIDELIS");
 native("GF-CRUX-1",g.cross.cruxFidelis[0],265,209,262);
 for(let i=0;i<10;i++){
  const l=i===9?358:267+10*i,e=210+8*i,f=i===9?310:264+5*i;
  const lr=[l,l+(i===9?6:5)],er=[e,e+(i===9?6:5)],fr=i===9?[f,f+1]:f;
  add("GF.SCHOLA.CRUX.V"+(i+1),"CHOIR_1",lr,er,fr,"CRUX_FIDELIS",i===9?"DOXOLOGY_SOURCE_WORDING_REVIEW":"ALIGNED_SOURCE_REVIEW",{mandatoryConclusion:i===9});
  native("GF-CRUX-"+(i+2),g.cross.cruxFidelis[i+1],lr,er,fr,i===9?"DOXOLOGY_SOURCE_WORDING_REVIEW":"ALIGNED_SOURCE_REVIEW");
  add("GF.SCHOLA.CRUX.A"+(i+1),"CHOIR_2",i===9?366:l+8,i===9?289:e+7,i===9?313:f+3,"CRUX_FIDELIS","ALIGNED_SOURCE_REVIEW",{mandatoryConclusion:i===9});
 }
 for(let i=0;i<3;i++){add("GF.SCHOLA.RETURN."+(i+1),"SCHOLA",376+i,293+i,321+i,"SACRAMENT_RETURN");native("GF-COM-810-"+(i+1),g.cross.returnAntiphons[i],376+i,293+i,321+i)}
 const c=g.communion;
 for(const [id,key,l,e,f,status] of [["P-I","paterIntro",385,301,330],["P","pater",387,303,332],["L","libera",390,305,335,"NATIVE_LATIN_CONCLUSION_DIFFERENCE_REVIEW"],["A","amen",392,307,337],["PER","perceptio",395,309,340],["DNSD","priestDomineNonSumDignus",398,311,343],["CORP","priestCommunion",402,314,347],["MIS","misereatur",405,null,350],["MIS-R","amen",407,null,352],["IND","indulgentiam",409,null,354,"FRENCH_PRONOUN_DIFFERENCE_REVIEW"],["IND-R","amen",411,null,356],["ECCE","ecce",413,null,358],["FDNSD","faithfulDomineNonSumDignus",415,null,360]])native("GF-COM-"+id,c[key],l,e,f,status??(e===null?"ENGLISH_WITNESS_MISSING":"ALIGNED_SOURCE_REVIEW"));
 const mandatumSource=input.holyThursday.sections.find(x=>x.id==="Maundi");assert(mandatumSource,"Mandatum witness missing");
 const m=Object.fromEntries(["lat","en","fr"].map(k=>[k,mandatumSource.text[k].split("\n")]));
 const mandatum=[];
 const ranges=[[ [4,6,7],[5,7,8],[10,12,14] ],[[11,13,14],[13,15,16],[20,22,23]],[[18,20,21],[21,23,24],[28,30,31]],[[25,26,27,28,29],[29,30,null,31,32],[36,37,38,39,40]],[[33,35,36],[37,39,40],[45,47,48]],[[40,41,42],[45,46,47],[53,54,55]],[[46,47,48],[52,53,54],[60,61,62]], [Array.from({length:15},(_,i)=>52+i),Array.from({length:15},(_,i)=>58+i),Array.from({length:15},(_,i)=>67+i)]];
 for(let i=0;i<8;i++){
  const [ls,es,fs]=ranges[i];
  for(let j=0;j<ls.length;j++){
   const row={id:"AO.HT.MANDATUM.A"+(i+1)+"."+(j+1),group:i+1,role:"SCHOLA_OR_ASSISTING_CLERGY",lat:m.lat[ls[j]],en:es[j]===null?null:m.en[es[j]],fr:m.fr[fs[j]],sourceRanges:{lat:ls[j],en:es[j],fr:fs[j]},mandatoryIfRiteCelebrated:i===7,status:i===3&&j===1?"ENGLISH_EMBEDDED_REFRAIN_REVIEW":i===3&&j===2?"ENGLISH_REFRAIN_EMBEDDED_PREVIOUS_ROW":"ALIGNED_SOURCE_REVIEW"};
   assert(row.lat&&row.fr&&(row.en||row.status==="ENGLISH_REFRAIN_EMBEDDED_PREVIOUS_ROW"),"Mandatum row missing");mandatum.push(F(row));
  }
 }
 const conclusion=Array.from({length:14},(_,i)=>F({id:"AO.HT.MANDATUM.CONCLUSION."+(i+1),lat:m.lat[70+i],en:i<3?null:m.en[75+i],fr:i<3?null:m.fr[86+i],sourceRanges:{lat:70+i,en:i<3?null:75+i,fr:i<3?null:86+i},status:i<3?"PATER_REFERENCE_OR_RESPONSE_UNRESOLVED":"ALIGNED_SOURCE_REVIEW"}));
 return F({map:F(map),sequence:F(seq),mandatum:F(mandatum),mandatumConclusion:F(conclusion),provenance:F(sources),reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}

export function ceremonialGoodFriday({adapter,recovered,language}){
 const F=Object.freeze;if(!["en","fr"].includes(language)||!recovered.reviewOnly||recovered.publishable)throw Error("Review only");
 const project=()=>{const s=adapter.project();const id=s.step.recordId,group=id.startsWith("GF-VEN-")?["IMPROPERIA","TRISAGION","CRUCEM_TUAM","CRUX_FIDELIS"]:id==="GF-COM-810"?["SACRAMENT_RETURN"]:id==="GF-X-510"||/^GF-X-5[23][123]$/.test(id)?["UNVEILING"]:[];
 const unveil=id==="GF-X-510"?1:/^GF-X-5[23][123]$/.test(id)?Number(id.at(-1)):null;
 const itinerary=recovered.sequence.filter(x=>group.includes(x.group)&& (x.group!=="UNVEILING"||x.id.startsWith("GF.SCHOLA.UNVEIL."+unveil+"."))).map(x=>x.id==="GF.SCHOLA.CRUCEM.3"?F({...x,en:null,englishContinuesPreviousDisplayGroup:true}):x);
 const rows=s.card.paragraphs.map(p=>{const a=recovered.map[p.id];return a&&a.latin===p.primary&&a[language]?F({...p,secondary:a[language],translationStatus:a.status,sourceRanges:a.sourceRanges}):p});
 return F({...s,card:F({...s.card,paragraphs:F(rows),translationComplete:false,scholaItinerary:F(itinerary),scholaTiming:"SOURCE_ORDER_ONLY_NOT_OBSERVED",scholaActivity:id==="GF-VEN-650"?"SILENT_PERSONAL_ACTION_CHANT_HISTORY_ONLY":"EXPECTED_ITINERARY_NOT_OBSERVED",scholaAutoAdvance:false}),reviewOnly:true,publishable:false,readerLaunchAllowed:false})};
 return F({project,next(){adapter.next();return project()},previous(){adapter.previous();return project()},goToRecord(id){adapter.goToRecord(id);return project()},setWillReceiveCommunion(v){adapter.setWillReceiveCommunion(v);return project()}})
}

export function attachMandatumSequence(model,recovered,language){
 const F=Object.freeze;if(!["en","fr"].includes(language)||!recovered.reviewOnly||!model?.structureOwner?.startsWith("006N_REVIEW_HOLY_THURSDAY_"))throw Error("Review only");
 const cards=F(model.cards.map(c=>c.sectionId.includes("AO.HT.MANDATUM")?F({...c,scholaItinerary:recovered.mandatum,concludingPrayerWitnesses:recovered.mandatumConclusion,scholaTiming:"SOURCE_ORDER_ONLY_NOT_OBSERVED",scholaAutoAdvance:false,sourceTextComplete:false}):c));
 const byId=new Map(cards.map(c=>[c.sectionId,c])),at=n=>Number.isInteger(n)&&n>=1?cards[n-1]??null:null;
 return F({...model,cards,cardBySequence:at,previousCard:id=>byId.has(id)?at(byId.get(id).sequence-1):null,nextCard:id=>byId.has(id)?at(byId.get(id).sequence+1):null,reviewOnly:true,publishable:false,readerLaunchAllowed:false})
}
