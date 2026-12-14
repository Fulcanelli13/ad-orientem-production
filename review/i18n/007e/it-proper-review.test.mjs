import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {createItalianProperReview} from './it-proper-review.mjs';
const local=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const pr=local('./it-advent-christmas-propers.v1.json'),pref=local('./it-preface-editorial.v1.json'),ledger=local('./it-proper-recovery-ledger.v1.json');
const pins={
  "Tempora/Adv3-0.txt": "de744967d1d6e9ae6a3ccdff81360c8b5565e873",
  "Sancti/12-25m1.txt": "7faa8eddd785f773d8776b1161b729b99811d74d",
  "Sancti/01-01.txt": "cdcd3ab171874ec90aad08064958815c4a1c4c66",
  "Sancti/12-25m2.txt": "e9c7579c692cee14c9f3e4d8e5b31b07eea52a43",
  "Tempora/Nat1-0.txt": "328490f0e90763a0e8e816d3f41f002e75f7e593",
  "Sancti/12-25m3.txt": "0aa08651eac53b13abeee330d1de44ee09b69918",
  "Tempora/Nat30.txt": "87d86207529bf7d4fd0487844ed9a61e6666ba6b",
  "Ordo/Prefationes.txt": "b619f21ffd647ad98069e8c33f92a96bb66bf297"
};
const root=resolve(process.argv[2]);const sources=Object.fromEntries(Object.entries(pins).map(([path,sha])=>{const b=readFileSync(resolve(root,path));if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('Source pin mismatch '+path);return[path,b.toString('utf8')]}));
let checks=0;const check=x=>{if(!x)throw Error('Assertion '+checks);checks++};
const sameArray=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function readSpan(w){const rows=sources[w.path].split(/\r?\n/);check(rows[w.startLine-1].trim()==='['+w.key+']');return rows.slice(w.startLine,w.endLine).filter(x=>x.trim())}
const adapter=createItalianProperReview({propers:pr,prefaces:pref,canonicalBlob:ledger.canonicalBlob});
const ctx={preview:true,language:'it',production:false,canonicalBlob:ledger.canonicalBlob};
let sections=0,redirects=0,eligiblePrefaces=0;
for(const f of pr.formularies){
 check(f.productionApproved===false);
 for(const s of f.sections){
  sections++;const raw=readSpan(s.source);if(s.redirect){redirects++;check(raw.some(x=>x.startsWith('@')));}
  const resolved=readSpan(s.redirect??s.source);
  check(sameArray(resolved.filter(x=>!/^!|^&|^\$/.test(x)),s.latinLines));
  check(sameArray(resolved.filter(x=>x.startsWith('!')),s.referenceLines));
  check(sameArray(resolved.filter(x=>/^[&$]/.test(x)),s.directives));
  const req={celebrationId:f.id,sourcePath:f.path,sourceBlob:f.sourceBlob,section:s.key,resolvedPath:(s.redirect??s.source).path,resolvedBlob:(s.redirect??s.source).blob,latinLines:s.latinLines,directives:s.directives,referenceLines:s.referenceLines};
  const out=adapter.proper(req,ctx);check(!!out);check(sameArray(out.it,s.it));check(out.readerLaunchAllowed===false);check(out.productionApproved===false);
  for(const changed of [{celebrationId:'wrong'},{sourcePath:'wrong'},{sourceBlob:'wrong'},{section:'wrong'},{resolvedPath:'wrong'},{resolvedBlob:'wrong'},{latinLines:['wrong']},{directives:['wrong']},{referenceLines:['wrong']}])check(adapter.proper({...req,...changed},ctx)===null);
  for(const changed of [{preview:false},{language:'fr'},{production:true},{canonicalBlob:'wrong'}])check(adapter.proper(req,{...ctx,...changed})===null);
 }
 for(const held of f.held)check(adapter.proper({celebrationId:f.id,sourcePath:f.path,sourceBlob:f.sourceBlob,section:held.key},ctx)===null);
}
for(const r of pref.rows){
 const actual=readSpan({...r,path:'Ordo/Prefationes.txt'});check(sameArray(actual,r.sourceLines));
 const req={category:r.category,key:r.key,sourceBlob:pref.source.blob,sourcePath:pref.source.path,sourceLines:r.sourceLines,canonicalSelectionVerified:true};
 const out=adapter.preface(req,ctx);
 if(r.key==='Adv_'){check(out===null);continue}
 eligiblePrefaces++;check(out.it===r.it);check(out.readerLaunchAllowed===false);check(out.productionApproved===false);
 for(const changed of [{category:'wrong'},{key:'wrong'},{sourceBlob:'wrong'},{sourcePath:'wrong'},{sourceLines:['wrong']},{canonicalSelectionVerified:false}])check(adapter.preface({...req,...changed},ctx)===null);
 check(adapter.preface(req,{...ctx,production:true})===null);
}
check(sections===38);check(redirects===5);check(eligiblePrefaces===11);
check(ledger.dates.length===32);check(ledger.records.length===35);check(ledger.dates.every(d=>d.readerLaunchAllowed===false));check(ledger.records.every(d=>d.readerLaunchAllowed===false));
const result={checks,sections,redirects,eligiblePrefaces};

console.log(JSON.stringify(result,null,2));
