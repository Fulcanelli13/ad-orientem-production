// Review navigation contract. No Church geometry or independent prayer reader.
export function createChurchNavigation({index,verifyMarianDonor,verifyHomeEntrance}={}){
 if(index?.schema!=="AO_PRAYER_BOOK_RETAINED_INDEX_V1"||!index.categories||!Array.isArray(index.prayers)||typeof verifyMarianDonor!=="function"||typeof verifyHomeEntrance!=="function")throw TypeError("CHURCH_NAVIGATION_ADAPTERS_REQUIRED");
 const ids=Object.keys(index.categories);
 if(ids.length!==9||index.prayers.length!==48||new Set(index.prayers.map(p=>p.id)).size!==48||index.prayers.some(p=>!ids.includes(p.category)||typeof p.id!=="string"||typeof p.title!=="string"||typeof p.titleFr!=="string"))throw TypeError("PRAYER_INDEX_HELD");
 // Review crosswalk from November registry door IDs, not geometry or artwork.
 const doors=["sacraments","rosary","novenas","daily","eucharistic","devotions","scripture","office","intentions"];
 let screen="church",door=null,category=null,selected=null,language="en";
 const gate=fn=>{try{return fn()===true}catch{return false}};
 function view(){
  const local=gate(verifyMarianDonor),home=gate(verifyHomeEntrance);
  return Object.freeze({screen,door,category,selected,language,doors:Object.freeze([...doors]),categories:Object.freeze(ids.map(id=>Object.freeze({id,label:index.categories[id][language]}))),prayers:Object.freeze(screen==="category"?index.prayers.filter(p=>p.category===category).map(p=>Object.freeze({id:p.id,title:language==="fr"?p.titleFr:p.title,category:p.category,readerStatus:"HELD"})):[]),marian:screen==="family"&&door==="daily"?Object.freeze({route:"pray.angelus_regina",status:local?"REVIEW_DONOR_READY":"HELD",href:local?"/prayer-donor/":null}):null,homeHref:home?"/owner-shell/#home":null,reviewOnly:true,publishable:false});
 }
 function act(action,value){
  if(action==="language"&&["en","fr"].includes(value))language=value;
  else if(action==="lectern"&&screen==="church"){screen="book";door=null;category=null;selected=null;}
  else if(action==="door"&&screen==="church"&&doors.includes(value)){screen="family";door=value;category=null;selected=null;}
  else if(action==="category"&&screen==="book"&&ids.includes(value)){screen="category";category=value;selected=null;}
  else if(action==="prayer"&&screen==="category"&&index.prayers.some(p=>p.id===value&&p.category===category))selected=value;
  else if(action==="back"){if(screen==="category"){screen="book";category=null;selected=null;}else{screen="church";door=null;category=null;selected=null;}}
  else if(action==="church"){screen="church";door=null;category=null;selected=null;}
  return view();
 }
 return Object.freeze({view,act});
}
