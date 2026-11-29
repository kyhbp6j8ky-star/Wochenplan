(() => {
  const KEY='familyhub_viewer_plan_v3';
  const COLORS=['#a9d8b3','#ffe16a','#94c5ef','#c5a3e8','#ef9595','#f4b260','#86d4c4'];
  const PREP={'Pfanne':'🍳','Backofen':'🔥','Kochtopf':'🍲','Grill':'🥩','Kalt / ohne Kochen':'🥗','Steamer':'♨️','Aufwärmen':'🔄','TK / Fertiggericht':'❄️'};
  const phone=()=>matchMedia('(max-width:700px)').matches;
  const esc=(v='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iconize=(html='')=>Object.entries(PREP).reduce((x,[name,icon])=>x.replaceAll(name,icon),html);

  function currentData(){
    if(typeof renderFridge==='function')renderFridge();
    return {
      format:'FamilyHubViewer',version:3,exportedAt:new Date().toISOString(),
      title:document.getElementById('weekTitle')?.textContent?.trim()||'Wochenplan',
      dates:document.getElementById('weekDates')?.textContent?.trim()||'',
      days:[...document.querySelectorAll('#weekGrid .weekCard')].map((c,i)=>({
        day:c.querySelector('h3')?.childNodes[0]?.textContent?.trim()||'',
        date:c.querySelector('h3 small')?.textContent?.trim()||'',
        eventsHtml:c.querySelector('.weekEvents')?.innerHTML||'&nbsp;',
        mealHtml:iconize(c.querySelector('.weekMeal')?.innerHTML||'&nbsp;'),
        color:COLORS[i%7]
      }))
    };
  }
  function download(){
    const b=new Blob([JSON.stringify(currentData(),null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
    a.href=u;a.download='FamilyHub-Wochenplan.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  function desktop(){
    const t=document.querySelector('#plan .toolbar');if(!t||document.getElementById('exportViewerPlan'))return;
    const b=document.createElement('button');b.id='exportViewerPlan';b.type='button';b.textContent='📱 Für Handys speichern';b.onclick=download;t.appendChild(b);
  }
  function renderViewer(data){
    const list=document.getElementById('viewerDays');if(!list)return;
    document.getElementById('viewerTitle').textContent=data.title||'Wochenplan';
    document.getElementById('viewerDates').textContent=data.dates||'';
    list.innerHTML=(data.days||[]).map((d,i)=>`<article class="viewerDay" style="background:${d.color||COLORS[i%7]}"><b>${esc(d.day)} · ${esc(d.date)}</b><div class="viewerEvents">${d.eventsHtml||'&nbsp;'}</div><div class="viewerMeal">${iconize(d.mealHtml||'&nbsp;')}</div></article>`).join('');
  }
  function shell(){
    document.querySelectorAll('body>:not(#phoneViewer)').forEach(x=>x.style.display='none');
    const r=document.createElement('div');r.id='phoneViewer';
    r.innerHTML=`<style>#phoneViewer{min-height:100vh;background:#eef6ff;padding:env(safe-area-inset-top) 12px calc(22px + env(safe-area-inset-bottom));font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#172033}.viewerTop{position:sticky;top:0;z-index:5;background:#1f4e79;color:#fff;border-radius:0 0 18px 18px;padding:14px;margin:-12px -12px 12px}.viewerTop h1,.viewerTop h2,.viewerTop p{margin:2px 0}.viewerTop button{margin-top:9px;background:#fff;color:#1f4e79;border:0;border-radius:10px;padding:9px 12px;font-weight:800}.viewerDays{display:grid;gap:10px}.viewerDay{border-radius:16px;padding:11px}.viewerEvents{background:#ffffffbf;padding:8px;border-radius:9px;margin:8px 0;min-height:38px}.viewerMeal{background:#ffffffe6;padding:10px;border-radius:10px;font-weight:850;font-size:17px}.mealPrepIcons{font-size:19px;letter-spacing:2px}</style><div class="viewerTop"><h1>🏠 FamilyHub</h1><h2 id="viewerTitle">Wochenplan</h2><p id="viewerDates"></p><button id="viewerLoad">📂 Neue Woche laden</button><input id="viewerFile" type="file" accept=".json,application/json" hidden></div><main id="viewerDays" class="viewerDays"></main>`;
    document.body.appendChild(r);
    const cached=localStorage.getItem(KEY);if(cached){try{renderViewer(JSON.parse(cached))}catch{}}
    document.getElementById('viewerLoad').onclick=()=>document.getElementById('viewerFile').click();
    document.getElementById('viewerFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const d=JSON.parse(rd.result);if(d.format!=='FamilyHubViewer')throw Error('Keine FamilyHub-Wochenplandatei');localStorage.setItem(KEY,JSON.stringify(d));renderViewer(d)}catch(err){alert('Plan konnte nicht geladen werden: '+err.message)}};rd.readAsText(f)};
  }
  function start(){if(phone())shell();else desktop()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
