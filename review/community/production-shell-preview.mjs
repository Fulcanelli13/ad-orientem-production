import {createHash} from 'node:crypto';
import {readFileSync,realpathSync,statSync} from 'node:fs';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {PRODUCTION_SHELL_PIN} from './production-entrances.mjs';

// Read-only local preview of files already in the curated production site.
// No copying, injection, public deployment or new app owner.
export function createProductionShellPreview(root=fileURLToPath(new URL('../../site/',import.meta.url))){
 const rootPath=realpathSync(root),core=new Map();
 const mime=Object.freeze({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff':'font/woff','.woff2':'font/woff2'});
 function read(relative){
  if(!/^[A-Za-z0-9_./-]+$/.test(relative)||relative.split('/').some(x=>!x||x==='.'||x==='..'))return null;
  const type=mime[extname(relative)];if(!type)return null;
  try{
   const absolute=realpathSync(resolve(rootPath,relative));
   if(!absolute.startsWith(rootPath+sep)||!statSync(absolute).isFile()||statSync(absolute).size>25*1024*1024)return null;
   return {type,body:readFileSync(absolute)};
  }catch{return null;}
 }
 const hash=body=>createHash('sha1').update('blob '+body.length+'\0').update(body).digest('hex');
 for(const [path,sha] of Object.entries(PRODUCTION_SHELL_PIN.files)){
  const f=read(path);if(!f||hash(f.body)!==sha)return Object.freeze({verified:false,asset:()=>null});
  core.set(path,f);
 }
 function asset(url){
  if(typeof url!=='string'||!url.startsWith('/owner-shell/'))return null;
  const relative=url.slice('/owner-shell/'.length)||'index.html';
  if(core.has(relative))return core.get(relative);
  // Only published asset families needed by the existing shell; no other HTML or scripts.
  if(!/^(?:assets\/|artwork\/|gallery\/images\/)/.test(relative)&&relative!=='gallery/catalogue.v1.json')return null;
  if(['.html','.js'].includes(extname(relative)))return null;
  return read(relative);
 }
 return Object.freeze({verified:true,asset});
}
