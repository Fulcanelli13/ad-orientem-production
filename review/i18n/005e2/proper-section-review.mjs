// Exact donor metadata observed in the pinned 005C3 archive; never used to select a rite.
export const DONOR=[
 ["2026-12-16","Tempora/Adv3-3",0,"extended_readings_mass_1962","a8337c9cb9c88cfae1ab7aa6b57bb34ef03b38c4a1a9fddd0e9addd3176bc6b1",["St. Eusebius"]],
 ["2026-12-18","Tempora/Adv3-5",0,"ordinary_mass","23b2de7290fc0c2453e18e4ec444a754cd08a021e6d378b367f85314eab1d927",[]],
 ["2026-12-19","Tempora/Adv3-6",0,"ember_saturday_1962","bbb410128ff2ed9de75745f5eb151c6cf9bf0a7574a7f4863a1758d58e326349",[]],
 ["2026-12-20","Tempora/Adv4-0",0,"ordinary_mass","450d888098bfc0dd72ec83df3884e47886c9316d926f118c2f5e25b73cf3cf70",[]],
 ["2026-12-24","Sancti/12-24",0,"ordinary_mass","1b840f37da6d107b9d0440527316b05e9f310327f2a0024132b687e827f662cd",[]],
 ["2026-12-25","Sancti/12-25m1",0,"ordinary_mass","286bb6f32391a32f6021a4bcb913d42b73aa2090e15c8adee04c3605f2fb6744",[]],
 ["2026-12-25","Sancti/12-25m2",1,"ordinary_mass","d563ebd3df6ac4cf8928cbee810c9e6cccd528acd18536bbc1558b8ea00a5d54",[]],
 ["2026-12-25","Sancti/12-25m3",2,"ordinary_mass","e09fa593af842ee0c6392488bed2ada21e6e2423c3390ff37b9ee4fc964cbff0",[]]
];
const SLOT={Introitus:"INTROIT",Oratio:"COLLECT_SET",Lectio:"EPISTLE_OR_LESSON",Graduale:"GRADUAL",Evangelium:"GOSPEL",Offertorium:"OFFERTORY",Secreta:"SECRET_SET",Communio:"COMMUNION",Postcommunio:"POSTCOMMUNION_SET"};
export function inventory(doc){
 if(doc?.schema!=="AO_PROPER_WITNESSES_V1"||doc.language!=="es"||doc.rights!=="UNVERIFIED"||doc.productionApproved!==false||!Array.isArray(doc.rows)||doc.rows.length!==DONOR.length)throw Error("INVALID_INPUT");
 const seen=new Set();
 const formularies=doc.rows.map(w=>{
  const d=DONOR.find(x=>x[0]===w.date&&x[1]+".txt"===w.path);
  if(!d||seen.has(w.path)||typeof w.content!=="string"||!/^[a-f0-9]{40}$/.test(w.blobSha))throw Error("INVALID_BINDING");
  seen.add(w.path);
  const lines=w.content.split(/\r?\n/),heads=lines.flatMap((l,i)=>/^\[[^\]]+\](?:\s+.*)?$/.test(l.trim())?[i]:[]);
  const sections=heads.map((i,j)=>{
   const match=/^\[([^\]]+)\](.*)$/.exec(lines[i].trim()),key=match[1],qualifier=match[2].trim(),end=heads[j+1]??lines.length;
   const body=lines.slice(i+1,end);
   const directives=body.flatMap((line,k)=>/[@$&]|^\s*!|\bwait\d+\b/.test(line)?[{line:i+k+2,raw:line}]:[]);
   const group=Object.hasOwn(SLOT,key)?"PRIMARY_SLOT":/^(Lectio|Graduale|Oratio)L\d+$/.test(key)?"EXTENDED_READING":/^Commemoratio /.test(key)?"COMMEMORATION":key==="GradualeF"||key==="Ultima Evangelium"?"VARIANT":"METADATA";
   return {key,qualifier,group,slot:group==="PRIMARY_SLOT"?SLOT[key]:null,startLine:i+1,endLine:end,nonempty:body.some(x=>x.trim()),directives,status:group==="METADATA"?"METADATA_ONLY":group==="VARIANT"||group==="COMMEMORATION"||qualifier?"HELD_VARIANT":directives.length?"UNRESOLVED_DIRECTIVES":"LITERAL_SECTION_CANDIDATE",runtimeAllowed:false};
  });
  const counts={};for(const s of sections)counts[s.key]=(counts[s.key]??0)+1;
  const primary=Object.keys(SLOT).map(key=>({key,slot:SLOT[key],count:counts[key]??0}));
  return {date:w.date,id:w.id,path:w.path,blobSha:w.blobSha,formularyIndex:d[2],riteProfile:d[3],donorSha256:d[4],donorCommemorations:d[5],primary,sections,completePrimaryKeys:primary.every(x=>x.count===1),runtimeAllowed:false};
 });
 const all=formularies.flatMap(x=>x.sections),count={};for(const s of all)count[s.status]=(count[s.status]??0)+1;
 return {schema:"AO_PROPER_SECTION_REVIEW_V1",productionApproved:false,formularies,summary:{formularies:formularies.length,completePrimaryKeys:formularies.filter(x=>x.completePrimaryKeys).length,sections:all.length,extended:all.filter(s=>s.group==="EXTENDED_READING").length,commemorations:all.filter(s=>s.group==="COMMEMORATION").length,variants:all.filter(s=>s.group==="VARIANT").length,statusCount:count,approved:0}};
}
