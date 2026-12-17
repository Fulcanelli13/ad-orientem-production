import {readFileSync} from 'node:fs';
function qualify(a,b,c,l,s,t){
 let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
 const files={...a.files,...b.files,...c.files};const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(const d of [a,b,c,l,s,t])assert(d.productionApproved===false,"approval");
 for(const d of [l,s,t])assert(d.releaseAuthorized===false,"release");
 const identities=new Set();
 for(const r of l.rows){
  const f=files[r.path];assert(f?.blob===r.blob,"blob");assert(eq(f.sections[r.header],r.lines),"section");assert(r.runtimeAllowed===false,"runtime");const k=r.key+"/"+r.header;assert(!identities.has(k),"unique");identities.add(k);
  assert(r.status==="ORATION_BODY_DRAFT"||r.status==="ORATION_ALIAS_DRAFT"?typeof r.es==="string"&&!!r.es.trim():r.es===null,"hold");if(r.status.startsWith("ORATION"))assert(r.conclusionStatus==="CONTEXT_HELD","ending");
  if(r.spanishWitness){const e=r.spanishWitness;assert(files[e.path]?.blob===e.blob&&eq(files[e.path].sections[e.header],e.lines),"Spanish witness");}
 }
 for(const [key,date] of Object.entries(l.dates)){const f=files[`web/www/missa/Latin/Tempora/${key}.txt`];const expected=Object.keys(f.sections).filter(h=>!/^\[(Officium|Rank|Rule)/.test(h));assert(eq(l.rows.filter(r=>r.key===key).map(r=>r.header),expected),"full source section inventory");assert(l.rows.filter(r=>r.key===key).every(r=>r.date===date),"date");}
 function stanzaGroups(lines){const g=[];let a=[];for(const r of lines){if(r[1].startsWith("!"))continue;if(r[1]==="_"){if(a.length)g.push(a);a=[];}else a.push(r)}if(a.length)g.push(a);return g;}
 for(const [key,n] of [["Pasc7-0",10],["Pent01-4",24]]){const rs=s.rows.filter(r=>r.key===key);assert(rs.length===n,"stanza count");for(const [i,r] of rs.entries()){assert(r.stanza===i+1&&r.id===key+".SEQ."+(i+1),"stanza identity");assert(r.blob===files[r.path].blob&&eq(r.lines,stanzaGroups(files[r.path].sections[r.header])[i]),"Latin stanza");const e=r.spanishWitness;assert(e.blob===files[e.path].blob&&eq(e.lines,stanzaGroups(files[e.path].sections[r.header])[i]),"Spanish stanza");assert(r.runtimeAllowed===false&&typeof r.es==="string"&&r.es.trim(),"stanza draft");}assert(rs.at(-1).es.endsWith("Amén. Aleluya."),"final text");}
 assert(s.aliases.length===7,"aliases");for(const r of s.aliases){assert(eq(files[r.path].sections[r.header],r.lines)&&files[r.path].blob===r.blob,"sequence alias");assert(r.target==="Pasc7-0"&&r.runtimeAllowed===false,"alias target");}
 assert(s.aliases.filter(r=>r.key==="Pasc7-6").length===2&&s.aliases.filter(r=>r.key==="Pasc7-6").every(r=>r.status==="FORM_DEPENDENT_ALIAS_HELD"),"Saturday distinction");
 const seen=new Set();for(const r of t.chants){const k=r.key+"/"+r.header;assert(!seen.has(k),"chant duplicate");seen.add(k);const donor=l.rows.find(x=>x.key===r.key&&x.header===r.header);assert(donor&&eq(r.sourceRow,{path:donor.path,blob:donor.blob,lines:donor.lines}),"chant source");assert(r.runtimeAllowed===false&&r.es.trim(),"chant draft");if(r.header==="[Introitus]"){const ant=r.es.split("\n").filter(x=>x.startsWith("℣. "));assert(ant.length===2&&ant[0]===ant[1],"introit repeat");}if(donor.lines.some(x=>/Hic genuflectitur/.test(x[1])))assert(r.flags.includes("GENUFLECTION_MARKER_PRESERVED_IN_LATIN"),"genuflection marker");}
 for(const r of t.prefaces){assert(files[r.path]?.blob===r.blob&&eq(files[r.path].sections[r.header],r.lines),"preface donor");assert(r.status==="PREFACE_CANDIDATE_SELECTION_HELD"&&r.runtimeAllowed===false&&r.es.trim(),"preface hold");}
 assert(t.prefaces.some(r=>r.header==="[Nat]")&&t.prefaces.some(r=>r.header==="[Sacramento]"),"Corpus alternatives");assert(t.prefaces.find(r=>r.header==="[Spiritu]").lines.some(x=>x[1].includes("* *")),"variable");
 assert(l.rows.filter(r=>r.key==="Pasc7-6"&&/^\[LectioL/.test(r.header)).length===5,"Saturday lessons");assert(l.rows.filter(r=>r.key==="Pasc7-6"&&/^\[OratioL/.test(r.header)).length===5,"Saturday prayers");
 assert(l.rows.filter(r=>r.key==="Pasc7-3"&&r.header==="[OratioL1]").length===1,"Wednesday prayer");
 assert(l.rows.filter(r=>r.status==="ORATION_ALIAS_DRAFT").every(r=>r.es===l.rows.find(x=>x.key==="Pasc7-0"&&x.header===r.header)?.es),"Thursday alias equality");
 return {checks,files:Object.keys(files).length,formularySections:l.rows.length,formularyStatus:l.rows.reduce((a,r)=>(a[r.status]=(a[r.status]??0)+1,a),{}),chantDrafts:t.chants.length,sequenceStanzas:s.rows.length,sequenceAliases:s.aliases.length,prefaceCandidates:t.prefaces.length,dates:Object.values(l.dates)};
}
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
console.log(JSON.stringify(qualify(...["./pentecost-latin-witnesses.json","./pentecost-spanish-witnesses.json","./major-feast-witnesses.json","./formularies-ledger.json","./sequence-ledger.json","./chant-preface-ledger.json"].map(load)),null,2));
