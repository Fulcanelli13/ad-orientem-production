// AO-I18N-004. Review-only framework. No canonical engine imports or production activation.
const own = (o,k) => o != null && Object.hasOwn(o,k);
const record = o => o !== null && typeof o === "object" && !Array.isArray(o) &&
  (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
const nonempty = x => typeof x === "string" && x.trim().length > 0;
const idOK = x => typeof x === "string" && /^[a-z0-9][a-z0-9._:-]{0,159}$/.test(x) &&
  !["constructor","prototype","__proto__"].includes(x);
const kinds = Object.freeze(["ui","term","editorial","liturgy","scripture","quotation","prayer"]);
const authoritative = k => ["liturgy","scripture","quotation","prayer"].includes(k);
const copyFreeze = o => {
  if (Array.isArray(o)) return Object.freeze(o.map(copyFreeze));
  if (record(o)) return Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,copyFreeze(v)])));
  return o;
};
export const LANGUAGES = copyFreeze({
  la:{name:"Latina",vernacular:false},
  en:{name:"English",vernacular:true},
  fr:{name:"Français",vernacular:true},
  es:{name:"Español",vernacular:true},
  pt:{name:"Português",vernacular:true},
  it:{name:"Italiano",vernacular:true},
  de:{name:"Deutsch",vernacular:true},
  pl:{name:"Polski",vernacular:true}
});
const languageOK = x => typeof x === "string" && own(LANGUAGES,x);
const vernacularOK = x => languageOK(x) && LANGUAGES[x].vernacular;
const regionOK = x => x===null || (typeof x==="string" && /^[A-Z]{2}$/.test(x));
const uniqueStrings = a => Array.isArray(a) && a.every(x=>typeof x==="string") && new Set(a).size===a.length;
const validModule = idOK;
const noResult = (status,fields={}) => copyFreeze({status,text:null,renderedLanguage:null,fallback:false,...fields});
export const DEFAULT_PREFERENCES = Object.freeze({uiLanguage:"en",readingLanguage:"en",region:null});
export const PREFERENCE_KEY = "ao.i18n.preferences.v1";
export function createLanguageRegistry({enabledUI=["en","fr"],enabledReading=["en","fr","la"],previewLanguages=[]}={}){
  if(!uniqueStrings(enabledUI)||!enabledUI.includes("en")||!enabledUI.every(vernacularOK)||
    !uniqueStrings(enabledReading)||!enabledReading.includes("en")||!enabledReading.every(languageOK)||
    !uniqueStrings(previewLanguages)||!previewLanguages.every(vernacularOK)) throw new TypeError("INVALID_REGISTRY");
  const ui=new Set(enabledUI),reading=new Set(enabledReading),preview=new Set(previewLanguages);
  // Sets are closed over, never exposed. Registry is configuration, not proof of module readiness.
  return Object.freeze({
    allows(language,channel,{previewMode=false}={}){
      if(channel!=="ui"&&channel!=="reading") return false;
      return (channel==="ui"?ui:reading).has(language)||(previewMode===true&&preview.has(language));
    },
    available(channel,{previewMode=false}={}){
      if(channel!=="ui"&&channel!=="reading") return Object.freeze([]);
      return Object.freeze(Object.keys(LANGUAGES).filter(l=>(channel==="ui"?ui:reading).has(l)||(previewMode===true&&preview.has(l))));
    }
  });
}
export function validatePreferences(input,registry,{previewMode=false}={}){
  if(!record(input)) return copyFreeze({preferences:DEFAULT_PREFERENCES,issues:["INVALID_PREFERENCES"]});
  const issues=[];
  const choose=(key,channel)=>{
    const value=own(input,key)?input[key]:undefined;
    if(registry.allows(value,channel,{previewMode}))return value;
    if(value!==undefined)issues.push("UNAVAILABLE_"+key);
    return DEFAULT_PREFERENCES[key];
  };
  const uiLanguage=choose("uiLanguage","ui"),readingLanguage=choose("readingLanguage","reading");
  const proposed=own(input,"region")?input.region:null;
  if(!regionOK(proposed))issues.push("INVALID_REGION");
  return copyFreeze({preferences:{uiLanguage,readingLanguage,region:regionOK(proposed)?proposed:null},issues});
}
export function createPreferenceStore(storage,registry){
  return Object.freeze({
    load(){
      try{
        const raw=storage.getItem(PREFERENCE_KEY);
        if(raw===null)return copyFreeze({preferences:DEFAULT_PREFERENCES,issues:[]});
        const payload=JSON.parse(raw);
        if(!record(payload)||payload.version!==1)throw new Error("version");
        return validatePreferences(payload.preferences,registry);
      }catch{return copyFreeze({preferences:DEFAULT_PREFERENCES,issues:["STORAGE_READ_FAILED"]});}
    },
    save(input){
      const result=validatePreferences(input,registry);
      if(result.issues.length)return copyFreeze({...result,saved:false});
      try{storage.setItem(PREFERENCE_KEY,JSON.stringify({version:1,preferences:result.preferences}));return copyFreeze({...result,saved:true});}
      catch{return copyFreeze({...result,saved:false,issues:["STORAGE_WRITE_FAILED"]});}
    }
  });
}
// Convert the existing 003 dictionary to separate provisional term packages. Evidence is descriptive;
// it never grants a licence, editorial approval, or permission to replace a canonical source.
export function terminologyPackages(doc,{module="core",version="1"}={}){
  if(!record(doc)||doc.schema!=="AO_I18N_TERMINOLOGY_V1"||
    doc.status!=="PROVISIONAL_REVIEW_ONLY"||doc.productionApproved!==false||
    !uniqueStrings(doc.locales)||doc.locales.length!==8||!Object.keys(LANGUAGES).every(l=>doc.locales.includes(l))||
    !Array.isArray(doc.terms)||!validModule(module)||!nonempty(version))throw new TypeError("INVALID_TERMINOLOGY");
  const seen=new Set();
  for(const t of doc.terms){
    if(!record(t)||!idOK(t.id)||seen.has(t.id)||t.status!=="PROVISIONAL"||
      !record(t.labels)||Object.keys(t.labels).length!==8||
      !doc.locales.every(l=>own(t.labels,l)&&nonempty(t.labels[l])))throw new TypeError("INVALID_TERM");
    seen.add(t.id);
  }
  return copyFreeze(doc.locales.map(language=>({
    schema:"AO_LOCALE_PACKAGE_V1",module,kind:"term",language,version,
    entries:Object.fromEntries(doc.terms.map(t=>[t.id,{text:t.labels[language],status:"PROVISIONAL",
      provenance:{source:"AO-I18N-003 terminology master",edition:"candidate labels",revision:version,rights:"UNVERIFIED",
        observations:Array.isArray(t.evidence)?t.evidence.filter(e=>record(e)&&e.locale===language&&nonempty(e.url)).map(e=>e.url):[]}}]))
  })));
}
function validProvenance(p){
  return record(p)&&["source","edition","revision","rights"].every(k=>own(p,k)&&nonempty(p[k]));
}
function normalizePackage(p){
  if(!record(p)||p.schema!=="AO_LOCALE_PACKAGE_V1"||!validModule(p.module)||
     !kinds.includes(p.kind)||!languageOK(p.language)||!nonempty(p.version)||!record(p.entries))
    throw new TypeError("INVALID_PACKAGE");
  if((p.kind==="ui"||p.kind==="editorial")&&!vernacularOK(p.language))throw new TypeError("INVALID_PACKAGE_LANGUAGE");
  const out=new Map();
  for(const [id,e] of Object.entries(p.entries)){
    if(!idOK(id)||!record(e)||!nonempty(e.text)||!["APPROVED","PROVISIONAL","HELD"].includes(e.status)||
      !validProvenance(e.provenance))throw new TypeError("INVALID_ENTRY:"+id);
    if(authoritative(p.kind)&&(!idOK(e.canonicalId)||e.canonicalId!==id||!idOK(e.editionId)))throw new TypeError("INVALID_WITNESS:"+id);
    out.set(id,copyFreeze(e));
  }
  return {module:p.module,kind:p.kind,language:p.language,version:p.version,entries:out};
}
const packageKey=(module,kind,language)=>JSON.stringify([module,kind,language]);
// Host owns trusted release manifest; supplied package status is not proof of approval.
// approvedPackages contains exact module/kind/language/version tuples from the host's verified manifest.
// This is a policy boundary, NOT signature verification or cryptographic integrity checking.
export function createLocaliser({registry=createLanguageRegistry(),packages=[],approvedPackages=[]}={}){
  if(!Array.isArray(packages)||!Array.isArray(approvedPackages))throw new TypeError("INVALID_PACKAGES");
  const index=new Map(), approvals=new Set();
  for(const a of approvedPackages){
    if(!record(a)||!validModule(a.module)||!kinds.includes(a.kind)||!languageOK(a.language)||!nonempty(a.version))throw new TypeError("INVALID_APPROVAL");
    approvals.add(JSON.stringify([a.module,a.kind,a.language,a.version]));
  }
  for(const p of packages){
    const n=normalizePackage(p),key=packageKey(n.module,n.kind,n.language);
    if(index.has(key))throw new TypeError("DUPLICATE_PACKAGE");
    index.set(key,n);
  }
  function resolve(request,{previewMode=false}={}){
    if(!record(request))return noResult("INVALID_REQUEST");
    const {module,kind,id,language,editionId,fallbackLanguages=[]}=request;
    if(!validModule(module)||!kinds.includes(kind)||!idOK(id)||!languageOK(language)||
       !uniqueStrings(fallbackLanguages)||!fallbackLanguages.every(languageOK)||
       (authoritative(kind)&&!idOK(editionId)))return noResult("INVALID_REQUEST");
    const base={requestedLanguage:language,id,module,kind,editionId:authoritative(kind)?editionId:null};
    const channel=["ui","term","editorial"].includes(kind)&&language!=="la"?"ui":"reading";
    if(!registry.allows(language,channel,{previewMode}))return noResult("LANGUAGE_UNAVAILABLE",base);
    // Canonical text must match the requested edition. Alternative editions/languages require a new explicit request.
    if(authoritative(kind)&&fallbackLanguages.length)return noResult("AUTHORITATIVE_FALLBACK_FORBIDDEN",base);
    let firstFailure="MISSING";
    for(const lang of [language,...fallbackLanguages.filter(l=>l!==language)]){
      if(!registry.allows(lang,channel,{previewMode}))continue;
      const p=index.get(packageKey(module,kind,lang)),e=p?.entries.get(id);
      let why="MISSING";
      if(e){
        if(authoritative(kind)&&e.editionId!==editionId)why="EDITION_MISMATCH";
        else if(e.status==="HELD")why="HELD";
        else {
          const trusted=approvals.has(JSON.stringify([module,kind,lang,p.version]));
          const approved=e.status==="APPROVED"&&trusted&&e.provenance.rights==="VERIFIED";
          // No provisional authoritative text rendering, even in preview.
          const previewable=previewMode===true&&!authoritative(kind)&&e.status==="PROVISIONAL";
          if(approved||previewable)return copyFreeze({...base,status:approved?"READY":"PROVISIONAL_PREVIEW",
            text:e.text,renderedLanguage:lang,fallback:lang!==language,
            notice:lang!==language?"LANGUAGE_FALLBACK":null,provisional:!approved,
            packageVersion:p.version,provenance:e.provenance});
          why="NOT_APPROVED";
        }
      }
      if(lang===language)firstFailure=why;
    }
    return noResult(firstFailure,base);
  }
  return Object.freeze({resolve});
}
