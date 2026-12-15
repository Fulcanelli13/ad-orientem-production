// 007Q: executable isolated native reader replay, review-only.
export function qualifyChristmasIncarnation(files,inputs){
 inputs={...inputs,...inputs.snapshot};
 const map=new Map(files.map(x=>[x.path,x]));
 const resolve=(p,q)=>{const a=p.split("/").slice(0,-1);for(const s of q.split("/"))if(s==="..")a.pop();else if(s!==".")a.push(s);return a.join("/")};
 const exports=s=>[...s.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|class)\s+(\w+)/g)].map(m=>m[1]);
 const strip=s=>s.replace(/export\s+(?=(?:async\s+)?function\*?\s+|const\s+|class\s+)/g,"");
 const mod=s=>Function(strip(s)+"\nreturn {"+exports(s).join(",")+"};")();
 const api=mod(inputs.nativePatch),repair=mod(inputs.octavePatch),visibility=mod(inputs.visibility);
 const cache=new Map();function load(p){if(cache.has(p))return cache.get(p);const f=map.get(p);if(!f)throw Error("MISSING "+p);let s=api.patchItalianNativeReader(p,f.content,f.blob);if(p==='src/mass/session-engine.js')s=repair.patchChristmasPlan(s,f.blob);const names=exports(s);s=strip(s.replace(/import\s*\{([\s\S]*?)\}\s*from\s*["']([^"']+)["'];?/g,(_,n,q)=>"const {"+n.replace(/\bas\b/g,":")+"}=load("+JSON.stringify(resolve(p,q))+");")).replace(/import\.meta\.url/g,JSON.stringify("file:///"+p));const r=Function("load",s+"\nreturn {"+names.join(",")+"};")(load);cache.set(p,r);return r;}
 const json=p=>JSON.parse(map.get("data/presentation/"+p+".json").content);
 const low=json("reader-text-low.v1"),sung=json("reader-text-sung.v1"),canonSourceMap=json("reader-canon-source-map.v1"),sectionMap=json("reader-section-map.v0.13.1"),frenchOrdinary=json("reader-french-ordinary.v1");
 const {ordinary,variants,canon,pkg,collation,batch}=inputs;
 const session=load("src/mass/session-engine.js"),mode=load("src/mass/reader-mode-switch.js"),heading=load("src/mass/reader-gospel-heading.js");

 const display=mod(inputs.display),rows=[],faults=[];let checks=0;const check=(x,m)=>{if(!x)throw Error(m);checks++};
 for(const r of batch.raw){
 const d=collation.days.find(x=>x.principalId===r.day.main.id);
 for(const form of ["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"]){try{
 const context={preview:true,language:"it",production:false};
 const p=repair.prepareChristmasReview(r,d,inputs.dawn,canon,context),gv=heading.gospelHeadingVariantForProper(p.proper,{sourcePath:p.proper.sourcePath});
 const gd=variants.rows.find(x=>x.profile==="GOSPEL_HEADING"&&x.latin===gv.lat)??(d.formularyIndex===2?{latin:gv.lat,it:"Inizio ✠ del santo Vangelo secondo Giovanni."}:null);
 const attach=(corpus,family)=>{const v=api.attachItalianOrdinary(corpus,ordinary,{family,blob:map.get("data/presentation/reader-text-"+family.toLowerCase()+".v1.json").blob,gospelVariant:gv,gospelDraft:gd});for(const c of p.canonCues){const u=v.blocks.flatMap(b=>b.units??[]).find(u=>u.cue_id===c.cueId);check(u&&u.latin===c.originalLatin[family],"CANON_SOURCE");u.latin=c.selectedLatin;u.italian=c.selectedItalian;}return v};
 const data={sectionMap,canonSourceMap,frenchOrdinary,lowCorpus:attach(low,"LOW"),sungCorpus:attach(sung,"SUNG")};
 const resolvedMass=session.makeResolvedMass({date:d.date,form,presentationMode:"LIVE",calendarCelebration:{id:d.principalId},proper:{status:"READY",data:p.proper},provenance:{gloria:true,credo:true,faithfulCommunicantsPresent:true,sequencePresent:false}});
 const plan=session.compileMassPlan(resolvedMass),prepared={session:{resolvedMass,plan},readerPreferences:{language:"it"}},models=[],detail=[];
 for(const m of ["LIVE","MISSAL"]){
 const source=mode.buildReaderModeModels({prepared,data,mode:m,directSourceCurated:m==="LIVE"}).presentationModel;
 const base=visibility.createItalianVisibilityReview({readerModel:source,prepared}),model=display.projectChristmasIncarnation({model:source,prepared,context}),v=visibility.createItalianVisibilityReview({readerModel:model,prepared});
 const all=model.cards.flatMap(c=>c.paragraphs),old=source.cards.flatMap(c=>c.paragraphs);
 check(v.visible.length===base.visible.length+(d.formularyIndex===2?4:2),"VISIBLE_COUNT");
 const projected=model.cards.filter(c=>c.reviewIncarnation),credo=projected.filter(c=>c.reviewIncarnation.kind==="CREDO"),gospel=projected.filter(c=>c.reviewIncarnation.kind==="GOSPEL");
 check(credo.length===3&&credo[1].paragraphs.length===1&&credo[1].paragraphs[0].id==="AO.SM.C0096","CREED_BOUNDARY");check(credo[1].reviewIncarnation.action===(form==="LOW"?"GENUFLECT":"KNEEL"),"CREED_ACTION");check(credo[2].reviewIncarnation.action==="RESUME_SOURCE_POSTURE"&&credo[2].paragraphs[0].id==="AO.SM.C0097","CREED_RESUME");
 check(JSON.stringify(all.filter(x=>!x.reviewDisplayOnly))===JSON.stringify(old.filter(x=>!(d.formularyIndex===2&&x.id==="GOSPEL.1"))),"UNRELATED_PARAGRAPH_PARITY");
 if(d.formularyIndex===2){
 const pieces=all.filter(x=>x.sourceParagraphId==="GOSPEL.1");check(pieces.length===3,"GOSPEL_FRAGMENTS");for(const key of ["primary","alternate"])check(pieces.map(x=>x[key]).join("")===old.find(x=>x.id==="GOSPEL.1")[key],"GOSPEL_TEXT_PARITY_"+key);
 check(gospel.length===3&&gospel[1].reviewIncarnation.action==="GENUFLECT"&&gospel[2].reviewIncarnation.action==="STAND","GOSPEL_POSTURE");
 check(gospel[1].paragraphs[0].speakerRole===(form==="SOLEMN"?"DEACON":"PRIEST"),"GOSPEL_ACTOR");
 }else check(gospel.length===0,"GOSPEL_SCOPE");
 check(v.visible.some(c=>(c.sourceSectionId??c.sectionId)==="AO.CARD.030"||Number(c.sourceSequence)===30)===p.normalLastGospel,"LAST_GOSPEL");
 for(let i=0;i<v.visible.length;i++){check(v.nextVisibleCard(v.visible[i],"next")?.sectionId===v.visible[i+1]?.sectionId,"NEXT");check(v.nextVisibleCard(v.visible[i],"previous")?.sectionId===v.visible[i-1]?.sectionId,"PREV");}
 let rejected=false;try{display.projectChristmasIncarnation({model,prepared,context})}catch{rejected=true}check(rejected,"NO_DOUBLE_PROJECTION");
 models.push(model);detail.push({mode:m,base:base.visible.length,visible:v.visible.length,actions:projected.map(c=>[c.reviewIncarnation.kind,c.reviewIncarnation.segment,c.reviewIncarnation.action])});
 }
 for(const [a,b] of [[models[0],models[1]],[models[1],models[0]]])for(const c of a.cards.filter(c=>c.reviewIncarnation)){const anchor=display.captureIncarnationReviewAnchor(c),found=display.findIncarnationReviewCard(b,anchor);check(found.reviewIncarnation.action===c.reviewIncarnation.action,"MODE_ANCHOR");}
 rows.push({id:d.principalId,form,models:detail});
 }catch(e){faults.push({id:d.principalId,form,error:String(e)})}}}
 return {checks,rows,faults,productionApproved:false,readerLaunchAllowed:false};
}
