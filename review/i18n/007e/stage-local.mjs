import fs from "node:fs";
import {importFigueiredoUSFM} from "../006p/pt-figueiredo-intake.mjs";
import {stageScriptureReview} from "./pt-scripture-staging.mjs";
const [input,output]=process.argv.slice(2);
if(!input||!output)throw Error("Usage: node stage-local.mjs input.json output.json");
const p=JSON.parse(fs.readFileSync(input,"utf8"));
if(p.status!=="REVIEW_ONLY"||!["index","archive"].every(k=>/^[a-f0-9]{64}$/.test(p.sourceDigests?.[k])))throw Error("Source digest evidence required");
const manifest=JSON.parse(fs.readFileSync(new URL("./source-acquisition.json",import.meta.url),"utf8"));
const staged=stageScriptureReview(importFigueiredoUSFM(p.index,p.files),manifest);
staged.sourceDigests=p.sourceDigests; // supplied digest evidence, not a signature
fs.writeFileSync(output,JSON.stringify(staged,null,2)+"\n",{flag:"wx"});
console.log(JSON.stringify({summary:staged.summary,coverageHolds:staged.coverageHolds,productionApproved:false},null,2));

