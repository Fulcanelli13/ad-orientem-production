export function recoverHolyWeekPrayerOverPeople(batches){
 const F=Object.freeze,req=(v,m)=>{if(!v)throw Error(m)};
 const pins=[["2027-03-22","Quad6-1","PER_DOMINUM","$Per Dominum","Postcommunio","postcommunion",["98994489990902bfd872636e64e042341c0404c4","9c8c18eb5255fa627215c74e1e667311eaa45bd6","2947fa2a889249170ad799571a4f9d0b1e4a7671"]],["2027-03-23","Quad6-2","PER_DOMINUM","$Per Dominum","Postcommunio","postcommunion",["281154f7f7e77c4736de30c3cfbed85988b95022","6b6a6b55959eb44594089b67cdbcce251d63face","9618399136eb33219c0f4213048137fd7a15982b"]],["2027-03-24","Quad6-3","QUI_TECUM","$Qui tecum","Oratio","collect",["839d8791aaa831a694436001636a0db726e0df1d","552ac9d3a6cddc86df8144c0f6e400b9e6697a57","256fa908d61c3db7e0db87d4fb77c666c283b2aa"]]];
 return F(pins.map(([date,path,type,control,reference,slot,hashes])=>{
 const batch=batches.find(x=>x.raw.some(y=>y.date===date)),raw=batch?.raw.find(x=>x.date===date),proper=raw?.proper?.data;
 req(raw?.status==="ready"&&raw.day.main.id==="tempora:"+path+":1:v"&&proper.sourcePath==="Tempora/"+path&&!proper.inheritedProper&&proper.sourceRules.split("\n").includes("Super popul"),"Exact Lenten source owner required "+date);
 const source={},body={},conclusion={},invitation={};
 for(const [i,[lang,name]] of [["lat","Latin"],["en","English"],["fr","Francais"]].entries()){
 const matches=Object.entries(batch.sources).filter(([url,v])=>url.includes("DivinumOfficium/divinum-officium/126a07f91ede04664108abb6fb20ace3f4de14b9/")&&url.endsWith("/"+name+"/Tempora/"+path+".txt")&&v?.sha===hashes[i]);req(matches.length===1,"Pinned source missing "+date+" "+lang);
 const [url,v]=matches[0],lines=v.content.split(/\r?\n/),a=lines.indexOf("[Super populum]"),z=lines.indexOf("["+reference+"]");
 req(a>=0&&z>=0&&lines[z+2].trim()===control,"Matching source conclusion control required");
 const k=lang==="fr"?a+3:a+4,clean=s=>s.replace(/^v\.\s*/,"").trim();
 req(lines[k+1].trim()===control,"Prayer conclusion drift");body[lang]=clean(lines[k]);invitation[lang]=lines.slice(a+2,k).map(clean).join(" ");
 const original=proper[slot][lang].trim().split("\n"),end=original.at(-1);
 req(original[0].trim()===lines[z+1].trim()&&original.length===2,"Resolved conclusion witness mismatch "+date+" "+lang);
 req(/(?:Amen\.|Ainsi soit-il\.)$/.test(end),"Conclusion Amen required");conclusion[lang]=end.replace(/\s+(?:Amen\.|Ainsi soit-il\.)$/,"");
 source[lang]=F({url,blob:v.sha,prayerLines0:[a,k+1],conclusionControlLine0:z+2,expandedConclusionOwner:slot});
 }
 const oration=F({id:"AO.POP."+path,bodyLat:body.lat,bodyEn:body.en,bodyFr:body.fr,conclusionType:type,conclusionLat:conclusion.lat,conclusionEn:conclusion.en,conclusionFr:conclusion.fr,sourceRef:source.lat.url+"#Super-populum",source});
 return F({date,sourcePath:proper.sourcePath,principalId:raw.day.main.id,proper,oration,invitation:F(invitation),reviewOnly:true,publishable:false,readerLaunchAllowed:false});
 }));
}
