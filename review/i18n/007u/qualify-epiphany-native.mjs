// 007Q: executable isolated native reader replay, review-only.
export function qualifyEpiphanyNative(files,inputs){
 inputs={...inputs,...inputs.snapshot};
 const map=new Map(files.map(x=>[x.path,x]));
 const resolve=(p,q)=>{const a=p.split("/").slice(0,-1);for(const s of q.split("/"))if(s==="..")a.pop();else if(s!==".")a.push(s);return a.join("/")};
 const exports=s=>[...s.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|class)\s+(\w+)/g)].map(m=>m[1]);
 const strip=s=>s.replace(/export\s+(?=(?:async\s+)?function\*?\s+|const\s+|class\s+)/g,"");
 const mod=s=>Function(strip(s)+"\nreturn {"+exports(s).join(",")+"};")();
 const api=mod(inputs.nativePatch),repair=mod(inputs.octavePatch),visibility=mod(inputs.visibility),display=mod(inputs.display);
 const cache=new Map();function load(p){if(cache.has(p))return cache.get(p);const f=map.get(p);if(!f)throw Error("MISSING "+p);let s=api.patchItalianNativeReader(p,f.content,f.blob);const names=exports(s);s=strip(s.replace(/import\s*\{([\s\S]*?)\}\s*from\s*["']([^"']+)["'];?/g,(_,n,q)=>"const {"+n.replace(/\bas\b/g,":")+"}=load("+JSON.stringify(resolve(p,q))+");")).replace(/import\.meta\.url/g,JSON.stringify("file:///"+p));const r=Function("load",s+"\nreturn {"+names.join(",")+"};")(load);cache.set(p,r);return r;}
 const json=p=>JSON.parse(map.get("data/presentation/"+p+".json").content);
 const low=json("reader-text-low.v1"),sung=json("reader-text-sung.v1"),canonSourceMap=json("reader-canon-source-map.v1"),sectionMap=json("reader-section-map.v0.13.1"),frenchOrdinary=json("reader-french-ordinary.v1");
 const {ordinary,variants,canon,pkg,collation,batch}=inputs;
 const session=load("src/mass/session-engine.js"),mode=load("src/mass/reader-mode-switch.js"),heading=load("src/mass/reader-gospel-heading.js");
 let checks=0;const check=(x,m)=>{if(!x)throw Error(m);checks++};const rows=[],faults=[];
 for(const r of batch.raw){
  const d=collation.dates.find(x=>x.date===r.date);
  for(const form of ["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"])for(const conventual of form==="LOW"?[false]:[false,true]){
   const ctx={preview:true,language:"it",production:false,form,conventual};
   try{
    const p=repair.prepareYearBoundary(r,d,inputs.drafts,canon,inputs.epiphany,ctx),gv=heading.gospelHeadingVariantForProper(p.proper,{sourcePath:p.proper.sourcePath});
    const gd=variants.rows.find(x=>x.profile==="GOSPEL_HEADING"&&x.latin===gv.lat);
    const attach=(corpus,family)=>{const v=api.attachItalianOrdinary(corpus,ordinary,{family,blob:map.get("data/presentation/reader-text-"+family.toLowerCase()+".v1.json").blob,gospelVariant:gv,gospelDraft:gd});for(const c of p.canonCues){const u=v.blocks.flatMap(b=>b.units??[]).find(u=>u.cue_id===c.cueId);check(u&&u.latin===c.originalLatin[family],"CANON_ORIGINAL");u.latin=c.selectedLatin;u.italian=c.selectedItalian;}return v};
    const data={sectionMap,canonSourceMap,frenchOrdinary,lowCorpus:attach(low,"LOW"),sungCorpus:attach(sung,"SUNG")};
    const resolvedMass=session.makeResolvedMass({date:d.date,form,presentationMode:"LIVE",calendarCelebration:{id:d.id},proper:{status:"READY",data:p.proper},provenance:{gloria:p.proper.showGloria,credo:p.proper.showCredo,faithfulCommunicantsPresent:true,sequencePresent:false}});
    const plan=session.compileMassPlan(resolvedMass),prepared={session:{resolvedMass,plan},readerPreferences:{language:"it"}};
    check(plan.normalLastGospel===true&&plan.blessingAllowed===true,"EXIT");
    const row={date:d.date,id:d.id,form,conventual,commemoration:p.commemorationDecision.include,models:[]},models=[];
    for(const m of ["LIVE","MISSAL"]){
     const source=mode.buildReaderModeModels({prepared,data,mode:m,directSourceCurated:m==="LIVE"}).presentationModel;
     const model=display.projectEpiphanyAdoration({model:source,prepared,context:ctx});
     const epi=d.date==="2027-01-06";
     if(epi){
      const old=source.cards.flatMap(c=>c.paragraphs),all=model.cards.flatMap(c=>c.paragraphs),parts=all.filter(x=>x.sourceParagraphId==="GOSPEL.1");
      check(model.totalCards===source.totalCards+2,"COUNT");
      check(parts.length===3,"PARTS");
      for(const k of ["primary","alternate"])check(parts.map(x=>x[k]).join("")===old.find(x=>x.id==="GOSPEL.1")[k],"TEXT_PARITY_"+k);
      check(JSON.stringify(all.filter(x=>!x.reviewDisplayOnly))===JSON.stringify(old.filter(x=>x.id!=="GOSPEL.1")),"OTHER_PARAGRAPHS");
      const cards=model.cards.filter(c=>c.reviewAdoration);
      check(cards.length===3&&cards.map(c=>c.reviewAdoration.action).join(",")==="STAND,GENUFLECT,STAND","POSTURES");
      check(cards[1].paragraphs.length===1&&cards[1].paragraphs[0].speakerRole===(form==="SOLEMN"?"DEACON":"PRIEST"),"SPEAKER");
      check(cards.every(c=>c.eventIds?.length===0&&c.reviewAdoration.canonicalEventCreated===false),"NO_INVENTED_EVENT");
      let rejected=false;try{display.projectEpiphanyAdoration({model,prepared,context:ctx})}catch{rejected=true}check(rejected,"NO_DOUBLE_PROJECTION");
     }else check(model===source,"NON_EPIPHANY_UNCHANGED");
     models.push(model);
     const v=visibility.createItalianVisibilityReview({readerModel:model,prepared}),ps=v.visible.flatMap(c=>c.paragraphs),ids=ps.map(x=>x.id),include=p.commemorationDecision.include;
     check(v.visible.some(c=>(c.sourceSectionId??c.sectionId)==="AO.CARD.003"),"GLORIA");
     check(v.visible.some(c=>(c.sourceSectionId??c.sectionId)==="AO.CARD.009"),"CREDO");
     check(v.visible.some(c=>(c.sourceSectionId??c.sectionId)==="AO.CARD.030"||Number(c.sourceSequence)===30),"LAST_GOSPEL");
     const cp=ps.find(x=>x.id==="AO.SM.C0157");check(cp,"CANON_CUE");const ct=JSON.stringify(cp);check(p.variant==="ORDINARY"?!ct.includes("diem sacratíssimum"):p.variant==="EPIPHANY"?ct.includes("Unigénitus tuus, in tua tecum"):ct.includes("beátæ Maríæ intemeráta"),"CANON_VARIANT");
     for(const slot of ["COLLECT_SET","SECRET_SET","POSTCOMMUNION_SET"]){check(ids.includes(slot+".1"),"PRINCIPAL_"+slot);check(ids.includes(slot+".2")===include,"COMMEMORATION_"+slot);}
     for(const [slot,label,final] of [["COLLECT_SET","COLLECT","AO.SM.C0074"],["POSTCOMMUNION_SET","POSTCOMMUNION","AO.SM.C0255"]]){
      const a=ids.indexOf(slot+".1"),b=ids.indexOf("R17.ORATION."+label+".G1.AMEN"),c=ids.indexOf("R17.ORATION."+label+".G2.OREMUS"),e=ids.indexOf(slot+".2"),f=ids.indexOf(final);
      check(a>=0&&f>a,"FINAL_AMEN_"+slot);
      if(include){check(a<b&&b<c&&c<e&&e<f,"ORATION_ORDER_"+slot);check(JSON.stringify(ps[c]).includes("Preghiamo."),"OREMUS_IT");}
      else check(b<0&&c<0&&e<0,"OMISSION_"+slot);
     }
     check(!ps.some(x=>x.id?.startsWith("R17.ORATION.SECRET.")),"SILENT_SECRET");
     check(ids.includes("AO.SM.C0174")&&ids.includes("AO.SM.C0181"),"ELEVATIONS");
     for(let k=0;k<v.visible.length;k++){check(v.nextVisibleCard(v.visible[k],"next")?.sectionId===v.visible[k+1]?.sectionId,"NEXT");check(v.nextVisibleCard(v.visible[k],"previous")?.sectionId===v.visible[k-1]?.sectionId,"PREVIOUS");}
     row.models.push({mode:m,visibleCards:v.visible.length,canon:p.variant,prayerParagraphs:ids.filter(x=>/^(COLLECT_SET|SECRET_SET|POSTCOMMUNION_SET)\./.test(x)),preface:ps.filter(x=>x.id==="PREFACE.1").map(x=>x.primary)});
    }
    if(d.date==="2027-01-06")for(const [a,b] of [[models[0],models[1]],[models[1],models[0]]])for(const c of a.cards.filter(x=>x.reviewAdoration)){const anchor=display.captureAdorationReviewAnchor(c),found=display.findAdorationReviewCard(b,anchor);check(found.reviewAdoration.action===c.reviewAdoration.action,"MODE_ANCHOR");}
    rows.push(row);
   }catch(e){faults.push({date:d.date,form,conventual,error:String(e)});}
  }
 }
 return {checks,rows,faults,productionApproved:false,readerLaunchAllowed:false};
}
