// No native runtime activation. Source numbering stays edition-local.
const fail=s=>{throw Error("PT_SCRIPTURE_STAGE:"+s)};
export function stageScriptureReview(corpus,manifest){
 if(manifest?.schema!=="AO_PT_FIGUEIREDO_ACQUISITION_V1"||manifest.productionApproved!==false||corpus?.schema!=="AO_PT_FIGUEIREDO_CORPUS_REVIEW_V1"||corpus.productionApproved!==false||corpus.status!=="REVIEW_ONLY"||corpus.editionId!==manifest.editionId||corpus.language!=="pt"||corpus.licence!=="CC0-1.0"||corpus.versification!=="vulgate")fail("EDITION");
 if(!Array.isArray(corpus.books)||corpus.books.length!==73||new Set(corpus.books.map(b=>b.code)).size!==73||manifest.mapping.length!==73||new Set(manifest.mapping.map(b=>b.code)).size!==73||new Set(manifest.mapping.map(b=>b.id)).size!==73)fail("CANON");
 const bridges={"1TH.4.12":"1TH.4.11","2TH.2.11":"2TH.2.10"};
 const aliases=[],holds=[],books=[];let addresses=0,textRows=0,chapters=0;
 for(const m of manifest.mapping){
 const b=corpus.books.find(b=>b.code===m.code);
 if(!b||!b.chapters||typeof b.sourceFile!=="string")fail("BOOK "+m.code);
 const keys=Object.keys(b.chapters);
 if(keys.length!==m.expectedChapters)holds.push({code:"NATIVE_CHAPTER_COUNT_DISAGREEMENT",book:m.id,expected:m.expectedChapters,observed:keys.length});
 const records=[];
 for(const [i,k] of keys.entries()){
 if(k!==String(i+1))fail("CHAPTER_SEQUENCE");
 const rows=b.chapters[k];if(!Array.isArray(rows)||!rows.length)fail("EMPTY_CHAPTER");chapters++;
 for(const [j,v] of rows.entries()){
 if(v.n!==j+1||typeof v.text!=="string"||!Number.isSafeInteger(v.sourceLine)||v.sourceLine<1)fail("VERSE_SEQUENCE");addresses++;
 const coord=m.code+"."+k+"."+v.n;
 if(Object.hasOwn(bridges,coord)){
 if(v.text!==""||v.bridgeTo!==bridges[coord]||!rows[j-1]?.text.trim())fail("BRIDGE");
 aliases.push({book:m.id,chapter:Number(k),verse:v.n,anchorVerse:v.n-1,sourceAddress:coord,sourceLine:v.sourceLine,sourceFile:b.sourceFile,kind:"PRINTED_COMBINED_VERSE",autoParallel:false});
 continue;
 }
 if(v.bridgeTo||!v.text.trim())fail("UNEXPECTED_EMPTY_OR_BRIDGE");
 const end=bridges[m.code+"."+k+"."+(v.n+1)]===coord?v.n+1:v.n;
 records.push({editionId:corpus.editionId,book:m.id,chapter:Number(k),verseStart:v.n,verseEnd:end,text:v.text,sourceFile:b.sourceFile,sourceLine:v.sourceLine,reviewed:false,sourceVersification:"vulgate",canAutoParallel:false});textRows++;
 }
 }
 books.push({id:m.id,code:m.code,sourceName:b.name,records});
 }
 if(aliases.length!==2)fail("EXPECTED_BRIDGES");
 if(addresses<30000)holds.push({code:"INSUFFICIENT_VERSE_ADDRESSES",observed:addresses});
 return {schema:"AO_PT_SCRIPTURE_STAGING_V1",status:"REVIEW_ONLY",productionApproved:false,canRenderAsReading:false,canAutoParallel:false,editionId:corpus.editionId,sourceEdition:corpus.sourceEdition,summary:{books:books.length,chapters,addresses,textRows,bridges:aliases.length},books,aliases,coverageHolds:holds,releaseHolds:manifest.releaseHolds};
}
export function readReviewAddress(staged,{book,chapter,verse}){
 if(staged?.schema!=="AO_PT_SCRIPTURE_STAGING_V1"||staged.productionApproved!==false||!Number.isSafeInteger(chapter)||chapter<1||!Number.isSafeInteger(verse)||verse<1)return null;
 const hit=staged.books.find(b=>b.id===book)?.records.find(r=>r.chapter===chapter&&r.verseStart<=verse&&r.verseEnd>=verse);
 if(!hit)return null;
 return Object.freeze({requested:{book,chapter,verse},sourceSpan:{verseStart:hit.verseStart,verseEnd:hit.verseEnd},text:hit.text,kind:hit.verseStart!==hit.verseEnd?"PRINTED_COMBINED_VERSE":"EXACT_EDITION_ADDRESS",reviewed:false,canRenderAsReading:false,canAutoParallel:false});
}
