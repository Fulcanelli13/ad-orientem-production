import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import * as api from '../007i/it-native-reader-review.mjs';
import * as visibility from './it-visible-session-review.mjs';

const pins={
  "bundles": [
    "2096bc6a95e3fc9ecb760c87c9dc51515463328e",
    "b398e8f0ddb89949ae685dea415e62894ece55ba",
    "ea70bb314ec7d0a5dfc42f81c516a13c9f2f07ab",
    "55e23cc9f7c02cf308112a51e39397a890048847",
    "2aa77e87d568c1726e56580848fdbcf67c85267e"
  ],
  "review": {
    "007h/advent-iii-resolver-batch-b.json": "83d0424cd924f535e9e886704845a9136530a47f",
    "007h/it-advent-iii-resolved-propers.v1.json": "8cbacc93eb8ee5f06a26e6759dde3dad75b2111c",
    "007i/it-gaudete-preface-repair.v1.json": "e3e7cfa6b1ae9f7371c401bea58339bcfe118afb",
    "007d/it-ordinary-editorial.v1.json": "ea53689d993d4edfcdeaa3cd8318ad955d5da37e",
    "007d/it-ordinary-variants.v1.json": "6db741810af2437a9b778f3e306ecc06d5234582",
    "007i/it-native-reader-review.mjs": "db339c0248ebe2fc8b5ef8d7133934b22e2d0f73"
  },
  "additional": [
    [
      "src/mass/reader-holy-thursday-canon.js",
      "7700b12e80f86e7a4238822f21172fb27048a944"
    ],
    [
      "src/mass/reader-holy-thursday-mandatum.js",
      "4383eaed1e76a8df198153f52d1b51f3a1c523c0"
    ],
    [
      "src/mass/reader-holy-thursday-mandatum-events.js",
      "2337b4134f5d533d903222cc3c328096d05f82e2"
    ]
  ]
};
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
function readPinned(path,sha){const b=readFileSync(path);if(blob(b)!==sha)throw Error('Pin mismatch: '+path);return b.toString('utf8');}
// First argument: local checkout of 006U integration branch. Second: Italian branch root.
const integration=resolve(process.argv[2]),italian=resolve(process.argv[3]);
const root=resolve(integration,'review/integration/triduum-donor');
const files=pins.bundles.flatMap((sha,i)=>JSON.parse(readPinned(resolve(root,'reader-composition-donor-'+['a','b','c','d','e'][i]+'.json'),sha)).files);
for(const [path,sha] of pins.additional)files.push({path,blob:sha,content:readPinned(resolve(root,path),sha)});
for(const f of files)if(blob(Buffer.from(f.content,'utf8'))!==f.blob)throw Error('Donor blob mismatch '+f.path);
const readReview=p=>readPinned(resolve(italian,'review/i18n',p),pins.review[p]);
const [replay,review,repair,ordinary,variants]=Object.keys(pins.review).slice(0,5).map(p=>JSON.parse(readReview(p)));
readReview('007i/it-native-reader-review.mjs');
const source=readPinned(resolve(italian,'review/i18n/007i/it-native-reader-qualification-logic.mjs'),'bd51beff113ea98a1e4d70b9f0ae4f089ff9af89');
readPinned(resolve(italian,'review/i18n/007j/it-visible-session-review.mjs'),'c574459829f811ad1ceee4fdd7b97fceab3acd54');
const titles=JSON.parse(readPinned(resolve(italian,'review/i18n/007d/it-reader-titles.v1.json'),'7339be2afaf3b7f3729b0280b1b72616b187c5b9'));
const needle="const itLive=curated.projectCuratedOrdinaryLiveCards(source.projectSourceFirstLiveModel(it,canon)),enLive=curated.projectCuratedOrdinaryLiveCards(source.projectSourceFirstLiveModel(en,canon));";
if(source.split(needle).length!==2||source.split("variants,api})").length!==2)throw Error("qualification anchor");
const patched=source.replace("variants,api})","variants,api,visit})").replace(needle,needle+"\n visit({itLive,enLive,it,day,form,patchedLoad});");
const qualifyItalianNativeReview=new Function(patched.replace(/^export /gm,"")+"\nreturn qualifyItalianNativeReview;")();
const rows=[],missing=new Map();let checks=0;
const check=(x,m)=>{if(!x)throw Error(m+" check "+checks);checks++};
const visit=({itLive,enLive,day,form})=>{
 const prepared={session:{resolvedMass:{form,provenance:{gloria:day.showGloria,credo:day.showCredo}},plan:{normalLastGospel:true,blessingAllowed:true}}};
 const cues=c=>c.paragraphs.flatMap(p=>p.sourceCueIds??[]);
 for(const secondConfiteor of [false,true]){
  const v=visibility.createItalianVisibilityReview({readerModel:itLive,prepared,secondConfiteor}),en=visibility.createItalianVisibilityReview({readerModel:enLive,prepared,secondConfiteor});
  const all=v.visible.flatMap(cues);
  check(JSON.stringify(v.visible.map(c=>c.sectionId))===JSON.stringify(en.visible.map(c=>c.sectionId)),"EN parity");
  check(!v.visible.some(c=>c.sourceSectionId==="AO.CARD.003"),"Gloria omitted");
  check(v.visible.some(c=>c.sourceSectionId==="AO.CARD.009")===day.showCredo,"Credo");
  check(all.includes("AO.SM.C0235")===secondConfiteor,"Confiteor");
  check(all.includes("AO.SM.C0174")&&all.includes("AO.SM.C0181"),"elevations");
  check(all.indexOf("AO.SM.C0174")<all.indexOf("AO.SM.C0181"),"order");
  for(let i=0;i<v.visible.length;i++){
   const c=v.visible[i];check(v.visibleProgress(c)===`${i+1} / ${v.visible.length}`,"progress");
   check(v.nextVisibleCard(c,"next")?.sectionId===v.visible[i+1]?.sectionId,"next");
   check(v.nextVisibleCard(c,"previous")?.sectionId===v.visible[i-1]?.sectionId,"previous");
   if(!visibility.italianCardDisplay(c,titles))missing.set(c.sectionId,c.title);
  }
  rows.push({date:day.date,form,secondConfiteor,visible:v.visible.length,source:itLive.cards.length,translatedTitles:v.visible.filter(c=>visibility.italianCardDisplay(c,titles)).length,gloria:day.showGloria,credo:day.showCredo});
 }
};
const result=qualifyItalianNativeReview({files,replay,review,repair,ordinary,variants,api,visit});
const expected=JSON.parse(readPinned(resolve(italian,'review/i18n/007j/it-visible-session-qualification.v1.json'),'5fc8e27c1f021126792f462b3f30d2094a08b3c0'));
if(checks!==expected.checks||JSON.stringify(rows)!==JSON.stringify(expected.rows)||JSON.stringify([...missing])!==JSON.stringify(expected.missingTitles))throw Error("REPLAY_MISMATCH");
console.log(JSON.stringify({checks,rows,missingTitles:[...missing],baseRegressionChecks:result.checks},null,2));
