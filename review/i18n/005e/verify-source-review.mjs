import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {buildLedger,BLOCK_PLAN,DONOR_SHA256} from "./ordinary-block-plan.mjs";
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),"utf8"));
const normalize=t=>t.replace(/^\s*[vrsmd℣℟]\.?\s+/i,"").toLowerCase().normalize("NFD").replaceAll("æ","ae").replaceAll("œ","oe").replaceAll("j","i").replace(/[^a-z]/g,"");
const donorBytes=readFileSync(process.argv[2]);
if(createHash("sha256").update(donorBytes).digest("hex")!==DONOR_SHA256)throw Error("WRONG_DONOR");
const source=donorBytes.toString("utf8"),donor=JSON.parse(source.split("export const MASS_ORDINARY=")[1].trim().replace(/;$/,""));
const forms=["LOW","SUNG"];
const witnesses=["Ordo","Prayers","Communio"].map(n=>read("witness/es-"+n+".txt.json"));
const ledger=buildLedger(witnesses),saved=read("es-ordinary-block-review.v1.json");
const anchors=read("cue-anchor-input.json"),cueSaved=read("es-ordinary-cue-anchors.v1.json");
const la=read("witness/la-Ordo.txt.json"),es=witnesses[0];
const lines=w=>w.content.split(/\r?\n/);
let passed=0;const failures=[];const check=(name,ok)=>ok?passed++:failures.push(name);
check("96 mapped blocks",ledger.blocks.length===96);
check("reproduce block review",JSON.stringify(ledger.blocks)===JSON.stringify(saved.blocks));
for(const form of forms){
 const byBlock=new Map(donor.forms[form].map(b=>[b.id,b]));
 check(form+" block count",byBlock.size===96);
 for(const b of BLOCK_PLAN)check(form+" "+b.id,byBlock.has(b.id));
 const byCue=new Map(donor.forms[form].flatMap(b=>b.u.map(u=>[u.c,u])));
 for(const [n,eline,lline,expected] of anchors){
   const id="AO.SM.C"+String(n).padStart(4,"0"),row=cueSaved.rows.find(r=>r.id===id);
   check(form+" actual Latin anchor "+id,typeof byCue.get(id)?.la==="string"&&normalize(byCue.get(id).la)===expected);
   check(form+" raw Latin witness "+id,row?.sourceLatin.raw===lines(la)[lline-1]);
   check(form+" raw Spanish witness "+id,row?.sourceSpanish.raw===lines(es)[eline-1]);
   check(form+" classified "+id,row?.status===(normalize(lines(la)[lline-1])===expected?"LATIN_ANCHOR_MATCH":"LATIN_ANCHOR_REVIEW"));
   check(form+" not released "+id,row?.runtimeAllowed===false);
 }
}
const prefaces=read("preface-section-catalogue.v1.json"),pf={spanish:read("witness/es-Prefationes.txt.json"),latin:read("witness/la-Prefationes.txt.json")};
for(const row of prefaces.rows){check("preface held "+row.key,row.runtimeAllowed===false);for(const lang of ["spanish","latin"]){const a=row[lang];if(a){check(lang+" exact "+row.key,lines(pf[lang]).slice(a.startLine-1,a.endLine).join("\n")===a.raw);check(lang+" pin "+row.key,a.blobSha===pf[lang].blobSha);}}}
console.log(JSON.stringify({passed,total:passed+failures.length,failures},null,2));if(failures.length)process.exitCode=1;
