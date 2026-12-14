// 006O: source-aligned bilingual review surfaces. No translated voice segmentation is inferred.
const F=Object.freeze,req=(x,m)=>{if(!x)throw Error(m)};
const clean=s=>s.replace(/^(?:V|R|D|P|S|℣|℟)\.\s*/u,"").trim();
const slice=(l,a,b)=>l.slice(a,b+1).join("\n");
const languages=["lat","en","fr"];
export function recoverBilingualRites(input,gfPayload,htPayload){
 req(input?.schema==="AO_006O_RETAINED_SOURCE_INPUT_V1"&&input.holyThursday?.principalId==="tempora:Quad6-4r:1:w"&&input.holyThursday.date==="2027-03-25"&&input.holyThursday.path==="Tempora/Quad6-4r"&&input.goodFriday?.principalId==="tempora:Quad6-5r:1:bv"&&input.goodFriday.date==="2027-03-26"&&input.goodFriday.path==="Tempora/Quad6-5r","Exact source owners required");
 const lines={},provenance={};
 for(const [lang,name,sha] of [["lat","Latin","42304b04375b189a573eba0dc0dd1cfc985864a0"],["en","English","fea19c65f7a3c322b7e3ffdd85d48cf96d83566c"],["fr","Francais","62caff1a1ab3296210519280f9965dd59ccd9a38"]]){
  const matches=Object.entries(input.goodFriday.sources).filter(([u,x])=>u.endsWith("/"+name+"/Tempora/Quad6-5r.txt")&&x.sha===sha);
  req(matches.length===1,"GF source identity mismatch "+lang);
  const [url,f]=matches[0];lines[lang]=f.content.split(/\r?\n/);provenance[lang]={url,blob:sha};
 }
 const e=lines.en,f=lines.fr,l=lines.lat;
 req(e[14]==="!Osee 6:1-6"&&f[21]==="!Osee 6:1-6"&&e[34]==="!Exod 12:1-11"&&f[45]==="!Exodus 12:1-11","GF reading anchors changed");
 req(e[59].includes("all kneel")&&f[73].includes("Hic genuflectitur")&&l[76].includes("Hic genuflectitur"),"Passion death anchor changed");
 const map={};
 function add(id,latin,en,fr,sourceRanges,status="ALIGNED_SOURCE_REVIEW"){
  req(!map[id]&&latin?.trim()&&en?.trim()&&fr?.trim(),"Missing or repeated aligned row "+id);
  map[id]=F({id,latin,en,fr,sourceRanges,status});
 }
 const addLine=(id,latin,ei,fi,status)=>add(id,latin,clean(e[ei]),clean(f[fi]),{en:[ei,ei],fr:[fi,fi]},status);
 addLine("GF-OPEN-1",gfPayload.opening.collect,8,14,"SOURCE_CONCLUSION_DIFFERENCE_REVIEW");
 addLine("GF-L1-T",gfPayload.firstLesson.text,16,22);
 gfPayload.firstLesson.responsory.forEach((v,i)=>addLine("GF-L1-R"+(i+1),v,19+i,26+i));
 for(const [id,latin,i,j] of [["GF-L1-O","Oremus.",26,35],["GF-L1-K","Flectamus genua.",27,36],["GF-L1-L","Levate.",28,37]])addLine(id,latin,i,j);
 add("GF-L1-C",gfPayload.firstLesson.collect,clean(e[29])+"\n"+clean(e[69]).split("Through the same Jesus Christ,")[1]?.trim().replace(/^/,"Through the same Jesus Christ,")+". Amen.",clean(f[38]),{en:[29,30],fr:[38,39],enConclusionWitness:[69,69]},"SOURCE_CONCLUSION_DIFFERENCE_REVIEW");
 addLine("GF-L2-T",gfPayload.secondLesson.text,36,46);
 gfPayload.secondLesson.responsory.forEach((v,i)=>addLine("GF-L2-R"+(i+1),v,39+i,51+i));
 const startsE=[65,73,81,89,97,106,114,null,134],startsF=[81,89,97,105,113,121,129,null,150];
 for(let i=0;i<9;i++){
  const n=String(i+1).padStart(2,"0"),p=gfPayload.solemnPrayers[i];
  // Common invitation and actions are independently anchored to source.
  for(const [suffix,latin,ei,fi] of [["O","Oremus.",66,82],["K","Flectamus genua.",67,83],["R","Levate.",68,84]])addLine("GF-SOP-"+n+"-"+suffix,latin,ei,fi);
  if(i===7)continue; // Historical and 2008 prayer texts must not be conflated.
  const a=startsE[i],b=startsF[i];req(e[a].startsWith("V. Let us pray")&&f[b].startsWith("V. Prions"),"Intercession anchor changed "+n);
  addLine("GF-SOP-"+n+"-I",p.intention,a,b);
  const end=a+(i===4?5:4);
  add("GF-SOP-"+n+"-P",p.prayer,clean(slice(e,a+4,end))+"\n"+clean(e[end+1]),clean(f[b+4])+"\n"+clean(f[b+5]),{en:[a+4,end+1],fr:[b+4,b+5]},"SOURCE_CONCLUSION_DIFFERENCE_REVIEW");
 }
 // The retained 2008 alternative has a different English conclusion from
 // the printed donor; preserve as a separate witness, not a row substitution.
 const variants={PRINTED_1962:{status:"UNALIGNED_DISTINCT_VARIANT"},HOLY_SEE_2008:{status:"SOURCE_WITNESS_ONLY_CONCLUSION_REVIEW",en:{intention:e[124],prayer:e[130]},fr:{intention:f[139],prayer:slice(f,145,146)},sourceRanges:{en:[[124,124],[130,130]],fr:[[139,139],[145,146]]}}};
 gfPayload.conclusion.forEach((p,i)=>add("GF-END-"+(i+1),p,clean(e[320+4*i])+"\n"+clean(e[321+4*i]),clean(f[369+4*i])+"\n"+clean(f[370+4*i]),{en:[320+4*i,321+4*i],fr:[369+4*i,370+4*i]},"SOURCE_CONCLUSION_DIFFERENCE_REVIEW"));
 const passion={};
 for(const [key,ei,fi,li] of [["PASSION_BEFORE_DEATH",58,72,75],["PASSION_AFTER_DEATH",60,74,77]]){
  req(e[ei].length>500&&f[fi].length>500&&l[li].length>500,"Incomplete Passion witness");
  passion[key]=F({citation:gfPayload.passion.citation,lat:l[li],en:e[ei],fr:f[fi],sourceRanges:{lat:[li,li],en:[ei,ei],fr:[fi,fi]},alignment:"PASSAGE_LEVEL_ONLY",translatedVoiceAssignments:false});
 }
 const section=id=>{const a=input.holyThursday.sections.filter(x=>x.id===id);req(a.length===1,"HT section missing "+id);return Object.fromEntries(languages.map(lang=>[lang,a[0].text[lang].split("\n")]))};
 const m=section("Maundi"),h=section("Post Missam"),d=section("Denudatione altaris");
 const mandatum=[];
 const ranges={lat:[[4,7],[11,14],[18,21],[25,29],[33,36],[40,42],[46,48],[52,66]],en:[[5,8],[13,16],[21,24],[29,32],[37,40],[45,47],[52,54],[58,72]],fr:[[10,14],[20,23],[28,31],[36,40],[45,48],[53,55],[60,62],[67,81]]};
 for(let i=0;i<8;i++){
  const a=Object.fromEntries(languages.map(lang=>{const [start,end]=ranges[lang][i];return [lang,slice(m[lang],start,end)]}));
  if(i===0){req(a.fr.includes("Et repetitur immediate"),"French antiphon rubric drift");a.fr=a.fr.split("\n").filter(s=>!s.startsWith("Et repetitur immediate")).join("\n")}
  req(languages.every(lang=>a[lang].startsWith(i===7?"℣.":"Ant.")),"Mandatum antiphon anchor mismatch "+i);
  mandatum.push(F({id:"AO.HT.MANDATUM.A"+(i+1),...a,sourceRanges:Object.fromEntries(languages.map(lang=>[lang,ranges[lang][i]])),mandatoryIfRiteCelebrated:i===7,alignment:"ANTIPHON_GROUP",sourceDifference:i===3?"English repeat embedded in verse; preserve group-level alignment":null}));
 }
 req(m.lat[70]==="Pater noster…"&&m.en[77]==="$Pater noster"&&m.fr[88]==="$Pater noster","Mandatum Pater boundary mismatch");
 mandatum.push(F({id:"AO.HT.MANDATUM.CONCLUSION",lat:slice(m.lat,70,83),en:slice(m.en,77,88),fr:slice(m.fr,88,99),sourceRanges:{lat:[70,83],en:[77,88],fr:[88,99]},alignment:"SOURCE_CONTROL_REVIEW",sourceDifference:"Pater reference and two missing translated final Pater responses; not expanded or certified"}));
 const hymns=[];
 const starts={lat:[2,9,16,23,29,36],en:[1,8,15,22,28,35],fr:[4,11,18,25,32,39]};
 for(let i=0;i<6;i++){
  const q=Object.fromEntries(languages.map(lang=>{const start=starts[lang][i],end=start+(i===5?6:5);req(h[lang][start].startsWith("℣."),"Hymn stanza anchor drift");return [lang,clean(slice(h[lang],start,end))]}));
  const canonical=i<4?htPayload.pangeLingua[i]:htPayload.tantumErgo[i-4];
  req(canonical,"Native hymn missing");hymns.push(F({id:i<4?"HT-R01-"+(i+1):"HT-R03-"+(i-3),latin:canonical,en:q.en,fr:q.fr,witnessLatin:q.lat,sourceRanges:Object.fromEntries(languages.map(lang=>[lang,[starts[lang][i],starts[lang][i]+(i===5?6:5)]]))}));
 }
 return F({map:F(map),passion:F(passion),variants:F(variants),mandatum:F(mandatum),hymns:F(hymns),provenance:F(provenance),psalm21:{status:"PIAN_VULGATE_SOURCE_CONFLICT",native:"Pian",alternate:"Vulgate",frenchWitnessAvailable:!!d.fr.join("").trim(),displayTranslationAllowed:false},reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
// Preserve native Latin voice/event ownership. Nonaligned rows remain Latin-only;
// parallel Passion text is displayed separately, never appended to each voice row.
export function bilingualGoodFriday({adapter,recovered,language}){
 req(["en","fr"].includes(language)&&recovered.reviewOnly,"Review-only locale required");
 const project=()=>{
  const s=adapter.project(),rows=s.card.paragraphs.map(p=>{
   const a=recovered.map[p.id];if(!a||a.latin!==p.primary)return p;
   return F({...p,secondary:a[language],translationStatus:a.status,sourceRanges:a.sourceRanges});
  });
  return F({...s,card:F({...s.card,paragraphs:F(rows),translationComplete:false,parallelPassion:recovered.passion[s.card.surfaceId]??null}),reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 };
 return F({project,next(){adapter.next();return project()},previous(){adapter.previous();return project()},goToRecord(id){adapter.goToRecord(id);return project()},setWillReceiveCommunion(v){adapter.setWillReceiveCommunion(v);return project()}});
}
export function bilingualHolyThursdayPost({controller,recovered,language}){
 req(["en","fr"].includes(language)&&recovered.reviewOnly,"Review-only locale required");
 const map=new Map(recovered.hymns.map(x=>[x.id,x]));
 const project=()=>{const s=controller.project();return F({...s,card:F({...s.card,paragraphs:F(s.card.paragraphs.map(p=>{const a=map.get(p.id);return F({...p,primary:p.latin,secondary:a&&a.latin===p.latin?a[language]:null,translationStatus:a?"ALIGNED_SOURCE_REVIEW":"LATIN_ONLY_REVIEW_GAP"})}))}),reviewOnly:true,publishable:false,readerLaunchAllowed:false})};
 return F({project,next(){controller.next();return project()},previous(){controller.previous();return project()},setJoiningState(v){controller.setJoiningState(v);return project()}});
}
// Mandatum group panels remain attached to the original optional card.
export function attachMandatumWitnesses(model,recovered,language){
 req(model?.structureOwner?.startsWith("006N_REVIEW_HOLY_THURSDAY_")&&["en","fr"].includes(language),"Native Holy Thursday review required");
 const cards=F(model.cards.map(c=>c.sectionId.includes("AO.HT.MANDATUM")?F({...c,sourceTextPanels:F(recovered.mandatum.map(x=>F({id:x.id,latin:x.lat,vernacular:x[language],mandatoryIfRiteCelebrated:x.mandatoryIfRiteCelebrated??false,alignment:x.alignment,sourceDifference:x.sourceDifference??null}))),sourceTextComplete:false}):c));
 const byId=new Map(cards.map(c=>[c.sectionId,c])),at=n=>cards[n-1]??null;
 return F({...model,cards,cardBySequence:at,previousCard:id=>at((byId.get(id)?.sequence??0)-1),nextCard:id=>at((byId.get(id)?.sequence??0)+1),reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
