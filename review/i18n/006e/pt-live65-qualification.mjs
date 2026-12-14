// Review-only structural qualification. This is not a text-alignment or ritual qualification.
export function qualifyLive65(map,macros,original,raw){
  let passed=0;const failures=[];
  const check=(v,k)=>v?passed++:failures.push(k);
  const src=original.curated;
  const expression=src.slice(src.indexOf("const GROUPS=")+13,src.indexOf("\n\nconst cueId=")).trim().replace(/;$/,"");
  // Only use the original, independently pinned donor code. Never eval user-provided text.
  const groups=new Function("return ("+expression+")")();
  const base=original.sections.ordinarySungSections.map(x=>({id:x.sectionId,title:x.name}));
  const canon=original.canon.segments.map(x=>({id:x.id,title:x.title,cueStart:x.cueStart,cueEnd:x.cueEnd}));
  const units=[...base.slice(0,13),...canon,...base.slice(18)];
  const expected=units.flatMap(u=>(groups[u.id]?.titles??[u.title]).map((title,i)=>({
    cardId:"AO.LIVECURATED."+u.id+"."+(i+1),sourceSectionId:u.id,ordinal:i+1,title,
    cut:groups[u.id]?.after[i]??null,cueRange:u.cueStart?[u.cueStart,u.cueEnd]:null
  })));
  check(units.length===39,"39 source units");
  check(expected.length===65&&map.rows.length===65,"65 nominal cards");
  check(new Set(map.rows.map(r=>r.cardId)).size===65,"unique card IDs");
  check(map.productionApproved===false&&macros.productionApproved===false,"review only");
  const lines=raw.ordinary.split(/\r?\n/);
  for(let i=0;i<expected.length;i++){
    const e=expected[i],r=map.rows[i];
    check(r.cardId===e.cardId,"card identity "+i);
    check(r.sourceSectionId===e.sourceSectionId&&r.ordinal===e.ordinal,"source identity "+i);
    check(r.englishTitle===e.title,"original title "+i);
    check(JSON.stringify(r.sourceCutAfter)===JSON.stringify(e.cut),"cut "+i);
    check(JSON.stringify(r.canonCueRange)===JSON.stringify(e.cueRange),"canon source range "+i);
    check(typeof r.ptTitle==="string"&&r.ptTitle.trim().length>0&&!/[<>]/.test(r.ptTitle),"Portuguese title "+i);
    check(r.runtimeAllowed===false,"held "+i);
    check(r.witness?Number.isInteger(r.witness.startLine)&&r.witness.startLine>0&&r.witness.endLine>=r.witness.startLine&&r.witness.endLine<=lines.length&&lines.slice(r.witness.startLine-1,r.witness.endLine).some(l=>l.trim()):r.classification==="NO_FIXED_PRAYER","witness range "+i);
  }
  const byId=new Set(map.rows.map(r=>r.cardId));
  for(const e of macros.entries){
    const file=raw[e.source]?.split(/\r?\n/)??[];
    check(byId.has(e.id)||/^rosary\.(pater|ave|credo|gloria)$/.test(e.id),"macro target "+e.id);
    check(e.startLine>=1&&e.endLine>=e.startLine&&e.endLine<=file.length,"macro bounds "+e.id);
    check(file[e.startLine-1]?.startsWith(e.anchor),"source anchor "+e.id+" "+e.condition);
    check(e.runtimeAllowed===false,"macro hold "+e.id);
  }
  const sanctus=map.rows.filter(r=>r.sourceSectionId==="AO.CARD.013");
  check(sanctus.length===1&&sanctus[0].witness.startLine===278&&sanctus[0].witness.endLine===279,"unified Sanctus witness");
  check(map.rows.filter(r=>r.sourceSectionId==="AO.CANON.06"||r.sourceSectionId==="AO.CANON.07").length===4,"separate consecration preparations and elevations");
  check(macros.entries.filter(e=>e.id==="AO.LIVECURATED.AO.CARD.024.1").length===1&&macros.entries.find(e=>e.id==="AO.LIVECURATED.AO.CARD.024.1")?.condition==="OPTIONAL_LOCAL_CUSTOM_ONLY","second Confiteor optional");
  check(macros.entries.filter(e=>e.id==="AO.LIVECURATED.AO.CANON.03.1").length===6,"six 1962 Communicantes variants");
  return {passed,total:passed+failures.length,failures};
}
