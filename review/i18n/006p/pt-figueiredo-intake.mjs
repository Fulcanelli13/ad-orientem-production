// AO-I18N-006P — Figueiredo intake, based on documented Emendatio API and minimal USFM.
export const CATHOLIC_BOOKS=Object.freeze("GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH TOB JDT EST JOB PSA PRO ECC SNG WIS SIR ISA JER LAM BAR EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL 1MA 2MA MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" "));
const CANON=new Set(CATHOLIC_BOOKS);
const BRIDGES=Object.freeze({"1TH.4.12":"1TH.4.11","2TH.2.11":"2TH.2.10"});
const exactInt=x=>typeof x==="number"&&Number.isSafeInteger(x)&&x>0;
const text=x=>typeof x==="string";
const number=x=>typeof x==="string"&&/^[1-9]\d*$/.test(x)?Number(x):x;
const safe=x=>exactInt(number(x));
export function validateFigueiredoIndex(index){
 if(index?.id!=="pt-figueiredo-1791"||index.language!=="pt"||index.licence!=="CC0-1.0"||index.canon!=="catholic-73"||index.versification!=="vulgate"||!Array.isArray(index.books))throw Error("INVALID_EDITION_METADATA");
 const books=new Map();
 for(const b of index.books){
  if(!CANON.has(b.code)||books.has(b.code)||!text(b.name)||!b.name.trim()||!Array.isArray(b.chapter_numbers)||!exactInt(b.chapters))throw Error("INVALID_BOOK_INDEX");
  const ch=b.chapter_numbers.map(number);
  if(ch.some(n=>!exactInt(n))||new Set(ch).size!==ch.length||ch.length!==b.chapters||ch.some((n,i)=>n!==i+1))throw Error("CHAPTER_INDEX_GAP_OR_ORDER");
  books.set(b.code,{code:b.code,name:b.name,chapters:ch});
 }
 if(books.size!==73||CATHOLIC_BOOKS.some(code=>!books.has(code)))throw Error("INCOMPLETE_CATHOLIC_CANON");
 // Printed Vulgate additions must be part of Esther and Daniel, not silently lost.
 if(books.get("EST").chapters.length<16||books.get("DAN").chapters.length<14)throw Error("VULGATE_ADDITIONS_NOT_ESTABLISHED");
 return books;
}
function parseBook(raw){
 if(!text(raw)||raw.length>3_000_000)throw Error("INVALID_USFM");
 const lines=raw.replace(/^\uFEFF/,"").split(/\r?\n/);
 let code=null,heading=null,chapter=null;
 const chapters=new Map();
 for(const [i,line] of lines.entries()){
  if(!line.trim())continue;
  const m=line.match(/^\\(id|h|c|v)(?:[ \t]+(.*))?$/u);
  if(!m)throw Error("UNSUPPORTED_USFM_MARKER_OR_CONTINUATION:"+(i+1));
  const [,marker,arg=""]=m;
  if(marker==="id"){
   if(code||chapter!==null)throw Error("DUPLICATE_BOOK_ID");
   code=arg.trim().split(/\s+/)[0];if(!CANON.has(code))throw Error("UNEXPECTED_BOOK:"+code);
  }else if(marker==="h"){
   if(!code||heading!==null||chapter!==null||!arg.trim())throw Error("INVALID_HEADING");
   heading=arg;
  }else if(marker==="c"){
   if(!code||!safe(arg.trim()))throw Error("INVALID_CHAPTER");
   chapter=Number(arg.trim());if(chapters.has(chapter))throw Error("DUPLICATE_CHAPTER");chapters.set(chapter,[]);
  }else{
   if(!code||chapter===null)throw Error("VERSE_BEFORE_CHAPTER");
   const v=arg.match(/^([1-9]\d*)(?:-([1-9]\d*))?(?:[ \t](.*))?$/u);
   if(!v)throw Error("UNSUPPORTED_VERSE_ADDRESS");
   const n=Number(v[1]),end=v[2]?Number(v[2]):null,body=v[3]??"";
   if(!exactInt(n)||end!==null&&!exactInt(end)||/[\\\u0000-\u001f]/u.test(body))throw Error("VERSE_MARKUP_OR_CONTROL");
   const list=chapters.get(chapter),id=code+"."+chapter+"."+n;
   if(n!==(list.at(-1)?.n??0)+1)throw Error("NONCONTIGUOUS_VERSE:"+id);
   if(end!==null){
    const alias=code+"."+chapter+"."+end;
    if(end!==n+1||BRIDGES[alias]!==id||!body.trim())throw Error("UNKNOWN_BRIDGE:"+id);
    list.push({n,text:body,sourceLine:i+1,printedRange:n+"-"+end});
    list.push({n:end,text:"",sourceLine:i+1,bridgeTo:id,printedRange:n+"-"+end});
   }else if(!body.trim()){
    const anchor=BRIDGES[id];if(!anchor||!list.at(-1)?.text.trim()||anchor!==code+"."+chapter+"."+(n-1))throw Error("UNEXPECTED_BLANK_VERSE:"+id);
    list.push({n,text:"",sourceLine:i+1,bridgeTo:anchor});
   }else list.push({n,text:body,sourceLine:i+1});
  }
 }
 if(!code||heading===null||!chapters.size||[...chapters.values()].some(v=>!v.length))throw Error("INCOMPLETE_BOOK");
 return {code,heading,chapters};
}
export function importFigueiredoUSFM(index,files){
 const expected=validateFigueiredoIndex(index);
 if(!Array.isArray(files)||files.length!==73)throw Error("EXPECTED_73_USFM_FILES");
 const byBook=new Map();
 for(const file of files){
  if(!text(file?.name)||!text(file.raw)||!/\.usfm$/i.test(file.name)||file.name.includes("..")||file.name.startsWith("/")||file.name.includes("\\"))throw Error("INVALID_ARCHIVE_ENTRY");
  const b=parseBook(file.raw);
  if(byBook.has(b.code))throw Error("DUPLICATE_BOOK");
  const meta=expected.get(b.code),actual=[...b.chapters.keys()];
  if(JSON.stringify(actual)!==JSON.stringify(meta.chapters))throw Error("CHAPTER_COVERAGE_MISMATCH:"+b.code);
  byBook.set(b.code,{code:b.code,name:meta.name,sourceHeading:b.heading,sourceFile:file.name,chapters:Object.fromEntries([...b.chapters].map(([k,v])=>[String(k),v]))});
 }
 if(byBook.size!==73||CATHOLIC_BOOKS.some(code=>!byBook.has(code)))throw Error("INCOMPLETE_CANON");
 if(byBook.get("ISA").chapters["45"]?.length!==26)throw Error("ISA_45_EDITION_MISMATCH");
 for(const [id,anchor] of Object.entries(BRIDGES)){
  const [book,c,n]=id.split("."),v=byBook.get(book).chapters[c]?.find(v=>v.n===Number(n));
  if(v?.bridgeTo!==anchor||v.text!=="")throw Error("EXPECTED_PRINTED_BRIDGE_MISSING:"+id);
 }
 const books=CATHOLIC_BOOKS.map(code=>byBook.get(code));
 return {schema:"AO_PT_FIGUEIREDO_CORPUS_REVIEW_V1",productionApproved:false,status:"REVIEW_ONLY",editionId:index.id,language:"pt",licence:index.licence,versification:index.versification,sourceEdition:index.printed_edition??null,sourceVersion:index.version??null,sourceDate:index.date_modified??null,summary:{books:books.length,chapters:books.reduce((n,b)=>n+Object.keys(b.chapters).length,0),verseAddresses:books.reduce((n,b)=>n+Object.values(b.chapters).reduce((m,v)=>m+v.length,0),0),bridges:2},books,releaseHolds:["AUTHENTIC_ARCHIVE_CHECKSUM_AND_INDEX_VERIFICATION","INDEPENDENT_VERSE_COUNT_AND_EDITION_CHECK","CANONICAL_AO_REFERENCE_MAPPING","EDITORIAL_REVIEW"]};
}
