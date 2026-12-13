export function angelusUnits(text,form){
 const lines=String(text||'').replace(/\r/g,'').split(/\n/).map(x=>x.trim()).filter(Boolean),out=[];
 const isV=x=>/^(?:℣\.?|V\.)\s*/i.test(x),isR=x=>/^(?:℟\.?|R\.)\s*/i.test(x);
 const isHail=x=>/^(?:Hail Mary|Ave Maria|Je vous salue)/i.test(x);
 const isCollect=x=>/^(?:Let us pray|Oremus|Prions)\b/i.test(x);
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(isV(line)&&i+1<lines.length&&isR(lines[i+1])){out.push({type:'vr',text:line+'\n'+lines[++i]});continue}
  if(form==='angelus'&&isHail(line)){out.push({type:'hail',text:line});continue}
  if(isCollect(line)){out.push({type:'collect',text:line});continue}
  if(out.length&&out[out.length-1].type==='collect')out[out.length-1].text+=' '+line;
  else out.push({type:'prayer',text:line});
 }
 return out;
}