// Review-only native Triduum bridge. No production launch permission.
import {buildGoodFridayReader,createGoodFridayReaderController} from "./src/mass/reader-good-friday.js";
import {buildEasterVigilReader,createEasterVigilReaderController,projectEasterVigilMassModel} from "./src/mass/reader-easter-vigil.js";
import {buildHolyThursdayPostPayload,createHolyThursdayPostReaderController} from "./src/mass/reader-holy-thursday-post.js";
import {holyThursdayCanonVariantsForProper} from "./src/mass/reader-holy-thursday-canon.js";
import {createMandatumEventController} from "./src/mass/reader-holy-thursday-mandatum-events.js";
import {projectHolyThursdayMass} from "./src/mass/reader-holy-thursday-mandatum.js";
import {projectHolyThursdayBell,projectEasterVigilGloriaBell} from "./src/mass/reader-triduum-bells.js";
const owners=Object.freeze({
 "2027-03-25":["tempora:Quad6-4r:1:w","Tempora/Quad6-4r","holy_thursday_1962"],
 "2027-03-26":["tempora:Quad6-5r:1:bv","Tempora/Quad6-5r","good_friday_1962"],
 "2027-03-27":["tempora:Quad6-6r:1:vw","Tempora/Quad6-6r","easter_vigil_1962"]
});
const fail=message=>{throw Error(message)};
const flag=(v,name)=>{if(typeof v!=="boolean")fail("Explicit boolean required: "+name);return v};
const choice=(v,allowed,name)=>{if(!allowed.includes(v))fail("Explicit supported "+name+" required");return v};
export function bindTriduumReview(row,donor,options={}){
 const owner=owners[row?.date];
 if(!owner||row.principalId!==owner[0]||row.path!==owner[1]||row.after?.profile!==owner[2]||row.inherited===true)fail("Exact 006K Triduum owner required");
 const mode=choice(options.mode,["LIVE","MISSAL"],"presentation");
 const form=choice(options.form,["LOW","SUNG","SOLEMN"],"form");
 // Form is descriptive, not certification of a historically permissible local celebration.
 const base={date:row.date,principalId:owner[0],sourcePath:owner[1],profile:owner[2],mode,form,reviewOnly:true,publishable:false,readerLaunchAllowed:false,formQualified:false};
 const {core,extension,gf,ev,ht}=donor;
 if(owner[2]==="good_friday_1962"){
   if(Object.keys(row.after.preface??{}).length)fail("Good Friday cannot own a Mass Preface");
   const args={graph:core.graphs.GF,payload:gf,jewishPrayerVariant:choice(options.jewishPrayerVariant,["PRINTED_1962","HOLY_SEE_2008"],"prayer variant"),venerationMode:choice(options.venerationMode,["PERSONAL","CORPORATE_SILENT"],"veneration mode"),willReceiveCommunion:flag(options.willReceiveCommunion,"willReceiveCommunion")};
   return Object.freeze({...base,kind:"DISTINCT_NON_MASS",ordinaryMassGraphActive:false,massHandoffAllowed:false,controller:createGoodFridayReaderController(args)});
 }
 if(owner[2]==="easter_vigil_1962"){
   const args={graph:core.graphs.EV,payload:ev,fontMode:choice(options.fontMode,["NONE","IN_CHURCH","SEPARATE_BAPTISTERY"],"font mode"),baptismPresent:flag(options.baptismPresent,"baptismPresent")};
   const controller=createEasterVigilReaderController(args);
   return Object.freeze({...base,kind:"COMPOSITE_VIGIL",ordinaryMassGraphActive:false,controller,
      projectMass(model){if(!controller.project().handoffToMass)fail("Vigil Mass unavailable before Kyrie handoff");return projectEasterVigilMassModel(model,ev)},
      expectedBell(card){return projectEasterVigilGloriaBell({distinctRite:"EASTER_VIGIL",massStarted:controller.project().handoffToMass,card})}});
 }
 const resolved={date:row.date,proper:{data:{sourcePath:owner[1]}}};
 const mandatumPresent=flag(options.mandatumPresent,"mandatumPresent");
 const source=core.optional_inserts.HOLY_THURSDAY_MANDATUM;
 return Object.freeze({...base,kind:"MASS_WITH_FOLLOWING_RITE",ordinaryMassGraphActive:true,
    canonOverrides:holyThursdayCanonVariantsForProper(resolved),
    mandatum:mandatumPresent?createMandatumEventController({source,participant:flag(options.mandatumParticipant,"mandatumParticipant"),language:options.language}):null,
    postMass:createHolyThursdayPostReaderController({graph:extension.graphs.HT_POST,payload:ht}),
    endingPolicy:Object.freeze({blessingAllowed:false,lastGospelAllowed:false,followingRite:"HOLY_THURSDAY_POST"}),
    projectMass(model){return projectHolyThursdayMass(model,resolved,{mandatumPresent,language:options.language,mandatumSource:source})},
    expectedBell(cueId,expectedBell,expectedCinematic){return projectHolyThursdayBell({resolvedMass:resolved,cueId,expectedBell,expectedCinematic})}});
}
// Distinct source event IDs stay stable; posture changes get separate presentation cards.
// Never overwrite the donor controller or its raw minister action with faithful instructions.
export function reviewEventCards(steps){
 if(!Array.isArray(steps)||!steps.length)fail("Native event sequence required");
 const seen=new Set();let prev=null;
 return steps.map(step=>{
   if(!step.recordId||seen.has(step.recordId))fail("Missing or duplicate native event ID");
   seen.add(step.recordId);
   const newCard=!prev||step.surfaceKey!==prev.surfaceKey||step.posture!==prev.posture;
   prev=step;
   return Object.freeze({...step,cardUpdate:newCard,reviewOnly:true});
 });
}
