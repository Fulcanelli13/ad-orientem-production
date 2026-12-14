import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {reviewArchiveSection,auditDateOwnerRegister} from './it-owner-witness-review.mjs';
const local=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const archive=local('./it-archival-common-witnesses.v1.json'),dates=local('./it-date-owner-review.v1.json'),cumulative=local('./it-proper-cumulative.v3.json');
const raw=Object.fromEntries(Object.entries(archive.source.pins).map(([name,sha])=>{const path='obsolete/missa/Latin/Commune/'+name,b=readFileSync(resolve(process.argv[2],path));if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sha)throw Error('Pin '+path);return[path,b.toString('utf8')]}));
let checks=0;const check=x=>{if(!x)throw Error('assertion '+checks);checks++};const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ctx={preview:true,archivalWitnessPreview:true,language:'it',production:false,canonicalBlob:archive.canonicalBlob};
for(const f of [archive.marian,...archive.commemorationCommons])for(const s of f.sections){
 for(const w of [s.source,s.redirect].filter(Boolean)){const lines=raw[w.path].split(/\r?\n/);check(lines[w.startLine-1].trim()==='['+w.key+']');check(eq(lines.slice(w.startLine,w.endLine).filter(x=>x.trim()),w.lines));}
 if(s.redirect)check(s.source.lines.some(x=>x==='@'+s.redirect.path.replace('obsolete/missa/Latin/','').replace('.txt','')));
 const w=s.redirect??s.source,req={candidateIdentity:f.candidateIdentity,key:s.key,sourceBlob:s.source.blob,sourcePath:s.source.path,sourceRef:s.source.ref,sourceLines:s.source.lines,resolvedBlob:w.blob,resolvedPath:w.path,resolvedRef:w.ref,resolvedLines:w.lines};
 const out=reviewArchiveSection(archive,req,ctx);check(out?.readerLaunchAllowed===false);check(eq(out.it,s.it));check(out.status==='ARCHIVAL_WITNESS_ONLY');
 for(const delta of [{candidateIdentity:'wrong'},{key:'wrong'},{sourceBlob:'wrong'},{sourcePath:'wrong'},{sourceRef:'wrong'},{sourceLines:[]},{resolvedBlob:'wrong'},{resolvedPath:'wrong'},{resolvedRef:'wrong'},{resolvedLines:[]}])check(reviewArchiveSection(archive,{...req,...delta},ctx)===null);
 for(const delta of [{preview:false},{archivalWitnessPreview:false},{language:'en'},{production:true},{canonicalBlob:'wrong'}])check(reviewArchiveSection(archive,req,{...ctx,...delta})===null);
}
const summary=auditDateOwnerRegister(dates,cumulative);check(summary.dateCount===32);check(summary.metadataWitnesses===6);check(summary.readerLaunchAllowed===false);
const rejects=fn=>{let ok=false;try{fn()}catch{ok=true}check(ok)};
rejects(()=>auditDateOwnerRegister({...dates,readerLaunchAllowed:true},cumulative));
rejects(()=>auditDateOwnerRegister({...dates,records:dates.records.slice(1)},cumulative));
rejects(()=>auditDateOwnerRegister({...dates,records:[{...dates.records[0],primary:['wrong']},...dates.records.slice(1)]},cumulative));
rejects(()=>auditDateOwnerRegister({...dates,evidence:[{...dates.evidence[0],scope:'FULL_INHERITANCE'},...dates.evidence.slice(1)]},cumulative));
console.log(JSON.stringify({checks,summary},null,2));