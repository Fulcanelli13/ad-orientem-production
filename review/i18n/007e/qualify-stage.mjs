export function qualifyStage(importUSFM,stage,read,manifest){
 let checks=0,rejections=0;const assert=(x,s)=>{if(!x)throw Error(s);checks++};
 const index={id:manifest.editionId,language:"pt",licence:"CC0-1.0",canon:"catholic-73",versification:"vulgate",printed_edition:{testOnly:true},books:manifest.mapping.map(m=>({code:m.code,name:m.code,chapters:m.expectedChapters,chapter_numbers:Array.from({length:m.expectedChapters},(_,i)=>String(i+1))}))};
 const files=index.books.map(b=>{const a=["\\id "+b.code,"\\h "+b.code];for(const k of b.chapter_numbers){const c=Number(k);a.push("\\c "+c);const n=b.code==="ISA"&&c===45?26:b.code==="1TH"&&c===4?12:b.code==="2TH"&&c===2?11:27;for(let i=1;i<=n;i++){const blank=b.code==="1TH"&&c===4&&i===12||b.code==="2TH"&&c===2&&i===11;a.push("\\v "+i+(blank?"":" SYNTHETIC "+b.code+"."+c+"."+i));}}return {name:b.code+".usfm",raw:a.join("\n")+"\n"};});
 const corpus=importUSFM(index,files),before=JSON.stringify(corpus),out=stage(corpus,manifest);
 assert(out.summary.books===73,"canon");assert(out.summary.chapters===manifest.expectedNativeChapterCount,"chapters");assert(out.summary.addresses===out.summary.textRows+2,"bridges");assert(out.coverageHolds.length===0,"synthetic coverage");assert(!out.productionApproved&&!out.canRenderAsReading&&!out.canAutoParallel,"hold");
 for(const m of manifest.mapping){const b=out.books.find(b=>b.id===m.id);assert(b.code===m.code,"mapping");assert(new Set(b.records.map(r=>r.chapter)).size===m.expectedChapters,"chapter count");assert(b.records.every(r=>r.reviewed===false&&r.canAutoParallel===false),"no activation");const hit=read(out,{book:m.id,chapter:1,verse:1});assert(hit?.text==="SYNTHETIC "+m.code+".1.1","source address");}
 for(const [book,chapter,first,last] of [["1Thessalonians",4,11,12],["2Thessalonians",2,10,11]]){const a=read(out,{book,chapter,verse:first}),b=read(out,{book,chapter,verse:last});assert(a.text===b.text&&b.sourceSpan.verseStart===first&&b.sourceSpan.verseEnd===last,"span");assert(b.kind==="PRINTED_COMBINED_VERSE"&&!b.canRenderAsReading,"no fake split");}
 assert(read(out,{book:"John",chapter:1,verse:1000})===null,"missing address");assert(read(out,{book:"GEN",chapter:1,verse:1})===null,"no guessed alias");
 const reject=(c,m=manifest)=>{let ok=false;try{stage(c,m)}catch(e){ok=String(e).includes("PT_SCRIPTURE_STAGE:")}assert(ok,"negative");rejections++};
 reject({...corpus,productionApproved:true});reject({...corpus,editionId:"other"});reject({...corpus,books:corpus.books.slice(1)});reject({...corpus,books:[corpus.books[0],...corpus.books.slice(0,-1)]});reject(corpus,{...manifest,productionApproved:true});
 const broken={...corpus,books:corpus.books.map(b=>b.code==="1TH"?{...b,chapters:{...b.chapters,4:b.chapters[4].map(v=>v.n===12?{...v,text:"invented"}:v)}}:b)};
 reject(broken);
 const shorter={...corpus,books:corpus.books.map(b=>b.code==="GEN"?{...b,chapters:Object.fromEntries(Object.entries(b.chapters).slice(0,-1))}:b)};
 assert(stage(shorter,manifest).coverageHolds.some(x=>x.code==="NATIVE_CHAPTER_COUNT_DISAGREEMENT"),"chapter mismatch hold");
 assert(JSON.stringify(corpus)===before,"unchanged source");
 return {assertionsPassed:checks,assertionsFailed:0,expectedRejections:rejections,syntheticSummary:out.summary,actualImportedBooks:0,actualImportedVerses:0,fixture:"SYNTHETIC_NOT_SCRIPTURE"};
}
