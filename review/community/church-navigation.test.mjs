import {readFileSync} from 'node:fs';
import {createChurchNavigation} from './church-navigation.mjs';
function checks(create,index){
 let n=0;const check=(label,value)=>{if(!value)throw Error(label);n++;console.log("PASS",label)};
 let ready=true,home=true;const nav=create({index,verifyMarianDonor:()=>ready,verifyHomeEntrance:()=>home});
 check("initial entrance is church",nav.view().screen==="church");
 check("book categories are not separate top routes",nav.view().doors.length===9&&!nav.view().doors.includes("book"));
 check("direct category action from church denied",nav.act("category","essentials").screen==="church");
 check("lectern opens Tabula",nav.act("lectern").screen==="book");
 check("nine original categories",nav.view().categories.length===9);
 let total=0;
 for(const c of nav.view().categories){const v=nav.act("category",c.id);check("exact original category "+c.id,v.screen==="category"&&v.prayers.length===index.prayers.filter(p=>p.category===c.id).length&&v.prayers.every(p=>p.readerStatus==="HELD"));total+=v.prayers.length;nav.act("back");}
 check("all 48 canonical records indexed once",total===48);
 nav.act("category","essentials");const p=nav.view().prayers[0];
 check("individual prayer remains held",nav.act("prayer",p.id).selected===p.id&&nav.view().marian===null);
 check("cross category prayer selection rejected",nav.act("prayer",index.prayers.find(x=>x.category!=="essentials").id).selected===p.id);
 check("French label preserves canonical identity",nav.act("language","fr").prayers[0].id===p.id&&nav.view().prayers[0].title===index.prayers.find(x=>x.id===p.id).titleFr);
 nav.act("back");nav.act("back");
 check("family is not redirected to prayer book",nav.act("door","rosary").screen==="family"&&nav.view().marian===null);
 check("lectern cannot be opened inside unrelated family",nav.act("lectern").screen==="family");
 nav.act("back");check("daily door links exact qualified donor",nav.act("door","daily").marian.href==="/prayer-donor/"&&nav.view().marian.route==="pray.angelus_regina");
 ready=false;check("donor drift holds route",nav.view().marian.href===null);
 check("west exit uses original home route",nav.view().homeHref==="/owner-shell/#home");
 home=false;check("unverified home holds route",nav.view().homeHref===null);
 nav.act("church");check("return clears context",nav.view().screen==="church"&&nav.view().door===null&&nav.view().category===null&&nav.view().selected===null);
 return n;
}
console.log(checks(createChurchNavigation,JSON.parse(readFileSync(new URL('./prayer-book-index.retained.json',import.meta.url),'utf8')))+' Church navigation checks passed');
