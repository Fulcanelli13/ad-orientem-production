import {readFileSync} from 'node:fs';
function qualify(w,main,supp,prayers,litany,history){
 let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
 const prior=new Set([...main.rows,...supp.rows].flatMap(r=>(r.lines??[r.line]).map(n=>r.key+":"+n)));
 const effective=new Map(),rows=[...prayers.rows,...litany.rows];
 for(const l of [prayers,litany])assert(l.productionApproved===false&&l.releaseAuthorized===false,"release guard");
 for(const r of rows){assert(r.runtimeAllowed===false,"runtime");assert(r.sourceBlob===w.files[r.key].blob,"blob");assert(r.lines.map(n=>w.files[r.key].raw.split("\n")[n-1]).join("\n")===r.la,"source range");assert(r.status==="EDITORIAL_DRAFT"?typeof r.es==="string"&&r.es.trim():r.es===null,"hold separation");for(const n of r.lines){const k=r.key+":"+n;assert(!prior.has(k)&&!effective.has(k),"duplicate "+k);effective.set(k,r)}}
 const expected=[["Quad6-5r",254,367,["CRUCEM_TUAM","CRUX_FIDELIS"]],["Quad6-5r",377,434,["COMMUNION_PROCESSION","COMMUNION","COMMUNION_THANKSGIVING"]],["Quad6-6r",267,344,["BAPTISMAL_WATER"]],["Quad6-6r",206,259,["VIGIL_LITANY_1"]],["Quad6-6r",413,445,["VIGIL_LITANY_2"]]];
 for(const [k,start,end,groups] of expected){const ns=w.files[k].raw.split("\n").map((s,i)=>[i+1,s]).filter(([i,s])=>i>=start&&i<=end&&s.trim()&&!/^[_!]/.test(s.trim())).map(([i])=>i);assert(ns.every(n=>groups.includes(effective.get(k+":"+n)?.group)),"coverage "+groups.join("/"));}
 const same=(key,ns)=>assert(new Set(ns.map(n=>effective.get(key+":"+n)?.es)).size===1,"refrain");
 same("Quad6-5r",[255,261]);same("Quad6-5r",[276,296,316,336,356]);same("Quad6-5r",[286,306,326,346,367]);same("Quad6-5r",[399,400,401,416]);same("Quad6-6r",[307,311,315]);same("Quad6-6r",[319,320,321]);
 const count=g=>rows.filter(r=>r.group===g).length;assert(count("VIGIL_LITANY_1")===49&&count("VIGIL_LITANY_2")===31,"litany count");assert(count("CRUX_FIDELIS")===21,"hymn count");
 for(const r of litany.rows){assert(r.la.includes(" R. ")===!!r.response,"response parity");if(r.response){assert(r.es.includes("℟. "+r.response),"response text");const n=r.la.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();if(n.includes("r. orate pro nobis"))assert(r.response==="Rogad por nosotros.","plural response");if(n.includes("r. ora pro nobis"))assert(r.response==="Ruega por nosotros.","singular response");}}
 assert(history.nativeSelection===null&&history.releaseAuthorized===false,"recension hold");assert(main.rows.filter(r=>r.group==="SOLEMN_INTERCESSION_8").every(r=>r.es===null&&r.status==="RECENSION_HELD"),"earlier hold unchanged");
 return {checks,records:rows.length,sourceLineIdentities:effective.size,status:rows.reduce((a,r)=>(a[r.status]=(a[r.status]??0)+1,a),{}),byGroup:rows.reduce((a,r)=>(a[r.group]=(a[r.group]??0)+1,a),{})};
}
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
console.log(JSON.stringify(qualify(...['../005e33/revised-latin-witnesses.json','../005e33/triduum-editorial-ledger.json','../005e33/triduum-supplement.json','./triduum-prayer-ledger.json','./vigil-litany-ledger.json','./good-friday-recension-review.json'].map(load)),null,2));
