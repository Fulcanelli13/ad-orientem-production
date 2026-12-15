export function qualifyCalendarExtension(old,next,createPTCalendarPreview){
 let checks=0;const assert=(v,s)=>{if(!v)throw Error(s);checks++};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),p=createPTCalendarPreview(next);
 assert(next.entries.length+next.held.length===old.summary.identities,"identity count");
 for(const [i,e] of old.entries.entries())assert(same(e,next.entries[i]),"prior title changed");
 const all=new Set([...next.entries,...next.held].map(x=>x.id));
 assert(all.size===old.summary.identities,"unique identities");
 assert([...old.entries,...old.held].every(x=>all.has(x.id)),"identity set");
 for(const [i,d] of next.dates.entries()){
 const prior=old.dates[i];assert(d.date===prior.date&&same(d.primary,prior.primary)&&same(d.secondary,prior.secondary),"canonical date");
 const r=p.resolve(d,{previewMode:true});
 assert(r.status==="EDITORIAL_PREVIEW"&&r.language==="pt","preview");
 assert(same(r.primary.map(x=>x.id),d.primary)&&same(r.secondary.map(x=>x.id),d.secondary),"order");
 assert(r.complete===d.allTitles,"complete");
 assert(r.primary.every(x=>x.text!==null)===d.primaryTitles,"primary");
 assert(p.resolve(d).status==="PREVIEW_DISABLED","blocked");
 assert(p.resolve({...d,primary:["invalid"]},{previewMode:true}).status==="CANONICAL_SELECTION_MISMATCH","mismatch");
 for(const x of [...r.primary,...r.secondary])assert(x.text===null||typeof x.text==="string","text");
 }
 assert(p.resolve({date:"2099-01-01",primary:[],secondary:[]},{previewMode:true}).status==="DATE_OUT_OF_SCOPE","out of scope");
 return {assertionsPassed:checks,assertionsFailed:0,dates:next.dates.length,primaryCovered:next.summary.primaryCovered,allCovered:next.summary.allCovered,identities:next.summary.identities,titles:next.entries.length,held:next.held.length};
}
