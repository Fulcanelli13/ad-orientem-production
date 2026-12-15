import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import crypto from 'node:crypto'; import path from 'node:path';
const root=process.argv[2],read=p=>fs.readFileSync(path.join(root,p)),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=read('index.html').toString(),bundle=read('assets/ao-i18n-shell-review.js'),worker=read('offline-worker.js').toString();
let n=0;const check=(v,m)=>{assert.ok(v,m);n++};
const ctx={self:{},URLSearchParams};vm.createContext(ctx);vm.runInContext(bundle.toString(),ctx);const a=ctx.self.AOI18nShell;
const labels=a.polishShell('?ao-i18n-preview=pl');check(Object.keys(labels).length===21);check(labels.today==='Dzisiaj');check(labels.h==='Ustawienia');check(Object.isFrozen(labels));
for(const q of ['', '?ao-i18n-preview=es','?ao-i18n-preview=PL','?ao-i18n-preview=de','?ao-i18n-preview=pl%20'])check(a.polishShell(q)===null);
check(a.shellPreview('?ao-i18n-preview=es').today==='Hoy');check(a.shellPreview('?ao-i18n-preview=pl')===null);
for(const l of ['en','fr','pl','es','bad',null]){check(a.legacyLanguage(l)===(l==='fr'?'fr':'en'));for(const r of ['today','pray','formation','atlas','massdoor','bad']){const v=a.moduleLanguage(r,l,{today:1,pray:1,formation:1,atlas:1,massdoor:1});check(v.renderedLanguage===(l==='fr'?'fr':'en'));check(v.route===(r==='bad'?'today':r));}}
const sri='sha256-'+crypto.createHash('sha256').update(bundle).digest('base64');check(html.includes('integrity="'+sri+'"'));
const inventory=worker.match(/^const FILES=(\[.*\]);$/m)[1];check(worker.includes('const VERSION="'+hash(Buffer.from(inventory))+'";'));
const rows=JSON.parse(inventory);for(const row of rows){const data=read(row.path);check(data.length===row.bytes,row.path+' length');check(hash(data)===row.sha256,row.path+' hash');}
for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(match[1].trim()){new vm.Script(match[1]);check(true);}}
console.log(JSON.stringify({assertions:n,inventory:rows.length,failures:0}));
