const app=document.getElementById('app');
const feedback=document.createElement('p');feedback.setAttribute('role','status');feedback.setAttribute('id','transport-status');app.before(feedback);
let busy=false;
async function act(action,value){
 if(busy)return;
 busy=true;app.setAttribute('aria-busy','true');feedback.textContent='Connecting to local review service…';
 try{
  const r=await fetch('/review/ui',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-AO-Review':'1'},body:JSON.stringify({action,value}),signal:AbortSignal.timeout(5000)});
  const result=await r.json();
  if(!r.ok||result.ok!==true||typeof result.html!=='string')throw Error('Review unavailable');
  app.innerHTML=result.html;feedback.textContent='Local review service connected.';
  const replacement=[...app.querySelectorAll('button[data-action]')].find(x=>x.dataset.action===action&&x.dataset.value===value&&!x.disabled);
  if(action==='consent')app.querySelector('input[data-action=consent]')?.focus();
  else if(action!=='refresh')(replacement??app.querySelector('nav button[aria-pressed=true]'))?.focus();
 }catch{
  feedback.textContent='Connection unavailable; outcome not confirmed. Reload to retrieve committed state.';
  // Do not replay mutations or silently switch to the in-memory simulation.
  for(const b of app.querySelectorAll('button[data-action],input[data-action]'))b.disabled=true;
 }finally{busy=false;app.setAttribute('aria-busy','false');}
}
app.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(b&&!b.disabled)act(b.dataset.action,b.dataset.value);});
app.addEventListener('change',e=>{if(e.target.matches('input[data-action=consent]'))act('consent',e.target.checked);});
await act('refresh',null);
