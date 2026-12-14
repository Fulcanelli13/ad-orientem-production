import {readFileSync} from 'node:fs';
import {mergeItalianProperDrafts,createItalianSourceReviewIndex} from './it-cumulative-proper-review.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const O=load('../007e/it-advent-christmas-propers.v1.json'),A=load('./it-advent-ember-epiphany-propers.v1.json'),B=load('./it-christmas-octave-propers.v1.json'),L=load('../007e/it-proper-recovery-ledger.v1.json');
let checks=0;const check=x=>{if(!x)throw Error('assertion '+checks);checks++};
const reject=fn=>{let ok=false;try{fn()}catch{ok=true}check(ok)};
const m=mergeItalianProperDrafts(O,[A,B],L);
check(m.formularies.length===15);check(m.summary.sections===168);check(m.summary.archivalSections===6);check(m.summary.readerReady===0);
const lookup=createItalianSourceReviewIndex(m),ctx={preview:true,language:'it',production:false,canonicalBlob:L.canonicalBlob};
for(const f of m.formularies)for(const s of f.sections){
 const w=s.redirect??s.source,req={id:f.id,key:s.key,path:f.path,blob:f.sourceBlob,resolvedPath:w.path,resolvedBlob:w.blob,resolvedRef:w.ref??null,latinLines:s.latinLines,referenceLines:s.referenceLines,directives:s.directives};
 const archive=s.canonicalUse==='ARCHIVAL_AUTHORIZATION_PENDING';
 check(!!lookup(req,ctx)===!archive);
 const x=lookup(req,{...ctx,archivalWitnessPreview:true});
 check(!!x);check(same(x.italian,s.it));check(x.readerLaunchAllowed===false);
 for(const change of [{id:'x'},{key:'x'},{blob:'x'},{path:'x'},{resolvedPath:'x'},{resolvedBlob:'x'},{resolvedRef:'x'},{latinLines:['x']},{directives:['x']},{referenceLines:['x']}])check(lookup({...req,...change},{...ctx,archivalWitnessPreview:true})===null);
 for(const change of [{preview:false},{language:'en'},{production:true},{canonicalBlob:'x'}])check(lookup(req,{...ctx,archivalWitnessPreview:true,...change})===null);
}
for(const d of m.dates){const p=L.dates.find(x=>x.date===d.date);check(same(d.primary,p.primary));check(same(d.secondary,p.secondary));check(d.readerLaunchAllowed===false)}
reject(()=>mergeItalianProperDrafts(O,[A,B,B],L));
reject(()=>mergeItalianProperDrafts(O,[{...A,productionApproved:true}],L));
reject(()=>mergeItalianProperDrafts(O,[{...A,canonicalBlob:'x'}],L));
reject(()=>mergeItalianProperDrafts(O,[{...A,formularies:[{...A.formularies[0],sourceBlob:'x'}]}],L));
check(m.formularies.find(f=>f.id==='sancti:12-25m2:1:w').held.length===0);
console.log(JSON.stringify({checks,summary:m.summary},null,2));
