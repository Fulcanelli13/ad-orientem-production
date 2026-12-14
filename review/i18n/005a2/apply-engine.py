from pathlib import Path
import sys, json, re, hashlib, base64
root=Path(sys.argv[1]); here=Path(__file__).parent
engine_path=here/'localisation-engine.mjs'
if not engine_path.exists(): engine_path=here.parent/'localisation-engine.mjs'
engine=engine_path.read_bytes()
assert hashlib.sha1(b'blob '+str(len(engine)).encode()+b'\0'+engine).hexdigest()=='e7f12a8a19c3132bbfadf95841db662d8b6655c9', 'Engine differs from pinned Git blob'
adapter=(here/'shell-adapter.js').read_text(encoding='utf-8')
bundle='(function(root){\n"use strict";\n'+re.sub(r'^export ', '',engine.decode(),flags=re.M)+adapter+'\n})(self);\n'
b=root/'assets/ao-i18n-shell-review.js'; assert not b.exists(); b.write_text(bundle,encoding='utf-8')
sri='sha256-'+base64.b64encode(hashlib.sha256(b.read_bytes()).digest()).decode()
p=root/'index.html'; s=p.read_text(encoding='utf-8')
def replace(a,b):
    global s
    assert s.count(a)==1, a[:100]
    s=s.replace(a,b,1)
replace('<script src="assets/ao-message-contract.js"></script>', '<script src="assets/ao-message-contract.js"></script><script src="assets/ao-i18n-shell-review.js" integrity="'+sri+'"></script>')
replace("const PREVIEW_ES=new URLSearchParams(location.search).get('ao-i18n-preview')==='es';", "const I18N=self.AOI18nShell;\nconst ES_LABELS=I18N?.shellPreview(location.search)||null;\nconst PREVIEW_ES=!!ES_LABELS;")
replace("W.es={today:'Hoy',pray:'Orar',formation:'Formación',explore:'Explorar',outside:'Fuera de este prototipo'};", "if(PREVIEW_ES)W.es=ES_LABELS;")
replace("function params(extra){return Object.assign({embed:1,lang:S.lang,date:S.date,lc:S.lc,occ:occ(),art:S.art||'full',motion:S.motion||'system'},extra||{},{embed:1,lang:S.lang})}", "function params(extra,route=S.route){const lang=I18N?.moduleLanguage(route,S.lang,DR.ROUTES).renderedLanguage||(isLegacyLanguage(S.lang)?S.lang:'en');return Object.assign({embed:1,lang,date:S.date,lc:S.lc,occ:occ(),art:S.art||'full',motion:S.motion||'system'},extra||{},{embed:1,lang})}")
replace('f.src=url(route,params(p))','f.src=url(route,params(p,route))')
replace("PREVIEW_ES?'Vista previa ES · Idioma de módulos: '+", "PREVIEW_ES?ES_LABELS.banner+' '+")
replace("S.lang=isLegacyLanguage(PREF?.lang)?PREF.lang:'en';", "S.lang=I18N?.legacyLanguage(PREF?.lang)||(isLegacyLanguage(PREF?.lang)?PREF.lang:'en');")
replace("SL.es={eyb:'AJUSTES',h:'Ajustes',lang:'Idioma de los módulos',art:'Arte sacro',artP:'Pinturas en toda la aplicación, un monograma discreto o solo texto.',full:'Completo',minimal:'Discreto',text:'Solo texto',motion:'Movimiento',motionP:'Seguir el dispositivo o mantener las transiciones inmóviles.',sys:'Dispositivo',still:'Inmóvil',done:'Listo'};", "if(PREVIEW_ES)SL.es={...ES_LABELS,artP:ES_LABELS.artp,motionP:ES_LABELS.motionp};")
replace("PREVIEW_ES?'<p lang=\"es\">Vista previa provisional. Solo la navegación y este panel están en español. Los módulos y sus textos conservan el idioma seleccionado abajo.</p>':''", "PREVIEW_ES?'<p lang=\"es\">'+ES_LABELS.scope+'</p>':''")
replace("PREVIEW_ES?'Todos los ajustes':", "PREVIEW_ES?ES_LABELS.allset:")
p.write_text(s,encoding='utf-8')
p=root/'offline-worker.js';s=p.read_text(encoding='utf-8');m=re.search(r'^const FILES=(\[.*\]);$',s,re.M);assert m
rows=json.loads(m.group(1));assert not any(r['path']=='assets/ao-i18n-shell-review.js' for r in rows)
for row in rows:
    if row['path']=='index.html':
        data=(root/row['path']).read_bytes();row.update(bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
rows.append({'path':'assets/ao-i18n-shell-review.js','bytes':len(b.read_bytes()),'sha256':hashlib.sha256(b.read_bytes()).hexdigest()});rows.sort(key=lambda x:x['path'])
inventory=json.dumps(rows,ensure_ascii=False,separators=(',',':'));s=s[:m.start(1)]+inventory+s[m.end(1):];s,n=re.subn(r'const VERSION="[0-9a-f]{64}";', 'const VERSION="'+hashlib.sha256(inventory.encode()).hexdigest()+'";',s,count=1);assert n==1;p.write_text(s,encoding='utf-8')
