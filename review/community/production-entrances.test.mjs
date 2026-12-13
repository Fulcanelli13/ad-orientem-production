import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {productionEntrance,PRODUCTION_SHELL_PIN} from './production-entrances.mjs';
import {createProductionShellPreview} from './production-shell-preview.mjs';
let checks=0;const check=(n,v)=>{assert.ok(v,n);checks++;console.log('PASS',n);};
const shell=createProductionShellPreview();
check('actual current production shell matches six exact Git blobs',shell.verified);
for(const [section,route] of [['atlas','atlas'],['calendar','calendar'],['mass','mass'],['prayer','pray']]){
 const r=productionEntrance(section,shell.verified);
 check(section+' maps only to owner entrance',r.ok&&r.route===route&&r.href==='/owner-shell/#'+route&&r.status==='ENTRANCE_ONLY'&&!r.readerLaunchAllowed&&!r.publishable);
}
check('Schola route held',!productionEntrance('schola',true).ok);
check('Community route held',!productionEntrance('participation',true).ok);
check('unverified shell holds every route',!productionEntrance('prayer',false).ok);
check('arbitrary route denied',!productionEntrance('https://example.invalid',true).ok);
check('prototype key denied',!productionEntrance('__proto__',true).ok);
check('shell HTML exactly preserved',shell.asset('/owner-shell/').body.equals(readFileSync(new URL('../../site/index.html',import.meta.url))));
check('traversal and encoded paths denied',!shell.asset('/owner-shell/assets/../../app.js')&&!shell.asset('/owner-shell/assets/%2e%2e/app.js'));
check('unpublished files and arbitrary scripts denied',!shell.asset('/owner-shell/README.md')&&!shell.asset('/owner-shell/assets/other.js'));
const temp=mkdtempSync(join(tmpdir(),'ao-shell-pin-'));
try{
 for(const name of Object.keys(PRODUCTION_SHELL_PIN.files)){const dest=join(temp,name);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,readFileSync(new URL('../../site/'+name,import.meta.url)));}
 writeFileSync(join(temp,'app.js'),'/* unapproved change */');
 const drift=createProductionShellPreview(temp);
 check('owner source drift holds entire preview',!drift.verified&&!drift.asset('/owner-shell/')&&!productionEntrance('atlas',drift.verified).ok);
}finally{rmSync(temp,{recursive:true,force:true});}
console.log(checks+' production entrance checks passed');
