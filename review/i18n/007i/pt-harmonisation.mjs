// Provisional European Portuguese presentation profile. Never modify pinned witnesses.
const fail=s=>{throw Error("PT_HARMONISATION:"+s)};
const clone=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const PROFILE="PT_PT_PROVISIONAL_TRADITIONAL";
const uiRules=[
 ["Configurações","Definições"],["Carregando o dia litúrgico…","A carregar o dia litúrgico…"],
 ["Missa em andamento","Missa em curso"],["Português · prévia","Português · pré-visualização"],
 ["Sair da prévia em português","Sair da pré-visualização em português"],
 ["Auditoria bilíngue do conteúdo","Auditoria bilingue do conteúdo"],
 ["Introito","Intróito"],["Cânon","Cânone"],
 ["exibição","apresentação"],["Selecionado","Selecionado"]
].filter(([a,b])=>a!==b);
const nameRules=[["João Batista","João Baptista"],["Antônio","António"],["Jerônimo","Jerónimo"],["Mônica","Mónica"],["Estêvão","Estêvão"],["Apolônia","Apolónia"],["Gorgônio","Gorgónio"],["Irineu","Ireneu"]].filter(([a,b])=>a!==b);
const exactTitles={"Último Evangelho · O Verbo se fez carne":"Último Evangelho · O Verbo fez-se carne","Confiteor do celebrante":"Confiteor do Celebrante","Confiteor dos acólitos":"Confiteor dos Acólitos"};
const replaceLiteral=(s,rules)=>rules.reduce((v,[a,b])=>v.replaceAll(a,b),s);
const prayerStyle=s=>s.replace(/(?<![\p{L}])(?:Amém|Amen)(?![\p{L}])/gu,"Ámen");
export function harmonisePreview(input){
 if(input?.schema!=="AO_PT_CONSOLIDATED_PREVIEW_V1"||input.productionApproved!==false||input.canOpenLiveSession!==false||input.completionReview?.draftCount!==30||input.linguisticReview)fail("INPUT");
 const data=clone(input),changes=[];
 function set(obj,key,value,path,reason){
   const before=obj[key]??null;if(before===value)return;
   changes.push({path,key,before,after:value,reason});
   obj[key]=value;
 }
 for(const [key,value] of Object.entries(data.labels))set(data.labels,key,replaceLiteral(value,uiRules),"labels."+key,"UI_REGISTER");
 for(const [id,value] of Object.entries(data.calendar.titles))set(data.calendar.titles,id,replaceLiteral(value,nameRules),"calendar."+id,"PROVISIONAL_NAME_SPELLING");
 for(const mode of ["LIVE","MISSAL"]){
   const cards=data.modes[mode].cards;
   for(const c of cards){
    set(c,"title",exactTitles[c.title]??replaceLiteral(c.title,uiRules),mode+"."+c.id,"CARD_TERMINOLOGY");
    for(const p of c.paragraphs)if(typeof p.pt==="string")set(p,"pt",prayerStyle(p.pt),mode+"."+c.id+"."+p.id,"AMEN_PRESENTATION_SPELLING");
   }
 }
 for(const m of data.requiem)for(const p of m.rows)if(typeof p.pt==="string")set(p,"pt",prayerStyle(p.pt),"requiem."+m.mass+"."+p.id,"AMEN_PRESENTATION_SPELLING");
 for(const stage of data.dev)for(const [i,r] of stage.rows.entries()){
  const path="dev."+stage.id+"."+i;
  if(r.source?.includes("/Latin/")){
   if(stage.id!=="angelus.collect"||i!==2||r.latin!=null||typeof r.pt!=="string"||!r.pt.startsWith("Grátiam tuam"))fail("LATIN_WITNESS_DRIFT");
   set(r,"latin",r.pt,path,"CORRECT_WITNESS_LANGUAGE");
   set(r,"pt",null,path,"REMOVE_LATIN_FROM_PORTUGUESE_FIELD");
   set(r,"evidenceType","LATIN_SOURCE_WITNESS",path,"WITNESS_CLASSIFICATION");
  }else{
   if(typeof r.pt==="string")set(r,"pt",prayerStyle(r.pt),path,"AMEN_PRESENTATION_SPELLING");
   if(r.source&&r.pt?.includes("$Per eundem"))set(r,"evidenceType","UNEXPANDED_SOURCE_FORMULA",path,"WITNESS_CLASSIFICATION");
  }
 }
 data.linguisticReview={profile:PROFILE,approved:false,scope:"Presentation spelling, selected UI terms, selected name forms and devotional evidence-language correction only.",rules:{ui:uiRules,names:nameRules,prayer:"Amém/Amen → Ámen in Portuguese display only"},changeCount:changes.length,sourceWitnessesUnchanged:true};
 data.limits.push("Perfil linguístico provisório: português europeu, registo devocional tradicional. Os testemunhos originais mantêm-se intactos; as variantes brasileiras e a revisão textual integral continuam pendentes.");
 return {data,changes};
}
export function qualifyHarmonisation(old,result){
 const {data,changes}=result;let n=0;const assert=(v,s)=>{if(!v)fail(s);n++};
 assert(data.productionApproved===false&&data.canOpenLiveSession===false&&!data.linguisticReview.approved,"GUARD");
 assert(same(old.calendar.dates,data.calendar.dates),"DATES");
 assert(same(Object.keys(old.calendar.titles),Object.keys(data.calendar.titles)),"CALENDAR_IDS");
 for(const mode of ["LIVE","MISSAL"]){
 const a=old.modes[mode],b=data.modes[mode];assert(same(a.summary,b.summary),"COVERAGE");assert(a.cards.length===b.cards.length,"CARD_COUNT");
 for(const [i,c] of a.cards.entries()){
 const q=b.cards[i];assert(c.id===q.id&&c.stateOnly===q.stateOnly&&c.optional===q.optional,"CARD_ID");assert(c.paragraphs.length===q.paragraphs.length,"PARAGRAPH_COUNT");
 for(const [j,p] of c.paragraphs.entries()){
 const r=q.paragraphs[j],{pt:pa,...x}=p,{pt:pb,...y}=r;
 assert(same(x,y),"SOURCE_OWNERSHIP");
 assert(pb===(typeof pa==="string"?prayerStyle(pa):pa),"PRAYER_CHANGE_SCOPE");
 }
 }
 }
 for(const [i,m] of old.requiem.entries())for(const [j,p] of m.rows.entries()){const r=data.requiem[i].rows[j],{pt:pa,...x}=p,{pt:pb,...y}=r;assert(same(x,y)&&pb===(typeof pa==="string"?prayerStyle(pa):pa),"REQUIEM_OWNERSHIP");}
 for(const [i,s] of old.dev.entries()){
 const t=data.dev[i];assert(s.id===t.id&&s.status===t.status&&s.rows.length===t.rows.length,"DEV_STAGE");
 for(const [j,r] of s.rows.entries()){
 const q=t.rows[j];assert(r.source===q.source,"DEV_SOURCE");
 if(r.source?.includes("/Latin/"))assert(q.latin===r.pt&&q.pt===null&&q.evidenceType==="LATIN_SOURCE_WITNESS","LATIN_WITNESS");
 else assert(q.latin===r.latin&&q.pt===(typeof r.pt==="string"?prayerStyle(r.pt):r.pt),"DEV_TEXT");
 }
 }
 assert(same(old.scripture,data.scripture),"SCRIPTURE");
 assert(changes.length===data.linguisticReview.changeCount&&new Set(changes.map(x=>x.path+"|"+x.key)).size===changes.length,"CHANGE_LOG");
 for(const c of changes)assert(c.before!==c.after,"NO_OP");
 let rejected=0;for(const bad of [{...old,productionApproved:true},{...old,canOpenLiveSession:true},data]){try{harmonisePreview(bad)}catch(e){if(String(e).includes("PT_HARMONISATION:"))rejected++}}
 assert(rejected===3,"REJECTIONS");
 return {assertionsPassed:n,assertionsFailed:0,expectedRejections:rejected,changes:changes.length,byReason:changes.reduce((m,c)=>(m[c.reason]=(m[c.reason]??0)+1,m),{})};
}
