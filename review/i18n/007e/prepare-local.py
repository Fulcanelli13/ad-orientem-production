#!/usr/bin/env python3
"""Read local provider files only; verify expected digests supplied independently.
Creates a review input JSON; no external network or extraction to disk."""
import argparse, hashlib, json, pathlib, zipfile
p=argparse.ArgumentParser()
p.add_argument("index",type=pathlib.Path)
p.add_argument("archive",type=pathlib.Path)
p.add_argument("output",type=pathlib.Path)
p.add_argument("--index-sha256",required=True)
p.add_argument("--archive-sha256",required=True)
a=p.parse_args()
def verified(path, expected, limit):
    if path.stat().st_size>limit: raise ValueError("Source too large")
    raw=path.read_bytes()
    if hashlib.sha256(raw).hexdigest()!=expected.lower(): raise ValueError("SHA-256 mismatch")
    return raw
idx=verified(a.index,a.index_sha256,4_000_000)
arc=verified(a.archive,a.archive_sha256,30_000_000)
import io
files=[]
with zipfile.ZipFile(io.BytesIO(arc)) as z:
    members=z.infolist()
    if len(members)>150: raise ValueError("Unexpected archive size")
    seen=set()
    total=0
    for m in members:
        n=m.filename
        path=pathlib.PurePosixPath(n)
        if path.is_absolute() or ".." in path.parts or "\\" in n or ":" in n or (m.external_attr>>16)&0o170000==0o120000: raise ValueError("Unsafe archive entry")
        if m.is_dir(): continue
        if path.suffix.lower()!=".usfm" or n in seen: raise ValueError("Unexpected/duplicate archive file")
        seen.add(n)
        total+=m.file_size
        if m.file_size>3_000_000 or total>20_000_000: raise ValueError("Uncompressed size limit")
        files.append({"name":n,"raw":z.read(m).decode("utf-8-sig")})
if len(files)!=73: raise ValueError("Expected 73 USFM files")
payload={"status":"REVIEW_ONLY","sourceDigests":{"index":a.index_sha256.lower(),"archive":a.archive_sha256.lower()},"index":json.loads(idx),"files":files}
with a.output.open("x",encoding="utf-8") as out: json.dump(payload,out,ensure_ascii=False)

