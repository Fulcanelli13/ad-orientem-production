import {readFileSync} from 'node:fs';
function qualify(a,b,l,c){
 let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const files={...a.files,...b.files},seen=new Set();
 for(const d of [a,b,l,c])assert(d.productionApproved===false,"approval");
 for(const d of [l,c])assert(d.releaseAuthorized===false,"release");
 for(const r of l.rows){const f=files[r.path];assert(f.blob===r.blob&&eq(f.sections[r.header],r.lines),"Latin source");assert(r.runtimeAllowed===false,"runtime");assert(r.status==="READING_EDITION_HELD"?r.es===null:typeof r.es==="string"&&r.es.trim(),"draft hold");const id=r.sunday+"/"+r.header;assert(!seen.has(id),"identity");seen.add(id);
 if(r.spanishWitness){const s=r.spanishWitness;assert(files[s.path]?.blob===s.blob&&eq(files[s.path].sections[r.header],s.lines),"Spanish witness");}
 if(r.status.startsWith("ORATION"))assert(r.conclusionStatus==="CONTEXT_HELD","conclusion");
 if(r.aliasWitness){const s=r.aliasWitness;assert(files[s.path]?.blob===s.blob&&eq(files[s.path].sections[s.header],s.lines),"alias");}
 if(r.header==="[Introitus]"){const ant=r.es.split("\n").filter(s=>s.startsWith("℣. "));assert(ant.length===2&&ant[0]===ant[1],"repeat");}
 }
 assert(l.rows.length===72,"count");
 for(const s of c.schedule){const rows=l.rows.filter(r=>r.sunday===s.sunday);assert(rows.length===9&&rows.every(r=>r.nominalDate===s.nominalDate&&r.key===s.sourceKey),"schedule");assert(new Date(s.nominalDate+"T00:00:00Z").getUTCDay()===0,"Sunday");assert(s.runtimeAllowed===false&&s.preface.nativeSelection==="UNVERIFIED","schedule hold");assert(rows.filter(r=>r.status==="READING_EDITION_HELD").length===2,"reading count");}
 assert(c.schedule[0].status==="DISPLACED_BY_TRINITY_SOURCE_ONLY","Trinity");
 for(const s of c.boundaries){const r=l.rows.find(r=>r.sunday===s.sunday&&r.header==="[Graduale]");assert(s.sourceBlob===r.blob&&s.runtimeAllowed===false,"division");assert([...s.gradual,...s.alleluia].map(x=>x[1]).join("")===r.lines.map(x=>x[1]).join(""),"lossless");assert(s.alleluia[0][1].startsWith("Allelúja, allelúja."),"marker");}
 for(const r of c.commemorations){assert(files[r.path].blob===r.blob&&eq(files[r.path].sections[r.header],r.lines),"commemoration");assert(r.es===null&&r.runtimeAllowed===false&&r.status==="RECENSION_HELD","hold");}
 assert(c.commemorations.length===6&&c.boundaries.length===8,"extra counts");
 assert(files[c.wrapper.path].blob===c.wrapper.blob&&files[c.wrapper.path].raw.split("\n")[0]===c.wrapper.aliasLine[1],"wrapper");
 return {checks,sourceFiles:Object.keys(files).length,records:l.rows.length,status:l.rows.reduce((a,r)=>(a[r.status]=(a[r.status]??0)+1,a),{}),spanishWitnesses:l.rows.filter(r=>r.spanishWitness).length,commemorations:c.commemorations.length,splitCandidates:c.boundaries.length};
}
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
console.log(JSON.stringify(qualify(...["./latin-witnesses.json","./espanol-witnesses.json","./sunday-ledger.json","./seasonal-context.json"].map(load)),null,2));
