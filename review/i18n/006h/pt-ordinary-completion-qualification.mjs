// AO-I18N-006H: verify exact witness fragments and preserve unresolved canonical boundaries.
// Hash verification is the caller's responsibility; no production renderer is enabled.
export function qualifyOrdinaryCompletion({completion,variants,prior,corpus,rawByKey,variantRawByKey}){
 let passed=0; const failures=[];
 const check=(ok,label)=>ok?passed++:failures.push(label);
 const units=corpus.blocks.flatMap(b=>b.units??[]), byId=new Map(units.map(u=>[u.cue_id,u]));
 const seen=new Set(), counts={};
 function claim(id,owner){check(byId.has(id),"canonical "+id);check(!seen.has(id),"unique "+owner+" "+id);seen.add(id);}
 check(completion.productionApproved===false&&variants.productionApproved===false,"release hold");
 check(prior.productionApproved===false,"prior release hold");
 for(const [id,r] of Object.entries(prior.byCue)){
   claim(id,"prior");check(r.runtimeAllowed===false&&typeof r.text==="string"&&r.text.trim(),"prior witness "+id);
 }
 const shared=new Set(["AO.SM.C0070","AO.SM.C0071","AO.SM.C0072","AO.SM.C0082","AO.SM.C0083","AO.SM.C0085","AO.SM.C0135","AO.SM.C0136","AO.SM.C0253","AO.SM.C0270","AO.SM.C0275"]);
 const occupied=new Set();
 for(const r of completion.rows){
   check(r.runtimeAllowed===false&&r.status==="PROVISIONAL","hold "+r.cueIds.join("+"));
   check(r.cueIds.length>0&&r.fragments.length>0,"nonempty witness");
   check(r.text===r.fragments.map(f=>f.text).join(" "),"exact join "+r.cueIds[0]);
   for(const id of r.cueIds){
     claim(id,"completion");const u=byId.get(id);
     check(!!u?.latin&&!u.proper_slot&&u.clock!=="PRIEST_ACTION"&&!u.latin.startsWith("["),"prayer-only "+id);
     counts[r.kind]=(counts[r.kind]??0)+1;
   }
   for(const f of r.fragments){
     const line=rawByKey[f.key]?.split(/\r?\n/)[f.line-1];
     check(typeof line==="string"&&line.slice(f.startColumn-1,f.endColumn)===f.text,"exact slice "+f.key+":"+f.line);
     check(f.startColumn>=1&&f.endColumn>=f.startColumn,"valid offsets");
     check(!/^[!#_$&@\[]|<[^>]*>|\bwait\d+\b/i.test(f.text),"no procedural token "+r.cueIds[0]);
     if(!r.cueIds.every(id=>shared.has(id))){
       // Same source formula may be reused by explicit distinct canonical cues.
       for(let i=f.startColumn;i<=f.endColumn;i++){
         const k=f.key+":"+f.line+":"+i;
         check(!occupied.has(k),"non-overlapping new fragment "+k);occupied.add(k);
       }
     }
   }
   check(r.cueIds.length===1||["GROUP_REVIEW","EXISTING_COMPOSITE"].includes(r.kind),"group not flattened");
 }
 for(const r of completion.remaining){
   claim(r.id,"remaining");check(r.runtimeAllowed===false,"remaining hold "+r.id);
   const u=byId.get(r.id);
   const kind=u?.proper_slot?"PROPER_RUNTIME":r.id==="AO.SM.C0084"?"DYNAMIC_HEADING":u?.latin?.startsWith("[")?"CANONICAL_ACTION_ONLY":u?.latin==null?"NON_PRAYER_ENTRY":"UNRESOLVED_TEXT";
   check(kind===r.kind,"remaining classification "+r.id);
 }
 check(seen.size===units.length,"complete canonical inventory");
 check(completion.summary.allWitnessedCueIds===units.length-completion.remaining.length,"witness count");
 check(JSON.stringify(counts)===JSON.stringify(completion.summary.counts),"classification counts");
 const variantKeys=new Set();
 for(const r of variants.records){
   check(!variantKeys.has(r.key),"unique variant "+r.key);variantKeys.add(r.key);
   check(r.runtimeAllowed===false,"variant held "+r.key);
   check(r.cueIds.every(id=>byId.has(id)),"variant cue identity "+r.key);
   for(const f of r.lines)check(variantRawByKey[r.source]?.split(/\r?\n/)[f.line-1]===f.raw,"variant raw witness "+r.key);
   if(r.key.startsWith("HOLY_THURSDAY_OLDER_"))check(r.status==="HISTORICAL_WITNESS_NOT_EQUIVALENT","older Holy Thursday not substituted");
   else if(r.key.startsWith("HOLY_THURSDAY_"))check(r.status==="BLOCKED_WRONG_LANGUAGE","English Holy Thursday held");
 }
 check(variants.records.filter(r=>r.status==="BLOCKED_WRONG_LANGUAGE").length===3,"three wrong-language variants");
 check(completion.remaining.every(r=>r.kind!=="UNRESOLVED_TEXT"),"no unmapped fixed baseline prayer identity");
 return {passed,total:passed+failures.length,failures};
}
