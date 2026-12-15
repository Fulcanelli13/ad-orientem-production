const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const br=x=>esc(x).replace(/\n/g,'<br>');
export function selectSpanishReview({preview,proper,date,fi,seq}){
 const result={ordinary:[],propers:[],available:false,date,fi,productionApproved:false};
 if(preview!==true||!proper||proper.isRequiem||!Array.isArray(seq)||proper.date!==date||proper.formulary?.index!==fi)return result;
 const packet=DATA.propers.find(x=>x.date===date&&x.fi===fi&&x.path===proper.sourcePath);if(!packet)return result;
 // The selected Proper and canonical sequence remain authoritative. Fail closed on drift.
 const find=(id,match)=>seq.flatMap(x=>match(x.b)?x.units.filter(u=>u.c===id):[]);
 for(const row of packet.rows){const hits=find(row.id,b=>b.slot===row.slot);if(hits.length!==1||hits[0].la!==row.la)return result;}
 result.available=true;
 for(const row of DATA.ordinary){const hits=find(row.id,b=>b.id===row.block);if(hits.length===1&&row.latinForms.includes(hits[0].la))result.ordinary.push({...row,la:hits[0].la,runtimeAllowed:false});}
 for(const row of packet.rows)result.propers.push({...row,runtimeAllowed:false});return result;
}
export function renderSpanishReview(r){
 const card=(row,source)=>`<details class="mr-row"><summary>${esc(row.id)} · Candidato no aprobado</summary><div lang="la"><b>Latine</b><p>${br(row.la)}</p></div><div lang="es"><b>Español</b><p>${br(row.es)}</p></div><small>${esc(source)}</small></details>`;
 return `<div lang="es"><h2>Comparación de fuentes</h2><p class="mr-note warn">Revisión privada, parcial y no aprobada para la lectura litúrgica. No cambia el Ordinario, los Propios, el idioma de lectura ni la secuencia de la Misa.</p>${!r.available?'<p>No hay una muestra vinculada al formulario actual.</p>':`<p>${esc(r.date)} · formulario ${r.fi+1} · ${r.ordinary.length} elementos del Ordinario · ${r.propers.length} del Propio</p><h3>Ordinario</h3>${r.ordinary.map(row=>card(row,row.source[0]+' · '+row.source[1]+' · L'+row.source[2])).join('')}<h3>Propio</h3>${r.propers.map(row=>card(row,row.fragments.map(f=>f[1]+' · L'+f[2]).join(' / '))).join('')}`}<button class="mr-link" data-a="es-source-review-back">Volver a las opciones de lectura</button></div>`;
}
