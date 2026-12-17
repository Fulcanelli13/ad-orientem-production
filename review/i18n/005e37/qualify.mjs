import {readFileSync} from 'node:fs';
function qualify(w,l,p,prev){
 let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
 const rows=[...l.rows,...p.rows],seen=new Set();
 for(const x of [w,l,p])assert(x.productionApproved===false,"production");
 for(const x of [l,p])assert(x.releaseAuthorized===false,"release");
 for(const r of [...rows,...p.macroDonors]){const f=w.files[r.path];assert(f?.blob===r.blob,"blob");assert(JSON.stringify(f.sections[r.header])===JSON.stringify(r.lines),"source exact");assert(r.runtimeAllowed===false,"runtime");assert(["READING_EDITION_HELD","RECENSION_HELD"].includes(r.status)?r.es===null:typeof r.es==="string"&&r.es.trim(),"candidate separation");const key=(r.date??"generic")+"/"+r.header;assert(!seen.has(key),"unique");seen.add(key);}
 for(const date of [...new Set(l.rows.map(r=>r.date))]){const rs=l.rows.filter(r=>r.date===date);for(const h of ["Introitus","Oratio","Graduale","Offertorium","Secreta","Communio","Postcommunio"])assert(rs.filter(r=>r.header==="["+h+"]").length===1,"principal "+h);
 const i=rs.find(r=>r.header==="[Introitus]");assert(i.es.split("\n").filter(s=>s.startsWith("℣. ")).length===2,"repeat");const a=i.es.split("\n").filter(s=>s.startsWith("℣. "));assert(a[0]===a[1],"identical antiphon");
 const g=rs.find(r=>r.header==="[Graduale]");assert(g.expectedLiturgicalSlot==="ALLELUIA_TRACT_SEQUENCE"&&g.es.startsWith("Aleluya, aleluya."),"double Alleluia");
 assert(rs.filter(r=>r.status==="READING_EDITION_HELD").length===(date==="2027-05-06"?3:2),"readings");const pf=p.rows.find(r=>r.date===date);assert(pf?.header===(date>="2027-05-06"?"[Asc]":"[Pasch]"),"preface candidate");assert(pf.nativeSelection==="UNVERIFIED","unverified");assert(pf.selectedLines.every(n=>pf.lines.some(x=>x[0]===n)),"preface source lines");
 for(const r of rs.filter(r=>["[Oratio]","[Secreta]","[Postcommunio]"].includes(r.header)))assert(r.conclusionStatus==="CONTEXT_HELD","conclusion");
 }
 const alias=l.rows.find(r=>r.status==="ORATION_ALIAS_DRAFT");const donor=prev.rows.find(r=>r.key==="Pasc0-2"&&r.section==="Secreta");assert(JSON.stringify(alias.aliasWitness)===JSON.stringify(donor)&&alias.es===donor.es,"alias preservation");
 assert(l.rows.filter(r=>r.status==="RECENSION_HELD").length===6,"commemoration holds");
 assert(p.macroDonors.length===3&&p.macroDonors.every(r=>r.status==="GENERIC_DONOR_CONTEXT_HELD"),"macro donors");
 return {checks,records:rows.length,byStatus:rows.reduce((a,r)=>(a[r.status]=(a[r.status]??0)+1,a),{}),dates:[...new Set(rows.map(r=>r.date))],genericMacroDonors:p.macroDonors.length};
}
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
console.log(JSON.stringify(qualify(...['./source-witnesses.json','./paschal-source-ledger.json','./preface-and-conclusion-ledger.json','../005e36/octave-weekday-ledger.json'].map(load)),null,2));
