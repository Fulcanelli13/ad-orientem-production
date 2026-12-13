import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {startCommunityBrowserReview} from './community-browser-service.mjs';
const dir=mkdtempSync(join(tmpdir(),'ao-browser-qa-'));
let server,chrome,ws,checks=0;
const check=(n,v)=>{assert.ok(v,n);checks++;console.log('PASS',n);};
async function until(fn,label,ms=10000){
 const end=Date.now()+ms;
 while(Date.now()<end){try{const x=await fn();if(x)return x;}catch{}await delay(80);}
 throw Error('Timed out: '+label);
}
const command=process.env.CHROME_BIN||['google-chrome','google-chrome-stable','chromium','chromium-browser'].map(n=>spawnSync('which',[n],{encoding:'utf8'})).find(x=>x.status===0)?.stdout.trim();
try{
 if(!command)throw Error('Chrome/Chromium unavailable; browser gate cannot pass');
 server=await startCommunityBrowserReview({directory:dir});
 const profile=join(dir,'chrome-profile');
 chrome=spawn(command,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 const port=await until(()=>{const p=join(profile,'DevToolsActivePort');return existsSync(p)&&readFileSync(p,'utf8').split('\n')[0];},'Chrome debugging port',15000);
 const target=await until(async()=>{const r=await fetch('http://127.0.0.1:'+port+'/json/list');return (await r.json()).find(x=>x.type==='page')?.webSocketDebuggerUrl;},'Chrome page');
 ws=new WebSocket(target);
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
 let seq=0;const pending=new Map(),exceptions=[];
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.text);});
 function cdp(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
 await cdp('Runtime.enable');await cdp('Page.enable');
 async function evaluate(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;}
 const ready=()=>until(()=>evaluate("['Local review service connected.','Service local de consultation connecté.'].includes(document.querySelector('#transport-status')?.textContent) && document.querySelector('#app')?.getAttribute('aria-busy')==='false'"),'remote interface connected');
 async function click(action,value){
  const ok=await evaluate("(()=>{const x=[...document.querySelectorAll('button[data-action]')].find(b=>b.dataset.action==="+JSON.stringify(action)+"&&b.dataset.value==="+JSON.stringify(value)+");if(!x||x.disabled)return false;x.click();return true;})()");
  assert.ok(ok,'missing enabled control '+action+':'+value);await ready();
 }
 async function consent(){await evaluate("document.querySelector('input[data-action=consent]').click()");await ready();}
 const body=()=>evaluate('document.body.innerText');
 await cdp('Page.navigate',{url:server.url});await ready();
 check('actual Chrome renders remote Atlas', (await body()).includes('Places and ministries'));
 check('retained site titles visible', (await body()).includes('Baltimore')&&(await body()).includes('Umuaka'));
 const site=await evaluate("document.querySelector('button[data-action=site]').dataset.value");
 await click('site',site);
 check('site evidence remains held locally',(await body()).includes('Local community identity is unresolved'));
 for(const width of [320,390,1280]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height:width===1280?900:844,deviceScaleFactor:1,mobile:width!==1280});
  for(const tab of ['atlas','calendar','mass','schola','prayer','participation']){
   await click('tab',tab);
   check(width+'px '+tab+' fits horizontal viewport',await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1 && window.innerWidth==='+width));
  }
 }
 await click('language','fr');
 check('French browser document and masthead',await evaluate("document.documentElement.lang==='fr'&&document.querySelector('.masthead h1').textContent==='Vie communautaire'"));
 for(const width of [320,390,1280]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height:width===1280?900:844,deviceScaleFactor:1,mobile:width!==1280});
  for(const tab of ['atlas','calendar','mass','schola','prayer','participation']){
   await click('tab',tab);
   check('FR '+width+'px '+tab+' fits viewport',await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1 && window.innerWidth==='+width));
  }
 }
 check('French participation warning and consent', (await body()).includes('Aucun compte, inscription, invitation')&&(await body()).includes('Je consens'));
 await click('rsvp','');
 check('French authentication feedback',(await body()).includes('Authentification requise'));
 await click('tab','calendar');await click('plan','CL27-Tarare-2026-12-13-1030');
 check('French unknown form and reader hold',(await body()).includes('Inconnue')&&(await body()).includes('Ouvrir LIVE — validation requise'));
 await click('tab','prayer');await click('prayerForm','regina');
 check('French prayer references',(await body()).includes('Résurrection')&&(await body()).includes('Oraison'));
 await click('language','en');
 check('English restored without changing selected prayer',await evaluate("document.documentElement.lang==='en'&&document.querySelector('#review-main button[data-value=regina]').getAttribute('aria-pressed')==='true'"));
 await click('tab','calendar');await click('plan','CL27-Tarare-2026-12-13-1030');
 check('actual browser displays unknown form and disabled LIVE',await evaluate("document.body.innerText.includes('UNKNOWN')&&[...document.querySelectorAll('button')].some(b=>b.disabled&&b.textContent.includes('Open LIVE'))"));
 await click('tab','schola');await click('scholaForm','LOW');
 check('Low Mass has no Schola controls',await evaluate("document.querySelectorAll('button[data-action=track]').length===0&&document.body.innerText.includes('Structural absence')"));
 await click('tab','prayer');await click('prayerForm','regina');
 check('four actual Regina references rendered',await evaluate("document.querySelectorAll('#review-main ol li').length===4"));
 await click('tab','participation');await click('actor','host');await click('rsvp','');
 check('browser RSVP requires consent',(await body()).includes('EXPLICIT CONSENT REQUIRED'));
 await consent();await click('rsvp','');
 check('browser RSVP persisted',(await body()).includes('REVIEW_REGISTERED'));
 await click('join','');await click('command','START');
 check('browser host starts persistent prayer',(await body()).includes('ACTIVE · fixture:s1 · sequence 1'));
 await click('actor','participant');
 check('actor switch isolates RSVP and clears consent',await evaluate("document.body.innerText.includes('My registration: NONE')&&!document.querySelector('input[data-action=consent]').checked"));
 await consent();await click('rsvp','');
 check('second actor sees capacity rejection',(await body()).includes('CAPACITY REACHED'));
 await click('join','');
 check('participant observes host step',(await body()).includes('ACTIVE · fixture:s1 · sequence 1'));
 check('participant host buttons absent',await evaluate("document.querySelectorAll('button[data-action=command]').length===0"));
 await click('actor','host');await click('command','ADVANCE');
 check('host progression committed',(await body()).includes('fixture:s2 · sequence 2'));
 // Keyboard focus remains on restored control after a remote rerender.
 check('focus restored after action',await evaluate("document.activeElement?.dataset.action==='command'&&document.activeElement.dataset.value==='ADVANCE'"));
 await cdp('Page.reload');await ready();await click('tab','participation');await click('actor','host');
 check('page reload retrieves committed RSVP and prayer state',(await body()).includes('REVIEW_REGISTERED')&&(await body()).includes('fixture:s2 · sequence 2'));
 const oldPort=server.port;await server.close();server=null;
 await evaluate("document.querySelector('button[data-action=withdraw]').click()");
 await until(()=>evaluate("document.querySelector('#transport-status')?.textContent.includes('outcome not confirmed')"),'disconnection hold');
 check('offline transport locks actions without fake success',await evaluate("[...document.querySelectorAll('button[data-action],input[data-action]')].every(b=>b.disabled)&&document.body.innerText.includes('REVIEW_REGISTERED')"));
 await evaluate("document.querySelector('#local-reference-panel button[data-local-form=regina]').click()");
 check('offline local prayer references remain navigable',await evaluate("document.querySelectorAll('#local-reference-panel ol li').length===4&&document.querySelector('#local-reference-panel').innerText.includes('Existing prayer reader not connected')"));
 check('offline panel cannot enable remote mutation controls',await evaluate("[...document.querySelectorAll('#app button[data-action],#app input[data-action]')].every(b=>b.disabled)"));
 server=await startCommunityBrowserReview({directory:dir,port:oldPort});
 await cdp('Page.reload');await ready();await click('tab','participation');await click('actor','host');
 check('full service reopen retains RSVP and prayer',(await body()).includes('REVIEW_REGISTERED')&&(await body()).includes('fixture:s2 · sequence 2'));
 await click('withdraw','');
 check('withdraw works after reconnect',(await body()).includes('My registration: NONE'));
 const denied=await fetch(server.url+'review/ui',{method:'POST',headers:{'Content-Type':'application/json','X-AO-Review':'1',Origin:'https://example.invalid'},body:JSON.stringify({action:'refresh',value:null})});
 check('cross-origin browser endpoint denied',denied.status===403);
 const missing=await fetch(server.url+'review/ui',{method:'POST',headers:{'Content-Type':'application/json','X-AO-Review':'1',Origin:server.url.slice(0,-1)},body:JSON.stringify({action:'refresh',value:null})});
 check('unauthorized review browser context denied',missing.status===401);
 // Navigate into the actual pinned production shell via the review entrance links.
 await click('tab','schola');
 check('Schola has no invented production entrance',await evaluate("!document.querySelector('a.owner-entrance')"));
 await click('tab','participation');
 check('Community has no invented production entrance',await evaluate("!document.querySelector('a.owner-entrance')"));
 for(const [section,route,title] of [['atlas','atlas','The Sacred Atlas'],['calendar','calendar','The Calendar'],['mass','mass','The Holy Mass'],['prayer','pray','The Life of Prayer']]){
  await click('tab',section);
  check(section+' has exact owner entrance link',await evaluate("document.querySelector('a.owner-entrance')?.getAttribute('href')==="+JSON.stringify('/owner-shell/#'+route)));
  await evaluate("document.querySelector('a.owner-entrance').click()");
  await until(()=>evaluate("location.pathname==='/owner-shell/'&&document.querySelector('#module-title')?.textContent==="+JSON.stringify(title)),'pinned owner '+route);
  check(route+' opens actual shell with transfer hold',await evaluate("location.hash==="+JSON.stringify('#'+route)+"&&location.search===''&&!document.querySelector('#module-view').hidden&&document.querySelector('.module-status').textContent.includes('NOT YET TRANSFERRED')"));
  await cdp('Page.navigate',{url:server.url});await ready();
 }
 await click('tab','prayer');await click('language','fr');
 check('French entrance link label',await evaluate("document.querySelector('a.owner-entrance')?.textContent==='Ouvrir l’entrée existante'"));
 const owner=await fetch(server.url+'owner-shell/app.js');
 check('actual navigation owner served byte for byte',owner.ok&&(await owner.text())===readFileSync(new URL('../../site/app.js',import.meta.url),'utf8'));
 const blocked=await fetch(server.url+'owner-shell/PRODUCTION_CONTRACT.md');
 check('owner preview does not expose arbitrary files',blocked.status===404);
 await cdp('Page.navigate',{url:server.url+'church-review/'});
 await until(()=>evaluate("document.querySelector('#church-app button[data-action=lectern]')!==null"),'church review entrance');
 check('church entrance has nine distinct family doors',await evaluate("document.querySelectorAll('#church-app button[data-action=door]').length===9"));
 check('no separate prayer book top route',await evaluate("document.querySelectorAll('#church-app button[data-action=category]').length===0"));
 await evaluate("document.querySelector('#church-app button[data-action=lectern]').click()");
 check('actual lectern opens nine Tabula categories',await evaluate("document.querySelectorAll('#church-app button[data-action=category]').length===9"));
 await evaluate("document.querySelector('#church-app button[data-value=essentials]').click()");
 check('retained essentials category lists fifteen canonical prayers',await evaluate("document.querySelectorAll('#church-app button[data-action=prayer]').length===15"));
 await evaluate("document.querySelector('#church-app button[data-action=prayer]').click()");
 check('untransferred Altar Card remains held',await evaluate("document.querySelector('#church-app .hold').innerText.includes('not transferred')"));
 await evaluate("document.querySelector('#church-controls button[data-value=fr]').click()");
 check('French prayer title from retained source',await evaluate("document.documentElement.lang==='fr'&&document.querySelector('#church-app').innerText.includes('Signe de la Croix')"));
 await evaluate("document.querySelector('#church-app button[data-action=back]').click();document.querySelector('#church-app button[data-action=back]').click()");
 await evaluate("document.querySelector('#church-app button[data-value=rosary]').click()");
 check('untransferred Rosary does not open another reader',await evaluate("!document.querySelector('#church-app a[href=\"/prayer-donor/\"]')&&document.querySelector('#church-app .hold')!==null"));
 await evaluate("document.querySelector('#church-app button[data-action=back]').click();document.querySelector('#church-app button[data-value=daily]').click()");
 check('daily family opens existing Marian donor only',await evaluate("document.querySelector('#church-app a[href=\"/prayer-donor/\"]')!==null"));
 await evaluate("document.querySelector('#church-app a[href=\"/prayer-donor/\"]').click()");
 await until(()=>evaluate("location.pathname==='/prayer-donor/'&&document.querySelectorAll('[data-ao-devo-card]').length===5"),'Church to original donor');
 check('Church handoff mounts original Marian deck',await evaluate("document.querySelectorAll('[data-ao-devo-card]').length===5"));
 await evaluate("document.querySelector('a[href=\"/church-review/\"]').click()");
 await until(()=>evaluate("location.pathname==='/church-review/'&&document.querySelector('#church-app button[data-action=lectern]')!==null"),'return Church');
 check('return enters Church not Prayer Book',await evaluate("document.querySelector('#church-app button[data-action=lectern]')!==null"));
 await evaluate("document.querySelector('#church-app a[href=\"/owner-shell/#home\"]').click()");
 await until(()=>evaluate("location.pathname==='/owner-shell/'&&location.hash==='#home'"),'west exit home');
 check('west exit reaches exact production home route',await evaluate("location.hash==='#home'"));
 await cdp('Page.navigate',{url:server.url+'prayer-donor/'});
 await until(()=>evaluate("document.querySelectorAll('[data-ao-devo-card]').length===5"),'original donor deck rendered');
 check('original Angelus deck installs five named cards',await evaluate("Array.from(document.querySelectorAll('[data-ao-devo-card]')).map(x=>x.dataset.aoDevoCard).join(',')==='announcement,fiat,incarnation,intercession,collect'"));
 check('original source text rendered',await evaluate("document.querySelector('[data-ao-devo-card=announcement]').innerText.includes('Angel of the Lord')"));
 await evaluate("document.querySelector('#next').click()");
 check('actual donor navigation changes visible card',await evaluate("!document.querySelector('[data-ao-devo-card=fiat]').hidden&&document.querySelector('[data-ao-devo-card=announcement]').hidden"));
 await evaluate("document.querySelector('[data-ao-devo-card=fiat] button[data-p435930-card-flip]').click()");
 check('Latin face switches without reordering cards',await evaluate("!document.querySelector('[data-ao-devo-card=fiat] [data-face-la]').hidden&&document.querySelector('[data-ao-devo-card=fiat] [data-face-v]').hidden"));
 await evaluate("document.querySelector('#lang').value='fr';document.querySelector('#lang').dispatchEvent(new Event('change'))");
 check('French source retained in actual deck',await evaluate("document.documentElement.lang==='fr'&&document.querySelector('[data-ao-devo-card=announcement]').innerText.includes('L’Ange du Seigneur')"));
 await evaluate("document.querySelector('#appendix').click()");
 check('closing prayer stays within collect',await evaluate("document.querySelectorAll('[data-ao-devo-card]').length===5&&document.querySelectorAll('[data-ao-devo-card=collect] [data-ao-conclusion-part]').length===3"));
 check('three Gloria repetitions in source donor',await evaluate("document.querySelectorAll('[data-ao-devo-card=collect] [data-face-v] [data-ao-gloria-repeat]').length===3"));
 await evaluate("document.querySelector('#form').value='regina';document.querySelector('#form').dispatchEvent(new Event('change'))");
 check('Regina actual deck has four cards and no appendix',await evaluate("document.querySelectorAll('[data-ao-devo-card]').length===4&&document.querySelectorAll('[data-ao-conclusion-part]').length===0"));
 for(const width of [320,390,1280]){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height:width===1280?900:844,deviceScaleFactor:1,mobile:width!==1280});
  check('donor '+width+'px fits horizontal viewport',await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1&&window.innerWidth==='+width));
 }
 check('no uncaught browser runtime errors',exceptions.length===0);
 console.log(checks+' browser and persistent service checks passed');
}finally{
 if(ws)ws.close();
 if(chrome){chrome.kill();await Promise.race([new Promise(r=>chrome.once('exit',r)),delay(2000)]);}
 if(server)await server.close();
 rmSync(dir,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
