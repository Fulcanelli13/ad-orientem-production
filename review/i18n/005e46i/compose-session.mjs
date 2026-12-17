import {reconcileOrdinary} from '../005e46f/ordinary-overlay.mjs';
import {buildGroupedReview} from '../005e46g/grouped-review.mjs';
import {selectCanonReview} from '../005e46h/canon-review.mjs';
export function composeSession(e,{date,form,sourcePath,blob,mode="REVIEW",rite="ORDINARY"}){
 if(mode!=="REVIEW"||rite!=="ORDINARY"||!["LOW","SUNG"].includes(form))throw Error("ES_SESSION_GATE");
 const meta=e.dates[date],session=e.base.sessions.find(x=>x.date===date&&x.form===form&&x.sourcePath===sourcePath);
 if(!meta||!session||meta.blob!==blob||meta.sourcePath!==sourcePath||!meta.showGloria||!meta.showCredo||meta.isRequiem||meta.riteProfile!=="ordinary_mass"||meta.commemorations.length)throw Error("ES_SESSION_IDENTITY");
 for(const x of [e.base,e.parity,e.grouped,e.canon,e.supplement,e.binding])if(x.productionApproved!==false||x.runtimeAllowed!==false)throw Error("ES_REVIEW_LEDGER");
 const grouped=buildGroupedReview(reconcileOrdinary(e.base,e.parity),e.grouped,form),rows=grouped.rows;
 const c=e.canon,common=c.variants.find(x=>x.k==="common"),canonical=selectCanonReview(c,{window:null,form,contextualLatin:{communicantes:common.nativeLA,continuation:c.continuation.la,hanc:c.hanc.baseLA,hancEnd:c.hanc.endLA}});
 const canonMembers=[["COMMUNICANTES",157,158],["COMMUNICANTES_CONTINUATION",159,160],["HANC_IGITUR",161],["HANC_CONCLUSION",162]];
 const id=n=>"AO.SM.C"+String(n).padStart(4,"0"),covered=new Set(),spans=[...grouped.groupSpans];
 for(const [key,...ns] of canonMembers){const v=canonical.groups.find(x=>x.id===key),members=ns.map(id),native=members.map(k=>rows.find(x=>x.cueId===k));if(!v||native.some(x=>!x||x.es!==null)||native.map(x=>x.la).join(key==="COMMUNICANTES_CONTINUATION"?"\n":" ")!==v.la)throw Error("ES_CANON_MEMBER_DRIFT");spans.push({groupId:"CANON."+key,block:native[0].block,cueIds:members,la:v.la,es:v.es,placement:"REVIEW_BLOCK_ONLY",runtimeAllowed:false})}
 for(const span of spans)for(const k of span.cueIds){if(covered.has(k))throw Error("ES_GROUP_DUPLICATE");covered.add(k)}
 const blocks=[],byBlock=new Map(),properSeen=new Set();
 for(const row of rows){let b=byBlock.get(row.block);if(!b){b={id:row.block,slot:row.slot,rows:[],groupSpans:spans.filter(x=>x.block===row.block),runtimeAllowed:false};byBlock.set(row.block,b);blocks.push(b)}
 if(row.slot){if(b.rows.length)continue;const proper=session.proper.filter(x=>row.slot==="ALLELUIA_TRACT_SEQUENCE"?x.status==="CERTIFIED_BOUNDARY_EDITORIAL_ES"&&x.liturgicalSlot==="ALLELUIA":x.nativeSlot===row.slot&&!(x.status==="CERTIFIED_BOUNDARY_EDITORIAL_ES"&&x.liturgicalSlot==="ALLELUIA"));
 for(const p of proper){if(properSeen.has(p.reviewId))throw Error("ES_PROPER_DUPLICATE");properSeen.add(p.reviewId);b.rows.push({...p,owner:"PROPER",runtimeAllowed:false})}continue}
 const guide=e.supplement.guides.find(x=>x.id===row.cueId),proposal=e.supplement.proposals.find(x=>x.id===row.cueId),blessing=c.gospelBlessings[0];let es=row.es,status=row.status,owner="ORDINARY";
 if(guide){if(row.la!==guide.la)throw Error("ES_GUIDE_DRIFT");owner="GUIDE";status=guide.status}
 else if(proposal?.status==="SOURCE_BOUND_EDITORIAL_CANDIDATE"){const f=proposal.rows.find(x=>x.form===form);if(!f?.match||f.la!==row.la)throw Error("ES_PROPOSAL_DRIFT");es=proposal.esProposal;status=proposal.status}
 else if(row.cueId===id(80)&&blessing.latinMatch&&blessing.nativeLA===row.la){es=blessing.proposal;status="SELF_BLESSING_TEMPLATE_CANDIDATE"}
 if(covered.has(row.cueId)){if(es!==null)throw Error("ES_GROUP_DOUBLE_TEXT");status="GROUP_REVIEW_MEMBER"}
 if(row.cueId===id(84))status="DYNAMIC_GOSPEL_HEADING_DUPLICATION_HELD";
 b.rows.push({...row,es,status,owner,esGuide:guide?.esGuide??null,runtimeAllowed:false});
 }
 if(properSeen.size!==session.proper.length)throw Error("ES_PROPER_COVERAGE");
 // This is the ordered template inventory, not effective buildSeq output.
 const ordinary=blocks.flatMap(b=>b.rows).filter(x=>x.owner==="ORDINARY"&&x.la),guides=blocks.flatMap(b=>b.rows).filter(x=>x.owner==="GUIDE"),individual=ordinary.filter(x=>x.es!==null).length,groupCount=ordinary.filter(x=>covered.has(x.cueId)).length;
 return {date,form,sourcePath,blob,blocks,coverage:{ordinaryTextUnits:ordinary.length,individual,groupCount,ordinaryHolds:ordinary.length-individual-groupCount,guideCandidates:guides.filter(x=>x.esGuide).length,properRows:properSeen.size,properHolds:session.proper.filter(x=>x.es===null).length},holds:ordinary.filter(x=>x.es===null&&!covered.has(x.cueId)).map(x=>({id:x.cueId,status:x.status})),scope:"ORDERED_TEMPLATE_REVIEW_NOT_EFFECTIVE_SESSION",productionApproved:false,releaseAuthorized:false,runtimeAllowed:false}
}
