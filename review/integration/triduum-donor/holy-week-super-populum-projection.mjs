export function projectHolyWeekSuperPopulum({model,resolvedMass,candidate,language,resolveInsertion,projectText}){
 const F=Object.freeze,req=(v,m)=>{if(!v)throw Error(m)};
 req(candidate?.reviewOnly&&!candidate.publishable&&candidate.sourcePath===model.properSource&&candidate.date===resolvedMass?.date&&resolvedMass.proper?.data===candidate.proper&&["en","fr"].includes(language),"Exact source-owned review Proper required");
 req(["LIVE","MISSAL"].includes(model.presentationMode)&&typeof resolveInsertion==="function"&&typeof projectText==="function","Native review presentation required");
 // Minimal review envelope invokes the existing native insertion policy, not a certified production manifest.
 const envelope={proper:{data:{schema:"ao-proper-manifest-v2",orations:{prayerOverPeople:candidate.oration}}}};
 const insertion=resolveInsertion(envelope,{language});
 req(insertion?.postcommunionExit?.exitOwner==="R17.POP.020"&&insertion.postcommunionExit.suppressBaseCueIds.includes("AO.SM.C0256")&&insertion.paragraphs.length===4,"Native exit policy missing");
 const cards=model.cards,targets=cards.map((c,i)=>({c,i})).filter(({c})=>c.blocks?.some(b=>b.blockId==="AO.SM.B088"&&b.paragraphCount>0));
 const target=targets.at(-1);req(target&&target.c.paragraphs.some(p=>String(p.id).startsWith("POSTCOMMUNION_SET.")),"Postcommunion source card absent");
 const has=(c,id)=>c.paragraphs.some(p=>p.sourceCueIds?.includes(id));
 const final=cards.findIndex(c=>has(c,"AO.SM.C0257"));req(final>target.i,"Final Dominus must follow insertion");
 req(!cards.some(c=>c.paragraphs.some(p=>String(p.id).startsWith("R17.POP."))),"Duplicate Prayer over the People");
 // C0256 is a source-only route landmark, never fabricate a spoken paragraph.
 req(!cards.some(c=>has(c,"AO.SM.C0256")),"Text-bearing ordinary exit requires distinct adjudication");
 const invite=projectText({status:"READY",paragraphs:[{id:"R17.POP.010.INVITATION",kind:"VERSICLE",latin:candidate.invitation.lat,vernacular:candidate.invitation[language],speakerRole:"PRIEST",displayLanguage:"LATIN_CUE",sourceCueIds:[]} ]})[0];
 const response=projectText({status:"READY",paragraphs:[{id:"R17.POP.010.AMEN",kind:"RESPONSE",latin:"℟. Amen.",vernacular:language==="fr"?"℟. Ainsi soit-il.":"℟. Amen.",speakerRole:"ALL",displayLanguage:"LATIN_CUE",sourceCueIds:[]} ]})[0];
 req(invite.primary===candidate.invitation.lat&&response.primary==="℟. Amen.","Latin cue projection required");
 const rows=F([invite,insertion.paragraphs[1],insertion.paragraphs[2],response]);
 const out=F(cards.map((c,i)=>i!==target.i?c:F({...c,paragraphs:F([...c.paragraphs,...rows]),prayerOverPeople:F({...insertion,paragraphs:rows,reviewOnly:true}),provenance:F({...c.provenance,prayerOverPeople:"PINNED_HOLY_WEEK_REVIEW_WITNESS",prayerOverPeopleSourceRef:candidate.oration.sourceRef})})));
 const byId=new Map(out.map(c=>[c.sectionId,c])),at=n=>Number.isInteger(n)&&n>=1?out[n-1]??null:null;
 return F({...model,cards:out,totalCards:out.length,cardBySequence:at,previousCard:id=>byId.has(id)?at(byId.get(id).sequence-1):null,nextCard:id=>byId.has(id)?at(byId.get(id).sequence+1):null,cardForEvent:undefined,reviewPrayerOverPeopleExit:insertion.postcommunionExit,reviewOnly:true,publishable:false,readerLaunchAllowed:false});
}
