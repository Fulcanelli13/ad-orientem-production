// Isolated review loader only. Native Node replay must use ESM and verify bytes.
export function createDonorLoader(files){
 const map=new Map(files.map(f=>[f.path,f.content])),cache=new Map(),loading=new Set();
 if(map.size!==files.length)throw Error("Duplicate donor path");
 const resolve=(p,i)=>{if(!i.startsWith("."))throw Error("Non-relative dependency");const a=p.split("/").slice(0,-1);for(const x of i.split("/"))if(x==="..")a.pop();else if(x!==".")a.push(x);return a.join("/")};
 function load(path){
  if(cache.has(path))return cache.get(path);
  if(loading.has(path))throw Error("Circular dependency "+path);
  let s=map.get(path);if(s==null)throw Error("Missing donor "+path);
  if(path.endsWith(".json"))return JSON.parse(s);
  loading.add(path);
  const names=[],args=[];
  s=s.replace(/^\s*import\s*\{([\s\S]*?)\}\s*from\s*["']([^"']+)["'];?/gm,(_,members,from)=>{
   const mod=load(resolve(path,from));
   for(const member of members.split(",").map(x=>x.trim()).filter(Boolean)){
    const [name,alias]=member.split(/\s+as\s+/);if(!Object.hasOwn(mod,name))throw Error("Missing export "+name);names.push(alias??name);args.push(mod[name]);
   }return "";
  });
  const exp=[...s.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+(\w+)/gm)].map(x=>x[1]);
  s=s.replace(/^export\s+/gm,"").replace(/import\.meta\.url/g,JSON.stringify("file:///review/"+path));
  try{const m=new Function(...names,s+"\nreturn {"+exp.join(",")+"};")(...args);cache.set(path,m);return m}
  catch(e){throw Error(path+": "+e.message)}finally{loading.delete(path)}
 }
 return Object.freeze({load,loadedCount:()=>cache.size});
}
