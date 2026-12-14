// Editorial display coverage only. Never mutates canonical selection or source rules.
export function extendItalianLedger(base, extension, trustedBaseBlob){
 if(base?.schema!=='AO_IT_CALENDAR_LEDGER_V1'||base.locale!=='it'||base.productionApproved!==false||extension?.schema!=='AO_IT_CALENDAR_EDITORIAL_EXTENSION_V1'||extension.locale!=='it'||extension.productionApproved!==false||extension.baseLedgerBlob!==trustedBaseBlob||extension.canonicalBlob!==base.canonicalBlob)throw Error('INVALID_BASE');
 const known=new Map(base.identities.map(x=>[x[0],x]));
 if(known.size!==base.identities.length)throw Error('DUPLICATE_ID');
 const updates=new Map();
 for(const e of extension.proposed){
  const old=known.get(e.id);
  if(!old||old[5]!==null||updates.has(e.id)||old[1]!==e.sourcePath||old[2]!==e.sourceBlob||old[3]!==e.sourcePathStatus||e.productionApproved!==false||e.status!=='PROVISIONAL_EDITORIAL'||typeof e.text!=='string'||!e.text.trim()||/[<>\x00-\x1f]/.test(e.text)||e.id===':feria:4:w'||e.id.startsWith('inseparable:'))throw Error('INVALID_EDITORIAL:'+e.id);
  if(!e.englishReference&&!e.headingWitness&&e.classification!=='EXPLICIT_CANONICAL_ID')throw Error('MISSING_IDENTITY_REFERENCE');
  if(e.headingWitness&&(e.headingWitness.path!==old[1]||e.headingWitness.sha!==old[2]))throw Error('INVALID_WITNESS');
  updates.set(e.id,e);
 }
 const identities=base.identities.map(x=>{const e=updates.get(x[0]);return e?[...x.slice(0,4),e.headingWitness?'VARIANT_METADATA_OBSERVED':x[4],e.text,e.status]:[...x]});
 const dates=base.dates.map(x=>{const p=[...x[1]],s=[...x[2]];return [x[0],p,s,x[3],x[4],p.every(i=>!!identities[i][5]),[...p,...s].every(i=>!!identities[i][5])]});
 const summary={...base.summary,metadataWitnesses:base.summary.metadataWitnesses+extension.proposed.filter(e=>e.headingWitness).length,editorialCandidates:identities.filter(x=>x[5]).length,primaryLabelsPresent:dates.filter(x=>x[5]).length,allLabelsPresent:dates.filter(x=>x[6]).length,editorialWithoutExactSource:identities.filter(x=>x[5]&&!x[2]).length,unlabelledIdentities:identities.filter(x=>!x[5]).length,sourceItalianHeadingsRecovered:0};
 return {...base,summary,identities,dates,extension:{baseLedgerBlob:trustedBaseBlob,policy:extension.policy,held:extension.held},productionApproved:false};
}
