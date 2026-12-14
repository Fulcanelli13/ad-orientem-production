import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {buildReview,DONOR_PIN} from "./advent-iv-compose.mjs";
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),"utf8"));
const raw=readFileSync(process.argv[2]);if(createHash("sha256").update(raw).digest("hex")!==DONOR_PIN)throw Error("WRONG_PROPER_DONOR");
const donor=JSON.parse(raw),norm=t=>t.replace(/^\s*[℣℟]\.\s*/gm,"").toLowerCase().normalize("NFD").replaceAll("æ","ae").replaceAll("œ","oe").replaceAll("j","i").replace(/[^a-z0-9]/g,"");
const e=read("../005e2/es-advent-christmas-proper-witnesses.json").rows.find(x=>x.path==="Tempora/Adv4-0.txt"),l=read("la-advent-iv-witnesses.json").rows;
const input={esSunday:e,laSunday:l.find(x=>x.path===e.path),laEmber:l.find(x=>x.path==="Tempora/Adv3-6.txt"),esPrayers:read("../005e/witness/es-Prayers.txt.json"),laPrayers:l.find(x=>x.path==="Ordo/Prayers.txt"),esPrefaces:read("../005e/witness/es-Prefationes.txt.json")};
const d=buildReview(input),saved=read("advent-iv-proper-review.json"),contract=read("donor-paragraph-contract.json");
let passed=0;const failed=[];const check=(n,v)=>v?passed++:failed.push(n);
const rows=[];
for(const [slot,s] of Object.entries(donor.slots)){
 if(!s.paras.LOW){check(slot+" not applicable",s.status.en==="NOT_APPLICABLE"&&d.notApplicable.includes(slot));continue;}
 check(slot+" equal form counts",s.paras.LOW.length===s.paras.SUNG.length);
 for(let i=0;i<s.paras.LOW.length;i++){const a=s.paras.LOW[i],b=s.paras.SUNG[i];check(a.id+" identical canonical text and identity",a.id===b.id&&a.la===b.la&&a.kind===b.kind);rows.push([slot,a.id,a.kind,a.speaker,b.speaker,norm(a.la)]);}
}
check("exact extracted donor contract",JSON.stringify(rows)===JSON.stringify(contract));
check("canonical identity metadata",donor.date===d.date&&donor.sourcePath===d.path&&donor.formulary.index===d.formularyIndex&&donor.rank==="I class"&&donor.color==="Violet"&&donor.riteProfile==="ordinary_mass");
check("no Gloria, Credo present, no commemorations",!donor.showGloria&&donor.showCredo&&donor.commemorations.length===0);
check("preface remains conflict",donor.preface.status==="SOURCE_CONFLICT"&&donor.preface.expected==="TRINITATE"&&donor.preface.actual==="COMMUNIS");
for(const [i,row] of d.slots.entries()){
 const s=saved.slots[i],{donor:binding,...rest}=s;
 check(row.id+" exact saved composition",JSON.stringify(rest)===JSON.stringify(row));
 check(row.id+" held",!row.runtimeAllowed);
 check(row.id+" exact Latin comparison",row.latin.length?norm(row.latin.map(x=>x.text).join("\n"))===contract[i][5]:row.status.startsWith("HELD_"));
}
const rawOrd=readFileSync(process.argv[3]);
check("exact ordinary donor",createHash("sha256").update(rawOrd).digest("hex")==="176b7e447e4a4643a303a2c8d0204f90ee141d43c7f00bf5cc975700011a0058");
const ord=JSON.parse(rawOrd.toString("utf8").split("export const MASS_ORDINARY=")[1].trim().replace(/;$/,""));
for(const form of ["LOW","SUNG"]){const b=ord.forms[form].find(x=>x.id==="AO.SM.B041"),secret=d.slots.find(x=>x.slot==="SECRET_SET");check(form+" separate Secret conclusion identities",b.u.map(x=>x.c).join(",")==="AO.SM.C0135,AO.SM.C0136");check(form+" source conclusion matches ordinary",b.u.every((x,i)=>norm(x.la)===norm(secret.publicConclusion.latin[i].text)));}
console.log(JSON.stringify({passed,total:passed+failed.length,failed},null,2));if(failed.length)process.exitCode=1;
