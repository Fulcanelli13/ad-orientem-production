import {createLocalPrayerHandoff} from './local-prayer-handoff.mjs';
import {reviewText} from './community-review-i18n.mjs';
export function mountLocalReferencePanel(doc,handoff){
 let lang='en',form='angelus';
 const panel=doc.createElement('section');panel.className='panel';panel.id='local-reference-panel';
 const title=doc.createElement('h2'),caption=doc.createElement('p'),controls=doc.createElement('div'),list=doc.createElement('ol'),hold=doc.createElement('p');
 controls.className='controls';hold.className='hold';
 const buttons=['angelus','regina'].map(f=>{
  const b=doc.createElement('button');b.type='button';b.dataset.localForm=f;b.textContent=f==='angelus'?'Angelus':'Regina Cæli';
  b.addEventListener('click',()=>{form=f;paint();});controls.append(b);return b;
 });
 function paint(){
  const t=k=>reviewText(lang,k);title.textContent=t('Independent prayer references');
  caption.textContent=t('Available from retained local references, without a participation request. Not the full prayer reader.');
  const r=handoff.preview(form);
  list.replaceChildren();
  for(const id of r.ok?r.cardIds:[]){const li=doc.createElement('li');li.textContent=t(id);list.append(li);}
  hold.textContent=t(r.ok?'Existing prayer reader not connected in this review.':'Reference preview unavailable');
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.localForm===form)));
 }
 panel.append(title,caption,controls,list,hold);doc.getElementById('app').after(panel);paint();
 return Object.freeze({setLanguage(next){lang=next==='fr'?'fr':'en';paint();}});
}
