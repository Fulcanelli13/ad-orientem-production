export function qualifyItalianNativeReview({files,replay,review,repair,ordinary,variants,api}){
 const map=new Map(files.map(x=>[x.path,x]));
 function resolve(p,q){const a=p.split("/").slice(0,-1);for(const s of q.split("/")){if(s==="..")a.pop();else if(s!==".")a.push(s)}return a.join("/")}
 function makeLoader(patched){
  const cache=new Map();
  function load(p){
   if(cache.has(p))return cache.get(p);
   const f=map.get(p);if(!f)throw Error("missing "+p);
   let src=patched?api.patchItalianNativeReader(p,f.content,f.blob):f.content;
   const names=[];for(const m of src.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|class)\s+(\w+)/g))names.push(m[1]);
   src=src.replace(/import\s*\{([\s\S]*?)\}\s*from\s*["']([^"']+)["'];?/g,(_,n,q)=>"const {"+n.replace(/\bas\b/g,":")+"}=load("+JSON.stringify(resolve(p,q))+");").replace(/export\s+(?=(?:async\s+)?function\*?\s+|const\s+|class\s+)/g,"").replace(/import\.meta\.url/g,JSON.stringify("file:///"+p));
   const result=new Function("load",src+"\nreturn {"+names.join(",")+"};")(load);cache.set(p,result);return result;
  }
  return load;
 }
 const nativeLoad=makeLoader(false),patchedLoad=makeLoader(true);
 const json=p=>JSON.parse(map.get("data/presentation/"+p+".json").content);
 const low=json("reader-text-low.v1"),sung=json("reader-text-sung.v1"),canon=json("reader-canon-source-map.v1"),sectionMap=json("reader-section-map.v0.13.1"),fr=json("reader-french-ordinary.v1");
 const native=patchedLoad("src/mass/reader-model.js"),original=nativeLoad("src/mass/reader-model.js"),gospel=patchedLoad("src/mass/reader-gospel-heading.js");
 const source=patchedLoad("src/mass/reader-live-source.js"),curated=patchedLoad("src/mass/reader-live-curated-cards.js");
 const decision=patchedLoad("src/mass/1962-preface-decision.js");
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 let checks=0;const check=(x,m)=>{if(!x)throw Error(m+" check "+checks);checks++};
 const reject=fn=>{let rejected=false;try{fn()}catch{rejected=true}check(rejected,"expected rejection")};
 const passed=[],legacy=[],legacyFaults=[];
 const sig=m=>m.cards.map(c=>[c.sectionId,c.blocks,c.paragraphs.map(p=>[p.id,p.kind,p.sourceCueIds,p.sourceAnchorCueId,p.speakerRole,p.languageOwner,p.displayLanguage])]);
 for(let i=0;i<3;i++){
  const resolution=i===0?repair.correctedResolution:replay.raw[i],day=i===0?repair.correctedDay:review.days[i];
  const proper=api.attachItalianResolvedProper(resolution,day),gv=gospel.gospelHeadingVariantForProper(proper,{sourcePath:proper.sourcePath}),gd=variants.rows.find(x=>x.profile==="GOSPEL_HEADING"&&x.latin===gv.lat);
  const lowArgs={family:"LOW",blob:map.get("data/presentation/reader-text-low.v1.json").blob,gospelVariant:gv,gospelDraft:gd};
  const sungArgs={family:"SUNG",blob:map.get("data/presentation/reader-text-sung.v1.json").blob,gospelVariant:gv,gospelDraft:gd};
  const translatedLow=api.attachItalianOrdinary(low,ordinary,lowArgs),translatedSung=api.attachItalianOrdinary(sung,ordinary,sungArgs);
  const d=decision.inspect1962PrefaceSelection({principalCelebrationId:day.principalId,selectedPreface:proper.preface,sourcePath:day.path,calendarDate:day.date});
  check(i!==0||d.status==="MATCH","preface");
  reject(()=>api.attachItalianOrdinary(low,ordinary,{...lowArgs,blob:"wrong"}));
  reject(()=>api.attachItalianResolvedProper(resolution,{...day,holds:["held"]}));
  reject(()=>api.attachItalianResolvedProper(resolution,{...day,slots:day.slots.map((s,k)=>k===0?{...s,latin:"wrong"}:s)}));
  for(const form of ["LOW","MISSA_CANTATA_INCENSE","SOLEMN"]){
   const resolvedMass={schema:"ao-resolved-mass-v2",form,presentationMode:"MISSAL",proper:{status:"READY",data:proper},overlays:[],precedingRites:[],followingActions:[]};
   const args={resolvedMass,sectionMap,lowCorpus:low,sungCorpus:sung,canonSourceMap:canon,frenchOrdinary:fr,sourceMacrosOnly:true};
   const it=native.createMassReaderModel({...args,vernacularLanguage:"it",lowCorpus:translatedLow,sungCorpus:translatedSung});
   const en=native.createMassReaderModel({...args,vernacularLanguage:"en"});
   check(it.cards.length===30,"macros");check(eq(sig(it),sig(en)),"macro identity");
   const pIt=it.cards.flatMap(c=>c.paragraphs);
   check(pIt.every(p=>p.primary&&p.primary.trim()),"nonblank");
   check(pIt.some(p=>p.id==="AO.SM.C0084"&&[p.primary,p.secondary,p.alternate].some(x=>x?.includes("Giovanni"))),"Gospel author");
   check(pIt.some(p=>p.id==="AO.SM.C0076"&&p.secondary?.includes("Rendiamo grazie a Dio")),"Epistle response");
   check(pIt.some(p=>p.id==="COLLECT_SET.1"&&p.primary.includes("Tu che vivi e regni")&&!p.primary.endsWith("Amen.")),"collect ending");
   check(pIt.some(p=>p.id==="SECRET_SET.1"&&!p.primary.endsWith("Amen.")&&!p.primary.includes("per tutti i secoli dei secoli")),"secret audible tail");
   check(pIt.some(p=>p.id==="PREFACE.1"&&p.primary.startsWith("È veramente")),"preface wrapper");
   check(pIt.filter(p=>p.id==="AO.SM.C0074").length===1,"collect amen");check(pIt.filter(p=>p.id==="AO.SM.C0255").length===1,"postcommunion amen");
   const itLive=curated.projectCuratedOrdinaryLiveCards(source.projectSourceFirstLiveModel(it,canon)),enLive=curated.projectCuratedOrdinaryLiveCards(source.projectSourceFirstLiveModel(en,canon));
   check(eq(sig(itLive),sig(enLive)),"LIVE identity");
   const latin=p=>p.languageOwner==="SOURCE_PRIVATE_OR_PROPER"||p.displayLanguage==="VERNACULAR"?p.alternate:p.secondary!==null||p.displayLanguage==="LATIN"?p.primary:p.alternate;
   check(pIt.every((p,k)=>latin(p)===latin(en.cards.flatMap(c=>c.paragraphs)[k])),"Latin parity");
   reject(()=>native.createMassReaderModel({...args,vernacularLanguage:"it",lowCorpus:low,sungCorpus:sung}));
   const noItalian={...proper,introit:{...proper.introit,it:undefined}};
   reject(()=>native.createMassReaderModel({...args,resolvedMass:{...resolvedMass,proper:{status:"READY",data:noItalian}},vernacularLanguage:"it",lowCorpus:translatedLow,sungCorpus:translatedSung}));
   passed.push({date:day.date,form,macroCards:it.cards.length,paragraphs:pIt.length,curatedCards:itLive.cards.length,prefaceDecision:d.status,sourceGraphOnly:true});
   for(const language of ["en","fr"]){
    // Compare the identical source object in original and patched modules.
    try{const a=original.createMassReaderModel({...args,vernacularLanguage:language}),b=native.createMassReaderModel({...args,vernacularLanguage:language});
     check(eq(a.cards,b.cards),"legacy card parity "+language);check(eq(a.properSlots,b.properSlots),"legacy slot parity "+language);
     legacy.push({date:day.date,form,language,identical:true});
    }catch(e){legacyFaults.push({date:day.date,form,language,error:String(e)})}
   }
  }
 }
 return {checks,passed,legacy,legacyFaults,italianActionDrafts:api.italianActionCount,productionApproved:false,readerLaunchAllowed:false};
}
