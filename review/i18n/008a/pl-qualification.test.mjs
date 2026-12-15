import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLanguageRegistry,createLocaliser,validatePreferences,terminologyPackages} from '../localisation-engine.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const doc=read('./pl-ui-packages.v1.json');
const terms=read('../terminology-master.v1.json');
const source=read('./pl-source-intake.v1.json');
const donor=read('../005b5/es-calendar-recovery-plan.v4a.json');
const packages=[...doc.packages,...terminologyPackages(terms).filter(p=>p.language==='pl')];
const registry=createLanguageRegistry({previewLanguages:['pl']});
const resolver=createLocaliser({registry,packages});
let count=0;
function check(value){assert.ok(value,'assertion '+(count+1));count++}
check(doc.productionApproved===false);check(source.productionApproved===false);
check(doc.packages.length===6);
check(doc.packages.reduce((n,p)=>n+Object.keys(p.entries).length,0)===162);
check(packages.length===7);
for(const p of packages)for(const [id,e] of Object.entries(p.entries)){
 const req={module:p.module,kind:p.kind,id,language:'pl'};
 const r=resolver.resolve(req,{previewMode:true});
 check(r.status==='PROVISIONAL_PREVIEW');check(r.text===e.text);check(r.renderedLanguage==='pl');check(r.fallback===false);check(resolver.resolve(req).text===null);check(r.provisional===true);
}
check(!registry.allows('pl','ui'));check(!registry.allows('pl','reading'));check(registry.allows('pl','ui',{previewMode:true}));
check(validatePreferences({uiLanguage:'pl',readingLanguage:'pl'},registry).issues.length===2);
for(const [kind,id] of [['liturgy','collect'],['scripture','john.1.1'],['prayer','angelus'],['quotation','catena.1']]){
 const req={module:'mass',kind,id,language:'pl',editionId:'1962'};
 check(resolver.resolve(req,{previewMode:true}).text===null);
 check(resolver.resolve({...req,fallbackLanguages:['en']},{previewMode:true}).status==='AUTHORITATIVE_FALLBACK_FORBIDDEN');
}
const m=new Map(source.inventory.map(r=>[r[0],r]));
check(m.size===707);check(source.inventory.length===707);check(source.inventory.filter(r=>r[3]).length===706);
check(source.identities.length===donor.identities.length);check(source.dates.length===donor.dates.length);
for(const [path,sha,bytes,latin] of source.inventory){check(/\.txt$/i.test(path));check(/^[a-f0-9]{40}$/.test(sha));check(Number.isInteger(bytes)&&bytes>=0);check(typeof latin==='boolean')}
for(const [i,[id,path,sha,status]] of source.identities.entries()){
 check(id===donor.identities[i][0]);check(path===donor.identities[i][1]);check(sha===(m.get(path)?.[1]??null));
 check(status===(path===null?'MAPPING_REVIEW':m.has(path)?'PATH_PRESENT_NOT_READ':'PATH_ABSENT'));
}
for(const [i,[day,primary,secondary,primaryOK,allOK]] of source.dates.entries()){
 const expected=donor.dates[i];
 check(day===expected[0]);check(JSON.stringify(primary)===JSON.stringify(expected[1]));check(JSON.stringify(secondary)===JSON.stringify(expected[2]));
 check(primaryOK===(primary.length>0&&primary.every(i=>source.identities[i][2]!==null)));
 check(allOK===(primary.length>0&&[...primary,...secondary].every(i=>source.identities[i][2]!==null)));
}
check(source.dates.filter(d=>d[3]).length===source.summary.primaryPathsPresent);
check(source.dates.filter(d=>d[4]).length===source.summary.allPathsPresent);
for(const key of ['MAPPING_REVIEW','PATH_PRESENT_NOT_READ','PATH_ABSENT'])check(source.identities.filter(r=>r[3]===key).length===source.summary.identityStatus[key]);
for(const path of ['Tempora/Quad6-0r.txt','Tempora/Quad6-4r.txt','Tempora/Quad6-5r.txt','Tempora/Quad6-6r.txt'])check(m.has(path));
console.log(count+' assertions passed');
