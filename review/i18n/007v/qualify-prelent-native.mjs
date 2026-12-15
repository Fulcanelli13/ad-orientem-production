// 007Q: executable isolated native reader replay, review-only.
export function qualifyPreLentNative(files,inputs){
 inputs={...inputs,...inputs.snapshot};
 const map=new Map(files.map(x=>[x.path,x]));
 const resolve=(p,q)=>{const a=p.split("/").slice(0,-1);for(const s of q.split("/"))if(s==="..")a.pop();else if(s!==".")a.push(s);return a.join("/")};
 const exports=s=>[...s.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|class)\s+(\w+)/g)].map(m=>m[1]);
 const strip=s=>s.replace(/export\s+(?=(?:async\s+)?function\*?\s+|const\s+|class\s+)/g,"");
 const mod=s=>Function(strip(s)+"\nreturn {"+exports(s).join(",")+"};")();
 const api=mod(inputs.nativePatch),repair=mod(inputs.octavePatch),visibility=mod(inputs.visibility);
 const cache=new Map();function load(p){if(cache.has(p))return cache.get(p);const f=map.get(p);if(!f)throw Error("MISSING "+p);let s=api.patchItalianNativeReader(p,f.content,f.blob);const names=exports(s);s=strip(s.replace(/import\s*\{([\s\S]*?)\}\s*from\s*["']([^"']+)["'];?/g,(_,n,q)=>"const {"+n.replace(/\bas\b/g,":")+"}=load("+JSON.stringify(resolve(p,q))+");")).replace(/import\.meta\.url/g,JSON.stringify("file:///"+p));const r=Function("load",s+"\nreturn {"+names.join(",")+"};")(load);cache.set(p,r);return r;}
 const json=p=>JSON.parse(map.get("data/presentation/"+p+".json").content);
 const low=json("reader-text-low.v1"),sung=json("reader-text-sung.v1"),canonSourceMap=json("reader-canon-source-map.v1"),sectionMap=json("reader-section-map.v0.13.1"),frenchOrdinary=json("reader-french-ordinary.v1");
 const {ordinary,variants,canon,pkg,collation,batch}=inputs;
 const session=load("src/mass/session-engine.js"),mode=load("src/mass/reader-mode-switch.js"),heading=load("src/mass/reader-gospel-heading.js");
 let checks=0;const check=(x,m)=>{if(!x)throw Error(m);checks++};const rows=[],faults=[];
 for(const r of batch.raw){
  const d=collation.dates.find(x=>x.date===r.date);
  for(const form of ["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"])for(const conventual of [false]){
   const ctx={preview:true,language:"it",production:false,form,conventual};
   try{
    const p=repair.preparePreLentReview(r,d,ctx),gv=heading.gospelHeadingVariantForProper(p.proper,{sourcePath:p.proper.sourcePath});
    const gd=variants.rows.find(x=>x.profile==="GOSPEL_HEADING"&&x.latin===gv.lat);
    const attach=(corpus,family)=>{const v=api.attachItalianOrdinary(corpus,ordinary,{family,blob:map.get("data/presentation/reader-text-"+family.toLowerCase()+".v1.json").blob,gospelVariant:gv,gospelDraft:gd});for(const c of p.canonCues){const u=v.blocks.flatMap(b=>b.units??[]).find(u=>u.cue_id===c.cueId);check(u&&u.latin===c.originalLatin[family],"CANON_ORIGINAL");u.latin=c.selectedLatin;u.italian=c.selectedItalian;}return v};
    const data={sectionMap,canonSourceMap,frenchOrdinary,lowCorpus:attach(low,"LOW"),sungCorpus:attach(sung,"SUNG")};
    const resolvedMass=session.makeResolvedMass({date:d.date,form,presentationMode:"LIVE",calendarCelebration:{id:d.id},proper:{status:"READY",data:p.proper},provenance:{gloria:p.proper.showGloria,credo:p.proper.showCredo,faithfulCommunicantsPresent:true,sequencePresent:false}});
    const plan=session.compileMassPlan(resolvedMass),prepared={session:{resolvedMass,plan},readerPreferences:{language:"it"}};
    check(plan.normalLastGospel===true&&plan.blessingAllowed===true,"EXIT");
    const row={date:d.date,id:d.id,form,conventual,commemoration:false,models:[]};
    for(const m of ["LIVE","MISSAL"]){
     const model=mode.buildReaderModeModels({prepared,data,mode:m,directSourceCurated:m==="LIVE"}).presentationModel;
     const v=visibility.createItalianVisibilityReview({readerModel:model,prepared}),ps=v.visible.flatMap(c=>c.paragraphs),ids=ps.map(x=>x.id),include=false;
     check(v.visible.some(c=>(c.sourceSectionId??c.sectionId)==="AO.CARD.003")===d.flags[0],"GLORIA");
     check(v.visible.some(c=>(c.sourceSectionId??c.sectionId)==="AO.CARD.009"),"CREDO");
     check(v.visible.some(c=>(c.sourceSectionId??c.sectionId)==="AO.CARD.030"||Number(c.sourceSequence)===30),"LAST_GOSPEL");
     const tract=ps.filter(x=>x.liturgicalGroup==="AO.CHANT.TRACT"||x.sourcePath?.endsWith("Graduale#TRACT"));
     check(tract.length===(p.splitWitness?1:0),"TRACT_COUNT");
     if(p.splitWitness){check(tract[0].id==="ALLELUIA_TRACT_SEQUENCE.1","TRACT_SLOT");check([tract[0].primary,tract[0].secondary,tract[0].alternate].includes(p.splitWitness.parts[1].it),"TRACT_IT:"+JSON.stringify(tract[0]));check(ids.indexOf("GRADUAL.1")<ids.indexOf(tract[0].id)&&ids.indexOf(tract[0].id)<ids.indexOf("GOSPEL.1"),"CHANT_ORDER");}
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
     row.models.push({mode:m,visibleCards:v.visible.length,canon:p.variant,tract:tract.map(x=>({id:x.id,sourcePath:x.sourcePath})),prayerParagraphs:ids.filter(x=>/^(COLLECT_SET|SECRET_SET|POSTCOMMUNION_SET)\./.test(x)),preface:ps.filter(x=>x.id==="PREFACE.1").map(x=>x.primary)});
    }
    rows.push(row);
   }catch(e){faults.push({date:d.date,form,conventual,error:String(e)});}
  }
 }
 return {checks,rows,faults,productionApproved:false,readerLaunchAllowed:false};
}
