/* Review-only pure presentation and navigation model. No source text redistribution. */
export function createPassionReview(ledger){
 if(ledger.productionApproved!==false||ledger.schema!=="AO_PL_JOHN_PASSION_REVIEW_V1")throw Error("Review-only ledger required");
 const t=ledger.turns,p=t.findIndex(x=>x.role==="PAUSE");
 if(p<=0||p>=t.length-1||t.filter(x=>x.role==="PAUSE").length!==1||t[p].resume!=="MANUAL")throw Error("Invalid pause structure");
 if(new Set(t.map(x=>x.id)).size!==t.length)throw Error("Duplicate turn IDs");
 const label={C:"Ewangelista",J:"Chrystus",S:"Pozostałe osoby",PAUSE:"Uklęknij — chwila ciszy"};
 const posture=i=>i===p?"KNEEL":"STAND";
 function state(i=0,mode="LIVE"){if(!Number.isInteger(i)||i<0||i>=t.length||!["LIVE","MISSAL"].includes(mode))throw Error("Invalid review state");return {cursor:i,mode};}
 function step(s,action){
   state(s.cursor,s.mode);
   switch(action.type){
     case "SET_MODE":return state(s.cursor,action.mode);
     case "TIMER":return state(s.cursor,s.mode);
     case "NEXT":return s.cursor===p?s:state(Math.min(s.cursor+1,t.length-1),s.mode);
     case "RESUME":return s.cursor===p?state(p+1,s.mode):s;
     case "PREVIOUS":return state(Math.max(0,s.cursor-1),s.mode);
     case "SEEK":if(s.mode!=="MISSAL"||!Number.isInteger(action.cursor)||action.cursor<0||action.cursor>=t.length)return s;return state(action.cursor,s.mode);
     default:throw Error("Unknown action");
   }
 }
 function project(s){
  state(s.cursor,s.mode);
  const x=t[s.cursor],projectTurn=y=>({id:y.id,role:y.role,label:label[y.role],sourceSpans:{la:y.la,pl:y.pl},reviewStatus:y.reviewStatus,issues:y.issues});
  return {reviewOnly:true,productionApproved:false,sourceRights:ledger.rightsStatus,mode:s.mode,active:projectTurn(x),posture:posture(s.cursor),manualResumeRequired:s.cursor===p,liveSection:s.cursor<p?0:s.cursor===p?1:2,autoAdvance:false,latinFirst:true,parallelColumns:s.mode==="MISSAL",scholaAssignment:null,turns:s.mode==="MISSAL"?t.map(projectTurn):undefined};
 }
 return {state,step,project};
}
