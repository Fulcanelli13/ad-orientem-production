import {readFileSync,writeFileSync,mkdirSync,existsSync} from "node:fs";
import {join,resolve,dirname,relative} from "node:path";
import {createHash} from "node:crypto";
import {spanishStabilizationReview} from "./es-stabilization-review.mjs";
const [checkout,outArg]=process.argv.slice(2);
if(!checkout||!outArg)throw Error("Usage: node prepare-review.mjs /path/to/pinned-stabilization-checkout /path/to/new-patch-output");
const sourceRoot=resolve(checkout),out=resolve(outArg);
if(existsSync(out)||relative(sourceRoot,out)===""||!relative(sourceRoot,out).startsWith(".."))throw Error("Output must be a new directory outside the source checkout");
const readHere=n=>readFileSync(new URL(n,import.meta.url));
const patch=JSON.parse(readHere("reader-patch.json"));
const ledger=JSON.parse(readHere("ash-complete-ledger.json"));
const hash=b=>createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
const readPinned=(path,blob)=>{const b=readFileSync(join(sourceRoot,path));if(hash(b)!==blob)throw Error("Pinned Git blob mismatch: "+path);return b};
const reader=readPinned(patch.readerPath,patch.readerBlob).toString("utf8");
const pack=JSON.parse(readPinned("app/src/mass/propers/pack-2027-02.json",ledger.packBlob));
let checks=0;const assert=(v,m)=>{if(!v)throw Error(m);checks++};
for(const ctx of ledger.contexts){
 const native=JSON.parse(readPinned(ctx.path,ctx.blob));
 const proper=pack.files[ctx.date+".json"];
 assert(JSON.stringify(native)===JSON.stringify(proper),"pack parity");
 for(const r of ledger.mass.filter(r=>r.date===ctx.date)){
  const block={b:{slot:r.slot},units:[{c:r.id,la:r.la}]};
  const options={proper,block,enabled:true};
  const html=spanishStabilizationReview(options);
  assert(html.includes("mr-es-review"),r.id);
  assert(r.es===null?html.includes("Lectura pendiente"):html.includes("Testimonio de fuente"),"held state");
  assert(spanishStabilizationReview({...options,enabled:false})==="","preview off");
  assert(spanishStabilizationReview({...options,printing:true})==="","print");
  assert(spanishStabilizationReview({...options,votive:true})==="","votive");
  assert(spanishStabilizationReview({...options,schola:true})==="","schola");
 }
 if(ctx.date==="2027-02-10")for(const r of ledger.special)for(const lang of ["en","fr"]){
  const c=r.id==="tractLast"?"X.ASH.TRACT.V":r.id;
  const u=r.kind==="RUBRIC"?{c,rub:r.donor[lang]}:{c,la:r.donor.la};
  const block={b:{id:r.card},units:[u]};
  const options={proper,block,enabled:true,lang};
  assert(spanishStabilizationReview(options).includes("mr-es-review"),r.id);
  assert(spanishStabilizationReview({...options,block:{...block,units:[u,u]}})==="","duplicate unit");
 }
}
let patched=reader;
for(const {from,to} of patch.replacements){
 assert(patched.split(from).length===2,"patch anchor");
 patched=patched.replace(from,to);
}
let reversed=patched;
for(const {from,to} of [...patch.replacements].reverse())reversed=reversed.replace(to,from);
assert(reversed===reader,"reversible patch");
const write=(path,bytes)=>{const p=join(out,path);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,bytes)};
write(patch.readerPath,patched);
write(patch.modulePath,readHere("es-stabilization-review.mjs"));
write("E29-PATCH-REPORT.json",JSON.stringify({checks,productionApproved:false,sourceRootModified:false,offlineManifestRegenerated:false},null,2)+"\n");
console.log("Prepared review files in "+out+"; source checkout unchanged. "+checks+" checks.");
