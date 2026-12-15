export function createQualificationHook(bindHost,bind,manifest){
 let checks=0,rejects=0;const assert=(x,s)=>{if(!x)throw Error(s);checks++};
 const rows=[],boundSamples=[];
 const onModel=(c,r,out,capture)=>{
 const before=JSON.stringify(out.cards);
 const prepared={session:{resolvedMass:r,plan:{blessingAllowed:false,normalLastGospel:true}}};
 const host=bindHost(prepared,{secondConfiteor:false},out);
 const visible=out.cards.filter(host.visibleCardAllowed).map(host.planAwareCard);
 const omitted=out.cards.filter(c=>!host.visibleCardAllowed(c));
 assert(visible.every(c=>!["AO.CARD.003","AO.CARD.009"].includes(c.sourceSectionId??c.sectionId)),"Gloria/Credo leaked");
 assert(omitted.filter(c=>["AO.CARD.003","AO.CARD.009"].includes(c.sourceSectionId??c.sectionId)).length===(r.presentationMode==="LIVE"?7:2),"Gloria/Credo count");
 assert(visible.some(c=>(c.sourceSectionId??c.sectionId)==="AO.CARD.030"||c.sourceSequence===30),"Last Gospel");
 for(const [i,card] of visible.entries()){
 assert(host.visibleProgress(card)===String(i+1)+" / "+visible.length,"visible progress");
 assert((host.nextVisibleCard(card,"next")?.sectionId??null)===(visible[i+1]?.sectionId??null),"next");
 assert((host.nextVisibleCard(card,"previous")?.sectionId??null)===(visible[i-1]?.sectionId??null),"previous");
 }
 const input={composition:c,manifest,capture,visibleCards:visible,form:r.form,mode:r.presentationMode};
 const drafts=bind(input);
 assert(drafts.length===7&&drafts.every(d=>d.canRenderAsReading===false),"draft count");
 assert(JSON.stringify(out.cards)===before,"native mutation");
 const seq=drafts.find(x=>x.slot==="Sequentia");
 rows.push({mass:c.massNumber,form:r.form,mode:r.presentationMode,underlying:out.cards.length,visible:visible.length,hidden:omitted.length,gloriaCredoHidden:omitted.filter(c=>["AO.CARD.003","AO.CARD.009"].includes(c.sourceSectionId??c.sectionId)).length,sequenceNativePolicy:seq.nativeDisplayLanguage,sequenceProposedPolicy:seq.proposedPolicy,boundDrafts:drafts.length});
 if(r.form==="SOLEMN"){
 boundSamples.push({mass:c.massNumber,mode:r.presentationMode,productionApproved:false,canOpenLiveSession:false,drafts});
 const reject=x=>{let rejected=false;try{bind(x)}catch(e){rejected=String(e).includes("PT_REQUIEM_NATIVE_BIND:")}assert(rejected,"negative");rejects++};
 reject({...input,manifest:{...manifest,productionApproved:true}});
 reject({...input,capture:capture.map(x=>x.raw.id==="INTROIT.1"?{...x,raw:{...x.raw,latin:x.raw.latin+" altered"}}:x)});
 reject({...input,visibleCards:visible.map(x=>({...x,paragraphs:x.paragraphs.filter(p=>p.id!=="ALLELUIA_TRACT_SEQUENCE.1")}))});
 }
 };
 return {onModel,report:()=>({checks,rejects,rows,boundSamples})};
}
