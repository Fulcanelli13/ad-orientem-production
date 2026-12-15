import {resolve, normalizedLatin, sha256Ascii} from "../005e4/christmas-compose.mjs";
const PINS={
 es:{"Sancti/12-24.txt":"b9ae3040d5340f40616cee1fd09fc715d6c99da5","Ordo/Prayers.txt":"3809acbf1dfc81df9b73ae9eb06083a8e6e1eead","Ordo/Prefationes.txt":"2eb82176943fb95ee054bff5e2a992ea5d6c31d6"},
 la:{"Sancti/12-24.txt":"535676c278b543c9edf74b505dd175734aefd6b3","Sancti/03-19.txt":"1d74084bac51845b47663157d120295b31e16c2b","Ordo/Prayers.txt":"ce8cd5b10867182271c0ba1b721c2383bed6728c","Ordo/Prefationes.txt":"607d4f170d72a889c1cdf329a6c501ff8b38b380"}
};
const path="Sancti/12-24.txt";
const SLOTS=[["Introitus","INTROIT"],["Oratio","COLLECT_SET"],["Lectio","EPISTLE_OR_LESSON"],["Graduale","GRADUAL"],["Evangelium","GOSPEL"],["Offertorium","OFFERTORY"],["Secreta","SECRET_SET"],["Communis","PREFACE"],["Communio","COMMUNION"],["Postcommunio","POSTCOMMUNION_SET"]];
function index(input,locale){
 const map=new Map();
 for(const w of input){if(PINS[locale][w.path]!==w.blobSha||typeof w.content!=="string"||map.has(w.path))throw Error("WRONG_SOURCE");map.set(w.path,w);}
 if(map.size!==Object.keys(PINS[locale]).length)throw Error("MISSING_SOURCE");
 return map;
}
function splitAmen(x){if(x.at(-1)?.kind!=="RESPONSE")throw Error("MISSING_AMEN");return [x.slice(0,-1),x.slice(-1)]}
function secret(rows,locale){
 const [body,amen]=splitAmen(rows),last=body.at(-1),marker=locale==="es"?"por todos los siglos de los siglos.":"per ómnia sǽcula sæculórum.",i=last.text.indexOf(marker);
 if(i<1||last.text.slice(i)!==marker)throw Error("SECRET_BOUNDARY");
 return {body:[...body.slice(0,-1),{...last,text:last.text.slice(0,i).trimEnd(),fragment:"QUIET"}],conclusion:[{...last,text:last.text.slice(i),fragment:"PUBLIC"},...amen]};
}
export function composeVigil(input,contract){
 if(contract?.sha256!=="1b840f37da6d107b9d0440527316b05e9f310327f2a0024132b687e827f662cd"||contract.date!=="2026-12-24"||contract.path!=="Sancti/12-24"||contract.index!==0||contract.showGloria!==false||contract.showCredo!==false||contract.prefaceStatus!=="WITHHELD"||contract.rows.length!==15)throw Error("DONOR_CONTRACT");
 const maps={es:index(input.es,"es"),la:index(input.la,"la")},rows=[];
 const both=(p,key)=>Object.fromEntries(["es","la"].map(l=>[l,resolve(maps[l],p,key)]));
 const publicConclusion={cueIds:["AO.SM.C0135","AO.SM.C0136"],runtimeAllowed:false};
 function add(slot,id,spanish,latin,issues=[],aliases={es:[],la:[]}){
  const d=contract.rows[rows.length];
  if(d[0]!==slot||d[1]!==id)throw Error("PARAGRAPH_ORDER");
  const actual=sha256Ascii(normalizedLatin(latin.map(x=>x.text).join("\n"))),match=actual===d[5];
  const notes=[...issues,...(match?[]:["LATIN_DONOR_DIGEST_MISMATCH"])];
  rows.push({slot,id,spanish,latin,aliases,issues:notes,donor:{kind:d[2],lowSpeaker:d[3],sungSpeaker:d[4],expectedDigest:d[5],actualDigest:actual,alignment:match?"MATCH":"REVIEW"},status:notes.length?"HELD_REVIEW":"SOURCE_CANDIDATE",runtimeAllowed:false});
 }
 function common(slot,id,key,select){const x=both("Ordo/Prayers.txt",key);add(slot,id,select(x.es.rows),select(x.la.rows))}
 for(const [key,slot] of SLOTS){
  const x=both(key==="Communis"?"Ordo/Prefationes.txt":path,key),aliases={es:x.es.aliases,la:x.la.aliases};
  const issues=[];
  if(["Oratio","Secreta","Postcommunio"].includes(key))issues.push("DOXOLOGY_SEMANTIC_REVIEW");
  if(key==="Lectio")issues.push("Spanish constituido vs Latin praedestinatus; final Domini nostri not explicit in Spanish.");
  if(key==="Graduale")issues.push("Source spelling manifestate and Bejamín requires editorial review.");
  if(key==="Communis")issues.push("CANONICAL_PREFACE_WITHHELD: source comparison only, not a selection.");
  if(key==="Oratio"||key==="Postcommunio"){
    const [eb,ea]=splitAmen(x.es.rows),[lb,la]=splitAmen(x.la.rows);add(slot,slot+".1",eb,lb,issues,aliases);add(slot,key==="Oratio"?"AO.SM.C0074":"AO.SM.C0255",ea,la);continue;
  }
  if(key==="Secreta"){
    const e=secret(x.es.rows,"es"),l=secret(x.la.rows,"la");publicConclusion.es=e.conclusion;publicConclusion.la=l.conclusion;add(slot,slot+".1",e.body,l.body,issues,aliases);continue;
  }
  const clean=y=>key==="Communis"?y.rows.filter(r=>r.kind!=="REFERENCE"):y.rows;
  add(slot,slot+".1",clean(x.es),clean(x.la),issues,aliases);
  if(key==="Lectio")common(slot,"AO.SM.C0076","Deo gratias",r=>r);
  if(key==="Evangelium"){common(slot,"AO.SM.C0087","Laus tibi",r=>r.slice(0,1));common(slot,"AO.SM.C0088","Laus tibi",r=>r.slice(1))}
 }
 return {schema:"AO_VIGIL_PROPER_REVIEW_V1",date:contract.date,identity:"sancti:12-24:1:v",formularyIndex:0,donorSha256:contract.sha256,showGloria:false,showCredo:false,prefaceStatus:"WITHHELD",productionApproved:false,rows,publicConclusion,summary:{paragraphs:rows.length,matchedLatin:rows.filter(x=>x.donor.alignment==="MATCH").length,candidates:rows.filter(x=>x.status==="SOURCE_CANDIDATE").length,held:rows.filter(x=>x.status==="HELD_REVIEW").length,approved:0}};
}
