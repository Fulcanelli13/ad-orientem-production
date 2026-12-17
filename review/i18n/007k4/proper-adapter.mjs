const norm=s=>typeof s==="string"?s.normalize("NFC").trim().replace(/\s+/gu," "):"";
const id=r=>JSON.stringify([r.path,r.blob,r.pointer]);
const publicSlot=s=>s==="COLLECT_SET"||s==="POSTCOMMUNION_SET";
const responseLatin=/\s+(?:(?:℟\.|R\.)\s+)?Amen\.\s*$/iu;
const responsePt=/\s+(?:(?:℟\.|R\.)\s+)?Ámen\.\s*$/iu;
const prefaceWrapper=/^[^\r\n]{1,70}\r?\n℣\.\s*(?=Vere dignum\b)/iu;
function createProperAdapter(base,extension){
 const map=new Map(base.rows.map(r=>[id(r),r]));
 if(map.size!==base.rows.length)throw Error("Duplicate Proper identity");
 for(const r of extension.changes){const old=map.get(id(r));if(!old||old.latin!==r.latin||old.slot!==r.slot||old.formularySource!==r.formularySource)throw Error("Invalid extension");map.set(id(r),r);}
 return Object.freeze({project(q){
  const p=q.paragraph;
  const fail=status=>Object.freeze({status,paragraph:p,portuguese:null,productionApproved:false,canRenderAsReading:false});
  if(q.authorization!=="review")return fail("PRODUCTION_BLOCKED");
  const r=map.get(id(q.binding??{}));
  if(!r||q.slot!==r.slot||q.scope!==r.scope||q.nativeSourcePath!==r.formularySource||q.nativeRow?.sourcePath!==r.formularySource||p?.sourcePath!==r.formularySource)return fail("NATIVE_IDENTITY_MISMATCH");
  if(q.nativeRow.oneConclusion)return fail("SHARED_CONCLUSION_REQUIRES_BINDING");
  if(norm(q.nativeRow.lat??q.nativeRow.la)!==norm(r.latin))return fail("NATIVE_LATIN_MISMATCH");
  if(r.status!=="CANDIDATE"||!r.pt)return fail("EDITORIAL_HOLD");
  let expected=r.latin,pt=r.pt;
  if(publicSlot(r.slot)){
   expected=expected.replace(responseLatin,"").trimEnd();
   pt=pt.replace(responsePt,"").trimEnd();
  }
  if(r.slot==="PREFACE"){
   if(!prefaceWrapper.test(expected))return fail("PREFACE_WRAPPER_UNVERIFIED");
   expected=expected.replace(prefaceWrapper,"");
  }
  if(norm(expected)!==norm(p.latin))return fail("NATIVE_PARAGRAPH_BOUNDARY_MISMATCH");
  return Object.freeze({status:"PROVISIONAL",paragraph:p,portuguese:pt,productionApproved:false,canRenderAsReading:false});
 }});
}
const fixed=Object.freeze({
 "AO.SM.C0074":["℟. Amen.","Ámen."],"AO.SM.C0255":["℟. Amen.","Ámen."],
 "AO.SM.C0076":["℟. Deo grátias.","Graças a Deus."],"AO.SM.C0087":["℟. Laus tibi, Christe.","Louvor a Vós, ó Cristo."],
 "AO.SM.C0088":["Per evangélica dicta deleántur nostra delícta.","Pelas palavras do Evangelho sejam apagados os nossos pecados."]
});
function fixedProperPortuguese(p){
 const a=fixed[p.id];
 if(a&&p.latin===a[0]&&["FIXED_RESPONSE","PRIEST_PRIVATE"].includes(p.role))return a[1];
 if(p.displayOnly===true&&p.sourceRule==="1960_MISSAL_RUBRICS_436_437_505"&&p.sourceCueIds?.length===0&&["AO.SM.C0073","AO.SM.C0254"].includes(p.sourceAnchorCueId)){
  if(p.prayerRole==="ORATION_RESPONSE"&&p.latin==="℟. Amen.")return "Ámen.";
  if(p.prayerRole==="ORATION_INVITATION"&&p.latin==="Orémus.")return "Oremos.";
 }
 return null;
}
export {createProperAdapter,fixedProperPortuguese};
