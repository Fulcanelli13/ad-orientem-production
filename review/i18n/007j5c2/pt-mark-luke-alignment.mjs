// Executed pinned-witness qualification: {"checks":162,"rejections":12,"alignedRoleSegments":144,"editorialProposals":6,"nativeReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_HOLY_WEEK_ALIGNMENT:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const parse=(s,pt)=>{const re=pt?/(?:^|\s)(C|S)\.\s*|(?:^|\s)(\+\+)\s*/g:/(?:^|\s)([CJS])\.\s*/g;let a=[],last=0,role="C";for(const x of s.matchAll(re)){if(s.slice(last,x.index).trim())a.push({role,text:s.slice(last,x.index).trim()});role=x[1]??"J";last=x.index+x[0].length}if(s.slice(last).trim())a.push({role,text:s.slice(last).trim()});return a};
export function reconcile(day,edits){
 const p=day.passion;assert(p&&p.status==="PASSAGE_BOUNDARIES_RECOVERED_ROLE_ALIGNMENT_PENDING","OWNER");
 let before=p.portuguese.before;
 for(const e of edits){assert(before.split(e.from).length===2,"PATCH:"+e.reference);before=before.replace(e.from,e.to);}
 const after=p.portuguese.after;
 const original=[parse(p.latin.before,false),parse(p.latin.after,false)];
 assert(eq(original,p.roles.latin),"LATIN_ROLES");
 const pt=[parse(before,true),parse(after,true)];
 const aligned=original.map((part,j)=>{assert(part.length===pt[j].length,"COUNT:"+j);return part.map((l,i)=>{const r=pt[j][i];assert(l.role===r.role&&l.text.trim()&&r.text.trim(),"ROLE:"+j+":"+i);return {id:day.sourcePath.split("/")[1]+".PASSION."+j+"."+String(i+1).padStart(3,"0"),role:l.role,latin:l.text,pt:r.text,status:"PROVISIONAL_ROLE_ALIGNMENT",renderAllowed:false};})});
 assert(before.endsWith(p.portuguese.deathSentence)&&after===p.portuguese.after,"DEATH_BOUNDARY");
 return {date:day.date,sourcePath:day.sourcePath,citation:p.citation,originalPortuguese:{before:p.portuguese.before,after:p.portuguese.after},originalLatin:{before:p.latin.before,after:p.latin.after},edits,correctedPortuguese:{before,after},aligned,pause:{...p.pause,latinWitness:p.latin.pauseWitness,portugueseWitness:p.portuguese.pauseWitness,renderAllowed:false},status:"ROLE_SEQUENCE_RECONCILED_VERSE_REVIEW_PENDING",renderAllowed:false};
}
export function inspect(prior,m){
 assert(m.schema==="AO_PT_HOLY_WEEK_ALIGNMENT_V1"&&m.status==="REVIEW_ONLY"&&m.productionApproved===false&&m.canOpenLiveSession===false,"GATE");
 const days=prior.days.filter(d=>d.passion);assert(days.length===2&&m.days.length===2,"DAYS");
 for(const day of days){const rows=m.days.filter(d=>d.date===day.date);assert(rows.length===1,"DATE");const r=rows[0],expected=reconcile(day,r.edits);assert(eq(expected,r),"REPRODUCIBILITY");
 assert(r.pause.kind==="GESTURE_AND_SILENCE_NOT_SPOKEN"&&r.pause.renderAllowed===false&&r.renderAllowed===false,"PAUSE");
 assert(r.aligned.flat().every(x=>!x.renderAllowed&&x.status==="PROVISIONAL_ROLE_ALIGNMENT"),"HOLD");
 assert(r.aligned[0].at(-1).latin.includes("exspirávit")&&r.aligned[0].at(-1).role==="C"&&r.aligned[1][0].role==="C","DEATH_ROLE");
 }
 return {canOpenLiveSession:false,canRenderAsReading:false,productionApproved:false};
}
export function qualify(prior,m){
 let checks=0,rejections=0;const check=(x,s)=>{assert(x,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_HOLY_WEEK_ALIGNMENT:")}check(ok,"REJECT");rejections++};
 const before=JSON.stringify(prior);const o=inspect(prior,m);check(!o.canOpenLiveSession&&!o.canRenderAsReading&&!o.productionApproved,"GATE");
 for(const day of m.days){const p=prior.days.find(d=>d.date===day.date).passion;for(let j=0;j<2;j++)for(let i=0;i<day.aligned[j].length;i++){const r=day.aligned[j][i],l=p.roles.latin[j][i];check(r.latin===l.text&&r.role===l.role&&r.pt.trim()&&!r.renderAllowed,"PAIR");}
 check(day.correctedPortuguese.after===day.originalPortuguese.after,"TAIL");check(new Set(day.aligned.flat().map(x=>x.id)).size===day.aligned.flat().length,"IDS");}
 for(const mutate of [x=>x.productionApproved=true,x=>x.canOpenLiveSession=true,x=>x.days.pop(),x=>x.days[0].edits.shift(),x=>x.days[1].edits.shift(),x=>x.days[0].aligned[0][50].role="S",x=>x.days[1].aligned[0][5].role="C",x=>x.days[0].pause.kind="SPOKEN",x=>x.days[1].correctedPortuguese.after+="x",x=>x.days[0].renderAllowed=true,x=>x.days[1].aligned[0][0].renderAllowed=true,x=>x.days[0].status="APPROVED"]){const copy=JSON.parse(JSON.stringify(m));mutate(copy);reject(()=>inspect(prior,copy));}
 check(JSON.stringify(prior)===before,"IMMUTABLE");
 return {checks,rejections,alignedRoleSegments:m.days.reduce((a,d)=>a+d.aligned.flat().length,0),editorialProposals:m.days.reduce((a,d)=>a+d.edits.length,0),nativeReplays:0,approvedTexts:0};
}