// Executed against retained stabilization projection: {"checks":129,"rejections":39,"contexts":8,"pathCases":57,"principalRecords":11,"responseAnchors":5,"omissionCueIds":12,"nativePortugueseReplays":0,"approvedTexts":0}
const fields=["INTROIT","COLLECT_SET","EPISTLE_OR_LESSON","GRADUAL","ALLELUIA_TRACT_SEQUENCE","GOSPEL","OFFERTORY","SECRET_SET","PREFACE","COMMUNION","POSTCOMMUNION_SET"];
const expectedOmissions=["AO.SM.C0004","AO.SM.C0005","AO.SM.C0006","AO.SM.C0007","AO.SM.C0008","AO.SM.C0009","AO.SM.C0010","AO.SM.C0011","AO.SM.C0012","AO.SM.C0013","AO.SM.C0126","AO.SM.C0127"];
const responseIds=["AO.SM.C0074","AO.SM.C0076","AO.SM.C0087","AO.SM.C0088","AO.SM.C0255"];
const forms=["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"];
const modes=["LIVE","MISSAL"];
const fail=s=>{throw Error("PT_PASSION_SUNDAY:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function classifyPassionPath(path,{requiem=false,votive=false}={}){
 return !requiem&&!votive&&/^Tempora\/Quad(?:5-[0-6]|6-[0-3]|6-0r)$/.test(path||"");
}
export function reviewOrdinaryOmissions(path,context,policy){
 assert(eq(policy.omitOrdinaryCueIds,expectedOmissions),"OMISSION_SET");
 return classifyPassionPath(path,context)?[...expectedOmissions]:[];
}
export function inspectPassionSunday(s,m,c){
 assert(m?.schema==="AO_PT_PASSION_SUNDAY_REVIEW_V1"&&m.status==="REVIEW_ONLY"&&m.productionApproved===false&&m.canOpenLiveSession===false&&c?.language==="pt"&&c.preview===true&&c.production===false&&forms.includes(c.form)&&modes.includes(c.mode)&&c.votive===false,"CONTEXT");
 const d=m.day,k=c.form==="LOW"?"LOW":"SUNG";
 assert(s.date===d.date&&s.sourcePath==="Tempora/Quad5-0"&&s.sourcePath===d.sourcePath&&s.formulary.index===d.formularyIndex&&s.riteProfile==="ordinary_mass"&&!s.isRequiem,"OWNER");
 assert(s.showGloria===false&&s.showCredo===true&&s.commemorations.length===0&&s.preface.heading==="de Sancta Cruce"&&s.color==="Violet","FLAGS");
 assert(d.records.length===fields.length&&new Set(d.records.map(r=>r.slot)).size===fields.length,"SLOTS");
 for(const f of fields){const r=d.records.find(r=>r.slot===f),p=s.slots[f]?.paras?.[k]?.find(p=>p.id===r?.id);assert(r&&p&&p.id===f+".1"&&p.la===r.latin&&p.kind===r.kind&&p.group===r.group&&p.speaker===r.roles[k]&&r.status==="UNAPPROVED_LATIN_DERIVED_DRAFT"&&r.renderAllowed===false&&r.ptDraft.trim(),"PARAGRAPH:"+f);
 if(f.endsWith("_SET"))assert(r.conclusion&&r.latinBody+"\n"+r.conclusion.la===r.latin&&r.conclusion.amenCue&&(!r.conclusion.audibleTailCue||f==="SECRET_SET"),"CONCLUSION");}
 assert(eq(d.responseWitness.map(r=>r.id),responseIds),"RESPONSE_SET");
 for(const r of d.responseWitness){const matches=Object.values(s.slots).flatMap(v=>v.paras[k]).filter(p=>p.id===r.id);assert(matches.length===1&&matches[0].la===r.la&&matches[0].speaker===r.roles[k]&&matches[0].kind===r.kind,"RESPONSE:"+r.id);}
 const introit=d.records.find(r=>r.slot==="INTROIT"),l=introit.latin.split("\n"),p=introit.ptDraft.split("\n");
 assert(l.length===5&&l[1]===l[4]&&l[1].includes("Júdica me")&&l[3].includes("Emítte lucem")&&p.length===3&&p[0]===p[2]&&!/glória patri|glória ao pai/i.test(introit.latin+" "+introit.ptDraft),"INTROIT");
 const chants=d.records.filter(r=>["GRADUAL","ALLELUIA_TRACT_SEQUENCE"].includes(r.slot));
 assert(chants.length===2&&chants[1].latin.split("\n").length===5&&chants[1].ptDraft.split("\n").length===4&&chants.every(r=>!/allel[úu]ja|aleluia/i.test(r.latin+" "+r.ptDraft)),"TRACT");
 const pf=d.records.find(r=>r.slot==="PREFACE");assert(pf.latin.includes("in ligno quoque vincerétur")&&pf.ptDraft.includes("fosse também vencido por um lenho"),"CROSS_PREFACE");
 const omit=reviewOrdinaryOmissions(s.sourcePath,{requiem:s.isRequiem,votive:c.votive},m.policy);
 assert(eq(omit,expectedOmissions)&&m.policy.retainIntroitPsalm===true&&m.policy.retainConfiteors===true&&m.policy.retainFinalBlessing===true&&m.policy.lastGospel==="NORMAL_JOHN","PASSION_POLICY");
 return {status:"REVIEW_ONLY",productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,records:d.records,omitOrdinaryCueIds:omit,gloria:false,credo:true,alleluia:false,policy:m.policy};
}
export function qualify(s,m){
 let checks=0,rejections=0,contexts=0,pathCases=0;const check=(x,msg)=>{assert(x,"TEST:"+msg);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_PASSION_SUNDAY:")}check(ok,"REJECTION");rejections++};
 const before=JSON.stringify(s);
 for(const form of forms)for(const mode of modes){const o=inspectPassionSunday(s,m,{form,mode,language:"pt",preview:true,production:false,votive:false});contexts++;check(o.records.length===11,"COUNT");check(eq(o.omitOrdinaryCueIds,expectedOmissions),"OMIT");check(!o.gloria&&o.credo&&!o.alleluia,"FLAGS");check(!o.productionApproved&&!o.canOpenLiveSession&&!o.canRenderAsReading,"HOLD");}
 const c={form:"LOW",mode:"LIVE",language:"pt",preview:true,production:false,votive:false};
 for(const delta of [{date:"bad"},{sourcePath:"Tempora/Quad4-0"},{showGloria:true},{showCredo:false},{isRequiem:true},{color:"Rose"},{commemorations:[{}]}])reject(()=>inspectPassionSunday({...s,...delta},m,c));
 for(const key of ["LOW","SUNG"])for(const f of fields){const bad=JSON.parse(JSON.stringify(s));bad.slots[f].paras[key][0].la="bad";reject(()=>inspectPassionSunday(bad,m,{...c,form:key==="LOW"?"LOW":"SOLEMN"}));}
 for(const delta of [{votive:true},{production:true},{preview:false},{language:"it"},{mode:"SIMPLE"}])reject(()=>inspectPassionSunday(s,m,{...c,...delta}));
 for(const mutate of [m=>m.policy.omitOrdinaryCueIds.pop(),m=>m.day.records[0].ptDraft+="\nGlória ao Pai.",m=>m.day.records.find(x=>x.slot==="PREFACE").ptDraft="Truncado",m=>m.day.records.find(x=>x.slot==="ALLELUIA_TRACT_SEQUENCE").ptDraft+=" Aleluia.",m=>m.day.responseWitness.pop()]){const bad=JSON.parse(JSON.stringify(m));mutate(bad);reject(()=>inspectPassionSunday(s,bad,c));}
 const positive=[...Array.from({length:7},(_,i)=>"Tempora/Quad5-"+i),...Array.from({length:4},(_,i)=>"Tempora/Quad6-"+i),"Tempora/Quad6-0r"];
 const negative=["Tempora/Quad4-0","Tempora/Quad6-4","Tempora/Quad6-5","Tempora/Quad6-6","Sancti/03-19","Tempora/Pasc0-0","Tempora/Quad6-0x","Tempora/Quad5-7",""];
 for(const path of positive){for(const requiem of [false,true])for(const votive of [false,true]){pathCases++;check(eq(reviewOrdinaryOmissions(path,{requiem,votive},m.policy),!requiem&&!votive?expectedOmissions:[]),"SCOPED_PATH");}}
 for(const path of negative){pathCases++;check(reviewOrdinaryOmissions(path,{},m.policy).length===0,"EXCLUDED_PATH");}
 check(JSON.stringify(s)===before,"IMMUTABLE");
 return {checks,rejections,contexts,pathCases,principalRecords:11,responseAnchors:5,omissionCueIds:12,nativePortugueseReplays:0,approvedTexts:0};
}