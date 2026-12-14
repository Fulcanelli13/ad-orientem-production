import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLanguageRegistry,createLocaliser,validatePreferences,terminologyPackages} from '../localisation-engine.mjs';
const doc=JSON.parse(readFileSync(new URL('./it-ui-packages.v1.json',import.meta.url),'utf8'));
const terms=JSON.parse(readFileSync(new URL('../terminology-master.v1.json',import.meta.url),'utf8'));
const packages=[...doc.packages,...terminologyPackages(terms).filter(p=>p.language==='it')];
const registry=createLanguageRegistry({previewLanguages:['it']});
const resolver=createLocaliser({registry,packages});
let count=0;
function check(value){assert.ok(value);count++}
for(const p of packages)for(const [id,e] of Object.entries(p.entries)){
 const req={module:p.module,kind:p.kind,id,language:'it'};
 const r=resolver.resolve(req,{previewMode:true});
 check(r.status==='PROVISIONAL_PREVIEW');check(r.text===e.text);check(r.renderedLanguage==='it');check(r.fallback===false);check(resolver.resolve(req).text===null);check(r.provisional===true);
}
check(!registry.allows('it','ui'));check(!registry.allows('it','reading'));check(registry.allows('it','ui',{previewMode:true}));
check(validatePreferences({uiLanguage:'it',readingLanguage:'it'},registry).issues.length===2);
check(resolver.resolve({module:'mass',kind:'liturgy',id:'collect',language:'it',editionId:'1962'},{previewMode:true}).text===null);
check(resolver.resolve({module:'mass',kind:'liturgy',id:'collect',language:'it',editionId:'1962',fallbackLanguages:['en']},{previewMode:true}).status==='AUTHORITATIVE_FALLBACK_FORBIDDEN');
console.log(count+' assertions passed');
