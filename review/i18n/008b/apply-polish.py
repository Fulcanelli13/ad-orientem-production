from pathlib import Path
import sys,json,re,hashlib,base64
root=Path(sys.argv[1]); data=json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
assert data['locale']=='pl' and data['productionApproved'] is False
package=next(p for p in data['packages'] if p['module']=='shell')
assert package['language']=='pl' and package['kind']=='ui' and len(package['entries'])==21
assert all(e['status']=='PROVISIONAL' and not re.search('[<>&]',e['text']) for e in package['entries'].values())
changed={}
def edit(s,a,b):
 assert s.count(a)==1,(a,s.count(a));return s.replace(a,b,1)
path='assets/ao-i18n-shell-review.js';s=(root/path).read_text()
marker='})(self);\n';assert s.endswith(marker)
extra='''const PL_PACKAGE = '''+json.dumps(package,ensure_ascii=False,separators=(',',':'))+''';
const plRegistry=createLanguageRegistry({enabledReading:['en','fr'],previewLanguages:['pl']});
const plResolver=createLocaliser({registry:plRegistry,packages:[PL_PACKAGE]});
const legacyShell=root.AOI18nShell;
function polishShell(search){
 if(new URLSearchParams(search).get('ao-i18n-preview')!=='pl')return null;
 const entries=Object.keys(PL_PACKAGE.entries).map(id=>[id,plResolver.resolve({module:'shell',kind:'ui',id,language:'pl'},{previewMode:true})]);
 if(entries.some(([,r])=>r.status!=='PROVISIONAL_PREVIEW'||r.renderedLanguage!=='pl'||r.fallback||/[<>&]/.test(r.text)))return null;
 return Object.freeze(Object.fromEntries(entries.map(([id,r])=>[id,r.text])));
}
root.AOI18nShell=Object.freeze({...legacyShell,polishShell});
'''
s=s[:-len(marker)]+extra+marker;changed[path]=s.encode()
sri='sha256-'+base64.b64encode(hashlib.sha256(changed[path]).digest()).decode()
s=(root/'index.html').read_text(); old=re.search(r'ao-i18n-shell-review.js" integrity="(sha256-[^"]+)"',s)[1];s=edit(s,old,sri)
s=edit(s,'const PREVIEW_ES=!!ES_LABELS;',"const PREVIEW_ES=!!ES_LABELS;\nconst PL_LABELS=I18N?.polishShell(location.search)||null;\nconst PREVIEW_PL=!!PL_LABELS;\nconst PREVIEW_LABELS=PL_LABELS||ES_LABELS;\nconst PREVIEW_LOCALE=PREVIEW_PL?'pl':PREVIEW_ES?'es':null;")
s=edit(s,"const uiLanguage=()=>PREVIEW_ES?'es':S.lang;","if(PREVIEW_PL)W.pl=PL_LABELS;\nconst uiLanguage=()=>PREVIEW_LOCALE||S.lang;")
s=edit(s,"banner.hidden=!PREVIEW_ES;banner.textContent=PREVIEW_ES?ES_LABELS.banner+' '","banner.hidden=!PREVIEW_LOCALE;banner.lang=PREVIEW_LOCALE||S.lang;banner.setAttribute('aria-label',PREVIEW_PL?'Podgląd języka; otwórz ustawienia':'Vista previa de idioma; abrir ajustes');banner.textContent=PREVIEW_LABELS?PREVIEW_LABELS.banner+' '")
s=edit(s,'function openSettings(){','if(PREVIEW_PL)SL.pl={...PL_LABELS,artP:PL_LABELS.artp,motionP:PL_LABELS.motionp};\nfunction openSettings(){')
s=edit(s,"PREVIEW_ES?'<p lang=\"es\">'+ES_LABELS.scope+'</p>':''","PREVIEW_LABELS?'<p lang=\"'+PREVIEW_LOCALE+'\">'+PREVIEW_LABELS.scope+'</p>':''")
s=edit(s,'PREVIEW_ES?ES_LABELS.allset:','PREVIEW_LABELS?PREVIEW_LABELS.allset:')
s=edit(s,"if(PREVIEW_ES)document.documentElement.dataset.i18nPreview='es';","if(PREVIEW_LOCALE)document.documentElement.dataset.i18nPreview=PREVIEW_LOCALE;")
assert s.count('html[data-i18n-preview=es]')==2;s=s.replace('html[data-i18n-preview=es]',':is(html[data-i18n-preview=es],html[data-i18n-preview=pl])')
changed['index.html']=s.encode()
p=root/'offline-worker.js';s=p.read_text();m=re.search(r'^const FILES=(\[.*\]);$',s,re.M);assert m
rows=json.loads(m[1]);seen=set()
for row in rows:
 if row['path'] in changed:
  b=changed[row['path']];row.update(bytes=len(b),sha256=hashlib.sha256(b).hexdigest());seen.add(row['path'])
assert seen==set(changed)
inv=json.dumps(rows,ensure_ascii=False,separators=(',',':'));s=s[:m.start(1)]+inv+s[m.end(1):];s,n=re.subn(r'const VERSION="[0-9a-f]{64}";', 'const VERSION="'+hashlib.sha256(inv.encode()).hexdigest()+'";',s,count=1);assert n==1
changed['offline-worker.js']=s.encode()
for path,b in changed.items():(root/path).write_bytes(b)
print(json.dumps({p:hashlib.sha256(b).hexdigest() for p,b in changed.items()},indent=2))
