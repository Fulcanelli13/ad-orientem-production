import {applyReviewLanguage} from './community-review-i18n.mjs';
import {createLocalPrayerHandoff} from './local-prayer-handoff.mjs';
import {mountLocalReferencePanel} from './local-reference-panel.mjs';
import {createCommunityReview} from './community-review.mjs';
import {renderCommunityReview} from './community-review-render.mjs';
import {createInterfaceFixture} from './community-review-fixture.mjs';
import {resolveIdentity} from './identity-backbone.mjs';
import {adaptCommunityRegistry} from './directory-registry-adapter.mjs';
import {createRetainedPilot} from './retained-pilot.mjs';
import {createLiturgicalReferences} from './liturgical-references.mjs';
const app=document.getElementById('app');
try{
 const read=async file=>{const r=await fetch(new URL(file,import.meta.url));if(!r.ok)throw Error('Retained reference unavailable');return r.json();};
 const [pilotData,liturgyData,communityData]=await Promise.all(['./retained-pilot.json','./retained-liturgy.json','./directory-classifications.retained.json'].map(read));
 const controller=createCommunityReview({pilot:createRetainedPilot(pilotData,adaptCommunityRegistry(communityData),resolveIdentity),liturgical:createLiturgicalReferences(liturgyData),pilotData,liturgyData,gateway:createInterfaceFixture()});
 const refs=createLiturgicalReferences(liturgyData);
 const localPanel=mountLocalReferencePanel(document,createLocalPrayerHandoff({reference:refs.prayerReference}));
 function paint(view){applyReviewLanguage(document,view.language);localPanel.setLanguage(view.language);app.innerHTML=renderCommunityReview(view);}
 function handle(action,value){paint(controller.act(action,value));}
 app.addEventListener('click',event=>{const b=event.target.closest('button[data-action]');if(b&&!b.disabled){const {action,value}=b.dataset;handle(action,value);const replacement=[...app.querySelectorAll('button[data-action]')].find(x=>x.dataset.action===action&&x.dataset.value===value&&!x.disabled);(replacement??app.querySelector('nav button[aria-pressed=true]'))?.focus();}});
 app.addEventListener('change',event=>{if(event.target.matches('input[data-action=consent]')){handle('consent',event.target.checked);app.querySelector('input[data-action=consent]')?.focus();}});
 paint(controller.view());
}catch{app.textContent='Review references unavailable. No local celebration or participation may be inferred.';}
