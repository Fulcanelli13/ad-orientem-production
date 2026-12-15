import {section,resolve,normalizedLatin,sha256Ascii} from "../005e4/christmas-compose.mjs";
// Review only. The main donor contains no extended reading paragraph IDs.
const slotKeys={INTROIT:"Introitus",COLLECT_SET:"Oratio",EPISTLE_OR_LESSON:"Lectio",GRADUAL:"Graduale",GOSPEL:"Evangelium",OFFERTORY:"Offertorium",SECRET_SET:"Secreta",PREFACE:"Communis",COMMUNION:"Communio",POSTCOMMUNION_SET:"Postcommunio"};
const pins={la:["bf00640c4231aa6382e1fd18ea3fa2a650559e5b","519035c2a3ef0294bf0cc3551875d774f1aa8d58","6abd2214a11f0ed3ec809ed586ee4f1005c80321","30ab60f980c61dd0512b80340c927705356ed608","d581b271dcf3fd3130c0ed1e65b085c380c464bd","ce8cd5b10867182271c0ba1b721c2383bed6728c","607d4f170d72a889c1cdf329a6c501ff8b38b380"],es:["ef30092a22938a7ec4384165513efa5eaf7c4d5e","a807dfed414ada00740aa8d3b72343338a41e7c5","a5b82626c53de7008af24ab80f1efd8f94548485","87e4fd54e946c187f70e56d71b7e3616a6b3a143","c6f20e22788cfb2f8680672b81a6e68524468de1","3809acbf1dfc81df9b73ae9eb06083a8e6e1eead","2eb82176943fb95ee054bff5e2a992ea5d6c31d6"]};
const paths=["Tempora/Adv3-3.txt","Tempora/Adv3-5.txt","Tempora/Adv3-6.txt","Sancti/12-16.txt","Tempora/093-6.txt","Ordo/Prayers.txt","Ordo/Prefationes.txt"];
function index(rows,l){const m=new Map();for(const w of rows){const i=paths.indexOf(w.path);if(i<0||pins[l][i]!==w.blobSha||typeof w.content!=="string"||m.has(w.path))throw Error("WRONG_SOURCE");m.set(w.path,w)}if(m.size!==paths.length)throw Error("MISSING_SOURCE");return m}
function get(map,path,key){
 try{
 const s=section(map,path,key),last=s.lines.at(-1),token=last?.raw.trim(),known={"$Qui vivis":"Qui vivis","$Deo gratias":"Deo gratias","$Deo Gratias":"Deo gratias"};
 if(!Object.hasOwn(known,token))return {...resolve(map,path,key),blocker:null};
 const rows=[],aliases=[];
 for(const l of s.lines.slice(0,-1)){
  const raw=l.raw.trim(),source={path,blobSha:s.blobSha,line:l.line};
  if(/^[@try{return {...resolve(map,path,key),blocker:null}}]/.test(raw)||/[<>]|\bwait\d+\b/.test(raw))throw Error("UNSUPPORTED_PREFIX");
  if(raw.startsWith("!"))rows.push({kind:"REFERENCE",text:raw.slice(1).trim(),source,raw:l.raw});
  else {const role=/^([vVrRsSmM])\.\s*/.exec(raw)?.[1]??null;rows.push({kind:role==="R"?"RESPONSE":"TEXT",text:raw.replace(/^[vVrRsSmM]\.\s*/,"").replace(/\u00ad/g,""),source,raw:l.raw,sourceRole:role});}
 }
 const targetKey=known[token],x=resolve(map,"Ordo/Prayers.txt",targetKey);
 aliases.push({source:{path,blobSha:s.blobSha,line:last.line},raw:token,target:"Ordo/Prayers.txt",targetKey},...x.aliases);
 return {rows:[...rows,...x.rows],aliases,blocker:null};
 }
 catch(e){return {rows:[],aliases:[],blocker:String(e.message),rawSection:safeSection(map,path,key)}}
}
function safeSection(map,path,key){try{return section(map,path,key)}catch{return null}}
function ending(rows,mode,locale){
 if(rows.at(-1)?.kind!=="RESPONSE")throw Error("MISSING_AMEN");
 if(mode==="body")return rows.slice(0,-1);
 if(mode==="amen")return rows.slice(-1);
 if(mode==="full")return rows;
 const last=rows.at(-2),needle=locale==="es"?"por todos los siglos de los siglos.":"per ómnia sǽcula sæculórum.",i=last.text.indexOf(needle);
 if(i<1||last.text.slice(i)!==needle)throw Error("SECRET_BOUNDARY");
 return {body:[...rows.slice(0,-2),{...last,text:last.text.slice(0,i).trimEnd(),fragment:"QUIET"}],conclusion:[{...last,text:last.text.slice(i),fragment:"PUBLIC"},rows.at(-1)]};
}
export function composeEmber(input,contract){
 const maps={es:index(input.es,"es"),la:index(input.la,"la")},packets=[];
 if(contract.length!==3)throw Error("CONTRACT_COUNT");
 for(let i=0;i<3;i++){
 const d=contract[i],path=paths[i],rows=[],extras=[],publicConclusion={runtimeAllowed:false,cueIds:["AO.SM.C0135","AO.SM.C0136"]};
 if(d.path+".txt"!==path||d.rows.length!==(i===0?22:15)||d.preface!=="Communis")throw Error("DONOR_CONTRACT");
 const source=(l,p,k)=>get(maps[l],p,k);
 for(const [slot,id,kind,lowSpeaker,sungSpeaker,expectedDigest] of d.rows){
   const result={},issues=[];
   for(const l of ["es","la"]){
    let p=path,k=slotKeys[slot],select=x=>x;
    const comm=id.endsWith(".2")&&["COLLECT_SET","SECRET_SET","POSTCOMMUNION_SET"].includes(slot);
    if(comm){result[l]={rows:[],aliases:[],blocker:"EUSEBIUS_COMMON_C2-1_UNAVAILABLE",rawSection:safeSection(maps[l],"Sancti/12-16.txt","Name")};continue}
    if(kind==="VERSICLE"){p="Ordo/Prayers.txt";k="Oremus";}
    else if(kind==="RESPONSE"){
     p="Ordo/Prayers.txt";k=slot==="GOSPEL"?"Laus tibi":slot==="EPISTLE_OR_LESSON"?"Deo gratias":null;
     if(k==="Laus tibi")select=x=>x.slice(0,1);
     if(k===null){p=path;k=slotKeys[slot];select=x=>ending(x,"amen",l);}
    }else if(id==="AO.SM.C0088"){p="Ordo/Prayers.txt";k="Laus tibi";select=x=>x.slice(1);}
    else if(slot==="PREFACE"){p="Ordo/Prefationes.txt";select=x=>x.filter(r=>r.kind!=="REFERENCE");}
    else if(slot==="COLLECT_SET"||slot==="POSTCOMMUNION_SET")select=x=>ending(x,"body",l);
    else if(slot==="SECRET_SET")select=x=>{
      if(i===0)return ending(x,"full",l);
      const s=ending(x,"secret",l);publicConclusion[l]=s.conclusion;return s.body;
    };
    const x=source(l,p,k);
    if(x.blocker){result[l]=x;continue;}
    try{result[l]={...x,rows:select(x.rows)}}catch(e){result[l]={...x,rows:[],blocker:String(e.message)}}
   }
   if(i===0&&id==="SECRET_SET.1")issues.push("Full first Secret ending retained; final public ending belongs to unresolved Eusebius commemoration.");
   if(i===1&&id==="SECRET_SET.1")issues.push("Exact revision has no Spanish Secret; newer witness may not be substituted automatically.");
   if(["COLLECT_SET.1","SECRET_SET.1","POSTCOMMUNION_SET.1"].includes(id))issues.push("DOXOLOGY_AND_PRAYER_WORDING_REVIEW");
   if(id==="GRADUAL.1"&&i===0)issues.push("Repeated universal invocation and holy-name wording require textual comparison.");
   if(id==="COMMUNION.1"&&i===2)issues.push("Spanish source spelling and wording require review.");
   for(const l of ["es","la"])if(result[l].blocker)issues.push(l+":"+result[l].blocker);
   const actualDigest=result.la.rows.length?sha256Ascii(normalizedLatin(result.la.rows.map(r=>r.text).join("\n"))):null;
   const alignment=actualDigest===expectedDigest?"MATCH":actualDigest===null?"UNRESOLVED":"REVIEW";
   if(alignment==="REVIEW")issues.push("LATIN_DONOR_DIGEST_MISMATCH");
   rows.push({slot,id,spanish:result.es.rows,latin:result.la.rows,evidence:result,donor:{kind,lowSpeaker,sungSpeaker,expectedDigest,actualDigest,alignment},issues,status:issues.length?"HELD_REVIEW":"SOURCE_CANDIDATE",runtimeAllowed:false});
 }
 // Separate ordered source sections; do not invent executable cue identities.
 const extended=i===0?["LectioL1","GradualeL1","OratioL1"]:i===2?[...Array.from({length:4},(_,j)=>["LectioL"+(j+1),"GradualeL"+(j+1),"OratioL"+(j+1)]).flat(),"LectioL5","OratioL5"]:[];
 for(const [position,key] of extended.entries()){
   const evidence={};
   for(const l of ["es","la"]){
     const raw=safeSection(maps[l],path,key),x=source(l,path,key);
     // $Deo Gratias is a case variant. Preserve the exact raw directive and
     // attach the exact response witness separately rather than edit the source.
     if(raw?.lines.some(r=>r.raw.trim()==="$Deo Gratias"))x.caseVariantResponse=source(l,"Ordo/Prayers.txt","Deo gratias");
     evidence[l]={...x,rawSection:raw};
   }
   extras.push({position:position+1,key,evidence,status:"HELD_EXTENDED_READING_BINDING",runtimeAllowed:false});
 }
 packets.push({date:d.date,path:d.path,riteProfile:d.riteProfile,donorSha256:d.sha256,commemorations:d.commemorations,rows,extras,publicConclusion,productionApproved:false});
 }
 const all=packets.flatMap(p=>p.rows);
 return {schema:"AO_EMBER_PROPER_REVIEW_V1",productionApproved:false,packets,summary:{formularies:packets.length,paragraphs:all.length,matchedLatin:all.filter(r=>r.donor.alignment==="MATCH").length,unresolvedLatin:all.filter(r=>r.donor.alignment==="UNRESOLVED").length,mismatchedLatin:all.filter(r=>r.donor.alignment==="REVIEW").length,candidates:all.filter(r=>r.status==="SOURCE_CANDIDATE").length,held:all.filter(r=>r.status==="HELD_REVIEW").length,extendedSections:packets.reduce((n,p)=>n+p.extras.length,0),approved:0}};
}
