import {createProductionShellPreview} from './production-shell-preview.mjs';
import {createServer} from 'node:http';
import {randomBytes,createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {openFixtureCredentials} from './fixture-credentials.mjs';
import {openReviewDomainStore} from './domain-store.mjs';
import {createInterfaceFixture} from './community-review-fixture.mjs';
import {createCommunityReview} from './community-review.mjs';
import {renderCommunityReview} from './community-review-render.mjs';
import {resolveIdentity} from './identity-backbone.mjs';
import {adaptCommunityRegistry} from './directory-registry-adapter.mjs';
import {createRetainedPilot} from './retained-pilot.mjs';
import {createLiturgicalReferences} from './liturgical-references.mjs';

// Explicit local test service. Actor switching is deliberate simulation, NOT account authentication.
export async function startCommunityBrowserReview({directory,port=0}={}){
 if(typeof directory!=='string'||!directory)throw TypeError('FIXTURE_DIRECTORY_REQUIRED');
 const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
 const pilotData=JSON.parse(read('./retained-pilot.json')),liturgyData=JSON.parse(read('./retained-liturgy.json'));
 const pilot=createRetainedPilot(pilotData,adaptCommunityRegistry(JSON.parse(read('./directory-classifications.retained.json'))),resolveIdentity),liturgical=createLiturgicalReferences(liturgyData);
 const now='2026-12-12T12:00:00.000Z',expiresAt='2026-12-12T12:30:00.000Z';
 const credentials=openFixtureCredentials(join(directory,'browser-credentials.sqlite'));
 let store;
 try{store=openReviewDomainStore(join(directory,'browser-domain.sqlite'));}catch(e){credentials.close();throw e;}
 // The old controller's synthetic handles are translated into random server-side fixture credentials.
 // Neither handle nor token is sent to the browser. Every simulated actor is deliberately selectable.
 const tokens=new Map();
 for(const [handle,actorId] of [['a','fixture:host'],['b','fixture:guest']])tokens.set(handle.repeat(43),credentials.issue({actorId,now,expiresAt}));
 const gateway=createInterfaceFixture({domainStore:store,authenticate:(handle,t)=>{const token=tokens.get(handle);return token?credentials.authenticate(token,t):null;}});
 const clients=new Map();
 let shell;try{shell=createProductionShellPreview();}catch{shell={verified:false,asset:()=>null};}
 let marianReady=false;
 try{
  const manifest=JSON.parse(read('./prayer-donor/manifest.json'));
  marianReady=manifest.exactFiles.length===6&&manifest.exactFiles.every(f=>{
   if(!/^[a-z-]+\.js$/.test(f.local))return false;
   const bytes=readFileSync(new URL('./prayer-donor/'+f.local,import.meta.url));
   return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')===f.blob;
  });
 }catch{}
 const assets=new Map([
 ['/church-review/',['text/html; charset=utf-8',read('./church-review.html')]],
 ['/church-review/browser.mjs',['text/javascript; charset=utf-8',read('./church-review-browser.mjs')]],
 ['/church-review/navigation.mjs',['text/javascript; charset=utf-8',read('./church-navigation.mjs')]],
 ['/church-review/index.json',['application/json; charset=utf-8',read('./prayer-book-index.retained.json')]],
 ['/church-review/availability.json',['application/json; charset=utf-8',JSON.stringify({marian:marianReady,home:shell.verified})]],
 ['/community-review.css',['text/css; charset=utf-8',read('./community-review.css')]],
 ['/community-review-remote.mjs',['text/javascript; charset=utf-8',read('./community-review-remote.mjs')]],
 ...['community-review-i18n.mjs','local-prayer-handoff.mjs','local-reference-panel.mjs'].map(n=>['/'+n,['text/javascript; charset=utf-8',read('./'+n)]]),
 ['/review/offline-refs.json',['application/json; charset=utf-8',JSON.stringify(['angelus','regina'].map(f=>liturgical.prayerReference('pray.angelus_regina',f)))]]
 ]);
 const page=read('./community-review.html').replace('community-review-browser.mjs','community-review-remote.mjs');
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
 const send=(res,status,body,type='application/json; charset=utf-8',extra={})=>{
  if(res.writableEnded||res.destroyed)return;
  res.writeHead(status,{...headers,'Content-Type':type,...extra});res.end(typeof body==='string'?body:JSON.stringify(body));
 };
 const reject=(res,status,code)=>send(res,status,{ok:false,code});
 const actions=new Set(['refresh','language','tab','site','plan','ordo','prayerForm','scholaForm','track','actor','consent','rsvp','withdraw','join','leave','command']);
 const server=createServer({requestTimeout:5000,headersTimeout:5000,maxHeaderSize:8192},(req,res)=>{
  const host='127.0.0.1:'+server.address().port,origin='http://'+host;
  if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!==host||req.headers.origin!==undefined&&req.headers.origin!==origin){reject(res,403,'LOOPBACK_ONLY');req.resume();return;}
  if(req.method==='GET'&&req.url==='/'){
   if(clients.size>=64){reject(res,503,'FIXTURE_BROWSER_LIMIT');return;}
   const previous=(req.headers.cookie??'').match(/(?:^|;\s*)ao_review=([A-Za-z0-9_-]{43})(?:;|$)/)?.[1];
   if(previous)clients.delete(previous);
   const id=randomBytes(32).toString('base64url');
   clients.set(id,createCommunityReview({pilot,liturgical,pilotData,liturgyData,gateway}));
   send(res,200,page,'text/html; charset=utf-8',{'Set-Cookie':'ao_review='+id+'; Path=/; HttpOnly; SameSite=Strict'});return;
  }
  if(req.method==='GET'&&req.url.startsWith('/prayer-donor/')){
   if(!marianReady){reject(res,404,'DONOR_SOURCE_HELD');return;}
   const name=req.url.slice('/prayer-donor/'.length)||'review.html';
   const allow=new Set(['review.html','review.css','review.mjs','marian-texts.json','angelus-units.js','devotional-card-deck.js','devotional-focus-geometry.js','devotional-reading-runway.js','devotional-card-deck-styles.js','devotional-progress.js','angelus-folio-recitation.js']);
   if(!allow.has(name)){reject(res,404,'DONOR_ASSET_HELD');return;}
   try{
    const body=read('./prayer-donor/'+name),type=name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.css')?'text/css; charset=utf-8':name.endsWith('.json')?'application/json; charset=utf-8':'text/javascript; charset=utf-8';
    // Exact donor installs a style element and per-paragraph style properties. Isolated local review only.
    send(res,200,body,type,{'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"});return;
   }catch{reject(res,404,'DONOR_ASSET_HELD');return;}
  }
  if(req.method==='GET'&&req.url.startsWith('/owner-shell/')){
   const asset=shell.asset(req.url);
   if(!asset){reject(res,404,'OWNER_ASSET_HELD');return;}
   res.writeHead(200,{...headers,'Content-Type':asset.type,'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"});
   res.end(asset.body);return;
  }
  if(req.method==='GET'&&assets.has(req.url)){const [type,data]=assets.get(req.url);send(res,200,data,type);return;}
  if(req.method!=='POST'||req.url!=='/review/ui'){reject(res,404,'NOT_FOUND');req.resume();return;}
  if(req.headers.origin!==origin||req.headers['x-ao-review']!=='1'||req.headers['content-type']!=='application/json'){reject(res,403,'SAME_ORIGIN_REVIEW_REQUIRED');req.resume();return;}
  const id=(req.headers.cookie??'').match(/(?:^|;\s*)ao_review=([A-Za-z0-9_-]{43})(?:;|$)/)?.[1],controller=clients.get(id);
  if(!controller){reject(res,401,'RELOAD_REVIEW');req.resume();return;}
  let size=0,over=false;const chunks=[];
  req.on('data',chunk=>{if(over)return;size+=chunk.length;if(size>4096){over=true;chunks.length=0;reject(res,413,'PAYLOAD_TOO_LARGE');}else chunks.push(chunk);});
  req.on('error',()=>reject(res,400,'REQUEST_FAILED'));
  req.on('end',()=>{
   if(over)return;
   try{
    const b=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).some(k=>!['action','value'].includes(k))||!actions.has(b.action)||!(b.value===null||typeof b.value==='boolean'||typeof b.value==='string'&&b.value.length<=256)){reject(res,400,'INVALID_ACTION');return;}
    const view=b.action==='refresh'?controller.view():controller.act(b.action,b.value);
    send(res,200,{ok:true,language:view.language,html:renderCommunityReview({...view,persistent:true,ownerShellVerified:shell.verified,churchReviewAvailable:true})});
   }catch{reject(res,400,'REVIEW_UNAVAILABLE');}
  });
 });
 server.setTimeout(5000,s=>s.destroy());
 try{await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});}
 catch(e){store.close();credentials.close();throw e;}
 return Object.freeze({url:'http://127.0.0.1:'+server.address().port+'/',port:server.address().port,async close(){await new Promise((resolve,reject)=>{server.close(e=>e?reject(e):resolve());server.closeAllConnections();});for(const token of tokens.values())credentials.revoke(token);clients.clear();store.close();credentials.close();}});
}
