(() => {
  const COLORS=['#95d5a4','#ffd54f','#7cc5f7','#b69cff','#ff8f8f','#ffb56b','#7ddfd0'];
  const PREP={'Pfanne':'🍳','Backofen':'🔥','Kochtopf':'🍲','Grill':'🥩','Kalt / ohne Kochen':'🥗','Steamer':'♨️','Aufwärmen':'🔄','TK / Fertiggericht':'❄️'};
  const esc=(v='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iconize=(html='')=>Object.entries(PREP).reduce((x,[name,icon])=>x.replaceAll(name,icon),html);
  function build(){
    if(typeof renderFridge==='function')renderFridge();
    const src=[...document.querySelectorAll('#weekGrid .weekCard')];
    if(!src.length)throw new Error('Keine Tageskarten im Kühlschrankplan gefunden.');
    const title=document.getElementById('weekTitle')?.textContent?.trim()||'Menüplan';
    const dates=document.getElementById('weekDates')?.textContent?.trim()||'';
    const cards=src.map((card,i)=>`<article class="day" style="--day:${COLORS[i%7]}"><header>${card.querySelector('h3')?.innerHTML||''}</header><section class="events">${card.querySelector('.weekEvents')?.innerHTML||'&nbsp;'}</section><section class="meal">${iconize(card.querySelector('.weekMeal')?.innerHTML||'&nbsp;')}</section></article>`);
    const html=`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#1f4e79"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="FamilyHub"><title>FamilyHub – ${esc(title)}</title><style>*{box-sizing:border-box}html,body{background:#eef5fb}body{max-width:760px;margin:auto;padding:env(safe-area-inset-top) 12px calc(24px + env(safe-area-inset-bottom));font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#172033}.top{position:sticky;top:0;z-index:2;padding:14px 3px 10px;background:rgba(238,245,251,.94);backdrop-filter:blur(12px)}.top h1{margin:0;color:#1f4e79}.top h2{margin:3px 0}.top p{margin:0;color:#53657a}.week-title{color:#1f4e79;margin:16px 3px 8px}.week{display:grid;gap:11px}.day{background:var(--day);border-radius:20px;padding:13px;box-shadow:0 8px 24px #20384e18}.day header{color:#174d78;font-size:20px;font-weight:850}.day header small{font-size:13px}.events{min-height:52px;margin:10px 0;padding:10px;border-radius:13px;background:#ffffffc7}.meal{min-height:48px;padding:11px;border-radius:13px;background:#ffffffe0;color:#173b60;font-size:17px;font-weight:850}.mealPrepIcons{font-size:19px;letter-spacing:2px}@media(min-width:700px){.week{grid-template-columns:repeat(2,1fr)}}</style></head><body><div class="top"><h1>FamilyHub</h1><h2>${esc(title)}</h2><p>${esc(dates)}</p></div><h3 class="week-title">Woche 1</h3><main class="week">${cards.slice(0,7).join('')}</main><h3 class="week-title">Woche 2</h3><main class="week">${cards.slice(7,14).join('')}</main></body></html>`;
    return html;
  }
  function exportIt(){try{const blob=new Blob([build()],{type:'text/html;charset=utf-8'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='mobile.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}catch(e){alert('Handyplan konnte nicht exportiert werden: '+e.message)}}
  function add(){const t=document.querySelector('#plan .toolbar');if(!t||document.getElementById('exportMobileHtml'))return;const b=document.createElement('button');b.id='exportMobileHtml';b.type='button';b.textContent='📱 Handyplan HTML';b.onclick=exportIt;t.appendChild(b)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
