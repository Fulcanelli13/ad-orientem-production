import {readFileSync} from 'node:fs';
import {adaptCommunityRegistry} from './directory-registry-adapter.mjs';
import {resolveIdentity} from './identity-backbone.mjs';
function checkRegistry(adapt,source,resolveIdentity){
 let n=0;const test=(label,condition)=>{if(!condition)throw Error(label);n++;console.log("PASS",label);};
 const rows=adapt(source);
 test("retained source registry has 20 exact classification records",rows.length===20);
 test("exact source IDs retained",rows.every((r,i)=>r.community_id===source.communities[i].id));
 test("ICKSP historical identifier preserved",rows.some(r=>r.community_id==="ICKSP"));
 test("institute categories not local communities",rows.every(r=>r.scope==="DIRECTORY_CLASSIFICATION_ONLY"&&r.localCommunityId===null));
 test("unresolved placeholders retained",rows.some(r=>r.community_id==="OTHER")&&rows.some(r=>r.community_id==="UNKNOWN"));
 test("generic group classifications remain distinct",rows.some(r=>r.community_id==="DIOCESAN"&&r.category==="diocesan")&&rows.some(r=>r.community_id==="INDEPENDENT"&&r.category==="independent"));
 test("output no raw links or extra fields",rows.every(r=>Object.keys(r).sort().join(",")==="category,community_id,localCommunityId,scope"));
 test("immutable output",Object.isFrozen(rows)&&rows.every(Object.isFrozen));
 const reject=x=>{try{adapt(x);return false}catch{return true}};
 test("wrong schema rejected",reject({...source,schema:"other"}));
 test("unsupported version rejected",reject({...source,version:"2.0.0"}));
 test("duplicate source ID rejected",reject({...source,communities:[...source.communities,source.communities[0]]}));
 test("mixed normalized ID rejected",reject({...source,communities:[{...source.communities[0],community_id:"FSSP"}]}));
 test("malformed category rejected",reject({...source,communities:[{id:"A",category:"unknown-category"}]}));
 // Hybrid fixture: actual classification record only; invented venue, ministry, source and place remain clearly fictional.
 const registry={communities:rows,venues:[{venue_id:"fixture:venue",source_ids:["fixture:source"]}],ministries:[{ministry_id:"fixture:ministry",venue_id:"fixture:venue",community_id:"ICKSP",affiliation_confidence:"DIRECT",active:true,source_ids:["fixture:source"]}],places:[{place_id:"fixture:place"}],directoryPlaceLinks:[{link_id:"fixture:link",venue_id:"fixture:venue",place_id:"fixture:place",relationship:"LOCATED_AT",confidence:"CONFIRMED",source_ids:["fixture:source"]}],sources:[{source_id:"fixture:source"}]};
 const select={venueId:"fixture:venue",ministryId:"fixture:ministry"};
 const p=resolveIdentity(select,registry);
 test("actual classification ID resolves in existing identity adapter with fictional binding",p.ok&&p.sourceCommunityId==="ICKSP"&&p.localCommunityId===null&&!p.publishable);
 registry.ministries[0].community_id="UNKNOWN";
 test("actual unknown placeholder remains unresolved",resolveIdentity(select,registry).code==="COMMUNITY_IDENTITY_UNRESOLVED");
 registry.ministries[0].community_id="OTHER";
 test("actual other placeholder remains unresolved",resolveIdentity(select,registry).code==="COMMUNITY_IDENTITY_UNRESOLVED");
 return n;
}
const source=JSON.parse(readFileSync(new URL('./directory-classifications.retained.json',import.meta.url),'utf8'));
console.log(checkRegistry(adaptCommunityRegistry,source,resolveIdentity)+' retained directory adapter checks passed');
