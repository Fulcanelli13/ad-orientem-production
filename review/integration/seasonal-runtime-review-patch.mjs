// AO-INTEGRATION-006K: review-only patch for the pinned packed resolver.
// Not installed in production. Source identity and path must agree.
// Existing source and language failures remain visible; no generic fallback.
export function patchPinnedSeasonalRuntime(runtime,easterPrefaceModule){
  const replace=(needle,replacement)=>{
    if(runtime.split(needle).length!==2)throw Error("Patch anchor missing or ambiguous: "+needle.slice(0,100));
    runtime=runtime.replace(needle,()=>replacement);
  };
  const render=easterPrefaceModule.replace(/export (const|function) /g,"$1 ");
  replace("function seasonalPreface(day) {",render+"\nfunction seasonalPreface(day) {");
  replace("            const preface = await this.properResolver.resolvePreface(meta.preface || 'Communis', diagnostic);",`            // Exact source-owned seasonal exceptions, not calendar title or date guesses.
            const owner=String(main?.id||'');
            const exact=(id,source)=>!inherited&&owner===id&&path===source;
            const octave=/^tempora:Pasc0-([0-6]):1:w$/.exec(owner);
            const octaveDay=!!octave&&!inherited&&path==='Tempora/Pasc0-'+octave[1];
            const vigil=exact('tempora:Quad6-6r:1:vw','Tempora/Quad6-6r');
            const goodFriday=exact('tempora:Quad6-5r:1:bv','Tempora/Quad6-5r');
            const joseph=exact('sancti:03-19:1:w','Sancti/03-19')&&/^Prefatio=Joseph=Festivitáte;$/m.test(rules.raw);
            if(octaveDay||vigil) {meta.gloria=true;meta.credo=octaveDay;meta.preface='Pasch';}
            if(joseph)meta.preface='Joseph';
            let preface=goodFriday?{}:await this.properResolver.resolvePreface(meta.preface || 'Communis', diagnostic);
            if(octaveDay||vigil){
              const variant=vigil?'VIGIL_NIGHT':'OCTAVE_DAY';
              for(const language of ['la','en','fr']){
                const selected=render1962EasterPrefaceVariant(preface[language],language,variant);
                if(!selected)throw Error('Unqualified Paschal Preface '+language+' '+variant);
                preface[language]=selected;
              }
            }
            if(joseph){
              if(!/^de S\\. Joseph\\n/.test(preface.la)||!/^St\\. Joseph\\n/.test(preface.en)||!/^de Saint Joseph\\n/.test(preface.fr))throw Error('St Joseph named source missing');
              if(preface.la.split('*Veneratióne*').length!==2)throw Error('St Joseph feast token missing or ambiguous');
              preface.la=preface.la.replace('*Veneratióne*','Festivitáte');
            }`);
  for(const [suffix,id] of [['4','holy_thursday_1962'],['5','good_friday_1962'],['6','easter_vigil_1962']]){
    replace("    if (path === 'Tempora/Quad6-"+suffix+"')\n        return '"+id+"';",
      "    if (path === 'Tempora/Quad6-"+suffix+"' || path === 'Tempora/Quad6-"+suffix+"r')\n        return '"+id+"';");
  }
  // Ordinary-Mass launch is still prohibited externally; no speculative ceremonial
  // colours are introduced by this patch.
  return runtime;
}
