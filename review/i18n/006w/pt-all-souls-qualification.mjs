export function qualify(compose,source){
 let checks=0;const assert=(b,msg)=>{if(!b)throw Error(msg);checks++};const out=[1,2,3].map(n=>compose(source,n));
 for(const f of out){
 assert(f.productionApproved===false&&!f.canOpenLiveSession,"nonactivation");
 for(const [lang,v] of Object.entries(f.results)){
 assert(Object.keys(v.slots).length===11,"slots");
 for(const [k,s] of Object.entries(v.slots)){
 assert(s.rows.length>0&&s.rows.every(r=>r.path&&r.blob&&Number.isInteger(r.line)),"line evidence");
 if(["Oratio","Lectio","Evangelium","Secreta","Postcommunio"].includes(k))assert(s.owner==="PRINCIPAL_ONLY"&&s.rows.every(r=>r.path.endsWith("11-02m"+f.massNumber+".txt")),"principal ownership");
 if(["Introitus","Graduale","Sequentia","Offertorium","Communio"].includes(k))assert(s.rows.every(r=>r.path.includes("obsolete/missa/")),"common ownership");
 if(["Oratio","Secreta","Postcommunio"].includes(k))assert(s.conclusion.rows.some(r=>/^R\.\s*Amen\.?$/i.test(r.raw)),"conclusion");
 }}
 }
 for(const lang of ["Latin","Portugues","English"])for(const k of ["Oratio","Lectio","Evangelium","Secreta","Postcommunio"])assert(new Set(out.map(f=>f.results[lang].slots[k].rows.map(x=>x.raw).join("\n"))).size===3,"distinct formularies "+lang+" "+k);
 for(const lang of ["Latin","Portugues","English"])for(const k of ["Introitus","Graduale","Sequentia","Offertorium","Communio","Defunctorum"])assert(new Set(out.map(f=>f.results[lang].slots[k].rows.map(x=>x.raw).join("\n"))).size===1,"shared witness "+lang+" "+k);
 assert(out[0].results.Portugues.prefaceTypo,"known typo");
 let rejects=0;const reject=(n,edit)=>{let x=JSON.parse(JSON.stringify(source));edit?.(x);let rejected=false;try{compose(x,n)}catch(e){rejected=String(e).includes("PT_ALL_SOULS:")}assert(rejected,"negative "+rejects);rejects++};
 reject(4);reject(1,x=>x.productionApproved=true);reject(2,x=>x.files.Portugues.m2.raw=x.files.Portugues.m1.raw);reject(2,x=>x.files.Latin.m2.raw=x.files.Latin.m2.raw.replace("[Lectio]","[LectioX]"));reject(3,x=>x.files.Portugues.m3.raw=x.files.Portugues.m3.raw.replace("@Commune/C9:Graduale","@Commune/C8:Graduale"));reject(1,x=>x.files.Portugues.common.raw=x.files.Portugues.common.raw.replace("[Sequentia]","[SequentiaX]"));reject(1,x=>x.files.Latin.m1.raw=x.files.Latin.m1.raw.replace("$Qui vivis","$Unknown"));reject(1,x=>x.files.Portugues.m1.raw=x.files.Portugues.m1.raw.replace("Prefatioo=Defunctorum","Prefatio=Trinitate"));
 return {out,result:{status:"REVIEW_ONLY",assertionsPassed:checks,assertionsFailed:0,expectedRejections:rejects,formularyCount:3,languages:3,slotWitnesses:99,portugueseSlotWitnesses:33,sourceFiles:18,scope:"Archival source composition only; no native reader replay.",reservations:out.map(f=>({massNumber:f.massNumber,items:f.reservations}))}};
}
