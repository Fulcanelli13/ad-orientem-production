// AO-I18N-006B — exact-key and fail-closed regression suite.
export function qualifyPT(doc,make,createLanguageRegistry,createLocaliser,createPreferenceStore){
  let passed=0;const failures=[];
  const check=(v,name)=>{if(v)passed++;else failures.push(name);};
  const throws=(fn,name)=>{try{fn();check(false,name)}catch{check(true,name)}};
  const p=make(doc),search="?ao-i18n-preview=pt";
  const registry=createLanguageRegistry({previewLanguages:["pt"]});
  const full=createLocaliser({registry,packages:doc.packages});
  for(const pack of doc.packages)for(const [id,entry] of Object.entries(pack.entries)){
    const req={module:pack.module,kind:"ui",id,language:"pt"};
    const yes=full.resolve(req,{previewMode:true}),no=full.resolve(req);
    check(yes.status==="PROVISIONAL_PREVIEW",pack.module+":"+id+":status");
    check(yes.text===entry.text,pack.module+":"+id+":text");
    check(yes.renderedLanguage==="pt"&&!yes.fallback,pack.module+":"+id+":language");
    check(yes.provisional&&Object.isFrozen(yes),pack.module+":"+id+":hold");
    check(no.text===null&&no.status==="LANGUAGE_UNAVAILABLE",pack.module+":"+id+":no-prod");
    const rendered=p.resolve(req,true);
    check(doc.mappedModules.includes(pack.module)?rendered.text===entry.text:rendered.text===null,pack.module+":"+id+":mapping");
  }
  const shell=p.shellPreview(search),home=p.homeCalendarPreview(search);
  check(Object.keys(shell).length===21&&Object.isFrozen(shell),"shell keys");
  check(Object.keys(home).length===24&&Object.isFrozen(home),"home keys");
  check(home.comingUp==="Em breve"&&home.backToday==="Voltar para hoje","legacy casing");
  for(const q of ["","?","?ao-i18n-preview=es","?ao-i18n-preview=PT","?ao-i18n-preview=pt&ao-i18n-preview=pt","?ao-i18n-preview=pt&ao-i18n-preview=es","?ao-i18n-preview=pt&x=%GG",null,42,"?"+ "a".repeat(3000)]){
    check(p.shellPreview(q)===null,"reject shell "+String(q).slice(0,80));check(p.homeCalendarPreview(q)===null,"reject home "+String(q).slice(0,80));
  }
  for(const q of ["?ao-i18n-preview=pt&x=1","?ao-i18n-preview=%70%74","?%61o-i18n-preview=pt"])check(p.shellPreview(q)?.today==="Hoje","accept "+q);
  for(const v of ["en","fr","pt","es","la",null,{}])for(const route of ["today","mass","constructor","__proto__","unknown",null]){
    const r=p.moduleLanguage(route,v,{today:1,mass:1});
    check(r.renderedLanguage===(v==="fr"?"fr":"en"),"module language");
    check(r.route===(route==="mass"?"mass":"today"),"route safety");
    check(!r.portugueseAvailable&&r.available.join(",")==="en,fr","no pt legacy");
  }
  const storage={v:null,getItem(){return this.v},setItem(k,v){this.v=v}};
  const store=createPreferenceStore(storage,registry);
  check(store.save({uiLanguage:"pt",readingLanguage:"pt"}).saved===false,"no persistent pt");
  check(store.save({uiLanguage:"fr",readingLanguage:"fr"}).saved===true,"legacy persistence");
  check(store.load().preferences.uiLanguage==="fr","legacy load");
  for(const mutation of [
    d=>d.productionApproved=true,
    d=>delete d.packages[0].entries.today,
    d=>d.packages[0].entries.today.text="<img>",
    d=>d.packages[0].entries.today.status="APPROVED",
    d=>d.packages[0].entries.today.provenance.rights="VERIFIED",
    d=>d.packages[0].language="es",
    d=>d.packages.push(d.packages[0]),
    d=>d.packages[0].entries.extra=d.packages[0].entries.today
  ]){const copy=JSON.parse(JSON.stringify(doc));mutation(copy);throws(()=>make(copy),"reject mutated package");}
  for(const kind of ["liturgy","scripture","quotation","prayer"])check(p.resolve({module:"shell",kind,id:"today",language:"pt",editionId:"1962"},true).text===null,"no authoritative "+kind);
  return {passed,total:passed+failures.length,failures};
}
