// Synthetic format fixtures only — not biblical text or edition coverage.
import {CATHOLIC_BOOKS,validateFigueiredoIndex,importFigueiredoUSFM} from "./pt-figueiredo-intake.mjs";
export function qualifyFigueiredoIntake(){
 let passed=0;const failures=[];
 const check=(v,k)=>v?passed++:failures.push(k);
 const reject=(fn,k)=>{try{fn();check(false,k)}catch{check(true,k)}};
 const counts={EST:16,DAN:14,ISA:45,"1TH":4,"2TH":2};
 const index={id:"pt-figueiredo-1791",language:"pt",licence:"CC0-1.0",canon:"catholic-73",versification:"vulgate",printed_edition:{testOnly:true},books:CATHOLIC_BOOKS.map(code=>({code,name:code,chapters:counts[code]??1,chapter_numbers:Array.from({length:counts[code]??1},(_,i)=>String(i+1))}))};
 const files=index.books.map(b=>{
  const lines=["\\id "+b.code,"\\h "+b.name];
  for(const c of b.chapter_numbers.map(Number)){
   lines.push("\\c "+c);
   const verses=b.code==="ISA"&&c===45?26:b.code==="1TH"&&c===4?12:b.code==="2TH"&&c===2?11:1;
   for(let n=1;n<=verses;n++){
    const blank=b.code==="1TH"&&c===4&&n===12||b.code==="2TH"&&c===2&&n===11;
    lines.push("\\v "+n+(blank?"":" TESTE SINTÉTICO "+b.code+"."+c+"."+n));
   }
  }
  return {name:b.code+".usfm",raw:lines.join("\n")+"\n"};
 });
 const clone=x=>JSON.parse(JSON.stringify(x)),run=(i=index,f=files)=>importFigueiredoUSFM(i,f);
 const out=run();check(CATHOLIC_BOOKS.length===73&&new Set(CATHOLIC_BOOKS).size===73,"73 book IDs");check(validateFigueiredoIndex(index).size===73,"index coverage");check(out.productionApproved===false&&out.status==="REVIEW_ONLY","review hold");
 check(out.books.length===73&&out.summary.bridges===2,"canon and bridge counts");
 for(const b of out.books){check(b.code===index.books.find(x=>x.code===b.code).code,"book identity");check(Object.keys(b.chapters).length===counts[b.code]||!counts[b.code]&&Object.keys(b.chapters).length===1,"chapter coverage");}
 const th=out.books.find(b=>b.code==="1TH").chapters["4"],th2=out.books.find(b=>b.code==="2TH").chapters["2"];
 check(th.at(-1).bridgeTo==="1TH.4.11"&&th.at(-1).text==="","1TH blank bridge preserved");
 check(th2.at(-1).bridgeTo==="2TH.2.10"&&th2.at(-1).text==="","2TH blank bridge preserved");
 const explicit=clone(files),e=explicit.find(b=>b.name==="1TH.usfm");e.raw=e.raw.replace(/\\v 11 (TESTE SINTÉTICO 1TH\.4\.11)\n\\v 12\n/,"\\v 11-12 $1\n");
 check(run(index,explicit).books.find(b=>b.code==="1TH").chapters["4"].at(-1).bridgeTo==="1TH.4.11","known range bridge");
 for(const [key,value] of [["id","other"],["language","es"],["licence","unknown"],["canon","protestant-66"],["versification","hebrew"]])reject(()=>run({...index,[key]:value}),"metadata "+key);
 reject(()=>run({...index,books:index.books.slice(0,66)}),"66-book metadata");
 reject(()=>run(index,files.slice(1)),"missing file");
 const duplicate=clone(files);duplicate[1]=duplicate[0];reject(()=>run(index,duplicate),"duplicate book");
 const unknown=clone(files);unknown[0].raw=unknown[0].raw.replace("\\id GEN","\\id XXX");reject(()=>run(index,unknown),"unknown book");
 const badPath=clone(files);badPath[0].name="../GEN.usfm";reject(()=>run(index,badPath),"unsafe name");
 const blank=clone(files);blank[0].raw=blank[0].raw.replace(/\\v 1 .*/,"\\v 1");reject(()=>run(index,blank),"unexpected blank");
 const marker=clone(files);marker[0].raw+="\\f unknown\n";reject(()=>run(index,marker),"unknown marker");
 const gap=clone(files);gap[0].raw=gap[0].raw.replace("\\v 1 ","\\v 2 ");reject(()=>run(index,gap),"verse gap");
 const range=clone(files);range[0].raw=range[0].raw.replace("\\v 1 ","\\v 1-2 ");reject(()=>run(index,range),"unknown range");
 const isa=clone(files);isa.find(b=>b.name==="ISA.usfm").raw+="\\v 27 TESTE\n";reject(()=>run(index,isa),"ISA45 wrong edition");
 const est=clone(index);est.books.find(b=>b.code==="EST").chapter_numbers.pop();est.books.find(b=>b.code==="EST").chapters--;reject(()=>run(est),"Esther additions missing");
 const changed=clone(files);changed.find(b=>b.name==="1TH.usfm").raw=changed.find(b=>b.name==="1TH.usfm").raw.replace("\\v 12\n","\\v 12 TEXTO NÃO AUTENTICADO\n");reject(()=>run(index,changed),"bridge replaced");
 const mismatch=clone(files);mismatch[0].raw+="\\c 2\n\\v 1 TESTE\n";reject(()=>run(index,mismatch),"unexpected chapter");
 return {passed,total:passed+failures.length,failures,fixture:"SYNTHETIC_ONLY_NO_ACTUAL_BIBLE_BYTES"};
}
