from pathlib import Path
import sys, json, hashlib, re
root=Path(sys.argv[1])
p=root/'index.html'; s=p.read_text(encoding='utf-8')
def replace(a,b):
    global s
    if s.count(a)!=1: raise ValueError('Unexpected donor anchor: '+a[:90])
    s=s.replace(a,b,1)
replace('const S={date:TODAY', '''const PREVIEW_ES=new URLSearchParams(location.search).get('ao-i18n-preview')==='es';
const isLegacyLanguage=v=>v==='en'||v==='fr';
const S={date:TODAY''')
replace("const HOURS={", "W.es={today:'Hoy',pray:'Orar',formation:'Formación',explore:'Explorar',outside:'Fuera de este prototipo'};\nconst uiLanguage=()=>PREVIEW_ES?'es':S.lang;\nconst HOURS={")
replace("function params(extra){return Object.assign({embed:1,lang:S.lang,date:S.date,lc:S.lc,occ:occ(),art:S.art||'full',motion:S.motion||'system'},extra||{},{embed:1})}","function params(extra){return Object.assign({embed:1,lang:S.lang,date:S.date,lc:S.lc,occ:occ(),art:S.art||'full',motion:S.motion||'system'},extra||{},{embed:1,lang:S.lang})}")
replace("function renderTab(){const t=W[S.lang];", "function renderTab(){const t=W[uiLanguage()];$('#tabbar').lang=uiLanguage();const banner=$('#i18n-preview');banner.hidden=!PREVIEW_ES;banner.textContent=PREVIEW_ES?'Vista previa ES · Idioma de módulos: '+(S.lang==='fr'?'Français':'English'):'';")
replace("toast(W[S.lang].outside)","toast(W[uiLanguage()].outside)")
replace("if(a==='lang'){S.lang=v;settings();", "if(a==='lang'&&isLegacyLanguage(v)){S.lang=v;savePref();settings();")
replace("S.art=['full'", "S.lang=isLegacyLanguage(PREF?.lang)?PREF.lang:'en';\nS.art=['full'")
replace("function savePref(){try{localStorage.setItem('ao.prefs',JSON.stringify({art:S.art,motion:S.motion}))}catch(e){}}", "function savePref(){try{let old;try{old=JSON.parse(localStorage.getItem('ao.prefs')||'{}')}catch(e){old={}}localStorage.setItem('ao.prefs',JSON.stringify({...((old&&typeof old==='object'&&!Array.isArray(old))?old:{}),lang:S.lang,art:S.art,motion:S.motion}))}catch(e){}}")
replace("function sheet(html){", "SL.es={eyb:'AJUSTES',h:'Ajustes',lang:'Idioma de los módulos',art:'Arte sacro',artP:'Pinturas en toda la aplicación, un monograma discreto o solo texto.',full:'Completo',minimal:'Discreto',text:'Solo texto',motion:'Movimiento',motionP:'Seguir el dispositivo o mantener las transiciones inmóviles.',sys:'Dispositivo',still:'Inmóvil',done:'Listo'};\nfunction sheet(html,language=S.lang){")
replace('class="sh" role="dialog" aria-modal="true"','class="sh" role="dialog" aria-modal="true" lang="${language}"')
replace("function openSettings(){S._guardOk=null;const t=SL[S.lang],", "function openSettings(){S._guardOk=null;const t=SL[uiLanguage()],")
replace('<div class="grab"></div><h2>${t.h}</h2>', '<div class="grab"></div><h2>${t.h}</h2>${PREVIEW_ES?\'<p lang="es">Vista previa provisional. Solo la navegación y este panel están en español. Los módulos y sus textos conservan el idioma seleccionado abajo.</p>\':\'\'}')
replace("${S.lang==='fr'?'Tous les réglages':'All settings'}", "${PREVIEW_ES?'Todos los ajustes':S.lang==='fr'?'Tous les réglages':'All settings'}")
replace('${t.done}</button></div>`)}','${t.done}</button></div>`,uiLanguage())}')
replace("if(a==='pref'){const k=el.dataset.k,v=el.dataset.v;S[k]=v;", "if(a==='pref'){const k=el.dataset.k,v=el.dataset.v;if(!MC.moduleMessage({ao:1,type:'pref',k,v},DR.ROUTES))return;S[k]=v;")
replace('<div class="frames" id="frames"></div>', '<div class="frames" id="frames"></div>\n  <button id="i18n-preview" lang="es" hidden type="button" aria-label="Vista previa de idioma; abrir ajustes"></button>')
replace('</style></head><body>', '''#i18n-preview{position:absolute;top:46px;left:0;right:0;height:34px;z-index:195;background:#141d28;border-bottom:1px solid var(--ao-line2);color:var(--ao-ink);font:500 12px system-ui,sans-serif;text-align:center}
#i18n-preview[hidden]{display:none}html[data-i18n-preview=es] .frames{top:34px}
@media (max-width:600px),(display-mode:standalone){html[data-i18n-preview=es] .scr .frames{top:calc(34px + env(safe-area-inset-top))}#i18n-preview{top:calc(46px + env(safe-area-inset-top))}}
</style></head><body>''')
replace('applyPref();\ndocument.documentElement.dataset.lc=S.lc;', "applyPref();\nif(PREVIEW_ES)document.documentElement.dataset.i18nPreview='es';\n$('#i18n-preview').addEventListener('click',()=>{if(!$('#ov').classList.contains('on')&&!NAV.guard)openSettings()});\ndocument.documentElement.dataset.lc=S.lc;")
p.write_text(s,encoding='utf-8')
# Standalone full settings must honor persisted EN/FR when no query override exists.
p=root/'src/settings/settings-ui.js';s=p.read_text(encoding='utf-8')
replace('lang:Q.lang==="fr"?"fr":"en"','lang:Q.lang==="fr"||(!["en","fr"].includes(Q.lang)&&P?.lang==="fr")?"fr":"en"')
p.write_text(s,encoding='utf-8')
# Update only touched inventory entries; preserve all original content and its digests.
p=root/'offline-worker.js';s=p.read_text(encoding='utf-8')
m=re.search(r'^const FILES=(\[.*\]);$',s,re.M); assert m
rows=json.loads(m.group(1)); changed={'index.html','src/settings/settings-ui.js'}
for row in rows:
    if row['path'] in changed:
        b=(root/row['path']).read_bytes();row.update(bytes=len(b),sha256=hashlib.sha256(b).hexdigest());changed.remove(row['path'])
assert not changed
inventory=json.dumps(rows,ensure_ascii=False,separators=(',',':'))
s=s[:m.start(1)]+inventory+s[m.end(1):]
s,n=re.subn(r'const VERSION="[0-9a-f]{64}";', 'const VERSION="'+hashlib.sha256(inventory.encode()).hexdigest()+'";',s,count=1);assert n==1
p.write_text(s,encoding='utf-8')
