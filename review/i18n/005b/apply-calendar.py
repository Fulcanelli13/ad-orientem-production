from pathlib import Path
import sys,re,json,hashlib,base64
root=Path(sys.argv[1]); here=Path(__file__).parent
changed=set()
def update(path,edits):
 p=root/path;s=p.read_text();
 for a,b in edits:
  assert s.count(a)==1,(path,a[:100],s.count(a));s=s.replace(a,b,1)
 p.write_text(s);changed.add(path)
bundle='assets/ao-i18n-shell-review.js';p=root/bundle;s=p.read_text();assert s.endswith('})(self);\n');s=s[:-len('})(self);\n')]+(here/'calendar-overlay.js').read_text()+'\n})(self);\n';s=s.replace('Solo la navegación y este panel están en español. Los módulos y sus textos conservan el idioma seleccionado abajo.','Navegación y parte de Inicio y Calendario en español. Los textos no traducidos y los lectores conservan el idioma seleccionado abajo.');p.write_text(s);changed.add(bundle)
old_sri=re.search(r'ao-i18n-shell-review.js" integrity="(sha256-[^"]+)"',(root/'index.html').read_text())[1];sri='sha256-'+base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode()
update('index.html',[(old_sri,sri),('function url(route,p){return DR.url(route,p)}',"function url(route,p){const q={...p};delete q.aoHomePreview;if(PREVIEW_ES&&route==='today')q.aoHomePreview='es';return DR.url(route,q)}")])
update('home.html',[('<script src="src/app/door-router.js"></script>','<script src="assets/ao-i18n-shell-review.js" integrity="'+sri+'"></script><script src="src/app/door-router.js"></script>')])
f='src/calendar/calendar-ordo-ui.js'
update(f,[("let L='en';","let L='en';\nconst CAL_ES=window.AO?.params?.aoHomePreview==='es'&&window.AOCalendarES?window.AOCalendarES:null;\nconst esUI=()=>!!CAL_ES&&(S.screen==='home'||S.screen==='cal')&&!S.sheetOpen;\nconst esNotice=()=>esUI()?'<div lang=\"es\" style=\"margin:12px 14px;padding:8px;border:1px solid var(--line);font:13px system-ui;color:var(--mu)\">Vista previa parcial · español. Los textos y nombres no traducidos siguen en '+(L==='fr'?'francés':'inglés')+'.</div>':'';"),('const t=k=>T[L][k];','const t=k=>(esUI()?CAL_ES.t(k):null)??T[L][k];'),('const tx=k=>TX[L][k];','const tx=k=>(esUI()?CAL_ES.tx(k):null)??TX[L][k];'),('function titleOf(id){\n const d=day(id);','function titleOf(id){\n const d=day(id);const es=esUI()?CAL_ES.title(id,d,D.compact[id]):null;if(es)return es;'),("const pName=p=>L==='fr'?p.fr:p.en;","const pName=p=>(esUI()?CAL_ES.season(p.id):null)??(L==='fr'?p.fr:p.en);"),("const fmtLong=id=>{const d=dt(id);return L===", "const fmtLong=id=>{const d=dt(id);if(esUI())return new Intl.DateTimeFormat('es',{weekday:'long',day:'numeric',month:'long'}).format(d);return L==="),("const fmtShort=id=>{const d=dt(id);return `", "const fmtShort=id=>{const d=dt(id);if(esUI())return new Intl.DateTimeFormat('es',{day:'numeric',month:'short'}).format(d);return `"),("const wdShort=id=>(L===", "const wdShort=id=>esUI()?new Intl.DateTimeFormat('es',{weekday:'short'}).format(dt(id)).toUpperCase():(L==="),("const hs=$('#homeScroll');hs.innerHTML=h;","const hs=$('#homeScroll');hs.innerHTML=esNotice()+h;"),("$('#calScroll').innerHTML=(S.ctab==='day'?calDay():S.ctab==='month'?calMonth():calYear())+'<div class=\"tabpad\"></div>';","$('#calScroll').innerHTML=esNotice()+(S.ctab==='day'?calDay():S.ctab==='month'?calMonth():calYear())+'<div class=\"tabpad\"></div>';"),("if(window.AO&&AO.params.lang)L=S.lang=AO.params.lang;","if(window.AO&&['en','fr'].includes(AO.params.lang))L=S.lang=AO.params.lang;")])
p=root/'offline-worker.js';s=p.read_text();m=re.search(r'^const FILES=(\[.*\]);$',s,re.M);rows=json.loads(m[1]);seen=set()
for row in rows:
 if row['path'] in changed:
  b=(root/row['path']).read_bytes();row.update(bytes=len(b),sha256=hashlib.sha256(b).hexdigest());seen.add(row['path'])
assert seen==changed,(changed,seen)
inv=json.dumps(rows,ensure_ascii=False,separators=(',',':'));s=s[:m.start(1)]+inv+s[m.end(1):];s,n=re.subn(r'const VERSION="[0-9a-f]{64}";', 'const VERSION="'+hashlib.sha256(inv.encode()).hexdigest()+'";',s,count=1);assert n==1;p.write_text(s)
