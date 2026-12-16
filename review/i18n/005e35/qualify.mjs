import {readFileSync} from 'node:fs';
function qualify(w,main,supp,prayers,litany,mass,extra){
 let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
 const before=new Set([main,supp,prayers,litany].flatMap(l=>l.rows.flatMap(r=>(r.lines??[r.line]).map(n=>r.key+":"+n))));
 const map=new Map(),rows=[...mass.rows,...extra.rows];
 for(const l of [mass,extra])assert(l.productionApproved===false&&l.releaseAuthorized===false,"release");
 for(const r of rows){assert(r.runtimeAllowed===false,"runtime");assert(r.sourceBlob===w.files[r.key].blob,"blob");assert(r.lines.map(n=>w.files[r.key].raw.split("\n")[n-1]).join("\n")===r.la,"source exact");assert(["EDITORIAL_DRAFT","RUBRIC_DRAFT"].includes(r.status)?typeof r.es==="string"&&r.es.trim():r.es===null,"hold");for(const n of r.lines){const k=r.key+":"+n;assert(!before.has(k)&&!map.has(k),"duplicate "+k);map.set(k,r)}}
 const ev="Quad6-6r",ls=w.files[ev].raw.split("\n"),row=n=>map.get(ev+":"+n);
 const relevant=ls.map((s,i)=>[i+1,s]).filter(([n,s])=>n>=456&&n<=807&&s.trim()&&(!/^[!_]/.test(s.trim())||/^!!!/.test(s.trim())));
 assert(relevant.length===mass.rows.length,"range count");for(const [n] of relevant)assert(row(n),"range "+n);
 for(const n of [635,647])assert(row(n).status==="EDITORIAL_DRAFT"&&row(n).la.startsWith("!!!"),"consecration source");
 for(const n of [493,532])assert(row(n).status==="READING_EDITION_HELD","reading");
 for(const n of [638,648,740])assert(row(n).status==="CONTROL_OR_RUBRIC_HELD","timing");
 assert(row(741).note.includes("devotional"),"optional insert");
 const same=ns=>assert(new Set(ns.map(n=>row(n).es)).size===1,"repetition");
 same([498,502,505]);same([500,503,506]);same([722,723,724]);same([753,762]);same([766,785]);
 assert([155,156,157,172,173,174,189,190,191,192,193].every(n=>row(n).status==="EDITORIAL_DRAFT"),"canticles");
 for(const n of [453,472,499,518,712,752,809])assert(row(n).status==="RUBRIC_DRAFT","distinct rubric");
 for(const n of [620,624])assert(row(n).status==="EDITORIAL_DRAFT","Easter Canon variant");
 assert(row(687).es.endsWith(":")&&row(688).es==="℟. Mas líbranos del mal."&&row(689).es==="S. Amén.","Pater role boundary");
 const counts=rows.reduce((o,r)=>(o[r.status]=(o[r.status]??0)+1,o),{});
 return {checks,records:rows.length,sourceLineIdentities:map.size,status:counts,massRecords:mass.rows.length,extraRecords:extra.rows.length};
}
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
console.log(JSON.stringify(qualify(...["../005e33/revised-latin-witnesses.json","../005e33/triduum-editorial-ledger.json","../005e33/triduum-supplement.json","../005e34/triduum-prayer-ledger.json","../005e34/vigil-litany-ledger.json","./vigil-mass-lauds-ledger.json","./canticles-rubrics-ledger.json"].map(load)),null,2));
