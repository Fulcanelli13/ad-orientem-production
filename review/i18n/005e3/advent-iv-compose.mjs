// Scoped review-only source composer. The existing canonical resolver owns selection.
// No text is admitted by this module. Source fragments are preserved separately.
const PINS={
 esSunday:"41430f8ae02ce7b275e793005ff62a1c02c7e2ff",
 laSunday:"2b9698e67af701d12e12609e64f1d68dc52b6700",
 laEmber:"6abd2214a11f0ed3ec809ed586ee4f1005c80321",
 esPrayers:"3809acbf1dfc81df9b73ae9eb06083a8e6e1eead",
 laPrayers:"ce8cd5b10867182271c0ba1b721c2383bed6728c",
 esPrefaces:"d1fa88fc6fd5b249391aa8027b6669b4b08f575e"
};
export const DONOR_PIN="450d888098bfc0dd72ec83df3884e47886c9316d926f118c2f5e25b73cf3cf70";
const pin=(w,sha,path)=>{if(w?.blobSha!==sha||w.path!==path||typeof w.content!=="string")throw Error("WRONG_WITNESS:"+path);return w};
export function section(w,key){
 const lines=w.content.split(/\r?\n/);
 const heads=lines.flatMap((l,i)=>/^\[[^\]]+\](?:\s+.*)?$/.test(l.trim())?[i]:[]);
 const matches=heads.filter(i=>lines[i].trim()==="["+key+"]");
 if(matches.length!==1)throw Error("NONUNIQUE_SECTION:"+key);
 const i=matches[0],end=heads.find(n=>n>i)??lines.length;
 return {path:w.path,blobSha:w.blobSha,key,startLine:i+1,endLine:end,lines:lines.slice(i+1,end).map((raw,j)=>({line:i+j+2,raw})).filter(x=>x.raw.trim())};
}
const body=s=>s.lines.map(x=>x.raw.trim());
const roleStrip=s=>s.replace(/^[vVrRsSmM]\.\s*/,"");
const compose=(ss,{substitutions={},splitSecret=false}={})=>{
 const rows=[];
 for(const s of ss)for(const x of s.lines){
  const raw=x.raw.trim();
  if(Object.hasOwn(substitutions,raw)){
   rows.push(...substitutions[raw]);continue;
  }
  if(/^[@$&]/.test(raw))throw Error("UNRESOLVED:"+raw);
  if(raw.startsWith("!")){rows.push({kind:"REFERENCE",text:raw.slice(1).trim(),source:{path:s.path,blobSha:s.blobSha,line:x.line}});continue;}
  if(/[<>]|\bwait\d+\b/.test(raw))throw Error("UNSUPPORTED_MARKUP");
  const role=/^([vVrRsS])\.\s*/.exec(raw)?.[1]??null;
  const source={path:s.path,blobSha:s.blobSha,line:x.line};
  rows.push({kind:role?.toUpperCase()==="R"?"RESPONSE":"TEXT",sourceRole:role,text:roleStrip(raw),source});
 }
 return rows;
};
const plain=rows=>rows.map(x=>x.text).join("\n");
export function buildReview(input){
 const e=pin(input.esSunday,PINS.esSunday,"Tempora/Adv4-0.txt"),l=pin(input.laSunday,PINS.laSunday,"Tempora/Adv4-0.txt"),le=pin(input.laEmber,PINS.laEmber,"Tempora/Adv3-6.txt"),ep=pin(input.esPrayers,PINS.esPrayers,"Ordo/Prayers.txt"),lp=pin(input.laPrayers,PINS.laPrayers,"Ordo/Prayers.txt"),pf=pin(input.esPrefaces,PINS.esPrefaces,"Ordo/Prefationes.txt");
 const es=k=>section(e,k),la=k=>section(l,k),eps=k=>section(ep,k),lps=k=>section(lp,k);
 const dox=(pr,key)=>compose([pr(key)]);
 const assertAlias=(s,target)=>{if(body(s).join("\n")!==target)throw Error("ALIAS_CHANGED:"+s.key)};
 assertAlias(la("Evangelium"),"@Tempora/Adv3-6");
 assertAlias(la("Secreta"),"@Tempora/Adv3-6:Secreta");
 assertAlias(la("Communio"),"@Commune/C10a:Communio");
 const introEs=compose([es("Introitus")],{substitutions:{"&Gloria":dox(eps,"Gloria")}});
 const introLa=compose([la("Introitus")],{substitutions:{"&Gloria":dox(lps,"Gloria")}});
 const prayer=(s,pr,token)=>compose([s],{substitutions:{["$"+token]:dox(pr,token)}});
 const collectEs=prayer(es("Oratio"),eps,"Qui vivis"),collectLa=prayer(la("Oratio"),lps,"Qui vivis");
 const postEs=prayer(es("Postcommunio"),eps,"Per Dominum"),postLa=prayer(la("Postcommunio"),lps,"Per Dominum");
 const secretEs=prayer(es("Secreta"),eps,"Per Dominum"),secretLa=prayer(section(le,"Secreta"),lps,"Per Dominum");
 // Secret's final public conclusion belongs to the existing separate ordinary cue.
 // Split the exact source conclusion without adding or dropping any words.
 function splitSecret(rows,marker){
  const idx=rows.findIndex(x=>x.kind==="TEXT"&&x.text.includes(marker));
  if(idx<0||rows.at(-1).kind!=="RESPONSE")throw Error("SECRET_BOUNDARY");
  const x=rows[idx],at=x.text.indexOf(marker);
  if(at===0)throw Error("EMPTY_SECRET");
  return {body:[...rows.slice(0,idx),{...x,text:x.text.slice(0,at).trimEnd(),fragment:"BEFORE_PUBLIC_CONCLUSION"}],conclusion:[{...x,text:x.text.slice(at),fragment:"PUBLIC_CONCLUSION"},rows.at(-1)],rawConclusion:x.text};
 }
 const ss=splitSecret(secretEs,"por todos los siglos de los siglos."),sl=splitSecret(secretLa,"per ómnia sǽcula sæculórum.");
 const slots=[];
 function add(slot,id,spanish,latin,status,note,extra={}){
  slots.push({slot,id,spanish,latin,status,note,runtimeAllowed:false,...extra});
 }
 function prayerRows(slot,id,responseId,esRows,laRows){
  if(esRows.at(-1).kind!=="RESPONSE"||laRows.at(-1).kind!=="RESPONSE")throw Error("MISSING_AMEN");
  add(slot,id,esRows.slice(0,-1),laRows.slice(0,-1),"SOURCE_CANDIDATE","Prayer and exact source doxology; semantic and edition review pending.");
  add(slot,responseId,esRows.slice(-1),laRows.slice(-1),"SOURCE_CANDIDATE","Separate minister/response cue; no appended second Amen.");
 }
 add("INTROIT","INTROIT.1",introEs,introLa,"SOURCE_CANDIDATE","Gloria Patri expansion and repeated antiphon preserved; source roles inside chant not imported as ceremonial speakers.");
 prayerRows("COLLECT_SET","COLLECT_SET.1","AO.SM.C0074",collectEs,collectLa);
 add("EPISTLE_OR_LESSON","EPISTLE_OR_LESSON.1",compose([es("Lectio")]),compose([la("Lectio")]),"HELD_TEXTUAL","Spanish final clause uses 'lo que merece' rather than Latin laus; reading edition and textual correspondence require review.");
 add("EPISTLE_OR_LESSON","AO.SM.C0076",dox(eps,"Deo gratias"),dox(lps,"Deo gratias"),"SOURCE_CANDIDATE","Separate response.");
 add("GRADUAL","GRADUAL.1",compose([es("Graduale")]),compose([la("Graduale")]),"HELD_TEXTUAL","Spanish opening omits the repeated universal invocation in Latin. Keep Alleluia in the same donor slot; do not substitute GradualeF.");
 add("GOSPEL","GOSPEL.1",compose([es("Evangelium")]),compose([section(le,"Evangelium")]),"SOURCE_CANDIDATE","Latin alias resolved to Ember Saturday; Spanish reading witness requires edition and linguistic review.");
 const se=dox(eps,"Laus tibi"),sa=dox(lps,"Laus tibi");
 if(se.length!==2||sa.length!==2||se[0].kind!=="RESPONSE"||sa[0].kind!=="RESPONSE")throw Error("GOSPEL_RESPONSE_BOUNDARY");
 add("GOSPEL","AO.SM.C0087",se.slice(0,1),sa.slice(0,1),"SOURCE_CANDIDATE","Separate response.");
 add("GOSPEL","AO.SM.C0088",se.slice(1),sa.slice(1),"SOURCE_CANDIDATE","Quiet celebrant prayer remains distinct.");
 add("OFFERTORY","OFFERTORY.1",compose([es("Offertorium")]),compose([la("Offertorium")]),"SOURCE_CANDIDATE","Chant only; no offering action imported.");
 add("SECRET_SET","SECRET_SET.1",ss.body,sl.body,"SOURCE_CANDIDATE","Prayer with quiet part of doxology; public conclusion separately held in review.",{publicConclusion:{spanish:ss.conclusion,latin:sl.conclusion,runtimeAllowed:false},rawConclusion:{es:ss.rawConclusion,la:sl.rawConclusion}});
 const tr=section(pf,"Trinitate"),common=section(pf,"Communis");
 add("PREFACE","PREFACE.1",[],[],"HELD_CANONICAL","Donor explicitly reports expected TRINITATE / actual COMMUNIS. Neither source selected by localisation.",{alternatives:[tr,common]});
 add("COMMUNION","COMMUNION.1",compose([es("Communio")]),[],"HELD_SOURCE_ALIAS","Latin C10a path absent in pinned tree; donor text exists but alias not independently resolved.");
 prayerRows("POSTCOMMUNION_SET","POSTCOMMUNION_SET.1","AO.SM.C0255",postEs,postLa);
 return {schema:"AO_ADVENT_IV_PROPER_REVIEW_V1",date:"2026-12-20",identity:"tempora:Adv4-0:1:v",path:"Tempora/Adv4-0",formularyIndex:0,donorSha256:DONOR_PIN,productionApproved:false,slots,notApplicable:["ALLELUIA_TRACT_SEQUENCE"],summary:{rows:slots.length,candidates:slots.filter(x=>x.status==="SOURCE_CANDIDATE").length,held:slots.filter(x=>x.status.startsWith("HELD")).length,approved:0}};
}
