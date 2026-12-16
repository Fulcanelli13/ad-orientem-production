/** Review-only selector. Never call as a production text source. */
export function selectReview(ledger, proper, enabled) {
 const empty={valid:false,mass:[],special:[],unmapped:[],productionApproved:false};
 if(enabled!==true||ledger?.schema!=="AO_ES_STABILIZATION_REVIEW_V1"||ledger.productionApproved!==false||ledger.releaseAuthorized!==false||!proper)return empty;
 const c=ledger.contexts.find(x=>x.date===proper.date);
 if(!c||proper.isRequiem!==false||c.fi!==proper.formulary?.index||c.sourcePath!==proper.sourcePath||c.showGloria!==proper.showGloria||c.showCredo!==proper.showCredo||c.riteProfile!==proper.riteProfile)return empty;
 const rows=ledger.rows.filter(x=>x.date===c.date),s=ledger.special.filter(x=>x.date===c.date);
 if(rows.length!==11||new Set(rows.map(r=>r.id)).size!==rows.length)return empty;
 for(const r of rows){if(r.runtimeAllowed!==false||r.sourcePath!==proper.sourcePath)return empty;for(const f of ["LOW","SUNG"]){const u=proper.slots?.[r.slot]?.paras?.[f]?.filter(p=>p.id===r.id);if(u?.length!==1||u[0].la!==r.la||!["kind","speaker","group"].every(k=>u[0][k]===r.forms[f][k]))return empty;}}
 const locate=r=>r.card==="tractLast"?{id:"tractLast",kind:"TEXT",la:proper.special?.tractLast?.la}:r.card==="superPopulum"?proper.special?.superPopulum?.find(u=>u.id===r.id):proper.special?.ashRite?.cards?.find(x=>x.id===r.card)?.units?.find(u=>u.id===r.id);
 for(const r of s){const u=locate(r);if(r.runtimeAllowed!==false||!u||u.la!==r.la||u.kind!==r.kind||(u.speaker??null)!==r.speaker||JSON.stringify(u.speakerByForm??null)!==JSON.stringify(r.speakerByForm))return empty;}
 const unmapped=ledger.unmapped.filter(r=>r.card&&c.date==="2027-02-10");for(const r of unmapped){let u=locate(r);if(!u||u.kind!==r.kind||(u.la??null)!==r.la||r.runtimeAllowed!==false)return empty;}
 const sanitize=r=>({id:r.id,slot:r.slot??null,card:r.card??null,la:r.la,es:r.status==="SOURCE_CANDIDATE"&&r.latinMatch===true?r.es:null,status:r.status,runtimeAllowed:false});
 return {valid:true,mass:rows.map(sanitize),special:s.map(sanitize),unmapped:unmapped.map(sanitize),productionApproved:false};
}
