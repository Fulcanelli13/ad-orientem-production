import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createItalianOrdinaryReview} from './it-ordinary-review.mjs';
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const ordinary=json('./it-ordinary-editorial.v1.json'),titles=json('./it-reader-titles.v1.json');
const readCorpus=(path,expected)=>{const b=readFileSync(path);const hash=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');assert.equal(hash,expected);return JSON.parse(b)};
const low=readCorpus(process.argv[2],ordinary.source.lowBlob),sung=readCorpus(process.argv[3],ordinary.source.sungBlob);
const adapter=createItalianOrdinaryReview({ordinary,titles});
let n=0;function check(x){assert.ok(x);n++}
const held=new Set(ordinary.held.map(x=>x.cueId)),eligible=new Set(ordinary.rows.map(x=>x.cueId));
check(eligible.size===240);check(held.size===40);check(titles.baselineLive.length===65);check(titles.macroTitles.length===30);
for(const [family,corpus] of [['LOW',low],['SUNG',sung]]){
 const ctx={preview:true,language:'it',ordinaryProfile:'ORDINARY_BASELINE',family,corpusBlob:ordinary.source[family==='LOW'?'lowBlob':'sungBlob']};
 const seen=new Set();
 for(const b of corpus.blocks){
  const before=JSON.stringify(b);
  for(const u of b.units){
   const r=adapter.cue(u,b.Block_ID,ctx);
   check(eligible.has(u.cue_id)||held.has(u.cue_id));
   check(adapter.cue(u,b.Block_ID,{...ctx,preview:false})===null);
   check(adapter.cue(u,b.Block_ID,{...ctx,language:'en'})===null);
   check(adapter.cue(u,b.Block_ID,{...ctx,ordinaryProfile:'REQUIEM'})===null);
   check(adapter.cue(u,b.Block_ID,{...ctx,corpusBlob:'wrong'})===null);
   check(adapter.cue(u,'wrong',ctx)===null);
   if(!eligible.has(u.cue_id)){check(r===null);continue}
   check(!!r);check(r.sourceCueIds.length===1&&r.sourceCueIds[0]===u.cue_id);check(r.productionApproved===false);check(r.it.trim().length>0);check(r.clock===u.clock);check(adapter.cue({...u,latin:u.latin+'x'},b.Block_ID,ctx)===null);seen.add(u.cue_id);
   if(['AO.SM.C0173','AO.SM.C0179','AO.SM.C0180'].includes(u.cue_id))check(r.displayLanguage==='LATIN');
  }
  const projected=adapter.block(b,ctx);
  if(projected){const ids=projected.flatMap(x=>x.sourceCueIds);check(JSON.stringify(ids)===JSON.stringify(b.units.filter(u=>u.latin&&!u.latin.startsWith('[')).map(u=>u.cue_id)));check(projected.every(x=>x.productionApproved===false));}
  check(before===JSON.stringify(b));
 }
 check(seen.size===240);
 for(const t of [...titles.baselineLive,...titles.macroTitles,...titles.variants]){
  const req={id:t.id,canonicalTitle:t.en},r=adapter.title(req,ctx);
  check(r?.displayTitle===t.it);check(r.canonicalTitle===t.en);check(adapter.title({...req,canonicalTitle:'wrong'},ctx)===null);check(adapter.title(req,{...ctx,preview:false})===null);
 }
}
console.log(n+' assertions passed');
