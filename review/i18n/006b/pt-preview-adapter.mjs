// AO-I18N-006B — provisional Portuguese shell adapter. No production activation.
import {createLanguageRegistry,createLocaliser,validatePreferences} from "../localisation-engine.mjs";
const SHELL_KEYS=Object.freeze("today pray formation explore outside eyb h lang art artp full minimal text motion motionp sys still done allset banner scope".split(" "));
const HOME_KEYS=Object.freeze("today pray formation explore enter comingUp calendar custom backToday allPrayers day month year openMass openDay mass grid ordo nextSunday nextFeast seasons greatFeasts withheld noProper".split(" "));
const own=(o,k)=>o!==null&&typeof o==="object"&&Object.hasOwn(o,k);
export function createPortuguesePreview(doc){
  if(!doc||doc.schema!=="AO_PT_UI_DRAFT_V1"||doc.productionApproved!==false||doc.locale!=="pt"||doc.regionCandidate!=="BR"||!Array.isArray(doc.packages))throw new TypeError("INVALID_PT_DRAFT");
  const byModule=new Map();
  for(const p of doc.packages){
    if(p?.kind!=="ui"||p.language!=="pt"||p.version!=="006b"||byModule.has(p.module)||!p.entries||typeof p.entries!=="object")throw new TypeError("INVALID_PT_PACKAGE");
    for(const e of Object.values(p.entries))if(e?.status!=="PROVISIONAL"||e.provenance?.rights!=="UNVERIFIED"||typeof e.text!=="string"||!e.text.trim()||/[<>\u0000-\u001f]/.test(e.text))throw new TypeError("INVALID_PT_ENTRY");
    byModule.set(p.module,p);
  }
  const expected={"shell":SHELL_KEYS,"home-calendar":HOME_KEYS};
  for(const [m,keys] of Object.entries(expected)){
    const p=byModule.get(m);
    if(!p||Object.keys(p.entries).length!==keys.length||keys.some(k=>!own(p.entries,k.toLowerCase())))throw new TypeError("PT_CONTRACT_MISMATCH:"+m);
  }
  const registry=createLanguageRegistry({enabledReading:["en","fr"],previewLanguages:["pt"]});
  const l=createLocaliser({registry,packages:[byModule.get("shell"),byModule.get("home-calendar")]});
  function enabled(search){
    // Strictly one explicit review flag; conflicting or duplicate parameters fail closed.
    if(typeof search!=="string"||search.length>2048)return false;
    const values=[];
    try {
      for(const pair of search.replace(/^\?/,"").split("&")){
        if(!pair)continue;
        const i=pair.indexOf("=");
        const decode=s=>decodeURIComponent(s.replace(/\+/g," "));
        const key=decode(i<0?pair:pair.slice(0,i));
        const value=decode(i<0?"":pair.slice(i+1));
        if(key==="ao-i18n-preview")values.push(value);
      }
    } catch {return false;}
    return values.length===1&&values[0]==="pt";
  }
  function group(module,search){
    if(!enabled(search)||!own(expected,module))return null;
    const result={};
    for(const key of expected[module]){
      const r=l.resolve({module,kind:"ui",id:key.toLowerCase(),language:"pt"},{previewMode:true});
      if(r.status!=="PROVISIONAL_PREVIEW"||r.renderedLanguage!=="pt"||r.fallback)return null;
      result[key]=r.text;
    }
    return Object.freeze(result);
  }
  function legacyLanguage(v){return validatePreferences({uiLanguage:v,readingLanguage:v},registry).preferences.readingLanguage;}
  function moduleLanguage(route,value,routes){
    return Object.freeze({route:typeof route==="string"&&own(routes,route)&&!["constructor","__proto__","prototype"].includes(route)?route:"today",renderedLanguage:legacyLanguage(value),available:Object.freeze(["en","fr"]),portugueseAvailable:false});
  }
  return Object.freeze({shellPreview:search=>group("shell",search),homeCalendarPreview:search=>group("home-calendar",search),moduleLanguage,legacyLanguage,resolve:(request,previewMode=false)=>l.resolve(request,{previewMode:previewMode===true})});
}
