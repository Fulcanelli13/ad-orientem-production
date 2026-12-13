import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {startCommunityBrowserReview} from './community-browser-service.mjs';
const directory=mkdtempSync(join(tmpdir(),'ao-browser-fixtures-'));
const server=await startCommunityBrowserReview({directory});
console.log('Fictional review only: '+server.url);
console.log('This local test database is removed when the process is stopped normally.');
let closed=false;
async function stop(){if(closed)return;closed=true;try{await server.close();}finally{rmSync(directory,{recursive:true,force:true});}}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
