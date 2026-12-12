import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {angelusUnits} from './prayer-donor/angelus-units.js';
import {angelusCardPlan} from './prayer-donor/devotional-card-deck.js';
const read=name=>readFileSync(new URL('./prayer-donor/'+name,import.meta.url));
const manifest=JSON.parse(read('manifest.json')),texts=JSON.parse(read('marian-texts.json'));
let checks=0;const check=(n,v)=>{assert.ok(v,n);checks++;console.log('PASS',n);};
for(const r of manifest.exactFiles){const bytes=read(r.local);check('exact donor blob '+r.local,createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')===r.blob);}
for(const form of ['angelus','regina']){
 const count=form==='angelus'?8:4,reference=angelusUnits(texts[form].la,form);
 for(const language of ['en','fr','la']){
  const units=angelusUnits(texts[form][language],form);
  check(form+' '+language+' exact unit structure',units.length===count&&units.every((u,i)=>u.type===reference[i].type&&u.text.length>0));
  const plan=angelusCardPlan({form,language});
  check(form+' '+language+' complete nonduplicated owner unit coverage',plan.flatMap(c=>c.unitIndices).join(',')===Array.from({length:count},(_,i)=>i).join(','));
 }
}
check('Angelus five original cards',angelusCardPlan().map(x=>x.id).join(',')==='announcement,fiat,incarnation,intercession,collect');
check('Regina four original cards',angelusCardPlan({form:'regina'}).map(x=>x.id).join(',')==='rejoice,resurrection,intercession,collect');
check('incarnation cue belongs only to existing card',angelusCardPlan().filter(c=>c.ritual).length===1&&angelusCardPlan()[2].ritual==='profound-bow');
check('appendix remains on collect rather than new cards',angelusCardPlan({historicalConclusion:true}).length===5);
for(const lang of ['en','fr','la'])check('three retained customary conclusion units '+lang,texts.angelusAppendix[lang].split(/\n\s*\n/).length===3);
console.log(checks+' exact prayer donor checks passed');
