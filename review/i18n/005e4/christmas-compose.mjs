// Christmas Proper review composer; never selects rites or authorizes release.
const REV="126a07f91ede04664108abb6fb20ace3f4de14b9";
const PINS={
 es:{"Sancti/12-25m1.txt":"91e13331b14a7ad615b42388cac3f348470ba0ed","Sancti/12-25m2.txt":"4cbd5fd18c3e817ef47f8c97ddce6814288a424d","Sancti/12-25m3.txt":"7b62ad7d568ed4f0393ecfde338a58a6c266acb7","Sancti/01-01.txt":"cee0b77df4881c59a4c1f3b57bf84c3968bf24ce","Ordo/Prayers.txt":"3809acbf1dfc81df9b73ae9eb06083a8e6e1eead","Ordo/Prefationes.txt":"2eb82176943fb95ee054bff5e2a992ea5d6c31d6"},
 la:{"Sancti/12-25m1.txt":"7faa8eddd785f773d8776b1161b729b99811d74d","Sancti/12-25m2.txt":"e9c7579c692cee14c9f3e4d8e5b31b07eea52a43","Sancti/12-25m3.txt":"0aa08651eac53b13abeee330d1de44ee09b69918","Sancti/01-01.txt":"e2233f5812c8961e3c0e94dfeea641281ef31bf8","Tempora/Nat30.txt":"87d86207529bf7d4fd0487844ed9a61e6666ba6b","Tempora/Nat1-0.txt":"f6c6511d9da310dd674331d0bff7cecf11496def","Sancti/01-06.txt":"14ecd813980527a8e8180d51153b16e1c115d1d7","Ordo/Prayers.txt":"ce8cd5b10867182271c0ba1b721c2383bed6728c","Ordo/Prefationes.txt":"607d4f170d72a889c1cdf329a6c501ff8b38b380"}
};
const SLOT=[["Introitus","INTROIT"],["Oratio","COLLECT_SET"],["Lectio","EPISTLE_OR_LESSON"],["Graduale","GRADUAL"],["Evangelium","GOSPEL"],["Offertorium","OFFERTORY"],["Secreta","SECRET_SET"],["Nat","PREFACE"],["Communio","COMMUNION"],["Postcommunio","POSTCOMMUNION_SET"]];
export function normalizedLatin(t){return t.replace(/^\s*[℣℟]\.?\s*/gm,"").toLowerCase().normalize("NFD").replaceAll("æ","ae").replaceAll("œ","oe").replaceAll("j","i").replace(/[^a-z0-9]/g,"")}
export function sha256Ascii(s){
 if(/[^\x00-\x7f]/.test(s))throw Error("NON_ASCII");
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],bytes=Array.from(s,c=>c.charCodeAt(0)),len=bytes.length*8;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);bytes.push(0,0,0,0,len>>>24,(len>>>16)&255,(len>>>8)&255,len&255);
 const rr=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let off=0;off<bytes.length;off+=64){const w=[];for(let i=0;i<16;i++){let j=off+4*i;w[i]=(bytes[j]<<24)|(bytes[j+1]<<16)|(bytes[j+2]<<8)|bytes[j+3]}for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[i-7]+(rr(b,17)^rr(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t1=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t1+t2)|0,a,b,c,(d+t1)|0,e,f,g]}[a,b,c,d,e,f,g,h].forEach((x,i)=>H[i]=(H[i]+x)|0)}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
export function indexSources(rows,locale){
 const map=new Map();for(const w of rows){if(PINS[locale][w.path]!==w.blobSha||typeof w.content!=="string"||map.has(w.path))throw Error("WRONG_PIN:"+locale+":"+w.path);map.set(w.path,w)}
 if(map.size!==Object.keys(PINS[locale]).length)throw Error("MISSING_PINNED_SOURCE");
 return map;
}
export function section(map,path,key){
 const w=map.get(path);if(!w)throw Error("MISSING_SOURCE:"+path);
 const lines=w.content.split(/\r?\n/),heads=lines.flatMap((l,i)=>/^\[[^\]]+\](?:\s+.*)?$/.test(l.trim())?[i]:[]),hits=heads.filter(i=>lines[i].trim()==="["+key+"]");
 if(hits.length!==1)throw Error("NONUNIQUE_SECTION:"+path+":"+key);
 const i=hits[0],end=heads.find(n=>n>i)??lines.length;return {path,key,blobSha:w.blobSha,startLine:i+1,endLine:end,lines:lines.slice(i+1,end).map((raw,j)=>({line:i+j+2,raw})).filter(x=>x.raw.trim())};
}
export function resolve(map,path,key,stack=[]){
 const id=path+":"+key;if(stack.includes(id)||stack.length>8)throw Error("ALIAS_CYCLE");
 const s=section(map,path,key),rows=[],aliases=[];
 for(const line of s.lines){const raw=line.raw.trim(),source={path,blobSha:s.blobSha,line:line.line};
  if(raw.startsWith("@")){const m=/^@([A-Za-z0-9/-]*)(?::([A-Za-z ]+))?$/.exec(raw);if(!m)throw Error("UNKNOWN_ALIAS:"+raw);const target=m[1]?m[1]+".txt":path,targetKey=m[2]??key;const v=resolve(map,target,targetKey,[...stack,id]);aliases.push({source,raw,target,targetKey},...v.aliases);rows.push(...v.rows);continue}
  if(raw.startsWith("$")||raw.startsWith("&")){if(!["&Gloria","$Qui tecum","$Per eundem","$Per eumdem","$Per Dominum"].includes(raw))throw Error("UNKNOWN_DIRECTIVE:"+raw);const v=resolve(map,"Ordo/Prayers.txt",raw.slice(1),[...stack,id]);aliases.push({source,raw,target:"Ordo/Prayers.txt",targetKey:raw.slice(1)},...v.aliases);rows.push(...v.rows);continue}
  if(raw.startsWith("!")){rows.push({kind:"REFERENCE",text:raw.slice(1).trim(),source,raw:line.raw});continue}
  if(/[<>]|\bwait\d+\b/.test(raw))throw Error("UNSUPPORTED_MARKUP");
  const role=/^([vVrRsSmM])\.\s*/.exec(raw)?.[1]??null;
  rows.push({kind:role==="R"?"RESPONSE":"TEXT",text:raw.replace(/^[vVrRsSmM]\.\s*/,"").replace(/\u00ad/g,""),source,raw:line.raw,sourceRole:role});
 }
 return {rows,aliases};
}
const splitAmen=x=>{if(x.rows.at(-1)?.kind!=="RESPONSE")throw Error("NO_AMEN");return [x.rows.slice(0,-1),x.rows.slice(-1)]};
const secret=x=>{const [body,amen]=splitAmen(x),last=body.at(-1),m=/\b(?:por todos los siglos de los siglos|per ómnia sǽcula sæculórum)\./i.exec(last.text);if(!m||m.index===0)throw Error("SECRET_BOUNDARY");return {body:[...body.slice(0,-1),{...last,text:last.text.slice(0,m.index).trimEnd(),fragment:"QUIET"}],publicConclusion:[{...last,text:last.text.slice(m.index),fragment:"PUBLIC"},...amen]}};
export function composeChristmas(input,contract){
 const maps={es:indexSources(input.es,"es"),la:indexSources(input.la,"la")};
 const packets=[];
 for(let i=0;i<3;i++){
  const path="Sancti/12-25m"+(i+1)+".txt",d=contract[i];if(d.index!==i||d.path+".txt"!==path||d.preface!=="de Nativitate Domini"||d.commemorations.length!==0||d.rows.length!==15)throw Error("DONOR_CONTRACT");
  const result=[],extras=[],publicConclusion={};
  const add=(slot,id,es,la,notes=[],aliases={es:[],la:[]})=>{
   const donor=d.rows[result.length];if(donor[0]!==slot||donor[1]!==id)throw Error("PARAGRAPH_ORDER");
   const actual=sha256Ascii(normalizedLatin(la.map(x=>x.text).join("\n"))),match=actual===donor[5];
   const issues=[...notes,...(match?[]:["LATIN_DONOR_DIGEST_MISMATCH"])];
   result.push({slot,id,spanish:es,latin:la,aliases,donor:{kind:donor[2],lowSpeaker:donor[3],sungSpeaker:donor[4],expectedDigest:donor[5],actualDigest:actual,alignment:match?"MATCH":"REVIEW"},issues,status:issues.length?"HELD_REVIEW":"SOURCE_CANDIDATE",runtimeAllowed:false});
  };
  const both=(p,key)=>Object.fromEntries(["es","la"].map(l=>[l,resolve(maps[l],p,key)]));
  const common=(slot,id,key,select,notes=[])=>{const x=both("Ordo/Prayers.txt",key);add(slot,id,select(x.es.rows),select(x.la.rows),notes)};
  for(const [key,slot] of SLOT){
   const x=both(key==="Nat"?"Ordo/Prefationes.txt":path,key);
   const notes=[],aliases={es:x.es.aliases,la:x.la.aliases};
   if(["Oratio","Secreta","Postcommunio"].includes(key))notes.push("Spanish doxology grammatical correspondence requires review; source wording is retained (Qui tecum / Per eundem).");
   if(i===0&&key==="Introitus")notes.push("Source spelling engredado and las pueblos retained for editorial review.");
   if(i===2&&key==="Evangelium")notes.push("Spanish Continuación vs Latin Initium; inline genuflection rubric held, not imported as a ceremonial instruction.");
   if(key==="Oratio"||key==="Postcommunio"){
    const [eb,ea]=splitAmen(x.es),[lb,la]=splitAmen(x.la);add(slot,slot+".1",eb,lb,notes,aliases);add(slot,key==="Oratio"?"AO.SM.C0074":"AO.SM.C0255",ea,la);continue;
   }
   if(key==="Secreta"){const e=secret(x.es),l=secret(x.la);publicConclusion.es=e.publicConclusion;publicConclusion.la=l.publicConclusion;add(slot,slot+".1",e.body,l.body,notes,aliases);continue;}
   const clean=x=>key==="Nat"?x.rows.filter(r=>r.kind!=="REFERENCE"):x.rows;
   add(slot,slot+".1",clean(x.es),clean(x.la),notes,aliases);
   if(key==="Lectio")common(slot,"AO.SM.C0076","Deo gratias",r=>r);
   if(key==="Evangelium"){common(slot,"AO.SM.C0087","Laus tibi",r=>r.slice(0,1));common(slot,"AO.SM.C0088","Laus tibi",r=>r.slice(1));}
  }
  if(i===1)for(const key of ["Commemoratio Oratio","Commemoratio Secreta","Commemoratio Postcommunio"]){const spanish=section(maps.es,path,key),latin=section(maps.la,path,key);let resolvedLatin=null,blocker=null;try{resolvedLatin=resolve(maps.la,path,key)}catch(e){blocker=String(e.message)}extras.push({key,spanish,latin,resolvedSpanish:resolve(maps.es,path,key),resolvedLatin,blocker,status:"HELD_DONOR_COMMEMORATION_ABSENT",runtimeAllowed:false})}
  if(i===2)extras.push({key:"Ultima Evangelium",spanish:section(maps.es,path,"Ultima Evangelium"),latin:section(maps.la,path,"Ultima Evangelium"),status:"HELD_DIFFERENT_SOURCE_ALIASES",runtimeAllowed:false});
  extras.push({key:"C-Nat1962",spanish:section(maps.es,"Ordo/Prefationes.txt","C-Nat1962"),latin:section(maps.la,"Ordo/Prefationes.txt","C-Nat1962"),status:"HELD_CANON_VARIANT_NIGHT_DAY_AND_COMPLETION",runtimeAllowed:false});
  packets.push({date:"2026-12-25",identity:"sancti:12-25m"+(i+1)+":1:w",formularyIndex:i,sourceRevision:REV,donorSha256:d.sha256,rows:result,publicConclusion:{...publicConclusion,cueIds:["AO.SM.C0135","AO.SM.C0136"],runtimeAllowed:false},extras,productionApproved:false});
 }
 const all=packets.flatMap(p=>p.rows);return {schema:"AO_CHRISTMAS_PROPER_REVIEW_V1",productionApproved:false,packets,summary:{formularies:packets.length,paragraphs:all.length,matchedLatin:all.filter(r=>r.donor.alignment==="MATCH").length,candidates:all.filter(r=>r.status==="SOURCE_CANDIDATE").length,held:all.filter(r=>r.status==="HELD_REVIEW").length,approved:0}};
}
