import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {auditItalianVariableWitnesses} from './it-variable-preface-review.mjs';
const doc=JSON.parse(readFileSync(new URL('./it-variable-prefaces-and-canon.v1.json',import.meta.url),'utf8'));
const raw=readFileSync(process.argv[2]);
if(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')!==doc.source.blob)throw Error('Blob mismatch');
console.log(JSON.stringify(auditItalianVariableWitnesses(doc,raw.toString('utf8')),null,2));
