// Compare exact retained section boundaries and redirects to raw pinned sources.
// Does not qualify the historical edition, translation or selection.
export function auditRawItalianProperWitnesses(doc,raw){
 let checks=0;const check=(x,reason)=>{if(!x)throw Error(reason);checks++};
 const pins=doc.sourcePins;
 const span=w=>{
  const p=pins[w.path];check(!!p,'pin '+w.path);check(p.sha===w.blob,'blob '+w.path);check((p.ref??null)===(w.ref??null),'ref '+w.path);
  const rows=raw[w.path].split(/\r?\n/);check(rows[w.startLine-1].trim()==='['+w.key+']','heading '+w.path+' '+w.key);
  check(w.endLine===rows.length||/^\[/.test(rows[w.endLine]),'end boundary '+w.path+' '+w.key);
  return rows.slice(w.startLine,w.endLine).filter(x=>x.trim());
 };
 let sections=0,redirects=0,archives=0;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(const f of doc.formularies)for(const s of f.sections){
  const original=span(s.source), resolved=s.redirect?span(s.redirect):original;
  if(s.redirect){
   redirects++;if(s.redirect.ref)archives++;
   const normalized=s.redirect.path.replace(/^obsolete\/missa\/Latin\//,'').replace(/\.txt$/,'');
   const allowed=['@'+normalized,'@'+normalized+':'+s.redirect.key];
   check(original.some(x=>allowed.includes(x.trim())),'redirect target '+f.id+':'+s.key);
   check(s.redirect.key===s.key||s.key==='Commemoratio '+s.redirect.key,'redirect section '+s.key);
  }
  check(!resolved.some(x=>x.startsWith('@')),'unexpanded redirect '+s.key);
  check(same(resolved.filter(x=>!/^!|^&|^\$/.test(x)),s.latinLines),'latin '+s.key);
  check(same(resolved.filter(x=>x.startsWith('!')),s.referenceLines),'refs '+s.key);
  check(same(resolved.filter(x=>/^[&$]/.test(x)),s.directives),'directives '+s.key);
  check(Array.isArray(s.it)&&s.it.length>0,'candidate '+s.key);sections++;
 }
 return {checks,sections,redirects,archives};
}
