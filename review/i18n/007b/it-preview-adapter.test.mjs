import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createItalianPreview} from './it-preview-adapter.mjs';
import {createLanguageRegistry,createLocaliser} from '../localisation-engine.mjs';
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const ui=json('../007a/it-ui-packages.v1.json'),ledger=json('./it-calendar-ledger.v1.json');
const registry=createLanguageRegistry({previewLanguages:['it']});
const a=createItalianPreview({ui,ledger,registry,createLocaliser});
const q='?ao-i18n-preview=it';
let checks=0;
function check(x){assert.ok(x);checks++}
for(const p of ui.packages.filter(p=>['shell','home-calendar'].includes(p.module))){
 const g=a.group(p.module,q);
 for(const [id,e] of Object.entries(p.entries)){check(g[id]===e.text);check(a.group(p.module,'?ao-i18n-preview=es')===null);check(a.group(p.module,'')===null)}
}
check(!a.enabled('?ao-i18n-preview=it&ao-i18n-preview=es'));
check(!a.enabled('?ao-i18n-preview=%'));
check(a.enabled('?ao-i18n-preview=%69t'));
check(a.group('mass-reader-draft',q)===null);
check(!registry.allows('it','ui'));check(!registry.allows('it','reading'));
for(const d of ledger.dates){
 const req={date:d[0],canonicalBlob:ledger.canonicalBlob,primaryIds:d[1].map(i=>ledger.identities[i][0]),secondaryIds:d[2].map(i=>ledger.identities[i][0])};
 const out=a.titles(req,q);
 check(!!out);check(out.productionApproved===false);check(out.primary.length===d[1].length);check(out.secondary.length===d[2].length);
 check(a.titles({...req,canonicalBlob:'wrong'},q)===null);check(a.titles({...req,primaryIds:[...req.primaryIds,'wrong']},q)===null);
 check(a.titles({...req,secondaryIds:[...req.secondaryIds,'wrong']},q)===null);check(a.titles(req,'?ao-i18n-preview=es')===null);
 for(const [j,i] of [...d[1],...d[2]].entries()){
  const row=ledger.identities[i],r=[...out.primary,...out.secondary][j];
  check(r.id===row[0]);check(r.text===row[5]);check(r.language===(row[5]?'it':null));check(r.status===(row[6]||'UNAVAILABLE'));
 }
}
console.log(checks+' assertions passed');
