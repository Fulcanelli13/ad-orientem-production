// AO-INTEGRATION-006O: replay the retained bilingual composition tests in Node ESM.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname,join} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import * as a from "./bilingual-rite-composition.mjs";
import * as p from "./paschal-triduum-composition.mjs";
import {patchReviewReaderModel} from "./vigil-reader-composition.mjs";
import {qualify} from "./bilingual-rite-qualification-logic.mjs";
const local=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),"utf8"));
const manifest=local("./manifest.json"),packs=["a","b","c","d","e"].map(n=>local("./reader-composition-donor-"+n+".json"));
const tmp=mkdtempSync(join(tmpdir(),"ao-006o-")),installed=new Set(),pin="14cd9d3ac11a6f27856f4740ae7c81e1b073bf1a";
const gitBlob=bytes=>createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
function install(path,bytes,sha){
 if(installed.has(path)||! /^(?:src|data)\/[A-Za-z0-9._/-]+$/.test(path)||path.split("/").includes(".."))throw Error("Invalid source path "+path);
 if(gitBlob(bytes)!==sha)throw Error("Original donor drift "+path);
 const dest=join(tmp,path);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,bytes);installed.add(path);
}
try{
 if(manifest.ref!==pin||packs.some(p=>p.ref!==pin))throw Error("Source revision mismatch");
 for(const f of manifest.sourceFiles)install(f.path,readFileSync(new URL(f.path,import.meta.url)),f.blob);
 for(const f of packs.flatMap(p=>p.files))install(f.path,Buffer.from(f.content,"utf8"),f.blob);
 writeFileSync(join(tmp,"package.json"),'{"type":"module","private":true}\n');
 const modelPath=join(tmp,"src/mass/reader-model.js");writeFileSync(modelPath,patchReviewReaderModel(readFileSync(modelPath,"utf8")));
 const mod=n=>import(pathToFileURL(join(tmp,"src/mass/"+n+".js")).href);
 const [model,curate,missal,gf,ht,projection]=await Promise.all(["reader-model","reader-live-curated-cards","reader-missal-granularity","reader-good-friday","reader-holy-thursday-post","reader-projection"].map(mod));
 const load=path=>path.endsWith("-source-inputs.json")?local("./"+path):JSON.parse(readFileSync(join(tmp,path),"utf8"));
 const result=qualify({a,p,model,curate,missal,gf,ht,projection,load}),expected=local("./bilingual-rite-qualification.json");
 for(const k of ["checks","goodFriday","holyThursday","post","uniqueMappedRows"])if(JSON.stringify(result[k])!==JSON.stringify(expected[k]))throw Error("Replay differs: "+k);
 if(result.failures.length)throw Error("Qualification failed");
 console.log(JSON.stringify({donorFiles:installed.size,checks:result.checks.length,failures:result.failures.length,goodFriday:result.goodFriday.length,holyThursday:result.holyThursday.length,post:result.post.length},null,2));
}finally{rmSync(tmp,{recursive:true,force:true});}
