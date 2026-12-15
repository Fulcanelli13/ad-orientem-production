// Review-only source offset indexer. Pass decoded pinned blob contents and corresponding witness spec.
export function indexWitness(spec,source,lang){
 const a=source.split(/\r?\n/),selected=new Set(spec.lines);let checks=0;
 const assert=(v,msg)=>{checks++;if(!v)throw Error(msg)};
 assert(selected.size===spec.lines.length,"duplicate source lines");
 assert(spec.lines.every((x,i)=>i===0||spec.lines[i-1]<x),"not ordered");
 const rows=spec.lines.map(line=>{
   const value=a[line-1];assert(typeof value==="string"&&value.trim().length>0,"empty selected line");
   assert(!/^\s*(?:!|@|\[Evangelium|_+$)/.test(value),"source directive selected");
   const markers=[...value.matchAll(/(?:^|\s)([CJS])\.(?=\s)/g)].map(m=>({role:m[1],offset:m.index+m[0].lastIndexOf(m[1])}));
   for(const m of markers)assert(value.slice(m.offset,m.offset+2)===m.role+".","marker mismatch");
   return {line,lengthUtf16:value.length,markers,initialRoleExplicit:markers[0]?.offset===0,requiresLeadingRoleReview:markers[0]?.offset!==0};
 });
 const pause=a[spec.pauseLine-1];const m=lang==="la"?pause.match(/(?:!|\()Hic genuflectitur, et pausatur aliqu[aá]ntulum\.?\)?/i):pause.match(/\(Wszyscy klękają i modlą się w milczeniu\)/i);
 assert(!!m,"pause missing");
 assert(spec.pauseLine>=spec.lines[0]&&spec.pauseLine<=spec.lines.at(-1),"pause outside bounds");
 if(spec.duplicatePauseLine)assert(/klęka/i.test(a[spec.duplicatePauseLine-1]),"duplicate pause not found");
 for(const line of [...(spec.conditionalOmissions||[]),...(spec.editorialHeadingLines||[])])assert(!selected.has(line),"excluded line selected");
 return {rows,pause:{line:spec.pauseLine,startUtf16:m.index,endUtf16:m.index+m[0].length,duplicateLine:spec.duplicatePauseLine||null},counts:{markers:rows.reduce((n,r)=>n+r.markers.length,0),lines:rows.length,leadingRoleReview:rows.filter(r=>r.requiresLeadingRoleReview).length,roles:Object.fromEntries(["C","J","S"].map(k=>[k,rows.reduce((n,r)=>n+r.markers.filter(m=>m.role===k).length,0)]))},checks};
}
