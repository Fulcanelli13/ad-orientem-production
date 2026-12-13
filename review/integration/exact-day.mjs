export function localCivilDate(d=new Date()) {return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
export function validCivilDate(x){return typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x+"T00:00:00Z").toISOString().slice(0,10)===x;}
export function exactMassEntry(index,date,{requiem=false,fi=null}={}){
 if(!validCivilDate(date))return {code:"INVALID_DATE"};
 if(index?.schema!=="AO_MASS_PROPERS_INDEX_V1"||!Array.isArray(index.dates))return {code:"SOURCE_UNAVAILABLE"};
 const rows=index.dates.filter(x=>x?.date===date);if(rows.length!==1)return {code:rows.length?"SOURCE_AMBIGUOUS":"DATE_UNAVAILABLE"};
 const row=rows[0];if(row.status!=="READY"||!Array.isArray(row.files)||!row.files.length)return {code:"DATE_UNAVAILABLE"};
 if(requiem&&row.requiem!==true)return {code:"REQUIEM_UNAVAILABLE"};
 const k=fi===null?row.defaultIndex:fi;
 if(!Number.isInteger(k)||k<0||k>=row.files.length)return {code:"FORMULARY_UNAVAILABLE"};
 const file=row.files[k]?.file;if(typeof file!=="string"||!new RegExp("^"+date+"(?:-[0-9]+)?\\.json$").test(file))return {code:"SOURCE_MISMATCH"};
 return {code:"READY",row,k,file};
}
export function exactMassPayload(p,selection,date){return selection?.code==="READY"&&p?.date===date&&p?.formulary?.index===selection.k&&p.isRequiem===selection.row.requiem&&p.slots&&typeof p.slots==="object"&&!Array.isArray(p.slots);}
