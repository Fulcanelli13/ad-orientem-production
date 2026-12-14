// Review-only projection of already-resolved canonical variants.
export function projectItalianVariant(doc,{preview,language,profile,id,latin,referenceState,book}={}){
 if(doc?.schema!=='AO_IT_ORDINARY_VARIANTS_V1'||doc.locale!=='it'||doc.productionApproved!==false||preview!==true||language!=='it')return null;
 const rows=doc.rows.filter(r=>r.profile===profile&&r.id===id&&r.latin===latin&&(profile!=='GOSPEL_HEADING'||r.referenceState===referenceState&&r.book===book));
 if(rows.length!==1)return null;
 const r=rows[0];return Object.freeze({id,latin,it:r.it,kind:r.kind,profile,language:'it',status:'PROVISIONAL_EDITORIAL',productionApproved:false});
}
