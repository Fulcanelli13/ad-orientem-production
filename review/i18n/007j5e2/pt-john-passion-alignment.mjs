// Executed retained-source qualification: {"checks":116,"rejections":10,"alignedSegments":100,"portugueseBoundaryRepairs":1,"nativeParagraphProposals":4,"missingPassages":2,"nativeReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_JOHN_ALIGNMENT:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const replace=(s,a,b)=>{assert(s.split(a).length===2,"ANCHOR:"+a);return s.replace(a,b)};
const parse=s=>{let a=[],last=0,role="C";for(const x of s.matchAll(/(?:^|\s)([CJS])\.\s*/g)){if(s.slice(last,x.index).trim())a.push({role,text:s.slice(last,x.index).trim()});role=x[1];last=x.index+x[0].length}if(s.slice(last).trim())a.push({role,text:s.slice(last).trim()});return a};
const norm=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/æ/g,"ae").replace(/œ/g,"oe").replace(/\b[cjs]\.\s*/g,"").replace(/[^a-z]+/g," ").trim();
export function reconcile(prior,native,edits,repairs){
 const p=prior.passion;assert(p.status==="PASSAGE_WITNESS_ONLY"&&p.renderAllowed===false,"SOURCE");
 let before=p.historicalPortuguese.before;for(const e of edits)before=replace(before,e.from,e.to);
 const after=p.historicalPortuguese.after;
 const la=[p.latin.before,p.latin.after].map(parse),pt=[before,after].map(parse);
 const aligned=la.map((part,j)=>{assert(part.length===pt[j].length,"COUNT");return part.map((r,i)=>{assert(r.role===pt[j][i].role,"ROLE:"+j+":"+i);return {id:"GF.PASSION."+j+"."+String(i+1).padStart(3,"0"),role:r.role,latin:r.text,pt:pt[j][i].text,status:"PROVISIONAL_ROLE_ALIGNMENT",renderAllowed:false}})});
 assert(eq(aligned.map(a=>a.length),[99,1]),"EXPECTED_BOUNDARY");
 assert(aligned[0].at(-1).latin.includes("trádidit spíritum")&&aligned[0].at(-1).pt.endsWith("entregou o espírito!")&&aligned[1][0].role==="C","DEATH");
 const original=native.passion.preDeath,corrected=[...original];
 for(const r of repairs){assert(Number.isInteger(r.paragraph)&&r.paragraph>=0&&r.paragraph<corrected.length,"PARAGRAPH");corrected[r.paragraph]=replace(corrected[r.paragraph],r.from,r.to);}
 assert(norm(corrected.join(" "))===norm(p.latin.before)&&norm(native.passion.postDeath.join(" "))===norm(p.latin.after),"TOKEN_PARITY");
 const changes=corrected.map((text,i)=>({paragraph:i,original:original[i],proposed:text})).filter(x=>x.original!==x.proposed);
 // Native voice anchors must survive the proposed replacements. This is not a native controller replay.
 for(let i=0;i<corrected.length;i++){let pos=0;for(const turn of native.passion.voiceTurns.preDeath[i]){const a=corrected[i].indexOf(turn.start,pos),b=corrected[i].indexOf(turn.end,a);assert(a>=pos&&b>=a,"NATIVE_VOICE_ANCHOR:"+i);pos=b+turn.end.length;}}
 const collect={original:native.firstLesson.collect,proposed:replace(native.firstLesson.collect,"concede novis","concede nobis"),status:"PROPOSED_TYPO_CORRECTION"};
 return {originalPortuguese:p.historicalPortuguese,correctedPortuguese:{before,after},aligned,deathPause:{latin:p.latin.pause,pt:p.historicalPortuguese.pause,kind:"GESTURE_AND_SILENCE_NOT_SPOKEN"},nativeLatinRepair:{changes,postDeathUnchanged:true,normalizedWitnessParity:true,voiceAnchorsPreserved:true,collect,installed:false},status:"ROLE_SEQUENCE_RECONCILED_VERSE_REVIEW_PENDING",renderAllowed:false};
}
export function inspect(prior,native,m){
 assert(m.schema==="AO_PT_JOHN_PASSION_ALIGNMENT_V1"&&m.status==="REVIEW_ONLY"&&m.productionApproved===false&&m.canOpenLiveSession===false,"GATE");
 const r=reconcile(prior,native,m.edits,m.repairs);assert(eq(r,m.result),"REPRODUCIBILITY");
 assert(m.result.renderAllowed===false&&m.result.nativeLatinRepair.installed===false,"HOLD");return {productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false};
}
export function qualify(prior,native,m){
 let checks=0,rejections=0;const check=(v,s)=>{assert(v,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_JOHN_ALIGNMENT:")}check(ok,"REJECT");rejections++};
 const initial=JSON.stringify([prior,native]);const o=inspect(prior,native,m);check(!o.canOpenLiveSession&&!o.canRenderAsReading&&!o.productionApproved,"GATE");
 for(const a of m.result.aligned)for(const r of a)check(r.latin.trim()&&r.pt.trim()&&!r.renderAllowed&&["C","J","S"].includes(r.role),"PAIR");
 for(const r of m.result.nativeLatinRepair.changes)check(r.original===native.passion.preDeath[r.paragraph]&&r.proposed!==r.original,"PATCH");
 for(const mutate of [x=>x.productionApproved=true,x=>x.canOpenLiveSession=true,x=>x.edits.pop(),x=>x.repairs.shift(),x=>x.repairs.pop(),x=>x.result.aligned[0][76].role="S",x=>x.result.nativeLatinRepair.installed=true,x=>x.result.deathPause.kind="SPOKEN",x=>x.result.aligned[0].pop(),x=>x.result.renderAllowed=true]){const c=JSON.parse(JSON.stringify(m));mutate(c);reject(()=>inspect(prior,native,c));}
 check(initial===JSON.stringify([prior,native]),"IMMUTABLE");
 return {checks,rejections,alignedSegments:m.result.aligned.flat().length,portugueseBoundaryRepairs:m.edits.length,nativeParagraphProposals:m.result.nativeLatinRepair.changes.length,missingPassages:m.repairs.filter(r=>r.kind==="OMISSION").length,nativeReplays:0,approvedTexts:0};
}