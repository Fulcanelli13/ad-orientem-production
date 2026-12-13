// Review-only recovery harness. No production writes or reader authorization.
// The caller supplies a pinned packed runtime and a pinned GitHub content reader.
export async function recoverPinnedDays({runtime,strictLookup,priorSources={},dates,readSource,maxNewRequests=12}) {
 const start=runtime.trimStart(),end=start.indexOf("const api=require(0);globalThis");
 if(end<0)throw new Error("Unrecognized packed runtime");
 const req=new Function("return "+start.slice(0,end)+"return require;})();")();
 const strict=new Function(strictLookup.replace("export function","function")+"\nreturn installStrictMassExistenceLookup;")();
 const sources={},faults=[],unresolvedRequests=[];let requests=0;
 async function load(url){
  if(Object.hasOwn(sources,url))return sources[url];
  if(Object.hasOwn(priorSources,url))return sources[url]=priorSources[url];
  const m=/^https:\/\/raw\.githubusercontent\.com\/([^/]+\/[^/]+)\/([a-f0-9]{40})\/(.+)$/.exec(url);
  if(!m||requests>=maxNewRequests){unresolvedRequests.push(url);throw Error((m?"Batch request ceiling: ":"Unpinned source request: ")+url)}
  requests++;
  try {const x=await readSource(m[1],m[2],m[3]);if(!x||typeof x.content!=="string"||!/^[a-f0-9]{40}$/.test(x.sha))throw Error("Invalid source witness");return sources[url]={sha:x.sha,content:x.content}}
  catch(e){if(/GitHub API error 404/.test(String(e)))return sources[url]=null;faults.push({url,error:String(e)});throw e}
 }
 const f={async get(url,d){d?.requestedFiles?.push(url);const x=await load(url);if(x===null){const e=Error("HTTP 404 "+url);e.status=404;throw e}return x.content},async tryGet(url,d){d?.requestedFiles?.push(url);return (await load(url))?.content??null},clear(){}};
 const resolver=req(1).createDayResolver(f);strict(resolver.calendarEngine,req(4));
 const raw=[];for(const date of dates)raw.push(await resolver.resolveDay(date));
 return {schema:"AO_PINNED_SOURCE_BATCH_V1",publishable:false,readerLaunchAllowed:false,sources,raw,faults,unresolvedRequests,requests,ceiling:maxNewRequests};
}
