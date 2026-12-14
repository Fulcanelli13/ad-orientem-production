import {readFileSync} from "node:fs";
import {buildPlan,decodeCalendar,extractHeading} from "./calendar-source-recovery.mjs";
// Supply canonical-calendar-identities.json and the pinned Git trees API JSON as arguments.
const doc=JSON.parse(readFileSync(process.argv[2],"utf8"));
const tree=JSON.parse(readFileSync(process.argv[3],"utf8"));
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),"utf8"));
const ws=["a2","b","c"].flatMap(s=>read("es-heading-witnesses-"+s+".json"));
const plan=buildPlan(doc,tree,"es",ws);
let passed=0;const failed=[];function check(name,x){if(x)passed++;else failed.push(name)}
function throws(name,fn){try{fn();check(name,false)}catch{check(name,true)}}
check("735 dates",plan.dateRows.length===735);check("471 identities",plan.identities.length===471);check("no promotion",plan.productionApproved===false);check("witness count",plan.summary.uniqueWitnesses===23);
const ids=new Map(plan.identities.map(x=>[x.id,x]));const ts=new Map(tree.tree.map(x=>[x.path,x.sha]));
for(const x of plan.identities){check("identity retained "+x.id,doc.ids.includes(x.id));check("exact blob or absent "+x.id,x.blobSha===(ts.get(x.path)??null));check("no phantom heading "+x.id,x.heading===null||ws.some(w=>w.path===x.path&&w.blobSha===x.blobSha));}
for(const [i,row] of plan.dateRows.entries()){const encoded=[row.primary,row.secondary].filter(x=>x.length).map(a=>a.map(id=>doc.ids.indexOf(id).toString(36).padStart(2,"0")).join("")).join("/");check("row roundtrip "+row.date,encoded===doc.rows.split(/\s+/)[i]);check("date primary consistency "+row.date,row.primaryPathsPresent===row.primary.every(id=>!!ids.get(id).blobSha));check("date secondary consistency "+row.date,row.allPathsPresent===[...row.primary,...row.secondary].every(id=>!!ids.get(id).blobSha))}
check("Christmas 3 distinct headings",new Set(plan.dateRows.find(x=>x.date==="2026-12-25").primary.map(id=>ids.get(id).heading)).size===3);
check("Eusebius held",ids.get("sancti:12-16:3:r").status==="COMPLEX_OFFICIUM");
check("generic feria held",ids.get(":feria:4:w").status==="MAPPING_REVIEW");
check("no fallback path",ids.get("sancti:12-26c:4:w").status==="PATH_ABSENT");
throws("wrong tree",()=>buildPlan(doc,{...tree,sha:"0".repeat(40)},"es",ws));
throws("truncated tree",()=>buildPlan(doc,{...tree,truncated:true},"es",ws));
throws("wrong witness",()=>buildPlan(doc,tree,"es",[{...ws[0],blobSha:"0".repeat(40)}]));
throws("duplicate witness",()=>buildPlan(doc,tree,"es",[ws[0],ws[0]]));
throws("invalid row",()=>decodeCalendar({...doc,rows:"zz "+doc.rows.split(" ").slice(1).join(" ")}));
for(const [name,source,status] of [["empty","[Officium]\n","COMPLEX_OFFICIUM"],["directive","[Officium]\n@Sancti/test","HELD_DIRECTIVE_OR_MARKUP"],["markup","[Officium]\n<script>","HELD_DIRECTIVE_OR_MARKUP"],["duplicate","[Officium]\nA\n[Officium]\nB","AMBIGUOUS_OFFICIUM"],["missing","[Rank]\nA","NO_OFFICIUM"],["valid","[Officium]\nTítulo\n[Rank]\nA","HEADING_CANDIDATE"]])check(name,extractHeading(source).status===status);
console.log(JSON.stringify({passed,total:passed+failed.length,failed,summary:plan.summary},null,2));
if(failed.length)process.exitCode=1;
