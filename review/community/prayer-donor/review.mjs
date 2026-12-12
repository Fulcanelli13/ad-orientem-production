import {installAngelusCardDeck} from './devotional-card-deck.js';
import {angelusUnits} from './angelus-units.js';
// Minimal donor DOM harness, NOT a replacement Prayer owner or production renderer.
const $=id=>document.getElementById(id),mount=$('mount');
const data=await fetch(new URL('./marian-texts.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Source unavailable');return r.json()});
let deck=null;
function face(doc,kind,text,language,hidden){
 const x=doc.createElement('span');x.dataset[kind]='';x.lang=language;x.textContent=text;x.hidden=hidden;return x;
}
function build(){
 const form=$('form').value,language=$('lang').value,vern=language==='la'?'en':language,latin=language==='la',appendix=form==='angelus'&&$('appendix').checked;
 const units=angelusUnits(data[form][vern],form),lat=angelusUnits(data[form].la,form);
 if(units.length!==(form==='angelus'?8:4)||units.some((u,i)=>u.type!==lat[i]?.type))throw Error('Source units held');
 $('title').textContent=form==='angelus'?'Angelus':'Regina Cæli';document.documentElement.lang=language;
 $('appendix').disabled=form!=='angelus';
 const host=document.createElement('div');host.className='aoP435930AngelusSequence';
 units.forEach((unit,i)=>{
  const article=document.createElement('article');article.className='aoP435930PrayerUnit aoP435930LitCard';article.dataset.aoAngelusUnit=unit.type;
  const b=document.createElement('button');b.type='button';b.dataset.p435930CardFlip='';b.setAttribute('aria-label',language==='fr'?'Changer la langue de la prière':'Switch prayer language');
  b.append(face(document,'faceV',unit.text,vern,latin),face(document,'faceLa',lat[i].text,'la',!latin));article.append(b);host.append(article);
 });
 mount.replaceChildren(host);
 if(appendix){const a=document.createElement('article');a.className='aoP435930Appendix';a.hidden=true;mount.append(a);}
 deck=installAngelusCardDeck({mount,form,language:vern,latinPreferred:latin,historicalConclusion:appendix,appendixText:{vern:data.angelusAppendix[vern],latin:data.angelusAppendix.la},onCardChange:sync,onCue:()=>{}});
 if(!deck)throw Error('Donor deck unavailable');
 sync();
}
function sync(){
 $('status').textContent='Donor card '+(deck.current()+1)+' / '+deck.cards();
 $('previous').disabled=deck.current()===0;$('next').disabled=deck.current()===deck.cards()-1;
}
for(const id of ['form','lang','appendix'])$(id).addEventListener('change',build);
$('previous').addEventListener('click',()=>deck?.go(deck.current()-1));$('next').addEventListener('click',()=>deck?.go(deck.current()+1));
mount.addEventListener('click',e=>{
 const b=e.target.closest('[data-p435930-card-flip]');if(!b)return;
 const v=b.querySelector('[data-face-v]'),l=b.querySelector('[data-face-la]');if(v&&l){v.hidden=!v.hidden;l.hidden=!l.hidden;deck?.sync();}
});
build();
