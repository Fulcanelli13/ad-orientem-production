import {createChurchNavigation} from './navigation.mjs';
const read=async url=>{const r=await fetch(url);if(!r.ok)throw Error('Source unavailable');return r.json();};
const app=document.getElementById('church-app');
const labels={sacraments:['Sacraments','Sacrements'],rosary:['Rosary & Chaplets','Rosaire et chapelets'],novenas:['Novenas','Neuvaines'],daily:['Daily Prayer & Spiritual Life','Prière quotidienne et vie spirituelle'],eucharistic:['Eucharistic & Liturgical Devotion','Dévotion eucharistique et liturgique'],devotions:['Devotions & Consecrations','Dévotions et consécrations'],scripture:['Psalms & Hymns','Psaumes et hymnes'],office:['Divine Office','Office divin'],intentions:['Intercessions & the Last Things','Intercessions et fins dernières']};
try{
 const [index,availability]=await Promise.all([read('/church-review/index.json'),read('/church-review/availability.json')]);
 const nav=createChurchNavigation({index,verifyMarianDonor:()=>availability.marian===true,verifyHomeEntrance:()=>availability.home===true});
 const el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x;};
 function paint(v){
  const fr=v.language==='fr',t=(a,b)=>fr?b:a;
  document.documentElement.lang=v.language;
  document.getElementById('heading').textContent=t('Church navigation qualification','Validation de la navigation dans l’église');
  document.getElementById('disclosure').textContent=t('Navigation harness only. The approved immersive Church and artwork are not imported.','Essai de navigation uniquement. L’église immersive et les œuvres approuvées ne sont pas importées.');
  const panel=el('section');panel.className='panel';
  const button=(action,value,label)=>{const b=el('button',label);b.type='button';b.dataset.action=action;b.dataset.value=value;return b;};
  const link=(href,label)=>{const a=el('a',label);a.href=href;a.className='owner-entrance';return a;};
  const title={church:t('Church entrance','Entrée de l’église'),book:t('Prayer Book · Tabula','Livre de prières · Tabula'),category:v.categories.find(x=>x.id===v.category)?.label,family:labels[v.door]?.[fr?1:0]};
  panel.append(el('h2',title[v.screen]??''));
  const controls=el('div');controls.className='controls';
  if(v.screen==='church'){
   controls.append(button('lectern','',t('Lectern · Prayer Book','Lutrin · Livre de prières')));
   for(const d of v.doors)controls.append(button('door',d,labels[d][fr?1:0]));
   panel.append(controls);
   if(v.homeHref)panel.append(link(v.homeHref,t('Exit west door · Home','Sortie ouest · Accueil')));
  }else if(v.screen==='book'){
   for(const c of v.categories)controls.append(button('category',c.id,c.label));panel.append(controls);
  }else if(v.screen==='category'){
   for(const p of v.prayers){const row=el('div');row.className='line';row.append(el('span',p.title),button('prayer',p.id,t('Inspect','Consulter')));panel.append(row);}
   if(v.selected){const h=el('p',t('Canonical prayer selected; original Altar Card reader not transferred.','Prière canonique choisie ; lecteur Altar Card d’origine non transféré.'));h.className='hold';panel.append(h);}
  }else if(v.screen==='family'){
   if(v.marian?.href)panel.append(link(v.marian.href,t('Open Angelus / Regina Cæli donor','Ouvrir le lecteur témoin Angelus / Regina Cæli')));
   const h=el('p',t('Remaining family readers and painted galleries not transferred.','Autres lecteurs de cette famille et galeries peintes non transférés.'));h.className='hold';panel.append(h);
  }
  if(v.screen!=='church'){const b=button('back','',t('Back','Retour'));panel.append(b);}
  app.replaceChildren(panel);
 }
 document.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;paint(nav.act(b.dataset.action,b.dataset.value));app.querySelector('button')?.focus();});
 paint(nav.view());
}catch{app.textContent='Source navigation held.';}
