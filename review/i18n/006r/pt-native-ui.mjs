// AO-I18N-006R — opt-in UI-only localisation for the recovered native owners.
// The app's actual reading language and persisted settings remain EN/FR.
import {createLanguageRegistry,createLocaliser} from "../localisation-engine.mjs";
import {createPortuguesePreview} from "../006b/pt-preview-adapter.mjs";
import {createPTCalendarPreview} from "../006m/pt-calendar-preview.mjs";
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
export function createNativePTUI({labels,uiDraft,calendar}){
 if(labels?.schema!=="AO_PT_NATIVE_UI_LABELS_V1"||labels.status!=="REVIEW_ONLY"||labels.productionApproved!==false||labels.package?.module!=="native-home-ribbon"||labels.package?.kind!=="ui"||labels.package?.language!=="pt"||Object.values(labels.package.entries??{}).some(e=>e.status!=="PROVISIONAL"||e.provenance?.rights!=="UNVERIFIED"||typeof e.text!=="string"||/[<>\u0000-\u001f]/.test(e.text)))throw Error("INVALID_PT_UI_LABELS");
 const gate=createPortuguesePreview(uiDraft);
 const calendarPreview=createPTCalendarPreview(calendar);
 const registry=createLanguageRegistry({previewLanguages:["pt"]});
 const l=createLocaliser({registry,packages:[labels.package]});
 const enabled=search=>!!gate.shellPreview(search);
 function text(key,search){
   if(!enabled(search)||typeof key!=="string")return null;
   const id=key.toLowerCase();if(!own(labels.package.entries,id))return null;
   const r=l.resolve({module:"native-home-ribbon",kind:"ui",id,language:"pt"},{previewMode:true});
   if(r.status!=="PROVISIONAL_PREVIEW"||r.renderedLanguage!=="pt"||r.fallback||!r.text)throw Error("INVALID_PT_UI_RESOLUTION");
   return r.text;
 }
 function homeView(vm,state,search){
   if(!enabled(search)||!["en","fr"].includes(state.language)||vm.language!==state.language)return vm;
   const t=k=>text(k,search);
   const day=state.resolution?.day;
   const id=day?.selectedMassOption?.id??day?.main?.id;
   const primary=(day?.celebration??[]).map(x=>x.id),secondary=(day?.commemorations??[]).map(x=>x.id);
   const res=calendarPreview.resolve({date:state.selectedDate,primary,secondary},{previewMode:true});
   const candidate=res.primary?.find(x=>x.id===id)?.text??null;
   const titles=new Map([...(res.primary??[]),...(res.secondary??[])].map(x=>[x.id,x.text]));
   const date=new Date(state.selectedDate+"T12:00:00");
   const weekday=Number.isFinite(date.getTime())?t(["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][date.getDay()]):vm.weekday;
   const week=vm.week.map(c=>{const d=new Date(c.date+"T12:00:00");return {...c,day:Number.isFinite(d.getTime())?["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"][d.getDay()]:c.day}});
   const rawColor=String(state.resolution?.colourPlan?.label??day?.main?.color??"").toLowerCase();
   const colorKey={green:"green",violet:"violet",purple:"violet",red:"red",white:"white",black:"black",rose:"rose",gold:"gold"}[rawColor];
   const rank=state.resolution?.proper?.data?.rank??day?.main?.rank;
   const rankText=String(rank??"").match(/^(I{1,3}|IV|[1-4])(?: class)?$/);
   const formularies=vm.formularies.map(f=>({...f,label:titles.get(day?.massOptions?.find(o=>o.index===f.index)?.id)??t("missingtitle")}));
   return {...vm,weekday,week,celebration:candidate??(vm.loading?t("loading"):vm.calendarFailed?t("calendarunavailable"):t("missingtitle")),
     rank:rankText?t("rank")+" · "+rankText[1]:"",
     colour:colorKey?t(colorKey):"",
     gospelReference:null,gospelExcerpt:t("gospelheld"),
     massHint:t("todaysmasshint"),properMessage:vm.properStatus==="failed"?t("properunavailablebody"):vm.properMessage,
     formularies,formularyLabel:formularies.length?t("formulary")+" "+(day.formularyIndex+1)+"/"+formularies.length:null,
     commemorationLabel:secondary.length?t("commemorations")+" · "+secondary.map(x=>titles.get(x)??t("missingtitle")).join(" · "):null,
     ptTitleStatus:candidate?"PROVISIONAL_EDITORIAL":"UNAVAILABLE",ptUI:true};
 }
 // Remove only this preview flag; never mutate settings, storage, date or route.
 function previewHref(search,hash,want){
   if(typeof search!=="string"||search.length>2048||typeof hash!=="string"||hash&&!hash.startsWith("#"))return null;
   try{
     const pairs=search.replace(/^\?/,"").split("&").filter(Boolean).filter(p=>decodeURIComponent(p.split("=")[0].replace(/\+/g," "))!=="ao-i18n-preview");
     if(want)pairs.push("ao-i18n-preview=pt");
     return "?"+pairs.join("&")+hash;
   }catch{return null}
 }
 return Object.freeze({enabled,text,homeView,previewHref,productionApproved:false});
}
