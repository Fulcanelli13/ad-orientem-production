// Review workbench model, not a LIVE runtime. Raw canonical cue inventory
// is grouped by exact donor macro/block/cut definitions; no timing or rubric
// inference. Source excerpts and provisional candidates are editorial evidence.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
export function buildPTWorkbench({corpus,sections,canon,cardMap,prior,priorMap,priorSegments,completion,readerPackage,devotions,calendar,properResults}){
 if([cardMap,prior,completion,readerPackage,devotions,calendar].some(d=>d.productionApproved!==false))throw Error("REVIEW_ONLY");
 const ordered=[...corpus.blocks].sort((a,b)=>a.Display_Order-b.Display_Order);
 const units=ordered.flatMap(b=>b.units.map(u=>({...u,blockId:b.Block_ID,macroId:b.Macro_ID})));
 const byId=new Map(units.map(u=>[u.cue_id,u]));
 if(byId.size!==units.length)throw Error("DUPLICATE_CUE");
 const candidates=new Map();
 const put=(ids,text,kind,source,note=null)=>{
   if(ids.some(id=>!byId.has(id)||candidates.has(id)))throw Error("CANDIDATE_OWNERSHIP");
   const entry={key:ids.join("+"),ids,text,kind,source,note};for(const id of ids)candidates.set(id,entry);
 };
 // Use the independently pinned prior candidate and exact fragment review.
 const sourceByCue=new Map(priorMap.rows.flatMap(r=>r.cueIds.map(id=>[id,r])));
 const segmentByCue=new Map(priorSegments.rows.map(r=>[r.id,r]));
 for(const [id,r] of Object.entries(prior.byCue)){
   const segment=segmentByCue.get(id),witness=sourceByCue.get(id);
   if(!witness?.source)throw Error("MISSING_PRIOR_WITNESS:"+id);
   const source=segment?segment.fragments.map(f=>priorSegments.source.path+":"+f.line+":"+f.startColumn+"-"+f.endColumn).join("; "):priorMap.upstream.sources[witness.source.key].path+":"+witness.source.startLine+"-"+witness.source.endLine;
   put([id],r.text,segment?"EDITORIAL_SEGMENT":"INDIVIDUAL_WITNESS",source,segment?.note??witness.note??null);
 }
 for(const r of completion.rows)put(r.cueIds,r.text,r.kind,r.fragments.map(x=>x.key+":"+x.line).join("; "),r.note);
 for(const [id,key] of Object.entries(readerPackage.index)){
   const e=readerPackage.packages.find(p=>p.module==="mass-reader").entries[key];
   if(e.reviewKind==="FIXED_PROPER_FOLLOWUP"){
     if(candidates.has(id))throw Error("FOLLOWUP_OVERWRITE");
     put([id],e.text,e.reviewKind,e.provenance.source);
   }
 }
 const base=sections.ordinarySungSections.map(s=>({id:s.sectionId,blocks:ordered.filter(b=>b.Macro_ID==="AO.SM.M"+String(s.sequence).padStart(2,"0")).map(b=>b.Block_ID)}));
 const canonical=[...base.slice(0,13),...canon.segments.map(s=>({id:s.id,blocks:s.blockIds})),...base.slice(18)];
 const seen=new Set(),cards=[];
 for(const source of canonical){
  const sourceUnits=units.filter(u=>source.blocks.includes(u.blockId));
  const rows=cardMap.rows.filter(r=>r.sourceSectionId===source.id);
  if(!rows.length||!sourceUnits.length)throw Error("MISSING_CARD_SOURCE:"+source.id);
  let start=0;
  for(const [i,row] of rows.entries()){
   let end=sourceUnits.length-1;
   if(row.sourceCutAfter){
    const cut=row.sourceCutAfter;
    if(cut.cue!=null)end=sourceUnits.findIndex(u=>u.cue_id==="AO.SM.C"+String(cut.cue).padStart(4,"0"));
    else if(cut.block)end=sourceUnits.findLastIndex(u=>u.blockId==="AO.SM."+cut.block);
    else throw Error("UNSUPPORTED_CUT");
   }
   if(end<start||end>=sourceUnits.length)throw Error("INVALID_CARD_CUT:"+row.cardId);
   const group=sourceUnits.slice(start,end+1);start=end+1;
   for(const u of group){if(seen.has(u.cue_id))throw Error("OVERLAPPING_CARD");seen.add(u.cue_id);}
   const local=new Set(group.map(u=>u.cue_id)),shown=new Set(),items=[];
   for(const u of group){
    const c=candidates.get(u.cue_id);
    if(c){
      if(shown.has(c.key))continue;shown.add(c.key);
      if(c.ids.some(id=>!local.has(id)))throw Error("GROUP_CROSSES_CARD:"+c.key);
      items.push({...c,latin:c.ids.map(id=>byId.get(id).latin??null),english:c.ids.map(id=>byId.get(id).english??null),blockIds:[...new Set(c.ids.map(id=>byId.get(id).blockId))]});
    }else{
      const remainder=completion.remaining.find(x=>x.id===u.cue_id);
      items.push({key:u.cue_id,ids:[u.cue_id],kind:remainder?.kind??"UNRESOLVED",text:null,latin:[u.latin??null],english:[u.english??null],source:u.proper_slot??u.clock??null,blockIds:[u.blockId]});
    }
   }
   cards.push({id:row.cardId,title:row.ptTitle,englishTitle:row.englishTitle,sourceSectionId:source.id,optional:source.id==="AO.CARD.024"&&row.ordinal===1,items});
  }
  if(start!==sourceUnits.length)throw Error("CARD_REMAINDER");
 }
 if(cards.length!==65||seen.size!==units.length||new Set(cards.map(x=>x.id)).size!==65)throw Error("INCOMPLETE_CARD_INVENTORY");
 const dateTitles=Object.fromEntries(calendar.entries.map(e=>[e.id,e.title]));
 const proper=properResults.map(p=>({
   id:p.id,title:dateTitles[p.id]??p.id,policy:p.policy,releaseHolds:p.releaseHolds,
   specialSections:p.specialSections,referenceTrace:p.referenceTrace,
   slots:Object.entries(p.slots).map(([slot,s])=>({slot,status:s.status,issues:s.issues,lines:s.rows.flatMap(r=>{
      if(r.kind==="RESOLVED_MACRO")return r.expanded.map(x=>({text:x.text??null,kind:x.roleMarker==="R."?"RESPONSE_WITNESS":x.kind,source:x.sourcePath+":"+x.sourceLine,via:r.referenceVia??null}));
      return [{text:r.kind==="TEXT"?r.text:r.raw,kind:r.kind,source:r.sourcePath+":"+r.sourceLine,via:r.referenceVia??null}];
   })}))
 }));
 const model={schema:"AO_PT_EDITORIAL_WORKBENCH_V1",productionApproved:false,status:"REVIEW_ONLY",cards,proper,devotions:devotions.entries.map(e=>({id:e.id,status:e.status,note:e.note,reference:e.reference,witnesses:e.witnesses.map(w=>({source:devotions.upstream.sources[w.key].path+":"+w.startLine+"-"+w.endLine,text:w.lines.join("\n")}))})),calendar:{titles:dateTitles,dates:calendar.dates.map(r=>({date:r.date,primary:r.primary,secondary:r.secondary})),summary:calendar.summary},summary:{cards:cards.length,canonicalEntries:seen.size,witnessedCueIds:candidates.size,properFormularies:proper.length,devotionalStages:devotions.entries.length,calendarTitles:calendar.entries.length,calendarDates:calendar.dates.length}};
 return freeze(model);
}
