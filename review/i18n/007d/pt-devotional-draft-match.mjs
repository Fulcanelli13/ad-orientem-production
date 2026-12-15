// Match exact native Latin rows and roles to trusted committed draft records.
const fail=s=>{throw Error("PT_DEVOTIONAL:"+s)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function inspectDevotionalDraft(manifest,{id,owner,rows}){
 if(manifest?.schema!=="AO_PT_DEVOTIONAL_DRAFT_EXTENSION_V1"||manifest.status!=="REVIEW_ONLY"||manifest.productionApproved!==false||manifest.canOpenLiveSession!==false)fail("MANIFEST");
 const matches=manifest.records.filter(r=>r.id===id);
 if(matches.length!==1)fail("STAGE");
 const r=matches[0];
 if(r.owner!==owner||r.status!=="UNAPPROVED_LATIN_DERIVED_DRAFT"||r.runtimeAllowed!==false||r.canRenderAsReading!==false||!same(rows,r.rows.map(({role,latin})=>({role,latin}))))fail("SOURCE");
 return Object.freeze({id,owner,status:r.status,productionApproved:false,canRenderAsReading:false,canOpenLiveSession:false,rows:Object.freeze(r.rows.map(x=>Object.freeze({...x,authoritative:false})))});
}
export function qualifyDevotionalExtension(base,manifest){
 let checks=0,rejects=0;const assert=(x,s)=>{if(!x)throw Error(s);checks++};
 const ids=new Set(base.entries.map(e=>e.id));
 assert(ids.size===23,"stage inventory");
 assert(manifest.records.length===5,"five drafts");
 assert(new Set(manifest.records.map(e=>e.id)).size===5,"unique drafts");
 assert(base.entries.filter(e=>e.status==="PROVISIONAL_WITNESS").length===18,"existing witness count");
 for(const r of manifest.records){
 assert(same(r.original,base.entries.find(e=>e.id===r.id)),"original unchanged");
 const input={id:r.id,owner:r.owner,rows:r.rows.map(({role,latin})=>({role,latin}))};
 const out=inspectDevotionalDraft(manifest,input);
 assert(!out.productionApproved&&!out.canRenderAsReading&&!out.canOpenLiveSession,"nonactivation");
 assert(out.rows.length===r.rows.length,"row count");
 for(const [i,x] of out.rows.entries()){assert(x.latin===input.rows[i].latin&&x.role===input.rows[i].role&&!x.authoritative,"source identity");assert(x.portugueseDraft.trim().length>0,"draft");}
 const reject=(m,x)=>{let ok=false;try{inspectDevotionalDraft(m,x)}catch(e){ok=String(e).includes("PT_DEVOTIONAL:")}assert(ok,"reject");rejects++};
 reject(manifest,{...input,owner:"wrong"});
 reject(manifest,{...input,rows:input.rows.slice(1)});
 reject(manifest,{...input,rows:input.rows.map((x,i)=>i?x:{...x,latin:x.latin+" altered"})});
 reject(manifest,{...input,rows:input.rows.map((x,i)=>i?x:{...x,role:"WRONG"})});
 reject({...manifest,productionApproved:true},input);
 }
 const col=manifest.records.find(x=>x.id==="rosary.collect").rows[0].portugueseDraft;
 assert((col.match(/Oremos\./g)||[]).length===1&&(col.match(/Pelo mesmo Cristo/g)||[]).length===1,"collect boundaries");
 assert(manifest.records.find(x=>x.id==="angelus.divinum").rows[1].portugueseDraft==="Ámen.","native response");
 assert(!manifest.records.find(x=>x.id==="angelus.verbum").rows.some(x=>/genuflec/i.test(x.portugueseDraft)),"rubric separation");
 return {assertionsPassed:checks,assertionsFailed:0,expectedRejections:rejects,stageCount:23,existingWitnesses:18,newDrafts:5,sourceRows:manifest.records.reduce((n,r)=>n+r.rows.length,0),approvedStages:0};
}
