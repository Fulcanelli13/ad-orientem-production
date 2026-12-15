// Build a review-only overlay for a separate copy of the exact old native donor.
// Requires Node.js. Never modifies the source checkout or current production archive.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {resolve,join,dirname} from "node:path";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {patchNativeHome,patchNativeRibbon} from "./native-owner-patch.mjs";
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,"..");
const ledger=JSON.parse(readFileSync(join(here,"qualification-results.json"),"utf8"));
const [donorArg,outArg]=process.argv.slice(2);
if(!donorArg||!outArg)throw Error("Usage: node build-native-review-overlay.mjs <pinned-original-checkout> <new-overlay-directory>");
const donor=resolve(donorArg),out=resolve(outArg);
if(existsSync(out)||out===donor||out.startsWith(donor+"/")||donor.startsWith(out+"/"))throw Error("Use a new independent output directory");
const gitBlob=b=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
const sha256=b=>createHash("sha256").update(b).digest("hex");
function readPinned(path,hash){const b=readFileSync(path);if(gitBlob(b)!==hash)throw Error("Pinned byte mismatch: "+path);return b.toString("utf8")}
const inputs=Object.fromEntries(Object.entries(ledger.pins).map(([path,hash])=>[path,readPinned(join(root,path),hash)]));
const strip=s=>s.replace(/^import .*;\n/gm,"").replace(/^export /gm,"");
const wrap=(path,names)=>"(function(){\n"+strip(inputs[path])+"\nreturn {"+names+"};\n})()";
const json=path=>JSON.stringify(JSON.parse(inputs[path])).replace(/</g,"\\u003c");
const asset="(function(root){\n'use strict';\nconst {createLanguageRegistry,createLocaliser,validatePreferences}="+wrap("localisation-engine.mjs","createLanguageRegistry,createLocaliser,validatePreferences")+";\nconst {createPortuguesePreview}="+wrap("006b/pt-preview-adapter.mjs","createPortuguesePreview")+";\nconst {createPTCalendarPreview}="+wrap("006m/pt-calendar-preview.mjs","createPTCalendarPreview")+";\nconst {createNativePTUI}="+wrap("006r/pt-native-ui.mjs","createNativePTUI")+";\nroot.AO_PT_NATIVE_UI_006R=createNativePTUI({labels:"+json("006r/pt-native-ui-labels.json")+",uiDraft:"+json("006b/pt-ui-packages.json")+",calendar:"+json("006m/pt-calendar-editorial.json")+"});\n})(globalThis);\n";
const bootName="ao-boot-74ea99bfe3a49436.js",packedName="ao-packed-89ab7c75073937f51430.js";
const boot=patchNativeHome(readPinned(join(donor,bootName),ledger.sourceBlobs.boot)),packed=patchNativeRibbon(readPinned(join(donor,packedName),ledger.sourceBlobs.packed));
let index=readPinned(join(donor,"index.html"),"fb7778e809f727212ee64d5fdbc262e0b58bcded");
const filename=(prefix,body)=>prefix+sha256(Buffer.from(body)).slice(0,20)+".js";
const newBoot=filename("ao-pt-native-boot-",boot),newPacked=filename("ao-pt-native-packed-",packed),newBridge=filename("ao-pt-native-bridge-",asset);
const tag=(name,body)=>'<script src="./'+name+'" integrity="sha256-'+createHash("sha256").update(body).digest("base64")+'"></script>';
function replace(a,b){if(index.split(a).length!==2)throw Error("Index owner anchor drift: "+a);index=index.replace(a,()=>b)}
replace('<script src="./'+packedName+'"></script>',tag(newBridge,asset)+tag(newPacked,packed));
replace('<script src="./'+bootName+'"></script>',tag(newBoot,boot));
new Function(asset);new Function(boot);new Function(packed);
const files={[newBridge]:asset,[newBoot]:boot,[newPacked]:packed,"index.html":index};
mkdirSync(out,{recursive:false});
for(const [name,body] of Object.entries(files))writeFileSync(join(out,name),body,{flag:"wx"});
const manifest={schema:"AO_PT_NATIVE_REVIEW_OVERLAY_V1",productionApproved:false,offlineQualified:false,sourceRef:ledger.sourceRef,sourceBlobs:ledger.sourceBlobs,files:Object.fromEntries(Object.entries(files).map(([n,b])=>[n,{bytes:Buffer.byteLength(b),sha256:sha256(Buffer.from(b))}])),instructions:"Overlay only, not a complete application. Use an independent copy of the exact old donor; do not deploy. Offline inventory and actual browser tests not qualified."};
writeFileSync(join(out,"PT-REVIEW-OVERLAY.json"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});
console.log(JSON.stringify(manifest,null,2));
