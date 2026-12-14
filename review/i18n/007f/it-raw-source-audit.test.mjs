import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {auditRawItalianProperWitnesses} from './it-raw-source-audit.mjs';
const doc=JSON.parse(readFileSync(resolve(process.argv[2]),'utf8'));
// Current and archive trees must be supplied separately at their exact pinned revisions.
const raw=Object.fromEntries(Object.entries(doc.sourcePins).map(([name,p])=>{const root=resolve(p.ref?process.argv[4]:process.argv[3]);const b=readFileSync(resolve(root,p.path));if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==p.sha)throw Error('Source pin mismatch '+name);return[name,b.toString('utf8')]}));
console.log(JSON.stringify(auditRawItalianProperWitnesses(doc,raw),null,2));
