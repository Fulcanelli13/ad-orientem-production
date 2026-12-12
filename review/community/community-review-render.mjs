// All dynamic text and attributes escaped. No external resources or user data.
export function renderCommunityReview(v){
 const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const b=(action,value,label,selected=false)=>`<button type="button" data-action="${esc(action)}" data-value="${esc(value)}"${selected?' aria-pressed="true"':''}>${esc(label)}</button>`;
 const hold=text=>`<p class="hold"><strong>Held</strong> · ${esc(text)}</p>`;
 const heading=(title,caption)=>`<header><p class="eyebrow">${esc(caption)}</p><h2>${esc(title)}</h2></header>`;
 const panel=(title,body)=>`<section class="panel"><h3>${esc(title)}</h3>${body}</section>`;
 const labels={atlas:"Sacred Atlas",calendar:"Calendar",mass:"Mass",schola:"Schola",prayer:"Prayer",participation:"Community"};
 let body="";
 if(v.tab==="atlas"){
  body=heading("Places and ministries","Retained source evidence")+`<div class="tiles">${v.sites.map(x=>panel(x.name,`<p>${x.identity.ok?"Retained identity resolved":"Identity held"}</p>${b("site",x.venueId,"Inspect site",v.selectedSite?.venueId===x.venueId)}`)).join("")}</div>`;
  if(v.selectedSite){const x=v.selectedSite.identity;body+=panel("Identity and evidence",x.ok?`<dl><dt>Physical place</dt><dd>${esc(x.placeId)}</dd><dt>Ministry</dt><dd>${esc(x.ministryId)}</dd><dt>Institution</dt><dd>${esc(x.sourceCommunityId)}</dd></dl>${hold("Local community identity is unresolved. Home, follow and Mass selection unavailable.")}`:hold("Source relationship unresolved"));}
 }else if(v.tab==="calendar"){
  body=heading("Calendar and particular Ordo","Historical institute evidence")+`<div class="controls">${v.ordoDates.map(d=>b("ordo",d,d,v.ordoDetail?.date===d)).join("")}</div>`;
  if(v.ordoDetail){const r=v.ordoDetail;body+=panel(r.date,`<dl><dt>Office</dt><dd>Class ${esc(r.office.class)} · ${esc(r.office.colour)}</dd><dt>Institute Mass</dt><dd>${esc(r.mass.introit)} · Class ${esc(r.mass.class)} · ${esc(r.mass.colour)}</dd><dt>Readings</dt><dd>${r.mass.readingsPresent?"Present in retained record":"Incomplete source references"}</dd></dl>${hold("Institute evidence is not permission for a local Mass.")}`);}
  body+=panel("Dated chapel plans",v.plans.map(p=>`<div class="line"><span>${esc(p.label)}<small>${esc(p.date)} · ${esc(p.time)}</small></span>${b("plan",p.eventId,"Inspect")}</div>`).join(""));
 }else if(v.tab==="mass"){
  body=heading("Mass context","Retained plans · Not live availability");
  if(v.detail){const d=v.detail;body+=panel(v.selectedPlan.label,`<dl><dt>Printed date and local time</dt><dd>${esc(d.localDate)} · ${esc(d.localTime)}</dd><dt>Time zone</dt><dd>${esc(d.timezone)}</dd><dt>Mass form</dt><dd>${esc(d.massType)}</dd></dl>${hold("Actual occurrence, local authority and Proper not qualified.")}`);}
  else body+=hold("Select a dated source plan in Calendar. No local Mass has been selected.");
  body+=panel("LIVE reader",`<p>Existing source-owned 65-family reader preserved.</p><button type="button" disabled>Open LIVE — qualification required</button>${b("tab","calendar","Return to Calendar")}`);
 }else if(v.tab==="schola"){
  body=heading("Schola","Source tracks · Independent clock")+`<div class="controls">${["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].map(f=>b("scholaForm",f,({LOW:"Low",MISSA_CANTATA_SIMPLE:"Sung",MISSA_CANTATA_INCENSE:"Sung with incense",SOLEMN:"Solemn"})[f],v.scholaForm===f)).join("")}</div>`;
  if(v.scholaForm==="LOW")body+=panel("Low Mass","<p>Structural absence of Schola.</p>");
  else{body+=panel("Original tracks",`<div class="controls">${v.trackIds.map(t=>b("track",t,t.replaceAll("_"," "),v.track===t)).join("")}</div>`);if(v.schola)body+=panel(v.schola.trackId,`<p>${esc(v.schola.kind)} · ${esc(v.schola.slot??v.schola.macroId)}</p>${hold("No local chant programme or observed performance.")}`);}
 }else if(v.tab==="prayer"){
  body=heading("Prayer","Owner card references · Solo prayer independent")+`<div class="controls">${b("prayerForm","angelus","Angelus",v.form==="angelus")}${b("prayerForm","regina","Regina Cæli",v.form==="regina")}</div>`;
  body+=panel("Existing prayer sequence",`<ol>${(v.prayer?.cardIds??[]).map(t=>`<li>${esc(t.replaceAll("-"," "))}</li>`).join("")}</ol>${hold("Complete language and shared-step package not certified.")}${b("tab","participation","Explore fictional shared prayer")}`);
 }else if(v.tab==="participation"){
  const p=v.participation,st=p.session?.state;
  body=heading("Community life","Fictional simulation — separate from real source records")+`<p class="notice">No actual account, RSVP, invitation or shared session is created. ${v.persistent?"Fictional state survives reload and local service restart.":"Refresh clears this simulation."}</p><div class="controls">${["guest","host","participant"].map(a=>b("actor",a,a,v.actor===a)).join("")}</div><label class="consent"><input type="checkbox" data-action="consent" ${v.consent?"checked":""}> I consent to this fictional participation test.</label>`;
  body+=panel("Example retreat",`<p>${p.event?"20 December 2026 · Fictional event · One test place":"Event unavailable"}</p><p>My registration: ${esc(p.registration?.registrationStatus??"Not signed in")}</p><div class="controls">${b("rsvp","","Register in simulation")}${b("withdraw","","Withdraw")}</div>`);
  body+=panel("Example private prayer",`<p>${st?esc(st.phase+" · "+(st.stepId??"Awaiting start")+" · sequence "+st.sequence):"Not joined"}</p><div class="controls">${b("join","","Join simulation")}${b("leave","","Leave")}</div>${v.actor==="host"?`<div class="controls">${["START","ADVANCE","PAUSE","RESUME","COMPLETE","END"].map(a=>b("command",a,a)).join("")}</div>`:""}`);
  body+=`<p role="status" class="feedback">${esc(v.message.replaceAll("_"," "))}</p>`;
 }
 return `<nav aria-label="Review sections">${v.tabs.map(t=>b("tab",t,labels[t],v.tab===t)).join("")}</nav><main id="review-main">${body}</main>`;
}
