import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {createItalianOrdinaryReview} from './it-ordinary-review.mjs';
const root=resolve(process.argv[2]);
const pins={
  "src/mass/reader-canon-source.js": "d152334be650505742606166c2362fb087670ca0",
  "src/mass/reader-live-source.js": "7dac55d9a3a65274c4fecf5b796e4870797bba74",
  "src/mass/reader-source-only-cues.js": "cf0a3db2a59e1e3e88f92885b30e988e83de6339",
  "src/mass/reader-live-curated-cards.js": "7d041ef260640030bbabf601e73893e185bc09a8",
  "data/presentation/reader-section-map.v0.13.1.json": "a70699c28b60bd9292cdd7e4a2a825b5b88298dc",
  "data/presentation/reader-canon-source-map.v1.json": "a63a56301cee7385a8db42d3745fd5a972f47fc0",
  "data/presentation/reader-text-low.v1.json": "afabbd1679f88a45a19f6a24a7795692803d594a",
  "data/presentation/reader-text-sung.v1.json": "29dd8a6da521cf1c16b2c3d13005bd1e3bb76f25"
};
function read(path){const b=readFileSync(resolve(root,path));const sha=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(sha!==pins[path])throw Error('Unexpected donor blob '+path);return b}
for(const path of Object.keys(pins))read(path);
const load=path=>import(pathToFileURL(resolve(root,path)).href);
const {projectSourceFirstLiveModel:project}=await load('src/mass/reader-live-source.js');
const {projectCuratedOrdinaryLiveCards:curate}=await load('src/mass/reader-live-curated-cards.js');
const [sectionMap,canonMap,low,sung]=Object.keys(pins).filter(p=>p.endsWith('.json')).map(p=>JSON.parse(read(p)));
const local=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const adapter=createItalianOrdinaryReview({ordinary:local('./it-ordinary-editorial.v1.json'),titles:local('./it-reader-titles.v1.json')});
// Structural fixture only: dummy Proper anchors have no liturgical text.
let checks=0;const check=x=>{if(!x)throw Error('Assertion '+checks);checks++};
function fixture(corpus,family,shape){
 const cards=sectionMap.ordinarySungSections.map(section=>{
  const blocks=[],paragraphs=[];
  const source=corpus.blocks.filter(b=>b.Macro_ID==='AO.SM.M'+String(section.sequence).padStart(2,'0')).sort((a,b)=>a.Display_Order-b.Display_Order);
  for(const b of source){
   const noIncense=family==='LOW'&&['AO.SM.B013','AO.SM.B036'].includes(b.Block_ID);
   const proper=b.Proper_Slot;
   let ps=[];
   if(!noIncense){
    if(proper){
     if(b.Block_ID==='AO.SM.B022'){
      if(shape==='SEQUENCE')ps=[{id:'FIXTURE_SEQUENCE',sourceCueIds:[],fixtureOnly:true}];
      if(shape==='ALLELUIA_SEQUENCE')ps=[{id:'FIXTURE_ALLELUIA',sourceCueIds:[],liturgicalGroup:'AO.CHANT.ALLELUIA',fixtureOnly:true},{id:'FIXTURE_SEQUENCE',sourceCueIds:[],liturgicalGroup:'AO.CHANT.SEQUENCE',fixtureOnly:true}];
      if(shape==='TRACT')ps=[{id:'FIXTURE_TRACT',sourceCueIds:[],liturgicalGroup:'AO.CHANT.TRACT',fixtureOnly:true}];
     }else ps=[{id:'FIXTURE_'+b.Block_ID,sourceCueIds:[],fixtureOnly:true,...(b.Block_ID==='AO.SM.B021'&&['ALLELUIA_SEQUENCE','TRACT'].includes(shape)?{liturgicalGroup:'AO.CHANT.GRADUAL'}:{})}];
    }else ps=b.units.filter(u=>u.latin).map(u=>({id:u.cue_id,sourceCueIds:[u.cue_id],fixtureOnly:true}));
   }
   blocks.push({blockId:b.Block_ID,properSlot:proper,firstParagraphIndex:ps.length?paragraphs.length:null,paragraphCount:ps.length,...(noIncense?{omittedByRite:'1962_FORM_NO_INCENSE'}:{})});paragraphs.push(...ps);
  }
  return {sectionId:section.sectionId,sequence:section.sequence,title:section.name,paragraphs,blocks,eventIds:section.eventIds,stateOnly:!paragraphs.length};
 });
 return {cards,totalCards:30,corpusFamily:family,presentationMode:'LIVE',structureOwner:'BASE_30_MACROS'};
}
const results=[];
for(const [family,corpus] of [['LOW',low],['SUNG',sung]])for(const shape of ['BASELINE','SEQUENCE','ALLELUIA_SEQUENCE','TRACT']){
 const base=fixture(corpus,family,shape),source=project(base,canonMap),live=curate(source);
 check(source.totalCards===39);check(live.totalCards==={BASELINE:65,SEQUENCE:66,ALLELUIA_SEQUENCE:67,TRACT:66}[shape]);
 check(JSON.stringify(source.cards.flatMap(c=>c.paragraphs.map(p=>p.id)))===JSON.stringify(live.cards.flatMap(c=>c.paragraphs.map(p=>p.id))));
 check(new Set(live.cards.map(c=>c.sectionId)).size===live.totalCards);
 const ctx={preview:true,language:'it',ordinaryProfile:'ORDINARY_BASELINE',family};
 for(const c of live.cards){const before=c.title;const r=adapter.title({id:c.sectionId,canonicalTitle:c.title},ctx);check(!!r);check(c.title===before);check(r.canonicalTitle===before);check(r.productionApproved===false);}
 check(live.cards.filter(c=>c.title==='Sanctus').length===1);
 check(live.cards.filter(c=>c.sectionId==='AO.LIVECURATED.AO.CARD.024.1').length===1);
 results.push({family,shape,sourceCards:source.totalCards,liveCards:live.totalCards,translatedTitles:live.cards.length});
}

console.log(JSON.stringify({checks,results},null,2));
