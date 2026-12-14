// Review-only Italian extension; legacy reading selection and Spanish adapter unchanged.
export function createItalianPreview({ui,ledger,registry,createLocaliser}){
 if(ui?.locale!=='it'||ui.productionApproved!==false||ledger?.locale!=='it'||ledger.productionApproved!==false||!Array.isArray(ledger.dates)||!Array.isArray(ledger.identities))throw Error('INVALID_IT_PREVIEW');
 const packages=ui.packages.filter(p=>['shell','home-calendar'].includes(p.module));
 if(packages.length!==2||packages.some(p=>p.language!=='it'||p.kind!=='ui'))throw Error('INVALID_IT_UI');
 const resolver=createLocaliser({registry,packages});
 const map=new Map(ledger.dates.map(d=>[d[0],d]));
 if(map.size!==ledger.dates.length)throw Error('DUPLICATE_DATE');
 function enabled(search){
  if(typeof search!=='string')return false;
  try{
   const pairs=search.replace(/^\?/,'').split('&').map(x=>{const i=x.indexOf('=');return [decodeURIComponent((i<0?x:x.slice(0,i)).replace(/\+/g,' ')),decodeURIComponent((i<0?'':x.slice(i+1)).replace(/\+/g,' '))]});
   const q=pairs.filter(([k])=>k==='ao-i18n-preview');return q.length===1&&q[0][1]==='it';
  }catch{return false}
 }
 function group(module,search){
  if(!enabled(search))return null;
  const p=packages.find(p=>p.module===module);if(!p)return null;
  const result=Object.entries(p.entries).map(([id])=>[id,resolver.resolve({module,kind:'ui',id,language:'it'},{previewMode:true})]);
  if(result.some(([,r])=>r.status!=='PROVISIONAL_PREVIEW'||r.renderedLanguage!=='it'||r.fallback||/[<>]/.test(r.text)))return null;
  return Object.freeze(Object.fromEntries(result.map(([id,r])=>[id,r.text])));
 }
 function titles({date,canonicalBlob,primaryIds,secondaryIds},search){
  if(!enabled(search)||canonicalBlob!==ledger.canonicalBlob||!Array.isArray(primaryIds)||!Array.isArray(secondaryIds))return null;
  const d=map.get(date);if(!d)return null;
  const p=d[1].map(i=>ledger.identities[i]),s=d[2].map(i=>ledger.identities[i]);
  const exact=(rows,ids)=>rows.length===ids.length&&rows.every((r,i)=>r[0]===ids[i]);
  if(!exact(p,primaryIds)||!exact(s,secondaryIds))return null;
  const item=r=>Object.freeze({id:r[0],text:r[6]==='PROVISIONAL_EDITORIAL'?r[5]:null,language:r[6]==='PROVISIONAL_EDITORIAL'?'it':null,status:r[6]||'UNAVAILABLE'});
  return Object.freeze({date,primary:Object.freeze(p.map(item)),secondary:Object.freeze(s.map(item)),productionApproved:false});
 }
 return Object.freeze({enabled,group,titles});
}
