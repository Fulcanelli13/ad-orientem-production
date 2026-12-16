import {readFileSync} from "node:fs";
function qualify(w,main,supp){
 let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
 const effective=new Map(),ident=(r,n)=>r.key+":"+n;
 for(const r of main.rows){assert(r.runtimeAllowed===false,"runtime");assert(r.sourceBlob===w.files[r.key].blob,"source");assert(w.files[r.key].raw.split("\n")[r.line-1]===r.la,"exact line");assert(!effective.has(ident(r,r.line)),"duplicate");effective.set(ident(r,r.line),r)}
 for(const r of supp.rows){assert(r.runtimeAllowed===false,"runtime");assert(r.sourceBlob===w.files[r.key].blob,"source");const ns=r.lines??[r.line];assert(ns.map(n=>w.files[r.key].raw.split("\n")[n-1]).join("\n")===r.la,"exact range");
 if(r.status==="MACRO_SOURCE_RECOVERED_CONTEXT_HELD"){const prior=effective.get(ident(r,r.line));assert(prior?.status==="MACRO_RESOLUTION_REQUIRED"&&prior.la===r.la,"macro supersession");assert(supp.macroSource.raw.split("\n")[r.macroWitness.line-1]===r.macroWitness.la&&r.macroWitness.blob===supp.macroSource.blob,"macro donor");effective.set(ident(r,r.line),r);}
 else{for(const n of ns)assert(!effective.has(ident(r,n)),"overlap");for(const n of ns)effective.set(ident(r,n),r);}
 }
 const rows=[...new Set(effective.values())];
 for(const r of rows){assert(r.status==="EDITORIAL_DRAFT"?typeof r.es==="string"&&r.es.trim():r.es===null,"hold/draft separation");}
 function contentLines(key,start,end){return w.files[key].raw.split("\n").map((s,i)=>[i+1,s]).filter(([n,s])=>n>=start&&n<=end&&s.trim()&&!/^[!_]/.test(s.trim())).map(([n])=>n)}
 const expected=[["Quad6-4rm2",195,286,"MANDATUM"],["Quad6-5r",179,253,"IMPROPERIA"],["Quad6-6r",106,119,"EXSULTET"]];
 for(const [k,a,b,g] of expected){const ns=contentLines(k,a,b);assert(ns.every(n=>effective.get(k+":"+n)?.group===g),g+" completeness");assert(rows.filter(r=>r.group===g).length===ns.length,g+" count")}
 const ref=rows.filter(r=>r.group==="IMPROPERIA");const byText=new Map();for(const r of ref){const t=r.la.replace(/^[VR]\.\s*/,"");if(byText.has(t))assert(byText.get(t)===r.es,"repeat consistency");else byText.set(t,r.es)}
 assert(ref.filter(r=>r.sourceLanguage==="grc-transliterated").length===9,"Greek alternation");
 const eighth=rows.filter(r=>r.group==="SOLEMN_INTERCESSION_8");assert(eighth.length===8&&eighth.every(r=>r.status==="RECENSION_HELD"),"recension hold");
 for(const n of [1,2,3,4,5,6,7,9])assert(rows.filter(r=>r.group==="SOLEMN_INTERCESSION_"+n).length===6,"intercession structure");
 assert(rows.filter(r=>r.group==="PROPHECIES").length===4,"four prophecies");
 assert(rows.filter(r=>r.group==="BAPTISMAL_RENEWAL").length===19,"renewal");
 assert(rows.filter(r=>r.group==="TRANSLATION_PANGE_LINGUA").length===6,"hymn");
 return {checks,records:rows.length,status:rows.reduce((o,r)=>(o[r.status]=(o[r.status]??0)+1,o),{}),sourceLineIdentities:effective.size};
}
const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),"utf8"));
console.log(JSON.stringify(qualify(load("revised-latin-witnesses.json"),load("triduum-editorial-ledger.json"),load("triduum-supplement.json")),null,2));
