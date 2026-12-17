// Run in a local checkout with the native project's existing Playwright installation.
// node capture-native.mjs /path/to/ad-orientem /path/to/native-capture.json
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {execFileSync} from 'node:child_process';
const root=resolve(process.argv[2]??'.');
const output=resolve(process.argv[3]??'native-capture.json');
const require=createRequire(resolve(root,'package.json'));
const {chromium}=require('@playwright/test');
const revision=execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.mjs':'text/javascript;charset=utf-8','.json':'application/json','.css':'text/css;charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403);return res.end();}const bytes=await readFile(path);res.writeHead(200,{'content-type':mime[extname(path)]??'application/octet-stream','cache-control':'no-store'});res.end(bytes);}catch(e){res.writeHead(e.code==='ENOENT'?404:500);res.end(String(e.message));}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const dates=["2024-05-26","2024-06-02","2024-06-09","2024-06-16","2024-06-23","2024-06-30","2024-07-07","2024-07-14","2024-07-21","2024-07-28","2024-08-04","2024-08-11","2024-08-18","2024-08-25","2024-09-01","2024-09-08","2024-09-15","2024-09-22","2024-09-29","2024-10-06","2024-10-13","2024-10-20","2024-10-27","2024-11-03","2024-11-10","2024-11-17","2024-11-24","2025-06-15","2025-06-22","2025-06-29","2025-07-06","2025-07-13","2025-07-20","2025-07-27","2025-08-03","2025-08-10","2025-08-17","2025-08-24","2025-08-31","2025-09-07","2025-09-14","2025-09-21","2025-09-28","2025-10-05","2025-10-12","2025-10-19","2025-10-26","2025-11-02","2025-11-09","2025-11-16","2025-11-23","2026-05-31","2026-06-07","2026-06-14","2026-06-21","2026-06-28","2026-07-05","2026-07-12","2026-07-19","2026-07-26","2026-08-02","2026-08-09","2026-08-16","2026-08-23","2026-08-30","2026-09-06","2026-09-13","2026-09-20","2026-09-27","2026-10-04","2026-10-11","2026-10-18","2026-10-25","2026-11-01","2026-11-08","2026-11-15","2026-11-22","2027-05-23","2027-05-30","2027-06-06","2027-06-13","2027-06-20","2027-06-27","2027-07-04","2027-07-11","2027-07-18","2027-07-25","2027-08-01","2027-08-08","2027-08-15","2027-08-22","2027-08-29","2027-09-05","2027-09-12","2027-09-19","2027-09-26","2027-10-03","2027-10-10","2027-10-17","2027-10-24","2027-10-31","2027-11-07","2027-11-14","2027-11-21","2028-06-11","2028-06-18","2028-06-25","2028-07-02","2028-07-09","2028-07-16","2028-07-23","2028-07-30","2028-08-06","2028-08-13","2028-08-20","2028-08-27","2028-09-03","2028-09-10","2028-09-17","2028-09-24","2028-10-01","2028-10-08","2028-10-15","2028-10-22","2028-10-29","2028-11-05","2028-11-12","2028-11-19","2028-11-26","2029-05-27","2029-06-03","2029-06-10","2029-06-17","2029-06-24","2029-07-01","2029-07-08","2029-07-15","2029-07-22","2029-07-29","2029-08-05","2029-08-12","2029-08-19","2029-08-26","2029-09-02","2029-09-09","2029-09-16","2029-09-23","2029-09-30","2029-10-07","2029-10-14","2029-10-21","2029-10-28","2029-11-04","2029-11-11","2029-11-18","2029-11-25","2030-06-16","2030-06-23","2030-06-30","2030-07-07","2030-07-14","2030-07-21","2030-07-28","2030-08-04","2030-08-11","2030-08-18","2030-08-25","2030-09-01","2030-09-08","2030-09-15","2030-09-22","2030-09-29","2030-10-06","2030-10-13","2030-10-20","2030-10-27","2030-11-03","2030-11-10","2030-11-17","2030-11-24"];
const forms=['LOW','MISSA_CANTATA_SIMPLE','MISSA_CANTATA_INCENSE','SOLEMN'];
const records=[];let browser;
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({serviceWorkers:'block'});
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?aoR17Reader=native',{waitUntil:'domcontentloaded',timeout:90000});
 await page.waitForFunction(()=>Boolean(globalThis.AO_RUNTIME_V8?.resolver?.resolveDay),null,{timeout:60000});
 for(const date of dates){
  try{
   const result=await page.evaluate(async({date,forms})=>{
    const r=await globalThis.AO_RUNTIME_V8.resolver.resolveDay(date);
    const {select1962CommemorationsForMassForm}=await import('/src/mass/1962-commemoration-form-source.js');
    const {properToReaderSlots}=await import('/src/mass/proper-reader-slots.js');
    const out={date,resolvedDate:r.date,status:r.status,properStatus:r.proper?.status,main:r.day?.main,forms:[]};
    for(const form of forms){
     try{
      const selected=select1962CommemorationsForMassForm({proper:r.proper,calendarResolution:r,form});
      const p=selected.proper?.data??selected.proper;
      const mappings={};
      for(const language of ['en','fr']){
       const x=properToReaderSlots(p,{language});
       mappings[language]={ready:x.ready,missing:x.missing,slots:x.slots};
      }
      out.forms.push({form,selectionStatus:selected.status,reason:selected.reason,sourcePath:p?.sourcePath,chantProof:p?.readerChantSourceProof??null,proper:p,mappings});
     }catch(e){out.forms.push({form,status:'ERROR',message:String(e.message)});}
    }
    return out;
   },{date,forms});
   records.push(result);
  }catch(e){records.push({date,status:'ERROR',message:String(e.message)});}
 }
}finally{
 if(browser)await browser.close();
 await new Promise(ok=>server.close(ok));
 await writeFile(output,JSON.stringify({schema:'AO_ES_E46B_FRESH_CAPTURE_V1',revision,productionApproved:false,runtimeAllowed:false,records},null,2));
}
