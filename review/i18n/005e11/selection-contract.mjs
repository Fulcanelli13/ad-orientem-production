export function selectSpanishReview({preview,proper,date,fi,seq},DATA){
 const result={ordinary:[],inactiveOrdinary:[],heldOrdinary:[],propers:[],available:false,date,fi,productionApproved:false};
 if(preview!==true||!proper||proper.isRequiem||!Array.isArray(seq)||proper.date!==date||proper.formulary?.index!==fi)return result;
 const packet=DATA.propers.find(x=>x.date===date&&x.fi===fi&&x.path===proper.sourcePath);if(!packet)return result;
 const find=(id,match)=>seq.flatMap(x=>match(x.b)?x.units.filter(u=>u.c===id):[]);
 // Reject a changed or ambiguous Proper before showing any of its candidate texts.
 for(const row of packet.rows){
  const slot=proper.slots?.[row.slot];
  if(!slot||!['LOW','SUNG'].every(f=>{const hits=slot.paras?.[f]?.filter(x=>x.id===row.id);return hits?.length===1&&hits[0].la===row.la;}))return result;
  const hits=find(row.id,b=>b.slot===row.slot);if(hits.length!==1||hits[0].la!==row.la)return result;
 }
 result.available=true;
 for(const row of DATA.ordinary){
  const hits=find(row.id,b=>b.id===row.block);
  if(hits.length===1&&row.latinForms.includes(hits[0].la))result.ordinary.push({...row,la:hits[0].la,runtimeAllowed:false});
  else if(hits.length===0)result.inactiveOrdinary.push({...row,la:row.latinForms[0],runtimeAllowed:false});
  else result.heldOrdinary.push({id:row.id,reason:'LATIN_OR_IDENTITY_DRIFT',runtimeAllowed:false});
 }
 for(const row of packet.rows)result.propers.push({...row,runtimeAllowed:false});
 return result;
}
