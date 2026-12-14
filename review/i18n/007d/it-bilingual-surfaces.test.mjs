import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {createItalianOrdinaryReview} from './it-ordinary-review.mjs';
import {createItalianSurfaces} from './it-bilingual-surfaces.mjs';
const root=resolve(process.argv[2]);const pins={
  "src/mass/reader-state.js": "975c8c104ccd6b647f18535c413f02859f069409",
  "src/mass/reader-projection.js": "2254e00e7c476e79cefc0f5910cd032f3f9f9cef",
  "src/mass/reader-speaker-roles.js": "8b81e317f79611067541144d70f5f86a6ba28d2e",
  "data/presentation/reader-text-low.v1.json": "afabbd1679f88a45a19f6a24a7795692803d594a",
  "data/presentation/reader-text-sung.v1.json": "29dd8a6da521cf1c16b2c3d13005bd1e3bb76f25"
};
function read(path){const b=readFileSync(resolve(root,path));const sha=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(sha!==pins[path])throw Error('Unexpected donor blob '+path);return b}
for(const path of Object.keys(pins))read(path);
const load=path=>import(pathToFileURL(resolve(root,path)).href);
const {projectResolvedReaderText}=await load('src/mass/reader-projection.js');
const {resolveOrdinarySpeaker,applySungSpeakerPrefix,correctSungPreparatoryAmen}=await load('src/mass/reader-speaker-roles.js');
const low=JSON.parse(read('data/presentation/reader-text-low.v1.json')),sung=JSON.parse(read('data/presentation/reader-text-sung.v1.json'));
const local=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));const ordinary=local('./it-ordinary-editorial.v1.json');
const review=createItalianOrdinaryReview({ordinary,titles:local('./it-reader-titles.v1.json')});
const surface=createItalianSurfaces({review,projectResolvedReaderText,resolveOrdinarySpeaker,applySungSpeakerPrefix,correctSungPreparatoryAmen});
let checks=0;const check=x=>{if(!x)throw Error('Assertion '+checks);checks++};
const results=[];
for(const [family,corpus] of [['LOW',low],['SUNG',sung]]){
 const base={preview:true,language:'it',ordinaryProfile:'ORDINARY_BASELINE',family,corpusBlob:ordinary.source[family==='LOW'?'lowBlob':'sungBlob']};
 let blocks=0,paragraphs=0;
 for(const b of corpus.blocks){
  const live=surface(b,{...base,mode:'LIVE'}),missal=surface(b,{...base,mode:'MISSAL'}),simple=surface(b,{...base,mode:'SIMPLE'});
  check(surface(b,{...base,mode:'INVALID'})===null);check(surface(b,{...base,preview:false,mode:'LIVE'})===null);
  if(!live){check(missal===null);check(simple===null);continue}
  blocks++;paragraphs+=live.length;
  check(live.length===missal.length&&live.length===simple.length);
  for(let i=0;i<live.length;i++){
   const x=live[i],y=missal[i],z=simple[i];
   check(JSON.stringify(x.sourceCueIds)===JSON.stringify(y.sourceCueIds));check(y.left===z.left&&y.right===z.right);check(x.productionApproved===false&&y.productionApproved===false);
   check(y.left.length>0&&y.right.length>0);
   if(['AO.SM.C0173','AO.SM.C0179','AO.SM.C0180','AO.SM.C0036','AO.SM.C0072','AO.SM.C0108','AO.SM.C0208','AO.SM.C0253','AO.SM.C0130','AO.SM.C0135','AO.SM.C0242','AO.SM.C0269'].includes(x.id)){
    check(x.primary===y.left);check(typeof x.secondary==='string'&&x.secondary.length>0);check(x.replaceOnToggle===false);
   }
   if(x.id==='AO.SM.C0034'||x.id==='AO.SM.C0035'){check(x.primary===y.left);check(x.secondary===y.right.replace(/^(?:℣\.|℟\.)\s*/u,''));}
   if(x.id==='AO.SM.C0141+AO.SM.C0142'){check(y.right.includes('Signore nostro Dio.'));check(x.primary===y.left);}
  }
 }
 results.push({family,blocks,paragraphs});
}

console.log(JSON.stringify({checks,results},null,2));
