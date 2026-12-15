// Executed qualification: {"checks":190,"rejections":10,"alignedRoleSegments":94,"processionTextRows":84,"sourceRubricRows":37,"macroExpansions":5,"nativeReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_PALM_COMPLETION:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const roles=s=>{let out=[],last=0,role="C";for(const z of s.matchAll(/(?:^|\s)(C|S)\.\s*|(?:^|\s)(\+\+)\s*/g)){if(s.slice(last,z.index).trim())out.push({role,text:s.slice(last,z.index).trim()});role=z[1]??"J";last=z.index+z[0].length}if(s.slice(last).trim())out.push({role,text:s.slice(last).trim()});return out};
export function reconcilePassion(prior,corrections){
 let text=prior.passion.rawPortuguese;
 for(const c of corrections){assert(text.split(c.from).length===2,"PATCH:"+c.reference);text=text.replace(c.from,c.to)}
 const parts=text.split("\n"+prior.passion.deathPause.portugueseRubric+"\n").map(roles);
 assert(parts.length===2&&eq(parts.map(p=>p.length),[91,3]),"DEATH_SPLIT");
 return {correctedPortuguese:text,aligned:parts.map((part,j)=>part.map((p,i)=>{const l=prior.passion.latinParts[j][i];assert(l&&l.role===p.role&&p.text.trim(),"ROLE:"+j+":"+i);return {id:"PALM.PASSION."+j+"."+String(i+1).padStart(3,"0"),role:l.role,latin:l.text,pt:p.text,status:"PROVISIONAL_ROLE_ALIGNMENT",renderAllowed:false}}))};
}
export function inspect(prior,m){
 assert(m.schema==="AO_PT_PALM_COMPLETION_V1"&&m.status==="REVIEW_ONLY"&&!m.productionApproved&&!m.canOpenLiveSession,"GATE");
 assert(prior.passion.rawPortuguese===m.passion.originalPortuguese&&prior.passion.rawLatin===m.passion.originalLatin,"ORIGINAL");
 const r=reconcilePassion(prior,m.passion.corrections);
 assert(eq(r.correctedPortuguese,m.passion.correctedPortuguese)&&eq(r.aligned,m.passion.aligned),"REPRODUCIBILITY");
 assert(m.passion.alignmentStatus==="ROLE_SEQUENCE_RECONCILED_VERSE_REVIEW_PENDING"&&m.passion.deathPause.kind==="GESTURE_AND_SILENCE_NOT_SPOKEN","REVIEW_STATUS");
 const rows=prior.procession.rawLatinPrelude.split("\n");assert(eq(rows,m.procession.sourceRows),"RITE_SOURCE");
 const expected=rows.map((la,i)=>({la,row:i+1})).filter(x=>x.la.trim()&&!/^(!|#|_$)/.test(x.la));
 assert(m.procession.units.length===expected.length&&new Set(m.procession.units.map(x=>x.row)).size===expected.length,"RITE_COUNT");
 for(let i=0;i<expected.length;i++){let a=expected[i],u=m.procession.units[i];assert(a.row===u.row&&a.la===u.sourceLatin&&u.pt.trim()&&!u.renderAllowed,"RITE_ROW:"+a.row);}
 const macros=m.procession.units.filter(u=>u.sourceLatin.startsWith("$"));assert(macros.length===5&&macros.every(u=>u.kind==="MACRO_EXPANSION_REVIEW"&&u.expandedLatin&&!u.expandedLatin.includes("$")),"MACROS");
 const dox=macros.filter(u=>u.sourceLatin==="$Gloria");assert(dox.length===3&&dox.every(u=>u.pt.includes("Glória ao Pai")),"RITE_DOXOLOGY");
 assert(m.procession.units.filter(u=>u.row===69).length===1&&m.procession.units.find(u=>u.row===69).hold==="LATIN_TECERUNT_TYPO_RETAINED","GOSPEL");
 assert(m.procession.units.find(u=>u.row===144).pt.endsWith(",")&&m.procession.units.filter(u=>u.row===145||u.row===147).map(u=>u.pt).every(p=>p===m.procession.units.find(u=>u.row===145).pt),"ENTRY_REFRAIN");
 assert(m.procession.rubrics.length===rows.filter(l=>/^! /.test(l)).length&&m.procession.rubrics.every(u=>rows[u.row-1]===u.sourceLatin&&!u.renderAllowed),"RUBRICS");
 return {productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false};
}
export function qualify(prior,m){
 let checks=0,rejections=0;const check=(x,s)=>{assert(x,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_PALM_COMPLETION:")}check(ok,"REJECT");rejections++};
 const before=JSON.stringify(prior);const result=inspect(prior,m);check(!result.productionApproved&&!result.canOpenLiveSession&&!result.canRenderAsReading,"GATE");
 for(let j=0;j<2;j++)for(let i=0;i<m.passion.aligned[j].length;i++){const p=m.passion.aligned[j][i],l=prior.passion.latinParts[j][i];check(p.role===l.role&&p.latin===l.text&&p.pt.trim()&&!p.renderAllowed,"ROLE");}
 for(const u of m.procession.units)check(u.sourceLatin===m.procession.sourceRows[u.row-1]&&u.pt.trim()&&!u.renderAllowed,"ROW");
 for(const mutate of [x=>x.productionApproved=true,x=>x.passion.corrections.pop(),x=>x.passion.aligned[0][15].role="J",x=>x.passion.correctedPortuguese+=" ",x=>x.passion.alignmentStatus="APPROVED",x=>x.passion.deathPause.kind="SPOKEN",x=>x.procession.units.pop(),x=>x.procession.units[0].pt="",x=>x.procession.units.find(u=>u.sourceLatin==="$Gloria").pt="omit",x=>x.procession.rubrics.pop()]){const copy=JSON.parse(JSON.stringify(m));mutate(copy);reject(()=>inspect(prior,copy));}
 check(before===JSON.stringify(prior),"IMMUTABLE");
 return {checks,rejections,alignedRoleSegments:m.passion.aligned.flat().length,processionTextRows:m.procession.units.length,sourceRubricRows:m.procession.rubrics.length,macroExpansions:m.procession.units.filter(u=>u.kind==="MACRO_EXPANSION_REVIEW").length,nativeReplays:0,approvedTexts:0};
}