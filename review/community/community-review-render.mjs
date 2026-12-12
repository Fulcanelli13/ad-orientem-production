import {productionEntrance} from './production-entrances.mjs';
import {reviewText,reviewStatus} from './community-review-i18n.mjs';
// All dynamic text and attributes escaped. No external resources or user data.
export function renderCommunityReview(v){
 const lang=v.language==="fr"?"fr":"en",t=k=>reviewText(lang,k);
 const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const b=(action,value,label,selected=false)=>`<button type="button" data-action="${esc(action)}" data-value="${esc(value)}"${selected?' aria-pressed="true"':''}>${esc(label)}</button>`;
 const hold=text=>`<p class="hold"><strong>${esc(t("Held"))}</strong> · ${esc(text)}</p>`;
 const heading=(title,caption)=>`<header><p class="eyebrow">${esc(caption)}</p><h2>${esc(title)}</h2></header>`;
 const panel=(title,body)=>`<section class="panel"><h3>${esc(title)}</h3>${body}</section>`;
 const labels={atlas:t("Sacred Atlas"),calendar:t("Calendar"),mass:t("Mass"),schola:t("Schola"),prayer:t("Prayer"),participation:t("Community")};
 let body="";
 if(v.tab==="atlas"){
  body=heading(t("Places and ministries"),t("Retained source evidence"))+`<div class="tiles">${v.sites.map(x=>panel(x.name,`<p>${x.identity.ok?t("Retained identity resolved"):t("Identity held")}</p>${b("site",x.venueId,t("Inspect site"),v.selectedSite?.venueId===x.venueId)}`)).join("")}</div>`;
  if(v.selectedSite){const x=v.selectedSite.identity;body+=panel(t("Identity and evidence"),x.ok?`<dl><dt>${esc(t("Physical place"))}</dt><dd>${esc(x.placeId)}</dd><dt>${esc(t("Ministry"))}</dt><dd>${esc(x.ministryId)}</dd><dt>${esc(t("Institution"))}</dt><dd>${esc(x.sourceCommunityId)}</dd></dl>${hold(t("Local community identity is unresolved. Home, follow and Mass selection unavailable."))}`:hold(t("Source relationship unresolved")));}
 }else if(v.tab==="calendar"){
  body=heading(t("Calendar and particular Ordo"),t("Historical institute evidence"))+`<div class="controls">${v.ordoDates.map(d=>b("ordo",d,d,v.ordoDetail?.date===d)).join("")}</div>`;
  if(v.ordoDetail){const r=v.ordoDetail;body+=panel(r.date,`<dl><dt>${esc(t("Office"))}</dt><dd>${esc(t("Class"))} ${esc(r.office.class)} · ${esc(t(r.office.colour))}</dd><dt>${esc(t("Institute Mass"))}</dt><dd>${esc(r.mass.introit)} · ${esc(t("Class"))} ${esc(r.mass.class)} · ${esc(t(r.mass.colour))}</dd><dt>${esc(t("Readings"))}</dt><dd>${r.mass.readingsPresent?t("Present in retained record"):t("Incomplete source references")}</dd></dl>${hold(t("Institute evidence is not permission for a local Mass."))}`);}
  body+=panel(t("Dated chapel plans"),v.plans.map(p=>`<div class="line"><span>${esc(p.label)}<small>${esc(p.date)} · ${esc(p.time)}</small></span>${b("plan",p.eventId,t("Inspect"))}</div>`).join(""));
 }else if(v.tab==="mass"){
  body=heading(t("Mass context"),t("Retained plans · Not live availability"));
  if(v.detail){const d=v.detail;body+=panel(v.selectedPlan.label,`<dl><dt>${esc(t("Printed date and local time"))}</dt><dd>${esc(d.localDate)} · ${esc(d.localTime)}</dd><dt>${esc(t("Time zone"))}</dt><dd>${esc(d.timezone)}</dd><dt>${esc(t("Mass form"))}</dt><dd>${esc(t(d.massType))}</dd></dl>${hold(t("Actual occurrence, local authority and Proper not qualified."))}`);}
  else body+=hold(t("Select a dated source plan in Calendar. No local Mass has been selected."));
  body+=panel(t("LIVE reader"),`<p>${esc(t("Existing source-owned 65-family reader preserved."))}</p><button type="button" disabled>${esc(t("Open LIVE — qualification required"))}</button>${b("tab","calendar",t("Return to Calendar"))}`);
 }else if(v.tab==="schola"){
  body=heading(t("Schola"),t("Source tracks · Independent clock"))+`<div class="controls">${["LOW","MISSA_CANTATA_SIMPLE","MISSA_CANTATA_INCENSE","SOLEMN"].map(f=>b("scholaForm",f,({LOW:t("Low"),MISSA_CANTATA_SIMPLE:t("Sung"),MISSA_CANTATA_INCENSE:t("Sung with incense"),SOLEMN:t("Solemn")})[f],v.scholaForm===f)).join("")}</div>`;
  if(v.scholaForm==="LOW")body+=panel(t("Low Mass"),`<p>${esc(t("Structural absence of Schola."))}</p>`);
  else{body+=panel(t("Original tracks"),`<div class="controls">${v.trackIds.map(t=>b("track",t,(lang==="fr"?reviewText(lang,t):t.replaceAll("_"," ")),v.track===t)).join("")}</div>`);if(v.schola)body+=panel(t(v.schola.trackId),`<p>${esc(t(v.schola.kind))} · ${esc(v.schola.slot??v.schola.macroId)}</p>${hold(t("No local chant programme or observed performance."))}`);}
 }else if(v.tab==="prayer"){
  body=heading(t("Prayer"),t("Owner card references · Solo prayer independent"))+`<div class="controls">${b("prayerForm","angelus","Angelus",v.form==="angelus")}${b("prayerForm","regina","Regina Cæli",v.form==="regina")}</div>`;
  body+=panel(t("Existing prayer sequence"),`<ol>${(v.prayer?.cardIds??[]).map(t=>`<li>${esc(lang==="fr"?reviewText(lang,t):t.replaceAll("-"," "))}</li>`).join("")}</ol>${hold(t("Complete language and shared-step package not certified."))}${b("tab","participation",t("Explore fictional shared prayer"))}`);
 }else if(v.tab==="participation"){
  const p=v.participation,st=p.session?.state;
  body=heading(t("Community life"),t("Fictional simulation — separate from real source records"))+`<p class="notice">${esc(t("No actual account, RSVP, invitation or shared session is created."))} ${v.persistent?t("Fictional state survives reload and local service restart."):t("Refresh clears this simulation.")}</p><div class="controls">${["guest","host","participant"].map(a=>b("actor",a,t(a),v.actor===a)).join("")}</div><label class="consent"><input type="checkbox" data-action="consent" ${v.consent?"checked":""}> ${esc(t("I consent to this fictional participation test."))}</label>`;
  body+=panel(t("Example retreat"),`<p>${p.event?t("20 December 2026 · Fictional event · One test place"):t("Event unavailable")}</p><p>${esc(t("My registration:"))} ${esc(p.registration?.registrationStatus?t(p.registration.registrationStatus):t("Not signed in"))}</p><div class="controls">${b("rsvp","",t("Register in simulation"))}${b("withdraw","",t("Withdraw"))}</div>`);
  body+=panel(t("Example private prayer"),`<p>${st?esc(t(st.phase)+" · "+(st.stepId??t("Awaiting start"))+" · "+t("sequence")+" "+st.sequence):t("Not joined")}</p><div class="controls">${b("join","",t("Join simulation"))}${b("leave","",t("Leave"))}</div>${v.actor==="host"?`<div class="controls">${["START","ADVANCE","PAUSE","RESUME","COMPLETE","END"].map(a=>b("command",a,t(a))).join("")}</div>`:""}`);
  body+=`<p role="status" class="feedback">${esc(v.message?(lang==="fr"?reviewStatus(lang,v.message):v.message.replaceAll("_"," ")):"")}</p>`;
 }
 if(v.tab==="prayer"&&v.churchReviewAvailable===true)body+=panel(t("Church navigation qualification"),`<a class="church-review-entrance" href="/church-review/">${esc(t("Enter Church navigation review"))}</a>`);
 const entrance=productionEntrance(v.tab,v.ownerShellVerified);
 if(entrance.ok)body+=panel(t("Existing application entrance"),`<p>${esc(t("Local copy of the current production shell. Canonical module not transferred."))}</p><a class="owner-entrance" href="${esc(entrance.href)}">${esc(t("Open existing entrance"))}</a>`);
 return `<div class="controls" aria-label="Language / Langue">${b("language","en","English",lang==="en")}${b("language","fr","Français",lang==="fr")}</div><nav aria-label="${esc(t("Review sections"))}">${v.tabs.map(t=>b("tab",t,labels[t],v.tab===t)).join("")}</nav><main id="review-main">${body}</main>`;
}
