// Offline/static-package admission gate. Browser host must supply independently
// trusted release digests from its build; never from query parameters or package input.
// No approvals are shipped by this review branch.
import {SLOT_ROLES,validLines,requiredSlots} from "./prayer-contract.mjs";
const hex=x=>typeof x==="string"&&/^[0-9a-f]{64}$/.test(x);
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const result=(status,extra={})=>Object.freeze({status,language:null,rows:null,...extra});
const freeze=x=>{if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
export async function admitPrayerPackage(bytes, trustedRelease, subtle=globalThis.crypto?.subtle){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength===0||bytes.byteLength>1048576)return result("INVALID_BYTES");
 if(!trustedRelease||trustedRelease.language!=="es"||!hex(trustedRelease.sha256)||!nonempty(trustedRelease.editionId)||
   !nonempty(trustedRelease.approvalId)||trustedRelease.rightsApproved!==true||trustedRelease.editorialApproved!==true||
   trustedRelease.ritualAlignmentApproved!==true)return result("NO_TRUSTED_RELEASE");
 const pin={sha256:trustedRelease.sha256,editionId:trustedRelease.editionId,approvalId:trustedRelease.approvalId};
 // Snapshot bytes and trust fields before any asynchronous operation.
 const copy=Uint8Array.from(bytes);
 let digest;try{digest=Array.from(new Uint8Array(await subtle.digest("SHA-256",copy)),b=>b.toString(16).padStart(2,"0")).join("")}catch{return result("INTEGRITY_UNAVAILABLE")}
 if(digest!==pin.sha256)return result("DIGEST_MISMATCH");
 let doc;try{doc=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(copy))}catch{return result("INVALID_JSON")}
 if(doc?.schema!=="AO_APPROVED_PRAYER_PACKAGE_V1"||doc.language!=="es"||doc.editionId!==pin.editionId||doc.approvalId!==pin.approvalId||
   doc.status!=="APPROVED"||!Array.isArray(doc.entries))return result("PACKAGE_MISMATCH");
 const entries=new Map();
 for(const e of doc.entries){
   if(!e||entries.has(e.id)||!validLines(e.id,e.lines)||e.status!=="APPROVED"||
      !nonempty(e.sourceRef)||!nonempty(e.rightsRef)||!nonempty(e.editorialRef)||!nonempty(e.alignmentRef))return result("INVALID_ENTRY");
   entries.set(e.id,freeze({id:e.id,lines:e.lines.map(l=>({role:l.role,text:l.text})),sourceRef:e.sourceRef}));
 }
 const select=(form,conclusion=false)=>{
   const ids=requiredSlots(form,conclusion);
   if(!ids)return result("INVALID_FORM");
   const missing=ids.filter(id=>!entries.has(id));
   if(missing.length)return result("FORM_INCOMPLETE",{missing:Object.freeze(missing)});
   return freeze({status:"READY",language:"es",form,conclusion,editionId:pin.editionId,approvalId:pin.approvalId,rows:ids.map(id=>entries.get(id))});
 };
 return Object.freeze({status:"ADMITTED",language:"es",editionId:pin.editionId,select});
}
export const REVIEW_TRUSTED_RELEASE=null;
