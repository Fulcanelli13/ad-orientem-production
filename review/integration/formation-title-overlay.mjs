// AO-INTEGRATION-002: presentation-only overlay; no canonical text or approval mutation.
const EXPECTED=Object.freeze({apologetics:60,crisis:81});
const held=code=>Object.freeze({status:code,titles:Object.freeze(Object.create(null))});
export function qualifyFormationTitles(corpus,data,document){
 if(!Object.hasOwn(EXPECTED,corpus))return held("NOT_APPLICABLE");
 if(document?.schema!=="ao.formation.fr-titles.v1"||document.status!=="PROVISIONAL_TRANSLATION")return held("OVERLAY_HELD");
 const items=data?.items,rows=document.files?.[corpus+".json"];
 if(data?.id!==corpus||!items||!rows||Array.isArray(items)||Array.isArray(rows)||Object.keys(items).length!==EXPECTED[corpus]||Object.keys(rows).length!==EXPECTED[corpus])return held("OVERLAY_HELD");
 const titles=Object.create(null);
 for(const [id,item] of Object.entries(items)){
  const row=Object.hasOwn(rows,id)?rows[id]:null;
  if(item?.id!==id||typeof item.title?.en!=="string"||item.title.fr!=null||!row||row.en!==item.title.en||typeof row.fr!=="string"||!row.fr.trim()||row.fr.length>1000)return held("OVERLAY_HELD");
  titles[id]=row.fr;
 }
 return Object.freeze({status:"PROVISIONAL_TRANSLATION",titles:Object.freeze(titles)});
}
export function formationTitle(item,overlay,language){
 const provisional=language==="fr"&&overlay?.status==="PROVISIONAL_TRANSLATION"&&Object.hasOwn(overlay.titles,item.id);
 return Object.freeze({text:provisional?overlay.titles[item.id]:(language==="fr"?(item.title?.fr??item.title?.en):item.title?.en)??"",provisional,language:provisional||language==="fr"&&item.title?.fr?"fr":"en"});
}
