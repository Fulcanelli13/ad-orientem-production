// Native ESM replay of AO-INTEGRATION-006N. Does not deploy or alter the original donor.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname,join} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import * as a from "./paschal-triduum-composition.mjs";
import {patchReviewReaderModel} from "./vigil-reader-composition.mjs";
import {qualify} from "./paschal-triduum-qualification-logic.mjs";
const local=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
const manifest=local("./manifest.json"),packs=["a","b","c","d","e"].map(n=>local("./reader-composition-donor-"+n+".json"));
const tmp=mkdtempSync(join(tmpdir(),"ao-006n-"));
const installed=new Set(),pin="14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a";
function install(path,bytes,sha){
 if(installed.has(path)||! /^(?:src|data)\/[A-Za-z0-9._/-]+$/.test(path)||path.split("/").includes(".."))throw Error("Invalid source path "+path);
 const actual=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
 if(actual!==sha)throw Error("Original donor drift "+path);
 const dest=join(tmp,path);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,bytes);installed.add(path);
}
try{
 if(manifest.ref!==pin||packs.some(p=>p.ref!==pin))throw Error("Source revision mismatch");
 for(const f of manifest.sourceFiles)install(f.path,readFileSync(new URL(f.path,import.meta.url)),f.blob);
 for(const f of packs.flatMap(p=>p.files))install(f.path,Buffer.from(f.content,"utf8"),f.blob);
 writeFileSync(join(tmp,"package.json"),'{"type":"module","private":true}\n');
 const p=join(tmp,"src/mass/reader-model.js");writeFileSync(p,patchReviewReaderModel(readFileSync(p,"utf8")));
 const mod=n=>import(pathToFileURL(join(tmp,"src/mass/"+n+".js")).href);
 const [model,curate,missal,gf,ht,projection,bells]=await Promise.all(["reader-model","reader-live-curated-cards","reader-missal-granularity","reader-good-friday","reader-holy-thursday-post","reader-projection","reader-triduum-bells"].map(mod));
 const load=p=>JSON.parse(readFileSync(join(tmp,p),"utf8")),input=local("./paschal-triduum-source-inputs.json");
 const result=qualify({a,model,curate,missal,gf,ht,projection,bells,load,input}),expected=local("./paschal-triduum-qualification.json");
 for(const k of ["checks","dayScenarios","htScenarios","gfScenarios","recoveredCanonWitnesses"])if(JSON.stringify(result[k])!==JSON.stringify(expected[k]))throw Error("Replay differs: "+k);
 if(result.failures.length)throw Error("Qualification failed");
 console.log(JSON.stringify({donorFiles:installed.size,checks:result.checks.length,failures:result.failures.length,day:result.dayScenarios.length,holyThursday:result.htScenarios.length,goodFriday:result.gfScenarios.length},null,2));
}finally{rmSync(tmp,{recursive:true,force:true});}
