from pathlib import Path
import sys,json,hashlib,base64,datetime,re,zipfile,copy
here=Path(__file__).parent
source=Path(sys.argv[1]); target=Path(sys.argv[2]); rows_path=here/'principal-headings.tsv'
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(source.read_bytes())=='a1db10dff887a0bfd79aecd122e60e6e2127aabbbe1372d8f028b104eb78a443','Unexpected donor archive'
with zipfile.ZipFile(source) as z:
 names=z.namelist(); prefix=next(n[:-len('index.html')] for n in names if n.endswith('/app/index.html'))
 read=lambda p:z.read(prefix+p)
 calendar=read('src/calendar/home-calendar.data.js'); canonical=read('src/calendar/canonical-calendar-identities.json')
 assert sha(calendar)=='13ec03eda5d094636f1623c09971ad8d4c2b6917c7eaec3caa3f136b05872437'
 assert hashlib.sha1(b'blob '+str(len(canonical)).encode()+b'\0'+canonical).hexdigest()=='51df3b3005004f22b3c37a127d065d1bafdedb00'
 data=json.JSONDecoder().raw_decode(calendar.decode().split('const D=',1)[1])[0]; c=json.loads(canonical)
 labels={}
 for line in rows_path.read_text().splitlines():
  identity,en,es,pin=line.split('|'); assert identity not in labels and identity in c['ids'] and re.fullmatch('[a-f0-9]{40}',pin) and not re.search('[<>]',es)
  labels[identity]=(en,es,pin)
 assert len(labels)==36
 rows=[]; seen=set(); start=datetime.date.fromisoformat(c['range'][0]); old_dates=[]
 for i,encoded in enumerate(c['rows'].split()):
  date=(start+datetime.timedelta(days=i)).isoformat(); primary=encoded.split('/')[0]; ids=[c['ids'][int(primary[k:k+2],36)] for k in range(0,len(primary),2)]
  if len(ids)!=1 or ids[0] not in labels:continue
  identity=ids[0]; folder,key,rank,colour=identity.split(':'); en,es,pin=labels[identity]; expected=[en,int(rank),colour]
  assert data['compact'][date][:3]==expected,(date,identity,'compact mismatch')
  d=data['days'].get(date); assert d is None or [d['en'],d['r'],d['c']]==expected,(date,'detail mismatch')
  rows.append([date,*expected,es,{'tempora':'Tempora','sancti':'Sancti'}[folder]+'/'+key+'.txt',pin]);seen.add(identity)
 assert seen==set(labels) and len(rows)==72 and len({r[0] for r in rows})==72
 bundle='assets/ao-i18n-shell-review.js'; old=read(bundle); js=old.decode(); anchor='];\nconst MORE_T='
 assert js.count(anchor)==1
 # Append to the existing date-specific, provenance-carrying review package. The existing title() verifies display identity at render time.
 js=js.replace(anchor,',\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n'+anchor,1)
 changed={bundle:js.encode()}; sri=lambda b:'sha256-'+base64.b64encode(hashlib.sha256(b).digest()).decode()
 for page in ['index.html','home.html']:
  raw=read(page).decode();assert raw.count(sri(old))==1;changed[page]=raw.replace(sri(old),sri(changed[bundle]),1).encode()
 sw=read('offline-worker.js').decode();m=re.search(r'^const FILES=(\[.*\]);$',sw,re.M); assert m
 inv=json.loads(m[1]);seen=set()
 for row in inv:
  if row['path'] in changed:
   b=changed[row['path']]; row.update(bytes=len(b),sha256=sha(b));seen.add(row['path'])
 assert seen==set(changed)
 payload=json.dumps(inv,ensure_ascii=False,separators=(',',':'));sw=sw[:m.start(1)]+payload+sw[m.end(1):];sw,n=re.subn(r'const VERSION="[0-9a-f]{64}";', 'const VERSION="'+sha(payload.encode())+'";',sw,count=1);assert n==1
 changed['offline-worker.js']=sw.encode()
 with zipfile.ZipFile(target,'w') as out:
  for info in z.infolist():out.writestr(copy.copy(info),changed.get(info.filename[len(prefix):],z.read(info)) if info.filename.startswith(prefix) else z.read(info))
 report={'baselineSha256':sha(source.read_bytes()),'candidateSha256':sha(target.read_bytes()),'dates':len(rows),'identities':len(labels),'fileCount':len([x for x in names if not x.endswith('/')]),'changed':{p:{'old':sha(read(p)),'new':sha(b)} for p,b in changed.items()},'rows':rows,'offlineInventory':len(inv),'productionApproved':False}
 (here/'manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({k:v for k,v in report.items() if k!='rows'},indent=2))
