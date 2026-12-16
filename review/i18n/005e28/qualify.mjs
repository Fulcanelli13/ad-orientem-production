import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {selectReview} from './select-review.mjs';
const nativeRoot=process.argv[2];
if(!nativeRoot)throw Error('Usage: node qualify.mjs /path/to/stabilization-checkout');
const ledger=JSON.parse(readFileSync(new URL('./stabilization-review-ledger.json',import.meta.url),'utf8'));
let passed=0;
const assert=(v,m)=>{if(!v)throw Error(m);passed++};
const clone=x=>JSON.parse(JSON.stringify(x));
const snapshots={};
for(const c of ledger.contexts){
 const bytes=readFileSync(join(nativeRoot,c.path));
 const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 assert(blob===c.blob,'blob drift '+c.date);
 const p=JSON.parse(bytes);snapshots[c.date]=p;const original=JSON.stringify(p);
 const result=selectReview(ledger,p,true);
 assert(result.valid,'valid '+c.date);assert(result.mass.length===11,'count');
 assert(result.mass.filter(r=>r.es!==null).length===9,'9 candidates');
 assert(result.productionApproved===false,'approval');assert(!selectReview(ledger,p,false).valid,'flag');
 for(const k of ['date','sourcePath','showCredo','showGloria','riteProfile']){const q=clone(p);q[k]='changed';assert(!selectReview(ledger,q,true).valid,'context '+k)}
 for(const r of ledger.rows.filter(r=>r.date===c.date))for(const mode of ['LOW','SUNG']){
  for(const k of ['la','kind','speaker','group']){const q=clone(p);q.slots[r.slot].paras[mode].find(x=>x.id===r.id)[k]='drift';assert(!selectReview(ledger,q,true).valid,r.id+' '+k)}
  const q=clone(p),a=q.slots[r.slot].paras[mode];a.push(clone(a.find(x=>x.id===r.id)));assert(!selectReview(ledger,q,true).valid,'duplicate');
 }
 if(c.date==='2027-02-10'){
  assert(result.special.length===28,'special');assert(result.special.filter(x=>x.es!==null).length===24,'special candidates');assert(result.unmapped.length===14,'unmapped');
  for(const r of ledger.special){const q=clone(p),u=r.card==='tractLast'?q.special.tractLast:r.card==='superPopulum'?q.special.superPopulum.find(x=>x.id===r.id):q.special.ashRite.cards.find(c=>c.id===r.card).units.find(u=>u.id===r.id);u.la+=' drift';assert(!selectReview(ledger,q,true).valid,r.id)}
 }
 assert(JSON.stringify(p)===original,'no mutation');
}
const bad=clone(ledger);bad.productionApproved=true;assert(!selectReview(bad,snapshots['2027-02-07'],true).valid,'approval guard');
console.log(JSON.stringify({passed,failed:0},null,2));
