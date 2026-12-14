// Reproduce 006M in native Node ESM, with all source files verified before use.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname,join} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import {prepareVigilReview,patchReviewReaderModel,composeVigilReview,createVigilReviewSession} from "./vigil-reader-composition.mjs";
import {qualify} from "./vigil-composition-qualification-logic.mjs";
const loadHere=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
const manifest=loadHere("./manifest.json");
const packs=["a","b","c","d","e"].map(n=>loadHere("./reader-composition-donor-"+n+".json"));
const pinnedRef="14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a";
const tmp=mkdtempSync(join(tmpdir(),"ao-006m-"));
const installed=new Set();
function install(path,bytes,sha){
 if(installed.has(path))throw Error("Duplicate source "+path);
 if(!/^(?:src|data)\/[A-Za-z0-9._/-]+$/.test(path)||path.split("/").includes(".."))throw Error("Invalid pinned donor path");
 const actual=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
 if(actual!==sha)throw Error("Original Git blob drift "+path);
 const dest=join(tmp,path);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,bytes);installed.add(path);
}
try {
 if(manifest.ref!==pinnedRef||packs.some(p=>p.ref!==pinnedRef))throw Error("Pinned donor revision mismatch");
 for(const f of manifest.sourceFiles)install(f.path,readFileSync(new URL(f.path,import.meta.url)),f.blob);
 for(const f of packs.flatMap(p=>p.files))install(f.path,Buffer.from(f.content,"utf8"),f.blob);
 writeFileSync(join(tmp,"package.json"),'{"type":"module","private":true}\n');
 const modelPath=join(tmp,"src/mass/reader-model.js");
 writeFileSync(modelPath,patchReviewReaderModel(readFileSync(modelPath,"utf8")));
 const mod=path=>import(pathToFileURL(join(tmp,path)).href);
 const [model,curate,missal,ev,projection]=await Promise.all(["reader-model","reader-live-curated-cards","reader-missal-granularity","reader-easter-vigil","reader-projection"].map(n=>mod("src/mass/"+n+".js")));
 const load=path=>JSON.parse(readFileSync(join(tmp,path),"utf8"));
 const [batch,ledger,french,canon,ceremonial]=["march-26-27-source-resolved-c.json","march-006k-runtime-qualification.json","march-27-french-vigil-slot-witnesses.json","march-006l-english-ceremony-vigil-canon.json","march-23-27-ceremonial-source-candidates.json"].map(p=>loadHere("../coverage-candidates/"+p));
 const a={prepareVigilReview,patchReviewReaderModel,composeVigilReview,createVigilReviewSession};
 const result=qualify({a,model,curate,missal,ev,projection,load,batch,ledger,french,canon,ceremonial});
 const expected=loadHere("./vigil-composition-qualification.json");
 if(result.failures.length||JSON.stringify(result.checks)!==JSON.stringify(expected.checks)||JSON.stringify(result.scenarios)!==JSON.stringify(expected.scenarios))throw Error("Native ESM replay differs from retained isolated-runtime ledger");
 console.log(JSON.stringify({verifiedDonorFiles:installed.size,checks:result.checks.length,failures:result.failures.length,scenarios:result.scenarios},null,2));
}finally{rmSync(tmp,{recursive:true,force:true});}
