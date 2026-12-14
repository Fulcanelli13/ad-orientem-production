from pathlib import Path
import sys, hashlib, json, re, zipfile, copy
base,target=map(Path,sys.argv[1:3]);sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(base.read_bytes())=='3ad28fc5ad4b74bd8182cbe9fea96fed39ec5b95856e9c4e75624c7fd1cac47a','Unexpected donor archive'
with zipfile.ZipFile(base) as z:
    names=z.namelist();prefix=next(n[:-len('index.html')] for n in names if n.endswith('/app/index.html'))
    read=lambda p:z.read(prefix+p)
    path='src/pray/rosary-player.js';s=read(path).decode()
    anchor='const tx=k=>PR[k][S.lang]||PR[k].en;'
    assert s.count(anchor)==1
    helper=r'''// Keep the exact embedded closing exchange (including any Amen); never append it twice.
function salveParts(text, fallback){
 const m=text.match(/^([\s\S]+?)\n\n℣\.?[ \t]+([^\r\n]+)\r?\n℟\.?[ \t]+([^\r\n]+)$/u);
 if(m&&!/[℣℟]/u.test(m[1]+m[2]+m[3]))return {body:m[1],pair:[m[2],m[3]]};
 // Unrecognised source containing an exchange remains intact, without an invented extra exchange.
 if(/[℣℟]/u.test(text))return {body:text,pair:null};
 return {body:text,pair:Array.isArray(fallback)&&fallback.length===2&&fallback.every(x=>typeof x==='string'&&x.trim())?fallback:null};
}'''
    s=s.replace(anchor,anchor+'\n'+helper,1)
    old='if(s.k==="salve"){const [v,r]=PR.salveVR[S.lang];ph=`<p class="pr" style="--pr-size:18px">${esc(tx("salve"))}</p><div class="vr"><span>℣.</span><span>${esc(v)}</span><span>℟.</span><span>${esc(r)}</span></div>`}'
    new='if(s.k==="salve"){const {body,pair}=salveParts(tx("salve"),PR.salveVR[S.lang]);ph=`<p class="pr" style="--pr-size:18px">${esc(body)}</p>`;if(pair)ph+=`<div class="vr"><span>℣.</span><span>${esc(pair[0])}</span><span>℟.</span><span>${esc(pair[1])}</span></div>`}'
    assert s.count(old)==1;s=s.replace(old,new,1)
    changed={path:s.encode()}
    sw=read('offline-worker.js').decode();m=re.search(r'^const FILES=(\[.*\]);$',sw,re.M);assert m
    inv=json.loads(m[1]);matched=0
    for row in inv:
        if row['path']==path:
            b=changed[path];row.update(bytes=len(b),sha256=sha(b));matched+=1
    assert matched==1
    payload=json.dumps(inv,ensure_ascii=False,separators=(',',':'));sw=sw[:m.start(1)]+payload+sw[m.end(1):];sw,n=re.subn(r'const VERSION="[0-9a-f]{64}";', 'const VERSION="'+sha(payload.encode())+'";',sw,count=1);assert n==1
    changed['offline-worker.js']=sw.encode()
    with zipfile.ZipFile(target,'w') as out:
        for info in z.infolist():out.writestr(copy.copy(info),changed.get(info.filename[len(prefix):],z.read(info)) if info.filename.startswith(prefix) else z.read(info))
    report={'baselineSha256':sha(base.read_bytes()),'candidateSha256':sha(target.read_bytes()),'files':len([n for n in names if not n.endswith('/')]),'changed':{p:{'old':sha(read(p)),'new':sha(b)} for p,b in changed.items()},'offlineInventory':len(inv),'productionApproved':False}
    print(json.dumps(report,indent=2))
