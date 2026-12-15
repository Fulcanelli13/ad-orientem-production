// Executed pinned-source qualification: {"checks":61,"rejections":26,"days":3,"sourceSections":31,"orationDrafts":13,"passions":2,"nativeReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_HOLY_WEEK:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sec=(t,k)=>{let a=t.split("["+k+"]\n");assert(a.length===2,"SECTION:"+k);return a[1].split(/\n\[/)[0].trim()};
export function inspect(day,la,pt){
 assert(day.policy.nativeActivation===false&&day.policy.gloria===false&&day.policy.credo===false&&day.policy.alleluia===false&&day.policy.superPopulum===true,"POLICY");
 const wed=day.date==="2027-03-24",mon=day.date==="2027-03-22";
 const expected=["Introitus",...(wed?["LectioL1","GradualeL1","OratioL1"]:[]),"Oratio","Lectio","Graduale",...(mon?["Evangelium"]:[]),"Offertorium","Secreta","Communio","Postcommunio","Super populum"];
 assert(eq(day.records.map(r=>r.section),expected),"SEQUENCE");
 for(const r of day.records){assert(r.latinSource===sec(la,r.section)&&r.portugueseHistoricalWitness===sec(pt,r.section)&&r.renderAllowed===false,"SOURCE:"+r.section);
 if(r.prayer){assert(r.prayer.bodyPortugueseDraft.trim()&&r.latinSource.endsWith(r.prayer.conclusionMacro)&&r.prayer.conclusionPortuguese.trim(),"ORATION");}}
 const g=day.records.find(r=>r.section==="Graduale").chant;assert(!!g.tract===mon&&!!g.portugueseTract===mon&&day.policy.tract===mon,"TRACT");
 assert(day.policy.preparatoryLessons===(wed?1:0),"LESSON");
 const superP=day.records.find(r=>r.section==="Super populum").prayer;assert(superP.units.length===4&&superP.units[1].roleByForm.SOLEMN==="DEACON"&&superP.units[1].roleByForm.LOW==="PRIEST","SUPER_POPULUM");
 assert(day.preface.renderAllowed===false&&day.preface.latin.includes("in ligno quoque vincerétur"),"PREFACE");
 if(mon)assert(day.passion===null,"MONDAY_GOSPEL");else{
 const p=day.passion;assert(p.rawSection===undefined&&p.renderAllowed===false&&p.status==="PASSAGE_BOUNDARIES_RECOVERED_ROLE_ALIGNMENT_PENDING"&&p.pause.kind==="GESTURE_AND_SILENCE_NOT_SPOKEN","PASSION_HOLD");
 assert(p.portuguese.rawSection===sec(pt,"Evangelium")&&p.portuguese.before.endsWith(p.portuguese.deathSentence)&&!p.portuguese.after.includes("rubrica 1955"),"PASSION_BOUNDARY");
 const lines=p.portuguese.rawSection.split("\n");assert(lines[p.portuguese.sourceLines.start-1].includes(p.portuguese.before.slice(0,100))&&p.portuguese.after.endsWith(lines[p.portuguese.sourceLines.tail-1]),"PASSION_SOURCE");
 assert(p.roles.latin.length===2&&p.roles.portuguese.length===2&&[...p.roles.latin.flat(),...p.roles.portuguese.flat()].every(r=>["C","J","S"].includes(r.role)&&r.text.trim()),"ROLE");}
 return {renderAllowed:false};
}
export function qualify(m,sources){
 let checks=0,rejections=0;const check=(x,s)=>{assert(x,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_HOLY_WEEK:")}check(ok,"REJECT");rejections++};
 check(m.status==="REVIEW_ONLY"&&!m.productionApproved&&!m.canOpenLiveSession,"GATE");
 for(let i=0;i<m.days.length;i++){const day=m.days[i],la=sources[i*2],pt=sources[i*2+1];check(!inspect(day,la,pt).renderAllowed,"HOLD");
 for(const r of day.records){check(r.latinSource===sec(la,r.section)&&r.portugueseHistoricalWitness===sec(pt,r.section),"ANCHOR");}
 for(const mutate of [x=>x.policy.credo=true,x=>x.policy.nativeActivation=true,x=>x.records.pop(),x=>x.records[0].portugueseHistoricalWitness="bad",x=>x.records[0].renderAllowed=true,x=>x.policy.preparatoryLessons=9]){let c=JSON.parse(JSON.stringify(day));mutate(c);reject(()=>inspect(c,la,pt));}
 if(day.passion)for(const mutate of [x=>x.passion.renderAllowed=true,x=>x.passion.portuguese.before+="x",x=>x.passion.pause.kind="SPOKEN",x=>x.passion.portuguese.sourceLines.tail=1]){let c=JSON.parse(JSON.stringify(day));mutate(c);reject(()=>inspect(c,la,pt));}
 }
 return {checks,rejections,days:m.days.length,sourceSections:m.days.reduce((a,d)=>a+d.records.length,0),orationDrafts:m.days.reduce((a,d)=>a+d.records.filter(r=>r.prayer).length,0),passions:m.days.filter(d=>d.passion).length,nativeReplays:0,approvedTexts:0};
}