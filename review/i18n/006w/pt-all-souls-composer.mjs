// Archival witness composition; never a native resolved Proper.
const sections=["Introitus","Oratio","Lectio","Graduale","Sequentia","Evangelium","Offertorium","Secreta","Communio","Postcommunio","Defunctorum"];
const personal=new Set(["Oratio","Lectio","Evangelium","Secreta","Postcommunio"]), prayers=new Set(["Oratio","Secreta","Postcommunio"]), common=new Set(["Introitus","Graduale","Sequentia","Offertorium","Communio"]);
const fail=s=>{throw Error("PT_ALL_SOULS:"+s)};
function parse(f){
 const out=new Map();let current;
 for(const [i,raw] of f.raw.split(/\r?\n/).entries()){
 const h=/^\[([^\]]+)\](.*)$/.exec(raw);
 if(h){current={key:h[1],condition:h[2].trim(),rows:[]};if(!out.has(h[1]))out.set(h[1],[]);out.get(h[1]).push(current);}
 else if(current&&raw.trim())current.rows.push({path:f.path,blob:f.blob,line:i+1,raw:raw.trim()});
 }return out;
}
const exact=(m,k)=>{const a=m.get(k);return a?.length===1&&!a[0].condition?a[0]:null;};
const normalizeRef=s=>s.toLowerCase().replace(/[^a-z0-9:–-]/g,"").replace(/^joann(?:es)?/,"jo").replace(/^john/,"jo").replace(/^2mach?/,"2mac").replace(/^2macc?/,"2mac").replace(/^rev/,"apoc");
const refs={1:["1cor15:51-57","jo5:25-29"],2:["2mac12:43-46","jo6:37-40"],3:["apoc14:13","jo6:51-55"]};
const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
export function composeAllSouls(bundle,n){
 if(bundle?.schema!=="AO_PT_ALL_SOULS_WITNESS_BUNDLE_V1"||bundle.productionApproved!==false||bundle.status!=="REVIEW_ONLY"||![1,2,3].includes(n))fail("INPUT");
 const results={};
 for(const lang of ["Latin","Portugues","English"]){
 const f=bundle.files[lang],principal=parse(f["m"+n]),c=parse(f.common),pr=parse(f.prayers),pf=parse(f.prefaces);
 const rule=exact(principal,"Rule")?.rows.map(r=>r.raw)??[];
 for(const mark of ["ex C9","no Gloria","no Credo","Sequentia"])if(!rule.includes(mark))fail("RULE:"+lang+":"+mark);
 const prefaceTypo=lang==="Portugues"&&n===1&&rule.includes("Prefatioo=Defunctorum");
 if(!rule.includes("Prefatio=Defunctorum")&&!prefaceTypo)fail("PREFACE_RULE:"+lang);
 const slots={};
 for(const key of sections){
 let owner,rows;
 if(key==="Defunctorum"){owner="PREFACE_WITNESS";rows=exact(pf,key)?.rows;}
 else if(personal.has(key)){owner="PRINCIPAL_ONLY";rows=exact(principal,key)?.rows;}
 else if(common.has(key)){
 const p=exact(principal,key);
 if(p&&!(p.rows.length===1&&p.rows[0].raw==="@Commune/C9:"+key))fail("UNRECOGNIZED_COMMON_OVERRIDE:"+lang+":"+key);
 owner=p?"EXPLICIT_ARCHIVAL_COMMON_REFERENCE":"ARCHIVAL_COMMON_INHERITANCE";rows=exact(c,key)?.rows;
 }else fail("UNKNOWN_SLOT");
 if(!rows?.length)fail("MISSING:"+lang+":"+key);
 const rendered=[];let conclusion=null;
 for(const r of rows){
 const s=r.raw;
 if(s.startsWith("$")){
 if(!prayers.has(key)||conclusion||!/^\$(?:Qui vivis|Per Dominum)\.?$/.test(s))fail("MACRO:"+key+":"+s);
 const name=s.slice(1).replace(/\.$/,""),tail=exact(pr,name)?.rows;
 if(!tail?.length||tail.filter(x=>/^R\.\s*Amen\.?$/i.test(x.raw)).length!==1)fail("CONCLUSION:"+lang+":"+name);
 conclusion={name,source:r,rows:tail};continue;
 }
 if(/^[@&$]/.test(s)||/^\(/.test(s))fail("UNRESOLVED:"+lang+":"+key+":"+s);
 const kind=s==="_"?"SEPARATOR":s.startsWith("!")?"ANNOTATION":"TEXT";
 rendered.push({...r,kind,display:kind==="ANNOTATION"?s.slice(1):s.replace(/^[vVrR]\.\s*/,"").replace(/\+\+/g,"✠").replace(/\s*~$/,"")});
 }
 if(prayers.has(key)&&!conclusion)fail("NO_CONCLUSION:"+lang+":"+key);
 if(key==="Lectio"||key==="Evangelium"){
 const idx=key==="Lectio"?0:1,found=rendered.filter(r=>r.kind==="ANNOTATION").map(r=>normalizeRef(r.display));
 if(!found.includes(refs[n][idx]))fail("READING_REFERENCE:"+lang+":"+key+":"+found.join(","));
 }
 slots[key]={owner,rows:rendered,conclusion,status:"ARCHIVAL_WITNESS_ONLY"};
 }
 results[lang]={rule,prefaceTypo,slots};
 }
 const reservations=[
 {slot:"Introitus",note:"Portuguese psalm shifts singular votum and omnis caro."},
 {slot:"Graduale",note:"Retain Tract boundary; historical phrasing requires review."},
 {slot:"Sequentia",note:"Dies irae has singular final rest petition and defective stanzas; full stanza collation required."},
 {slot:"Offertorium",note:"Portuguese flattens Quam olim refrain boundaries."},
 {slot:"Communio",note:"Portuguese flattens Cum Sanctis refrains."},
 {slot:"Defunctorum",note:"Portuguese typo Inorada and editorial wording require review."}
 ];
 if(n===1)reservations.push({slot:"Rule",note:"Prefatioo typo; Portuguese comment says red vestments. Ignore metadata."},{slot:"Oratio",note:"Portuguese omits explicit female servants."});
 if(n===2)reservations.push({slot:"Postcommunio",note:"Singular alma and sempiterno perdão do not match plural animae and requiem sempiternam."});
 if(n===3)reservations.push({slot:"Lectio",note:"Portuguese omits a laboribus suis and adds no Senhor."});
 return freeze({schema:"AO_PT_ALL_SOULS_COMPOSITION_REVIEW_V1",status:"REVIEW_ONLY",productionApproved:false,massNumber:n,sourcePath:"Sancti/11-02m"+n,results,reservations,canOpenLiveSession:false});
}

