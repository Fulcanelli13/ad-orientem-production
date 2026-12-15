// Narrow review-only extension of four exact native reader modules.
// It does not install a production locale or change the donor EN/FR paths.
const exact=(src,needle,replacement)=>{
 if(src.split(needle).length!==2)throw Error('PATCH_ANCHOR:'+needle.slice(0,120));
 return src.replace(needle,()=>replacement);
};
const langOld='return String(language??"en").toLowerCase().startsWith("fr") ? "fr" : "en";';
const langNew='return language==="it"?"it":String(language??"en").toLowerCase().startsWith("fr") ? "fr" : "en";';
export const PATCH_BLOBS=Object.freeze({
 'src/mass/reader-text.js':'1c320ff3dc894b07ae3b23673dd0a1a5045385ac',
 'src/mass/proper-reader-slots.js':'e85d4fca62b239b787674643d70fe8c1deab675f',
 'src/mass/proper-reader-composition.js':'75a8f2317ca0b9dd093a57739d0f1103905aa5aa',
 'src/mass/ordinary-reader-composition.js':'d09366845cac17943bc4be655b752df22c97fa1e'
});
export function patchItalianNativeReader(path,source,blob){
 if(!Object.hasOwn(PATCH_BLOBS,path))return source;
 if(PATCH_BLOBS[path]!==blob)throw Error('DONOR_PIN:'+path);
 let s=source;
 if(path.endsWith('/reader-text.js')){
  s=exact(s,langOld,langNew);
  s=exact(s,'let vernacular=variant ? (locale==="fr"?variant.fr:variant.en) : unit.english;',
   'let vernacular=variant ? (locale==="fr"?variant.fr:variant.en) : unit.english;\n      if(locale==="it"){\n        if(typeof unit.italian!=="string"||!unit.italian.trim()||(variant&&variant.lat!==unit.italianSelectedLatin))throw Error("ITALIAN_ORDINARY_MISSING:"+unit.cue_id);\n        const prefix=rolePrefix(variant?.lat??unit.latin);\n        vernacular=prefix&&!unit.italian.startsWith(prefix)?prefix+" "+unit.italian:unit.italian;\n      }');
 }else if(path.endsWith('/proper-reader-slots.js')){
  s=exact(s,'const lang=String(language??"en").toLowerCase();','const lang=String(language??"en").toLowerCase();\n  if(lang==="it")return String(value.it??"").trim();');
  s=exact(s,'const locale=String(language??"en").toLowerCase().startsWith("fr") ? "fr" : "en";','const locale=language==="it"?"it":String(language??"en").toLowerCase().startsWith("fr") ? "fr" : "en";');
  s=exact(s,'const translatedWrapper=fr','const translatedWrapper=language==="it"?/^[^\\r\\n]{1,70}\\r?\\n℣\\.\\s*(?=È veramente\\b)/iu:fr');
  s=exact(s,'const vernacularTail=french','const vernacularTail=language==="it"?/per tutti i secoli dei secoli\\.\\s*Amen\\.\\s*$/iu:french');
 }else if(path.endsWith('/proper-reader-composition.js')){
  s=exact(s,langOld,langNew);
  s=exact(s,'vernacular:row.vernacular?.[locale] ?? row.vernacular?.en ?? "",',
   'vernacular:locale==="it"?({"AO.SM.C0074":"℟. Amen.","AO.SM.C0255":"℟. Amen.","AO.SM.C0076":"℟. Rendiamo grazie a Dio.","AO.SM.C0087":"℟. Lode a te, o Cristo.","AO.SM.C0088":"Per le parole del Vangelo siano cancellati i nostri peccati."})[row.id]:row.vernacular?.[locale] ?? row.vernacular?.en ?? "",');
  s=exact(s,'vernacular:locale==="fr"?"Prions.":"Let us pray."','vernacular:locale==="it"?"Preghiamo.":locale==="fr"?"Prions.":"Let us pray."');
 }else if(path.endsWith('/ordinary-reader-composition.js')){
  s=exact(s,langOld,langNew);
  s=exact(s,'vernacular:rule.vernacular?.[locale] ?? rule.vernacular?.en ?? "",',
   'vernacular:locale==="it"?({"AO.SM.C0053+AO.SM.C0054":"Gloria a Dio nell’alto dei cieli.","AO.SM.C0089+AO.SM.C0090":"Credo in un solo Dio.","AO.SM.C0141+AO.SM.C0142":"Rendiamo grazie al Signore nostro Dio."})[rule.id]:rule.vernacular?.[locale] ?? rule.vernacular?.en ?? "",');
 }
 return s;
}
const fields=Object.freeze({INTROIT:'introit',COLLECT_SET:'collects',EPISTLE_OR_LESSON:'epistle',GRADUAL:'gradual',GOSPEL:'gospel',OFFERTORY:'offertory',SECRET_SET:'secrets',PREFACE:'preface',COMMUNION:'communion',POSTCOMMUNION_SET:'postcommunions'});
const clone=x=>JSON.parse(JSON.stringify(x));
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const actions=Object.freeze({
 'AO.SM.C0041':'[Incensa la Croce e l’altare]',
 'AO.SM.C0081':'[Si reca al messale dal lato del Vangelo]',
 'AO.SM.C0111':'[Traccia la croce con la patena — depone l’Ostia — mette da parte la patena]',
 'AO.SM.C0115':'[Traccia la croce con il calice — lo depone e lo copre]',
 'AO.SM.C0117':'[Si raddrizza — alza gli occhi e le mani — congiunge le mani]',
 'AO.SM.C0124':'[Si incensano il celebrante, il clero e i fedeli secondo la forma della Messa cantata]',
 'AO.SM.C0129':'[Bacia l’altare — si prepara a volgersi verso il popolo]',
 'AO.SM.C0155':'[Commemorazione silenziosa dei vivi]',
 'AO.SM.C0174':'[Genuflette — eleva la sacra Ostia — la depone — genuflette]',
 'AO.SM.C0181':'[Genuflette — eleva il Preziosissimo Sangue — depone e copre il calice — genuflette]',
 'AO.SM.C0193':'[Commemorazione silenziosa dei defunti]',
 'AO.SM.C0201':'[Scopre il calice — genuflette — prende la sacra Ostia]',
 'AO.SM.C0205':'[Depone l’Ostia — copre il calice — genuflette]',
 'AO.SM.C0262':'[Bacia l’altare — si alza rivolto verso di esso]',
 'AO.SM.C0263':'[Alza gli occhi e le mani — congiunge le mani — china il capo verso la Croce]'
});
export function attachItalianOrdinary(corpus,ordinary,{family,blob,gospelVariant,gospelDraft}){
 if(ordinary.productionApproved!==false||ordinary.locale!=='it'||ordinary.source[family==='LOW'?'lowBlob':'sungBlob']!==blob)throw Error('ORDINARY_PIN');
 const rows=new Map(ordinary.rows.map(x=>[x.cueId,x])),held=new Map(ordinary.held.map(x=>[x.cueId,x]));
 const result=clone(corpus);
 for(const b of result.blocks)for(const u of b.units??[]){
  if(b.Proper_Slot||(!u.latin&&!u.english))continue;
  const r=rows.get(u.cue_id);
  if(r){if(r.blockId!==b.Block_ID||r.latinByFamily[family]!==u.latin||r.status!=='PROVISIONAL_EDITORIAL')throw Error('CUE_SOURCE:'+u.cue_id);u.italian=r.it;}
  else if(u.cue_id==='AO.SM.C0084'){
   if(gospelDraft?.latin!==gospelVariant?.lat||!gospelDraft.it)throw Error('GOSPEL_OWNER');u.italian=gospelDraft.it;u.italianSelectedLatin=gospelVariant.lat;
  }else if(held.get(u.cue_id)?.category==='CEREMONIAL_ACTION'&&u.latin?.startsWith('[')&&actions[u.cue_id])u.italian=actions[u.cue_id];
  else throw Error('UNTRANSLATED_CUE:'+u.cue_id);
 }
 return result;
}
export function attachItalianResolvedProper(resolution,day){
 if(resolution.date!==day.date||resolution.day?.main?.id!==day.principalId||resolution.proper?.status!=='ready'||day.readerLaunchAllowed!==false||day.productionApproved!==false||day.holds.length||day.slots.length!==10)throw Error('DATE_REVIEW_HOLD');
 const p=clone(resolution.proper.data);
 if(p.sourcePath!==day.path||p.inheritedProper!==day.inherited||p.showGloria!==day.showGloria||p.showCredo!==day.showCredo||p.calendarCommemorations.length||p.preparatoryLessons.length||p.sequence?.lat||p.preGospelChants.length!==1||p.preGospelChants[0].text.lat!==p.gradual.lat)throw Error('PROPER_OWNER');
 for(const s of day.slots){
  const field=fields[s.slot];if(!field||!s.it||typeof s.it!=='string')throw Error('SLOT');
  const original=p[field],row=Array.isArray(original)?original[0]:original;
  if((Array.isArray(original)&&original.length!==1)||(row.lat??row.la)!==s.latin)throw Error('LATIN_SLOT:'+s.slot);
  const it=s.slot==='PREFACE'?(s.sourceKey==='Trinitate'?'Santissima Trinità':'Prefazio comune')+'\n℣. '+s.it:s.it;
  const translated={...row,it};p[field]=Array.isArray(original)?[translated]:translated;
  const alias={collects:'collect',secrets:'secret',postcommunions:'postcommunion'}[field];if(alias)p[alias]=translated;
 }
 p.preGospelChants=[{...p.preGospelChants[0],text:{...p.gradual}}];
 p.principalCelebrationId=day.principalId;p.selectedMassDate=day.date;
 return p;
}
export const italianActionCount=Object.keys(actions).length;
