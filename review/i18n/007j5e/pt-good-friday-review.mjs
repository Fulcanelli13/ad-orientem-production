// Executed retained-source qualification: {"checks":68,"rejections":17,"contexts":16,"prayerVariants":2,"intercessionPairs":10,"openingAndLessons":20,"crossRows":33,"communionRows":14,"conclusionRows":3,"nativeReplays":0,"approvedTexts":0}
const fail=s=>{throw Error("PT_GF:"+s)};
const assert=(x,s)=>{if(!x)fail(s)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function inspect(p,m,c){
 assert(m.schema==="AO_PT_GOOD_FRIDAY_REVIEW_V1"&&m.status==="REVIEW_ONLY"&&m.productionApproved===false&&m.canOpenLiveSession===false&&c.language==="pt"&&c.preview===true&&c.production===false&&["LIVE","MISSAL"].includes(c.mode)&&["PRINTED_1962","HOLY_SEE_2008"].includes(c.variant)&&["PERSONAL","CORPORATE_SILENT"].includes(c.veneration)&&typeof c.willReceiveCommunion==="boolean","CONTEXT");
 const match=(r,la)=>assert(r&&r.latin===la&&typeof r.pt==="string"&&r.pt.trim()&&r.renderAllowed===false,"TEXT:"+r?.id);
 const arr=(a,b)=>{assert(a.length===b.length,"COUNT");a.forEach((r,i)=>match(r,b[i]));};
 match(m.opening,p.opening.collect);match(m.firstLesson.reading,p.firstLesson.text);arr(m.firstLesson.responsory,p.firstLesson.responsory);match(m.firstLesson.collect,p.firstLesson.collect);match(m.secondLesson.reading,p.secondLesson.text);arr(m.secondLesson.responsory,p.secondLesson.responsory);
 assert(m.solemn.length===p.solemnPrayers.length,"SOLEMN_COUNT");
 const selected=m.solemn.map((r,i)=>{const v=p.solemnPrayers[i];assert(r.key===v.key,"PRAYER_OWNER");if(v.variants){assert(eq(Object.keys(r.variants),Object.keys(v.variants))&&r.intention===null&&r.prayer===null,"VARIANT_ISOLATION");for(const k of Object.keys(v.variants)){match(r.variants[k].intention,v.variants[k].intention);match(r.variants[k].prayer,v.variants[k].prayer);}return {key:r.key,...r.variants[c.variant]};}assert(r.variants===null,"NO_VARIANT");match(r.intention,v.intention);match(r.prayer,v.prayer);return r;});
 match(m.cross.unveiling.versicle,p.cross.unveiling.versicle);match(m.cross.unveiling.response,p.cross.unveiling.response);assert(m.cross.unveiling.repetitions===3,"UNVEILING");
 for(const k of ["improperia","crucemTuam","cruxFidelis","returnAntiphons"])arr(m.cross[k],p.cross[k]);
 assert(m.communion.rows.length===Object.keys(p.communion).filter(k=>typeof p.communion[k]==="string").length,"COMMUNION_COUNT");
 for(const r of m.communion.rows)match(r,p.communion[r.id.split(".").at(-1)]);
 assert(m.communion.confiteor.length===3,"CONFITEOR_COUNT");m.communion.confiteor.forEach((r,i)=>{match(r,p.communion.deaconConfiteor.parts[i].latin);assert(r.id===p.communion.deaconConfiteor.parts[i].cueId&&r.speaker==="DEACON","CONFITEOR_ROLE");});arr(m.conclusion,p.conclusion);
 assert(m.passion.status==="PASSAGE_WITNESS_ONLY"&&m.passion.renderAllowed===false&&m.passion.nativePayload.voiceSchema===p.passion.voiceTurns.schema,"PASSION_HOLD");
 assert(m.policy.distinctRite&&!m.policy.ordinaryMassGraphActive&&m.policy.noMassHandoff&&m.policy.defaultPrayerVariant==="PRINTED_1962"&&m.policy.deathPause==="GESTURE_AND_SILENCE_NOT_SPOKEN","RITE_POLICY");
 return {productionApproved:false,canOpenLiveSession:false,canRenderAsReading:false,ordinaryMassGraphActive:false,selectedPrayers:selected,veneration:c.veneration,willReceiveCommunion:c.willReceiveCommunion};
}
export function qualify(p,m,donor,lines){
 let checks=0,rejections=0,contexts=0;const check=(v,s)=>{assert(v,"TEST:"+s);checks++};const reject=f=>{let ok=false;try{f()}catch(e){ok=String(e).includes("PT_GF:")}check(ok,"REJECT");rejections++};
 const initial=JSON.stringify([p,donor,lines]);
 check(m.passion.latin.before===donor.texts.lat.before&&m.passion.latin.after===donor.texts.lat.after&&m.passion.latin.pause===donor.texts.lat.pauseWitness,"PASSION_LATIN");
 check(m.passion.historicalPortuguese.before===lines[53]&&m.passion.historicalPortuguese.after===lines[55]+"\n"+lines[60]&&m.passion.historicalPortuguese.pause===lines[54],"PASSION_PT");
 for(const mode of ["LIVE","MISSAL"])for(const variant of ["PRINTED_1962","HOLY_SEE_2008"])for(const veneration of ["PERSONAL","CORPORATE_SILENT"])for(const willReceiveCommunion of [false,true]){const o=inspect(p,m,{mode,variant,veneration,willReceiveCommunion,language:"pt",preview:true,production:false});contexts++;check(o.selectedPrayers.length===9,"PRAYERS");check(o.selectedPrayers[7].intention.id.includes(variant),"VARIANT");check(!o.productionApproved&&!o.canRenderAsReading&&!o.canOpenLiveSession&&!o.ordinaryMassGraphActive,"HOLD");}
 const c={mode:"LIVE",variant:"PRINTED_1962",veneration:"PERSONAL",willReceiveCommunion:true,language:"pt",preview:true,production:false};
 for(const mutate of [x=>x.productionApproved=true,x=>x.firstLesson.responsory.pop(),x=>x.secondLesson.reading.latin="bad",x=>x.solemn[7].variants.HOLY_SEE_2008=x.solemn[7].variants.PRINTED_1962,x=>x.cross.unveiling.repetitions=2,x=>x.cross.improperia.pop(),x=>x.communion.confiteor[0].speaker="PRIEST",x=>x.conclusion.pop(),x=>x.passion.renderAllowed=true,x=>x.policy.ordinaryMassGraphActive=true,x=>x.policy.defaultPrayerVariant="HOLY_SEE_2008"]){const copy=JSON.parse(JSON.stringify(m));mutate(copy);reject(()=>inspect(p,copy,c));}
 for(const delta of [{language:"it"},{mode:"SIMPLE"},{variant:"MERGED"},{willReceiveCommunion:null},{preview:false},{production:true}])reject(()=>inspect(p,m,{...c,...delta}));
 check(initial===JSON.stringify([p,donor,lines]),"IMMUTABLE");
 return {checks,rejections,contexts,prayerVariants:2,intercessionPairs:10,openingAndLessons:1+1+5+1+1+11,crossRows:2+14+3+11+3,communionRows:m.communion.rows.length+m.communion.confiteor.length,conclusionRows:3,nativeReplays:0,approvedTexts:0};
}