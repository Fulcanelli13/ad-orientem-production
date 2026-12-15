// Executed pinned-source qualification: {"checks":66,"rejections":14,"lessons":4,"readingParagraphs":22,"canticleRows":11,"collects":4,"cueRows":12,"graphStates":16,"readingVariants":5,"canticleVariants":2,"collectVariants":0,"nativeReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_VIGIL_PROPHECIES:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const norm=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/æ/g,"ae").replace(/œ/g,"oe").replace(/\b[vrl]\.\s*/g,"").replace(/[^a-z]+/g," ").trim();
export function compare(native,witness){let a=norm(native).split(" "),b=norm(witness).split(" ");assert(a.length===b.length,"TOKEN_COUNT");return a.flatMap((s,i)=>s===b[i]?[]:[{index:i,native:s,witness:b[i]}]);}
export function inspect(source,graph,lines,m,c){
 assert(m.schema==="AO_PT_VIGIL_PROPHECY_REVIEW_V1"&&m.status==="REVIEW_ONLY"&&m.productionApproved===false&&m.canOpenLiveSession===false&&c.language==="pt"&&c.preview===true&&c.production===false&&["LIVE","MISSAL"].includes(c.mode),"GATE");
 assert(m.lessons.length===4&&source.length===4,"COUNT");
 for(let i=0;i<4;i++){const l=m.lessons[i],s=source[i],n=i+1,prefix="EV-PROP-"+n+"-",state="EV-LESS-"+String(n).padStart(2,"0")+"-";
 assert(l.stateId===s.stateId&&l.reference===s.reference&&eq(l.segments,s.segments),"OWNER");
 const test=(r,la,id)=>assert(r.latin===la&&r.id===id&&r.pt.trim()&&r.renderAllowed===false,"PARAGRAPH:"+id);
 assert(l.readings.length===s.latinParagraphs.length,"READING_COUNT");l.readings.forEach((r,j)=>test(r,s.latinParagraphs[j],prefix+"T"+(j+1)));
 assert(l.canticle.length===(s.canticle?.latin.length??0)&&l.canticleReference===(s.canticle?.reference??null),"CANTICLE_COUNT");l.canticle.forEach((r,j)=>test(r,s.canticle.latin[j],prefix+"CANT"+(j+1)));
 assert(l.collect.latin===s.collectLatin&&l.collect.id===prefix+"COLLECT"&&l.collect.bodyPt.trim()&&l.collect.conclusionPt.trim()&&l.collect.amenPt==="Ámen."&&!l.collect.renderAllowed,"COLLECT");
 assert(l.collect.bodyLatin+" "+l.collect.conclusionLatin+" "+l.collect.amenLatin===s.collectLatin,"PRAYER_SPLIT");
 assert(eq(l.states.map(r=>r.id),["READ","OREM","KNEEL","RISE"].map(k=>state+k))&&eq(l.states.map(r=>r.posture),["SIT","STAND","KNEEL","STAND"]),"STATES");
 for(const r of l.states){let g=graph.find(g=>g.id===r.id);assert(g&&g.posture_state===r.posture&&g.action_state===r.action,"GRAPH");}
 assert(eq(l.cues.map(r=>[r.id,r.latin,r.stateId]),[[prefix+"O","Oremus.",state+"OREM"],[prefix+"K","Flectamus genua.",state+"KNEEL"],[prefix+"R","Levate.",state+"RISE"]])&&l.cues.every(r=>r.pt.trim()&&!r.renderAllowed),"CUES");
 assert(l.noDeoGratias===true&&l.noSpokenHeading===true,"LESSON_RESPONSE");
 assert(l.witness.reading===lines[l.witness.readingLine0]&&eq(l.witness.readingDifferences,compare(s.latinParagraphs.join(" "),l.witness.reading)),"READING_WITNESS");
 assert(l.witness.canticleLines0.length===l.canticle.length&&eq(l.witness.canticles,l.witness.canticleLines0.map(j=>lines[j])),"CHANT_WITNESS");
 assert(eq(l.witness.canticleDifferences,l.canticle.map((r,j)=>compare(r.latin,l.witness.canticles[j]))),"CHANT_DIFF");
 assert(l.witness.collect===lines[l.witness.collectLine0]&&l.witness.conclusionMacro===lines[l.witness.collectLine0+1]&&l.witness.conclusionMacro==="$Per Dominum"&&eq(l.witness.collectDifferences,compare(l.collect.bodyLatin,l.witness.collect)),"COLLECT_WITNESS");
 }
 return {canOpenLiveSession:false,canRenderAsReading:false,productionApproved:false};
}
export function qualify(source,graph,lines,m){
 let checks=0,rejections=0;const check=(x,s)=>{assert(x,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_VIGIL_PROPHECIES:")}check(ok,"REJECT");rejections++};
 const before=JSON.stringify([source,graph,lines]);for(const mode of ["LIVE","MISSAL"]){const o=inspect(source,graph,lines,m,{language:"pt",mode,preview:true,production:false});check(!o.canOpenLiveSession&&!o.canRenderAsReading&&!o.productionApproved,"HOLD");}
 for(const l of m.lessons){for(const r of [...l.readings,...l.canticle,...l.cues])check(r.latin.trim()&&r.pt.trim()&&!r.renderAllowed,"TEXT");check(l.collect.amenPt==="Ámen."&&l.collect.conclusionPt.trim(),"ORATION");}
 const c={language:"pt",mode:"LIVE",preview:true,production:false};
 for(const mutate of [x=>x.productionApproved=true,x=>x.lessons.pop(),x=>x.lessons[0].readings.pop(),x=>x.lessons[1].canticle.pop(),x=>x.lessons[2].states[2].posture="STAND",x=>x.lessons[3].cues[1].stateId="EV-LESS-04-RISE",x=>x.lessons[0].noDeoGratias=false,x=>x.lessons[1].collect.amenPt="",x=>x.lessons[0].witness.readingDifferences.pop(),x=>x.lessons[3].witness.reading="bad"]){const copy=JSON.parse(JSON.stringify(m));mutate(copy);reject(()=>inspect(source,graph,lines,copy,c));}
 for(const delta of [{mode:"SIMPLE"},{language:"it"},{preview:false},{production:true}])reject(()=>inspect(source,graph,lines,m,{...c,...delta}));
 check(before===JSON.stringify([source,graph,lines]),"IMMUTABLE");
 return {checks,rejections,lessons:m.lessons.length,readingParagraphs:m.lessons.reduce((a,l)=>a+l.readings.length,0),canticleRows:m.lessons.reduce((a,l)=>a+l.canticle.length,0),collects:4,cueRows:12,graphStates:16,readingVariants:m.lessons.reduce((a,l)=>a+l.witness.readingDifferences.length,0),canticleVariants:m.lessons.reduce((a,l)=>a+l.witness.canticleDifferences.flat().length,0),collectVariants:m.lessons.reduce((a,l)=>a+l.witness.collectDifferences.length,0),nativeReplays:0,approvedTexts:0};
}