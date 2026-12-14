import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {projectItalianVariant} from './it-ordinary-variants.mjs';
const doc=JSON.parse(readFileSync(new URL('./it-ordinary-variants.v1.json',import.meta.url),'utf8'));
let n=0;function check(x){assert.ok(x);n++}
for(const row of doc.rows){
 const args={...row,preview:true,language:'it'};
 const out=projectItalianVariant(doc,args);check(out?.it===row.it);check(out.latin===row.latin);check(out.id===row.id);check(out.productionApproved===false);
 for(const changed of [{preview:false},{language:'fr'},{profile:'ORDINARY_BASELINE'},{id:'wrong'},{latin:row.latin+'x'}])check(projectItalianVariant(doc,{...args,...changed})===null);
 if(row.profile==='GOSPEL_HEADING'){check(projectItalianVariant(doc,{...args,book:'wrong'})===null);check(projectItalianVariant(doc,{...args,referenceState:'wrong'})===null)}
}
check(doc.rows.length===15);check(doc.rows.filter(r=>r.profile==='REQUIEM').length===6);check(doc.rows.filter(r=>r.profile==='HOLY_THURSDAY').length===4);
console.log(n+' assertions passed');
