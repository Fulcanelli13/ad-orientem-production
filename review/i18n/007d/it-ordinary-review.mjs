// AO-I18N-007D: standalone review adapter, never the production Mass reader.
const COMPOSITES=Object.freeze({
 'AO.SM.B016':{ids:['AO.SM.C0053','AO.SM.C0054'],text:'Gloria a Dio nell’alto dei cieli.'},
 'AO.SM.B027':{ids:['AO.SM.C0089','AO.SM.C0090'],text:'Credo in un solo Dio.'},
 'AO.SM.B044':{ids:['AO.SM.C0141','AO.SM.C0142'],text:'Rendiamo grazie al Signore nostro Dio.'}
});
const FIXED_LATIN_CUES=new Set(['AO.SM.C0173','AO.SM.C0179','AO.SM.C0180']);
const INVITATIONS=new Set(['AO.SM.C0036','AO.SM.C0072','AO.SM.C0108','AO.SM.C0208','AO.SM.C0253','AO.SM.C0130','AO.SM.C0135','AO.SM.C0242','AO.SM.C0269']);
const corrections=Object.freeze({
 'AO.SM.C0148':['Benedíctus qui venit','Benedíctus ✠ qui venit'],
 'AO.SM.C0153':['Antístite nostro et ómnibus','Antístite nostro N. et ómnibus'],
 'AO.SM.C0194':['lucis pacis','lucis et pacis']
});
const prefix=/^(?:S\.|M\.|R\.|V\.|℟\.|℣\.)\s*/u;
function approvedContext(c){return c?.preview===true&&c.language==='it'&&c.ordinaryProfile==='ORDINARY_BASELINE'&&['LOW','SUNG'].includes(c.family)}
export function createItalianOrdinaryReview({ordinary,titles}){
 if(ordinary?.schema!=='AO_IT_ORDINARY_EDITORIAL_V1'||ordinary.locale!=='it'||ordinary.productionApproved!==false||titles?.schema!=='AO_IT_READER_TITLES_V1'||titles.locale!=='it'||titles.productionApproved!==false)throw Error('INVALID_REVIEW_DATA');
 const byCue=new Map(ordinary.rows.map(r=>[r.cueId,r]));
 if(byCue.size!==ordinary.rows.length||ordinary.rows.some(r=>r.status!=='PROVISIONAL_EDITORIAL'||typeof r.it!=='string'||!r.it.trim()||/[<>]/.test(r.it)))throw Error('INVALID_CUE_DATA');
 const titleRows=[...titles.baselineLive,...titles.macroTitles,...titles.variants];
 const byTitle=new Map(titleRows.map(r=>[JSON.stringify([r.id,r.en]),r.it]));
 if(byTitle.size!==titleRows.length)throw Error('DUPLICATE_TITLE');
 function title({id,canonicalTitle},context){
  if(!approvedContext(context))return null;
  const text=byTitle.get(JSON.stringify([id,canonicalTitle]));
  return text?Object.freeze({id,canonicalTitle,displayTitle:text,language:'it',status:'PROVISIONAL_EDITORIAL',productionApproved:false}):null;
 }
 function cue(unit,blockId,context){
  if(!approvedContext(context)||!unit||typeof unit.latin!=='string'||unit.latin.startsWith('['))return null;
  if(context.corpusBlob!==ordinary.source[context.family==='LOW'?'lowBlob':'sungBlob'])return null;
  const r=byCue.get(unit.cue_id);
  if(!r||r.blockId!==blockId||r.latinByFamily[context.family]!==unit.latin||unit.proper_slot)return null;
  let latin=unit.latin;
  const rule=corrections[r.cueId];if(rule){if(!latin.includes(rule[0]))return null;latin=latin.replace(rule[0],rule[1]);}
  let it=r.it;
  const p=latin.match(prefix)?.[0]||'';if(p)it=p+it;
  return Object.freeze({id:r.cueId,blockId,sourceCueIds:Object.freeze([r.cueId]),latin,it,clock:unit.clock,kind:'EDITORIAL_PRAYER',displayLanguage:FIXED_LATIN_CUES.has(r.cueId)||INVITATIONS.has(r.cueId)||context.family==='SUNG'&&unit.clock==='SCHOLA_PUBLIC'?'LATIN':'ITALIAN',status:'PROVISIONAL_EDITORIAL',productionApproved:false});
 }
 function block(block,context){
  if(!approvedContext(context)||!block||block.Proper_Slot||!Array.isArray(block.units))return null;
  const all=block.units.filter(u=>u.latin&&!u.latin.startsWith('['));
  if(!all.length)return null;
  const rows=all.map(u=>cue(u,block.Block_ID,context));if(rows.some(r=>!r))return null;
  const rule=COMPOSITES[block.Block_ID];if(!rule)return Object.freeze(rows);
  const start=rows.findIndex(r=>r.id===rule.ids[0]);if(start<0||rule.ids.some((id,i)=>rows[start+i]?.id!==id))return null;
  const pair=rows.slice(start,start+rule.ids.length),joined=Object.freeze({...pair[0],id:rule.ids.join('+'),sourceCueIds:Object.freeze([...rule.ids]),latin:pair.map(r=>r.latin).join(' '),it:rule.text,displayLanguage:context.family==='SUNG'?'LATIN':pair[0].displayLanguage});
  return Object.freeze([...rows.slice(0,start),joined,...rows.slice(start+rule.ids.length)]);
 }
 return Object.freeze({title,cue,block,productionApproved:false});
}
