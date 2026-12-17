import {readFileSync} from 'node:fs';
import {selectCanonReview} from './canon-review.mjs';
const S={date:''};
// Retained native date-selection functions, reader blob 8ad1095cb34c01d812e699f1e714244dbc698c4e
function easterOf(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);return Date.UTC(y,Math.floor((h+l-7*m+114)/31)-1,(h+l-7*m+114)%31+1)}
function canonWindow(){
  const d=S.date||"";if(!d)return null;const md=d.slice(5),t=Date.parse(d+"T00:00:00Z"),off=Math.round((t-easterOf(+d.slice(0,4)))/864e5);
  if(md>="12-25"||md==="01-01")return {k:"nat",hanc:false};
  if(md==="01-06")return {k:"epi",hanc:false};
  if(off>=-1&&off<=6)return {k:"pasc",hanc:true};
  if(off===39)return {k:"asc",hanc:false};
  if(off>=48&&off<=55)return {k:"pent",hanc:true};
  return null;
}

function qualify(ledger,nativeWindow,S){let checks=0;const a=(v,m)=>{if(!v)throw Error(m);checks++};const fixtures={};for(let y=2024;y<=2030;y++){for(let d=Date.UTC(y,0,1);d<Date.UTC(y+1,0,1);d+=86400000){S.date=new Date(d).toISOString().slice(0,10);const w=nativeWindow.canonWindow(),key=w?.k??"common";fixtures[key]??={date:S.date,window:w};a(!w||w.hanc===["pasc","pent"].includes(key),"native insertion window")}}
const contexts=[];for(const [k,{date,window}] of Object.entries(fixtures))for(const form of ["LOW","SUNG"]){const v=ledger.variants.find(x=>x.k===k),h=ledger.hanc;const q={window,form,contextualLatin:{communicantes:v.nativeLA,continuation:ledger.continuation.la,hanc:window?.hanc?h.baseLA.replace("famíliæ tuæ, ","famíliæ tuæ, "+h.insertLA+" "):h.baseLA,hancEnd:h.endLA}};const result=selectCanonReview(ledger,q);a(result.groups.length===4,"ordinary spans");a(result.groups.filter(x=>/san José/i.test(x.es)).length===1,"Joseph once");a(result.groups.every(x=>!/\b(?:Communicating|We pray|which we make)\b/i.test(x.es)&&!x.runtimeAllowed),"language and gate");a(result.groups[2].es.includes("regenerar")===!!window?.hanc,"insert match");a(!result.groups[0].es.includes("("),"day variant no embedded rubric");for(const bad of [{...q,mode:"LIVE"},{...q,form:"SOLEMN"},{...q,contextualLatin:{...q.contextualLatin,hanc:"wrong"}},{...q,contextualLatin:{...q.contextualLatin,communicantes:"wrong"}}]){let rejected=false;try{selectCanonReview(ledger,bad)}catch(e){rejected=true}a(rejected,"bad context")}contexts.push({date,k,form});}
for(const form of ["LOW","SUNG"]){const q={window:null,rite:"HOLY_THURSDAY",form,sourcePath:"Tempora/Quad6-4r",contextualLatin:Object.fromEntries(ledger.holyThursday.map(x=>[x.id,x.la]))};const r=selectCanonReview(ledger,q);a(r.groups.length===4,"HT replacements");a(r.groups.find(x=>x.id.endsWith("0168")).es.includes("hoy"),"HT today");let reject=false;try{selectCanonReview(ledger,{...q,sourcePath:"Tempora/Pent24-0"})}catch(e){reject=true}a(reject,"HT guard");contexts.push({form,k:"holyThursday",date:"2027-03-25"});}
for(const g of ledger.consecrations)for(const f of g.comparisons){a(f.formulaMatch,"formula");a(!g.runtimeAllowed,"hold")}
return {checks,contexts,calendarDays:2557}}
console.log(JSON.stringify(qualify(JSON.parse(readFileSync(new URL('./conditional-canon.json',import.meta.url),'utf8')),{easterOf,canonWindow},S),null,2));
