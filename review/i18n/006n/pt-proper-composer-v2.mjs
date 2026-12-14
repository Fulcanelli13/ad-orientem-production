// AO-I18N-006N derived from 006K blob 7354b6ecbfa0e5d33d8607e52cdff9963d60da38; additional exact conclusion keys.
// AO-I18N-006K — bounded source-witness composition, not a calendar or release resolver.
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const SLOT_KEYS=Object.freeze({INTROIT:"Introitus",COLLECT_SET:"Oratio",EPISTLE_OR_LESSON:"Lectio",GRADUAL:"Graduale",GOSPEL:"Evangelium",OFFERTORY:"Offertorium",SECRET_SET:"Secreta",COMMUNION:"Communio",POSTCOMMUNION_SET:"Postcommunio"});
const ORATIONS=new Set(["COLLECT_SET","SECRET_SET","POSTCOMMUNION_SET"]);
const CONCLUSIONS=new Set(["Per Dominum","Per eumdem","Per eundem","Per Dominum eiusdem","Qui vivis","Qui tecum","Qui tecum eiusdem"]);
const freeze=o=>Array.isArray(o)?Object.freeze(o.map(freeze)):o&&typeof o==="object"?Object.freeze(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,freeze(v)]))):o;
function parse(raw){
 if(typeof raw!=="string")throw Error("RAW_REQUIRED");
 const by=new Map();let current=null;
 for(const [i,line] of raw.split(/\r?\n/).entries()){
  const m=line.match(/^\[([^\]]+)\](.*)$/);
  if(m){current={key:m[1],condition:m[2].trim(),headingLine:i+1,lines:[]};if(!by.has(m[1]))by.set(m[1],[]);by.get(m[1]).push(current);}
  else if(current)current.lines.push({line:i+1,raw:line});
 }
 return by;
}
const exact=(by,key)=>{const a=by.get(key);return a?.length===1&&!a[0].condition?a[0]:null;};
const marker=/^(?:v\.|V\.|R\.|r\.)\s*/;
function rows(section,source){
 if(!section)throw Error("MISSING_OR_AMBIGUOUS_SECTION");
 const out=[];
 for(const {line,raw} of section.lines){
  const t=raw.trim();if(!t)continue;
  if(t==="_"){out.push({kind:"SEPARATOR",source,line,raw});continue;}
  if(t.startsWith("!")){out.push({kind:"ANNOTATION_REVIEW",source,line,raw});continue;}
  if(/^[$&@]/.test(t)){out.push({kind:"MACRO",source,line,raw,token:t});continue;}
  if(/^\(|^#|<[^>]*>|\bwait\d+\b/i.test(t)){out.push({kind:"CONTROL_REVIEW",source,line,raw});continue;}
  out.push({kind:"TEXT",source,line,raw,text:t.replace(marker,"").replace(/\s*~\s*$/,""),roleMarker:t.match(marker)?.[0].trim()??null});
 }
 return out;
}
function sectionWitness(section,source){return rows(section,source);}
function composeSlot(slot,key,formulary,prayers,policy,sourceKind="proper"){
 const section=exact(formulary,key);
 if(!section)return {slot,sourceKey:key,status:"HELD_SECTION",rows:[],issues:["MISSING_OR_AMBIGUOUS_SECTION"]};
 const input=rows(section,sourceKind),out=[],issues=[];
 for(const row of input){
  if(row.kind==="CONTROL_REVIEW"){issues.push("CONTROL_REVIEW");out.push(row);continue;}
  if(row.kind!=="MACRO"){out.push(row);continue;}
  if(row.token==="&Gloria"&&slot==="INTROIT"){
   if(policy.introitDoxology===false){out.push({...row,kind:"OMITTED_BY_EXPLICIT_POLICY"});continue;}
   if(policy.introitDoxology!==true){issues.push("INTROIT_DOXOLOGY_POLICY_REQUIRED");out.push(row);continue;}
   const s=exact(prayers,"Gloria");if(!s){issues.push("MISSING_GLORIA");out.push(row);continue;}
   const expanded=sectionWitness(s,"prayers");if(expanded.some(x=>x.kind!=="TEXT")){issues.push("GLORIA_SOURCE_CONTROL");out.push(row);continue;}
   out.push({...row,kind:"RESOLVED_MACRO",expanded});continue;
  }
  const m=row.token.match(/^\$(.+?)\.?$/);
  if(ORATIONS.has(slot)&&m&&CONCLUSIONS.has(m[1])){
   const s=exact(prayers,m[1]);
   if(!s){issues.push("CONCLUSION_MISSING");out.push(row);continue;}
   let expanded=sectionWitness(s,"prayers");
   if(m[1]==="Per eumdem"&&policy.resolveConcordantConclusion===true){
    const parallel=exact(prayers,"Per eundem");
    const alternate=parallel?sectionWitness(parallel,"prayers"):[];
    const body=a=>a.filter(x=>x.roleMarker!=="R.").map(x=>x.raw);
    if(JSON.stringify(body(expanded))===JSON.stringify(body(alternate))&&alternate.filter(x=>x.roleMarker==="R.").length===1&&expanded.every(x=>x.kind==="TEXT")&&alternate.every(x=>x.kind==="TEXT")){
      if(!expanded.some(x=>x.roleMarker==="R."))expanded=[...expanded,...alternate.filter(x=>x.roleMarker==="R.").map(x=>({...x,concordantSection:"Per eundem"}))];
    }
   }
   const response=expanded.filter(x=>x.kind==="TEXT"&&x.roleMarker==="R.");
   if(expanded.some(x=>x.kind!=="TEXT")||response.length!==1){issues.push("CONCLUSION_RESPONSE_UNVERIFIED:"+m[1]);out.push({...row,kind:"HELD_MACRO",expanded});continue;}
   // Preserve explicit response ownership; never flatten Secret's final audible tail.
   out.push({...row,kind:"RESOLVED_MACRO",expanded,compositionBoundary:"CANONICAL_ORATION_CONCLUSION_REQUIRED"});continue;
  }
  issues.push("UNSUPPORTED_MACRO:"+row.token);out.push(row);
 }
 if(!out.some(r=>r.kind==="TEXT"))issues.push("NO_DIRECT_PRAYER_TEXT");
 if(ORATIONS.has(slot)&&!out.some(r=>r.kind==="RESOLVED_MACRO"))issues.push("ORATION_CONCLUSION_UNRESOLVED");
 return {slot,sourceKey:key,status:issues.length?"HELD":"COMPOSED_WITNESS",rows:out,issues};
}
export function composePTProperReview(bundle,id,policy){
 if(bundle?.schema!=="AO_PT_PROPER_SOURCE_BUNDLE_V1"||bundle.productionApproved!==false||!own(bundle.sources,id))throw Error("INVALID_SOURCE_ID");
 if(!policy||policy.edition!=="1962"||typeof policy.prefaceKey!=="string"||typeof policy.gradualKey!=="string"||!["Graduale","GradualeF"].includes(policy.gradualKey)||typeof policy.introitDoxology!=="boolean")throw Error("EXPLICIT_SELECTION_REQUIRED");
 if(policy.commemorations!==0)throw Error("COMMEMORATIONS_NOT_IMPLEMENTED");
 const source=bundle.sources[id],by=parse(source.raw),prayers=parse(bundle.common.prayers.raw),prefaces=parse(bundle.common.prefaces.raw);
 const slots=Object.fromEntries(Object.entries(SLOT_KEYS).map(([slot,key])=>[slot,composeSlot(slot,slot==="GRADUAL"?policy.gradualKey:key,by,prayers,policy)]));
 // A selected Paschal preface still contains conditional alternatives; never choose a clause from its heading.
 slots.PREFACE=composeSlot("PREFACE",policy.prefaceKey,prefaces,prayers,policy,"prefaces");
 if(policy.prefaceKey==="Pasch"&&["VIGIL_NIGHT","OCTAVE_DAY","EASTERTIDE"].includes(policy.paschalVariant)){
   const s=exact(prefaces,"Pasch"),r=s?rows(s,"prefaces"):[];
   const expected=["ANNOTATION_REVIEW","TEXT","TEXT","CONTROL_REVIEW","TEXT","CONTROL_REVIEW","TEXT","TEXT"];
   const same=r.length===expected.length&&r.every((x,i)=>x.kind===expected[i])&&r[3].raw.trim()==="(sed tempore Passionis)"&&r[5].raw.trim()==="(sed octava Paschæ)"&&r[2].text==="principalmente neste tempo,"&&r[4].text==="principalmente nesta noite,"&&r[6].text==="principalmente neste dia,";
   if(same){
     const chosen={VIGIL_NIGHT:4,OCTAVE_DAY:6,EASTERTIDE:2}[policy.paschalVariant];
     slots.PREFACE={slot:"PREFACE",sourceKey:"Pasch",status:"COMPOSED_WITNESS",rows:r.map((x,i)=>[2,4,6].includes(i)&&i!==chosen||[3,5].includes(i)?{...x,kind:"OMITTED_BY_EXPLICIT_POLICY"}:x),issues:[],paschalVariant:policy.paschalVariant};
   }
 }

 const sequences=by.get("Sequentia");
 slots.SEQUENCE=sequences?composeSlot("SEQUENCE","Sequentia",by,prayers,policy):{slot:"SEQUENCE",status:"ABSENT_IN_SOURCE",rows:[],issues:[]};
 // Keep the entire pre-Gospel chant source together: Gradual may also contain Tract or two Alleluias.
 // Segmentation and applicability remain an independent canonical display qualification.
 return freeze({schema:"AO_PT_PROPER_COMPOSITION_REVIEW_V1",productionApproved:false,status:"REVIEW_ONLY",id,sourceBlob:source.blob,policy:{...policy},slots,releaseHolds:["EDITORIAL_RIGHTS_UNVERIFIED","CANONICAL_SELECTION_UNVERIFIED","COMMEMORATION_COMPOSITION_UNQUALIFIED","CHANT_SEGMENTATION_UNQUALIFIED","READER_RESPONSE_BOUNDARIES_UNQUALIFIED"]});
}
