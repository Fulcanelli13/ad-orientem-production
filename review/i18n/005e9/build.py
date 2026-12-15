from pathlib import Path
import zipfile,hashlib,json,re,base64,copy,sys
here=Path(__file__).parent; base=Path(sys.argv[1]);target=Path(sys.argv[2]);sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(base.read_bytes())=='f682f1a261a851c1732c678685fdc7ac1a8cfd570734bcc34e57e522a256ae90'
labels=dict(l.split('\t') for l in (here/'mass-ui.tsv').read_text().splitlines() if l)
# Stable IDs are explicitly numbered in the retained TSV order; English key is only lookup for the UI call.
entries={f'mass.ui.{i:03}':v for i,v in enumerate(labels.values(),1)};keys={k:f'mass.ui.{i:03}' for i,k in enumerate(labels,1)}
with zipfile.ZipFile(base) as z:
 prefix=next(n[:-len('index.html')] for n in z.namelist() if n.endswith('/app/index.html'));read=lambda p:z.read(prefix+p).decode();changed={}
 def put(p,s):changed[p]=s.encode()
 bundle=read('assets/ao-i18n-shell-review.js');assert bundle.endswith('})(self);\n') or bundle.rstrip().endswith('})(self);')
 block='\n// 005E9: editorial Mass controls only, never a liturgical-text package.\nconst MASS_UI_KEYS='+json.dumps(keys,ensure_ascii=False,separators=(',',':'))+';\nconst MASS_UI_LABELS='+json.dumps(entries,ensure_ascii=False,separators=(',',':'))+''';
const massPreviewResolver=createLocaliser({registry:createLanguageRegistry({previewLanguages:['es']}),packages:[{schema:'AO_LOCALE_PACKAGE_V1',module:'mass-ui',kind:'ui',language:'es',version:'005e9',entries:Object.fromEntries(Object.entries(MASS_UI_LABELS).map(([id,text])=>[id,{text,status:'PROVISIONAL',provenance:{source:'005E9 editorial UI candidate',edition:'review only',revision:'005e9',rights:'UNVERIFIED'}}]))}]});
root.AOMassES=Object.freeze({enabled(params){return params?.aoMassPreview==='es';},label(key){if(!Object.hasOwn(MASS_UI_KEYS,key))return null;const r=massPreviewResolver.resolve({module:'mass-ui',kind:'ui',id:MASS_UI_KEYS[key],language:'es'},{previewMode:true});return r.status==='PROVISIONAL_PREVIEW'&&r.renderedLanguage==='es'&&!r.fallback?r.text:null;},resolve(key,preview=false){return Object.hasOwn(MASS_UI_KEYS,key)?massPreviewResolver.resolve({module:'mass-ui',kind:'ui',id:MASS_UI_KEYS[key],language:'es'},{previewMode:preview}):null;}});
'''
 bundle=bundle.rstrip().removesuffix('})(self);')+block+'})(self);\n';put('assets/ao-i18n-shell-review.js',bundle)
 sri='sha256-'+base64.b64encode(hashlib.sha256(bundle.encode()).digest()).decode()
 for p in ['index.html','home.html','angelus.html','rosary.html']:
  s=read(p);s,n=re.subn(r'(src="assets/ao-i18n-shell-review.js" integrity=")[^"]+',lambda m:m[1]+sri,s);assert n==1
  if p=='index.html':
   old="delete q.aoPrayerPreview;if(PREVIEW_ES";assert s.count(old)==1;s=s.replace(old,"delete q.aoPrayerPreview;delete q.aoMassPreview;if(PREVIEW_ES&&['mass','masslive','missal','requiem'].includes(route))q.aoMassPreview='es';if(PREVIEW_ES",1)
  put(p,s)
 p='mass.html';s=read(p);s=s.replace('</head>',f'<script src="assets/ao-i18n-shell-review.js" integrity="{sri}"></script>\n</head>',1);s=s.replace('<main class="mr-body"','<p id="mass-preview-notice" lang="es" hidden style="margin:0;padding:6px 12px;font-size:.78rem;line-height:1.3;color:inherit;border-bottom:1px solid currentColor" role="status"></p>\n <main class="mr-body"',1);put(p,s)
 p='src/mass/mass-reader.js';s=read(p);anchor='const T=(en,fr)=>S.lang==="fr"?fr:en;';assert s.count(anchor)==1;s=s.replace(anchor,anchor+'''\nconst ES=!!window.AOMassES?.enabled(Q);\nconst U=(en,fr)=>ES?(window.AOMassES.label(en)??T(en,fr)):T(en,fr);\nconst readingName=()=>ES?(S.lang==="fr"?"Francés":"Inglés"):T("English","Français");''',1)
 # Only interface calls in rendering and settings. Do not touch canonical sequence, text or source-selection functions.
 start=s.index('/* ---------- postures and gestures');prefixsrc=s[:start];render=s[start:];used=set()
 def repl(m):
  key=m[1];
  if key in labels:used.add(key);return 'U('+m[0][2:]
  return m[0]
 render=re.sub(r'T\("([^"\n]+)","[^"\n]*"\)',repl,render)
 render=render.replace('l?T(...l):p.posture','l?U(...l):p.posture').replace('T(...GTYPE[g.type])','U(...GTYPE[g.type])').replace('esc(T(...SLOT_L[x.b.slot]))','esc(U(...SLOT_L[x.b.slot]))').replace('esc(T(...l))','esc(U(...l))')
 render=render.replace('U("English","Français")','readingName()')
 s=prefixsrc+render;s=s.replace('const partL=p=>PART[p]?T(...PART[p]):p;','const partL=p=>PART[p]?U(...PART[p]):p;')
 s=s.replace('S.lang==="fr"?"fr-FR":"en-GB"','ES?"es-ES":S.lang==="fr"?"fr-FR":"en-GB"')
 anchor='document.documentElement.lang=S.lang;';assert s.count(anchor)==1;s=s.replace(anchor,anchor+'''\n  const notice=$("#mass-preview-notice");notice.hidden=!ES;notice.textContent=ES?"Vista previa de interfaz en español. Idioma de lectura: latín y "+readingName()+". Pueden aparecer textos de reserva en inglés. Algunas etiquetas y rúbricas permanecen sin traducir. No es una edición española aprobada.":"";\n  for(const id of ["back","more","bar","nav"])$("#"+id).lang=ES?"es":S.lang;''',1)
 # Restrict inbound setting languages to existing authoritative corpora.
 old='m.type==="settings"&&m.lang&&m.lang!==S.lang';assert s.count(old)==1;s=s.replace(old,'m.type==="settings"&&["en","fr"].includes(m.lang)&&m.lang!==S.lang')
 put(p,s)
 # no new assets: update hashes of original inventory.
 worker=read('offline-worker.js');m=re.search(r'^const FILES=(\[.*\]);$',worker,re.M);inv=json.loads(m[1]);seen=set()
 for row in inv:
  p=row['path'];
  if p in changed:row.update(bytes=len(changed[p]),sha256=sha(changed[p]));seen.add(p)
 assert seen==set(changed),(seen,set(changed));payload=json.dumps(inv,ensure_ascii=False,separators=(',',':'));worker=worker[:m.start(1)]+payload+worker[m.end(1):];worker,n=re.subn(r'const VERSION="[0-9a-f]{64}";',f'const VERSION="{sha(payload.encode())}";',worker,count=1);assert n==1;put('offline-worker.js',worker)
 with zipfile.ZipFile(target,'w') as out:
  for info in z.infolist():out.writestr(copy.copy(info),changed.get(info.filename[len(prefix):],z.read(info)) if info.filename.startswith(prefix) else z.read(info))
 report={'baseline':sha(base.read_bytes()),'candidate':sha(target.read_bytes()),'labels':len(labels),'directLabelsUsed':len(used),'inventory':len(inv),'changed':{p:sha(b) for p,b in changed.items()},'productionApproved':False};print(json.dumps(report,indent=2))
