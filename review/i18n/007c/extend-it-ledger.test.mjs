import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {extendItalianLedger} from './extend-it-ledger.mjs';
import {createItalianPreview} from '../007b/it-preview-adapter.mjs';
import {createLanguageRegistry,createLocaliser} from '../localisation-engine.mjs';
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const base=json('../007b/it-calendar-ledger.v1.json'),ext=json('./it-editorial-extension.v1.json'),ui=json('../007a/it-ui-packages.v1.json');
const blob='b3864488cad5a6edf8ef37c850af16b36e6bd33a';
const ledger=extendItalianLedger(base,ext,blob);
const a=createItalianPreview({ui,ledger,registry:createLanguageRegistry({previewLanguages:['it']}),createLocaliser});
let n=0;function check(x){assert.ok(x);n++}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
check(ledger.identities.length===471);check(ledger.dates.length===735);check(ledger.summary.editorialCandidates===468);check(ledger.summary.unlabelledIdentities===3);
check(ledger.summary.primaryPathsPresent===583);check(ledger.summary.allPathsPresent===566);check(ledger.productionApproved===false);
for(let i=0;i<base.identities.length;i++){
 const old=base.identities[i],r=ledger.identities[i];check(eq(old.slice(0,4),r.slice(0,4)));if(old[5])check(eq(old,r));
 check(r[5]===null||r[6]==='PROVISIONAL_EDITORIAL');
}
for(let i=0;i<base.dates.length;i++){
 const old=base.dates[i],d=ledger.dates[i];check(eq(old.slice(0,5),d.slice(0,5)));
 const req={date:d[0],canonicalBlob:ledger.canonicalBlob,primaryIds:d[1].map(i=>ledger.identities[i][0]),secondaryIds:d[2].map(i=>ledger.identities[i][0])};
 const out=a.titles(req,'?ao-i18n-preview=it');
 check(out!==null);check(out.productionApproved===false);check(out.primary.every(r=>r.text===null||r.language==='it'));check(out.secondary.every(r=>r.text===null||r.language==='it'));
 check(out.primary.every(r=>!!r.text)===d[5]);check([...out.primary,...out.secondary].every(r=>!!r.text)===d[6]);
 check(a.titles(req,'?ao-i18n-preview=es')===null);
}
const rejects=fn=>{let failed=false;try{fn()}catch{failed=true}check(failed)};
rejects(()=>extendItalianLedger(base,ext,'wrong'));
rejects(()=>extendItalianLedger(base,{...ext,proposed:[...ext.proposed,ext.proposed[0]]},blob));
rejects(()=>extendItalianLedger(base,{...ext,proposed:[{...ext.proposed[0],sourceBlob:'wrong'}]},blob));
rejects(()=>extendItalianLedger(base,{...ext,proposed:[{...ext.proposed[0],productionApproved:true}]},blob));
rejects(()=>extendItalianLedger(base,{...ext,proposed:[{...ext.proposed[0],text:'<script>'}]},blob));
console.log(n+' assertions passed');
