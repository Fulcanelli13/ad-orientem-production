function once(s,a,b){if(s.split(a).length!==2)throw Error("OWNER_ANCHOR_DRIFT:"+a.slice(0,110));return s.replace(a,()=>b)}
function owner(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0||s.indexOf(a,i+1)>=0)throw Error("OWNER_SCOPE_DRIFT");return {start:i,end:j,body:s.slice(i,j)}}
function put(s,o,p){return s.slice(0,o.start)+p+s.slice(o.end)}
export function patchNativeHome(source){
 const o=owner(source,"},16:function(module,exports,require){","},17:function(module,exports,require){");let s=o.body;
 const inject=`
function ptUI(){return globalThis.AO_PT_NATIVE_UI_006R;}
function ptSearch(){return globalThis.location?.search||"";}
function ptOn(){return ptUI()?.enabled(ptSearch())===true;}
function ptLabel(key,legacy){return ptUI()?.text(key,ptSearch())??legacy;}
function ptControl(l){const api=ptUI();if(!api)return "";const on=ptOn(),href=api.previewHref(ptSearch(),globalThis.location?.hash||"",!on);if(href===null)return "";const label=on?ptLabel("previewdisable","Exit Portuguese preview"):(l==="fr"?"Portugais · aperçu":"Portuguese · preview");return '<div class="homeSettingGroup"><a lang="'+(on?"pt":l)+'" href="'+esc(href)+'">'+esc(label)+'</a></div>';}
function ptNotice(l){return ptOn()?'<div class="statusCard warning" lang="pt" data-ao-pt-preview><strong>'+esc(ptLabel("previewnotice",""))+'</strong><span>'+esc(ptLabel("readinglanguage","")+": "+l.toUpperCase())+'</span></div>':"";}
`;
 s=once(s,"function homeSettings(state) {",inject+"function homeSettings(state) {");
 s=once(s,"const vm = (0, home_model_1.buildHomeViewModel)(state);","const baseVM = (0, home_model_1.buildHomeViewModel)(state);\n    const vm = ptUI()?.homeView(baseVM,state,ptSearch())??baseVM;");
 s=once(s,"const tr = (key) => (0, i18n_1.t)(vm.language, key);","const tr = (key) => ptLabel(key,(0, i18n_1.t)(vm.language, key));");
 s=once(s,'data-home-language="${vm.language}"','data-home-language="${vm.language}"${vm.ptUI?\' data-ao-ui-preview="pt" lang="pt"\':\'\'}');
 s=once(s,'<section class="celebrationBlock">','${ptNotice(vm.language)}<section class="celebrationBlock">');
 s=once(s,'aria-label="Language"','aria-label="${esc(ptLabel(\'language\',\'Language\'))}"');
 s=once(s,'aria-label="Week"','aria-label="${esc(ptLabel(\'week\',\'Week\'))}"');
 const pairs=[["Préférences","Preferences","preferences"],["Réglages","Settings","settings"],["Forme de Messe","Mass form","massform"],["Messe chantée","Sung Mass","sungmass"],["Messe basse","Low Mass","lowmass"],["Suivre","Follow","follow"],["Missel","Missal","missal"],["Texte","Text","text"],["Orienté","Oriented","oriented"],["Parallèle","Parallel","parallel"],["Participation","Participation","participation"],["Discrète","Quiet","quiet"],["Réponses","Group","group"],["Taille du texte","Text size","textsize"],["Normale","Normal","normal"],["Grande","Large","large"],["Réduire les animations","Reduce motion","reducemotion"],["Limiter les transitions non essentielles.","Limit non-essential transitions.","motionhint"],["Réinitialiser les postures locales","Reset local postures","resetpostures"],["Audit bilingue du contenu","Bilingual content audit","audit"],["Aujourd’hui","Today","today"],["Plus","More","more"],["Messe, langue, participation, affichage et postures locales.","Mass, language, participation, display and local postures.","settingshint"],["Se préparer","Prepare","prepare"],["Avant la Messe.","Before Mass.","beforemass"],["Action de grâces","Give thanks","givethanks"],["Après la Messe.","After Mass.","aftermass"],["Collecte","Collect","collect"],["Épître / Leçon","Epistle / Lesson","epistle"],["Saint Évangile","Holy Gospel","holygospel"]];
 for(const [fr,en,key] of pairs){const a="l === 'fr' ? '"+fr+"' : '"+en+"'";if(!s.includes(a))throw Error("LABEL_ANCHOR_DRIFT:"+key);s=s.split(a).join("ptLabel("+JSON.stringify(key)+","+a+")");}
 s=once(s,'<button class="resetPostureHome aoContentAuditLaunch"','${ptControl(l)}${ptNotice(l)}<button class="resetPostureHome aoContentAuditLaunch"');
 s=once(s,'${l === \'fr\' ? "Messe du jour" : "Today’s Mass"}','${ptLabel("todaysmass",l === \'fr\' ? "Messe du jour" : "Today’s Mass")}');
 s=once(s,'<div class="homeMassOverview">','${ptNotice(l)}<div class="homeMassOverview">');
 s=once(s,"const vern = (l === 'fr' ? v?.fr : v?.en) || '';","const vern = ptOn()?ptLabel(\"textheld\",\"\"):((l === 'fr' ? v?.fr : v?.en) || '');");
 for(const [key,label,prop] of [["introit","Introit","introit"],["offertory","Offertory","offertory"],["communion","Communion","communion"]])s=once(s,"${slot('"+label+"', p?."+prop+")}","${slot(ptLabel('"+key+"','"+label+"'), p?."+prop+")}");
 for(const [a,k] of [["vm.language === 'fr' ? 'Traduction du Propre incomplète' : 'Proper translation incomplete'","propermixed"],["vm.language === 'fr' ? 'Messe en cours' : 'Mass in progress'","resumemass"],["vm.language === 'fr' ? 'Reprendre' : 'Resume'","resume"]])s=once(s,a,"ptLabel("+JSON.stringify(k)+","+a+")");
 return put(source,o,s);
}
export function patchNativeRibbon(source){
 const o=owner(source," const VERSION='43.23';"," globalThis.AO_GLOBAL_RIBBON_V4323=Object.freeze(");let s=o.body;
 s=once(s," const L=(en,fr)=>isFr()?fr:en;"," const L=(en,fr)=>isFr()?fr:en;\n const ptLabel=(k,legacy)=>globalThis.AO_PT_NATIVE_UI_006R?.text(k,globalThis.location?.search||\"\")??legacy;");
 for(const [id,en,fr] of [["home","Home","Accueil"],["mass","Mass","Messe"],["pray","Pray","Prier"],["learn","Learn","Apprendre"],["calendar","Calendar","Calendrier"],["settings","Settings","Réglages"]]){const a="['"+id+"',L('"+en+"','"+fr+"')]";s=once(s,a,"['"+id+"',ptLabel('ribbon"+id+"',L('"+en+"','"+fr+"'))]")}
 s=once(s,"L('Main navigation','Navigation principale')","ptLabel('ribbonaria',L('Main navigation','Navigation principale'))");
 return put(source,o,s);
}
