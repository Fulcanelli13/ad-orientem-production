import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import * as api from './it-native-reader-review.mjs';
import {qualifyItalianNativeReview} from './it-native-reader-qualification-logic.mjs';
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
console.log(JSON.stringify(qualifyItalianNativeReview({files,replay,review,repair,ordinary,variants,api}),null,2));
