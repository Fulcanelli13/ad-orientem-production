// Explicit review-only display projection. Existing source owns speakers, clocks and dialogue policy.
const invitations=new Set(['AO.SM.C0036','AO.SM.C0072','AO.SM.C0108','AO.SM.C0208','AO.SM.C0253','AO.SM.C0130','AO.SM.C0135','AO.SM.C0242','AO.SM.C0269']);
const consecration=new Set(['AO.SM.C0173','AO.SM.C0179','AO.SM.C0180']);
const sungBlocks=new Set(['AO.SM.B016','AO.SM.B027','AO.SM.B062','AO.SM.B063']);
const mark=s=>String(s||'').match(/^(?:℣\.|℟\.|[VRSMD]\.)\s*/u)?.[0]||'';
function unitKind(u){const l=String(u.latin||'').trim(),clock=String(u.clock||'').toUpperCase();return l.startsWith('℟')||l.startsWith('R.')||clock.includes('RESPONSE')?'RESPONSE':l.startsWith('℣')||l.startsWith('V.')?'VERSICLE':'TEXT'}
export function createItalianSurfaces({review,projectResolvedReaderText,resolveOrdinarySpeaker,applySungSpeakerPrefix,correctSungPreparatoryAmen}){
 if([projectResolvedReaderText,resolveOrdinarySpeaker,applySungSpeakerPrefix,correctSungPreparatoryAmen].some(x=>typeof x!=='function'))throw Error('CANONICAL_PROJECTOR_REQUIRED');
 return function surface(block,context){
  if(!['LIVE','MISSAL','SIMPLE'].includes(context?.mode))return null;
  const rows=review.block(block,context);if(!rows)return null;
  const units=new Map(block.units.map(u=>[u.cue_id,u]));
  const result=[];
  for(const r of rows){
   const members=r.sourceCueIds.map(id=>units.get(id));if(members.some(x=>!x))return null;
   const source=members[0],speaker=resolveOrdinarySpeaker(source,{form:context.family,blockId:block.Block_ID});
   const clocks=members.map(u=>String(u.clock||'').toUpperCase()),single=members.length===1;
   const kind=speaker.kind??unitKind(source);
   let latin=r.latin,it=r.it;
   if(single){
    latin=applySungSpeakerPrefix(r.id,correctSungPreparatoryAmen(r.id,latin,{form:context.family}),{form:context.family});
    if(speaker.prefix&&/^Amen\.$/iu.test(it))it=speaker.prefix+' '+it;
    it=applySungSpeakerPrefix(r.id,it,{form:context.family});
   }
   // Composite dialogue retains source role mark, but never duplicates it under Latin.
   if(!single&&mark(latin)&&!mark(it))it=mark(latin)+it;
   const base={id:r.id,sourceCueIds:r.sourceCueIds,kind,latin,vernacular:it,speakerRole:speaker.role,speakerEvidence:speaker.evidence};
   if(context.mode!=='LIVE'){result.push(Object.freeze({...base,left:latin,right:it,productionApproved:false}));continue}
   const isSung=context.family==='SUNG'&&(clocks.includes('SCHOLA_PUBLIC')||sungBlocks.has(block.Block_ID)&&clocks.includes('PUBLIC_TEXT'));
   const displayLanguage=single&&(invitations.has(r.id)||consecration.has(r.id))?'LATIN_CUE':isSung?'LATIN':clocks.includes('PRIEST_PRIVATE')?'VERNACULAR':null;
   const [rendered]=projectResolvedReaderText({status:'READY',paragraphs:[{...base,displayLanguage}]});
   result.push(Object.freeze({...rendered,productionApproved:false,locale:'it'}));
  }
  return Object.freeze(result);
 }
}
