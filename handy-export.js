(() => {
  const PLAN_KEY='familyhub_viewer_plan_v3';
  const HORMONE_KEY='familyhub_hormone_signal_v41';
  const HISTORY_KEY='familyhub_hormone_signal_v41_history';
  const COLORS=['#a9d8b3','#ffe16a','#94c5ef','#c5a3e8','#ef9595','#f4b260','#86d4c4'];
  const PREP={'Backofen':'♨️','Steamer':'💨','Grill':'🔥','Aufwärmen':'🔄','TK / Fertiggericht':'❄️'};
  const phone=()=>matchMedia('(max-width:700px)').matches;
  const esc=(v='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iconize=(html='')=>Object.entries(PREP).reduce((x,[name,icon])=>x.replaceAll(name,icon),html);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
  const today=()=>new Date().toISOString().slice(0,10);

  function buildIphonePlan(){
    if(typeof renderFridge==='function')renderFridge();
    return {format:'FamilyHubViewer',version:3,exportedAt:new Date().toISOString(),title:document.getElementById('weekTitle')?.textContent?.trim()||'Wochenplan',dates:document.getElementById('weekDates')?.textContent?.trim()||'',days:[...document.querySelectorAll('#weekGrid .weekCard')].map((c,i)=>({day:c.querySelector('h3')?.childNodes[0]?.textContent?.trim()||'',date:c.querySelector('h3 small')?.textContent?.trim()||'',eventsHtml:c.querySelector('.weekEvents')?.innerHTML||'&nbsp;',mealHtml:iconize(c.querySelector('.weekMeal')?.innerHTML||'&nbsp;'),color:COLORS[i%7]}))};
  }
  function exportIphonePlan(){
    const u=URL.createObjectURL(new Blob([JSON.stringify(buildIphonePlan(),null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=u;a.download='iphone_plan.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  window.exportIphonePlan=exportIphonePlan;

  function getSignal(x){
    const required=[x.energyAM,x.energyPM,x.moodAM,x.moodPM];
    if(required.some(v=>v===''||v==null))return{key:'grey',icon:'⚪',label:'Noch unvollständig',why:'Energie und Stimmung vormittags/nachmittags ergänzen.'};
    const eDrop=Number(x.energyAM)-Number(x.energyPM),mDrop=Number(x.moodAM)-Number(x.moodPM);
    const head=Number(x.head||0),stomach=Number(x.stomach||0),nausea=Number(x.nausea||0),circulation=Number(x.circulation||0);
    const high=head+stomach+nausea;
    if(high>=4||Math.max(head,stomach,nausea)>=3)return{key:'orange',icon:'🟠',label:'Zu-viel-Signal',why:'Kopf-, Magen- oder Übelkeitszeichen sind deutlich.'};
    if(eDrop>=4||circulation>=2)return{key:'blue',icon:'🔵',label:'Zu-wenig-Signal',why:'Starker Energieabfall oder Kreislaufzeichen erkannt.'};
    if(high>=2||eDrop>=2||mDrop>=2)return{key:'yellow',icon:'🟡',label:'Beobachten',why:'Leichte Frühzeichen oder merklicher Tagesabfall.'};
    return{key:'green',icon:'🟢',label:'Stabil',why:'Keine deutlichen Frühwarnzeichen im aktuellen Eintrag.'};
  }

  function hormoneStateFromForm(){
    const val=id=>document.getElementById(id)?.value??'';
    const num=id=>Number(val(id)||0);
    return {date:val('hsDate')||today(),tempToday:val('hsTempToday'),tempYesterday:val('hsTempYesterday'),energyAM:val('hsEnergyAM'),energyPM:val('hsEnergyPM'),moodAM:val('hsMoodAM'),moodPM:val('hsMoodPM'),head:num('hsHead'),stomach:num('hsStomach'),nausea:num('hsNausea'),circulation:num('hsCirculation')};
  }
  function fillHormoneForm(x){
    const put=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v??''};
    put('hsDate',x.date||today());put('hsTempToday',x.tempToday);put('hsTempYesterday',x.tempYesterday);put('hsEnergyAM',x.energyAM);put('hsEnergyPM',x.energyPM);put('hsMoodAM',x.moodAM);put('hsMoodPM',x.moodPM);put('hsHead',x.head??0);put('hsStomach',x.stomach??0);put('hsNausea',x.nausea??0);put('hsCirculation',x.circulation??0);updateSignal();
  }
  function updateSignal(){
    const x=hormoneStateFromForm(),s=getSignal(x),box=document.getElementById('hsSignal');if(!box)return;
    box.className='hsSignal '+s.key;box.innerHTML=`<strong>${s.icon} ${s.label}</strong><span>${esc(s.why)}</span>`;
  }
  function saveHormone(){
    const x=hormoneStateFromForm(),signal=getSignal(x);write(HORMONE_KEY,x);
    let history=read(HISTORY_KEY,[]).filter(r=>r.date!==x.date);history.push({...x,signal});history.sort((a,b)=>a.date.localeCompare(b.date));history=history.slice(-90);write(HISTORY_KEY,history);renderHistory();updateSignal();
  }
  function renderHistory(){
    const history=read(HISTORY_KEY,[]),box=document.getElementById('hsHistory');if(!box)return;
    const last=history.slice(-7);
    box.innerHTML=last.length?last.map(r=>`<div class="hsHistoryItem"><b>${r.signal?.icon||'⚪'}</b><span>${esc(r.date.slice(5))}</span><small>${esc(r.tempToday||'–')}° · E ${esc(r.energyAM||'–')}→${esc(r.energyPM||'–')}</small></div>`).join(''):'<p>Noch kein Verlauf gespeichert.</p>';
  }
  function exportHormoneBackup(){
    const payload={format:'HormoneSignalBackup',version:1,exportedAt:new Date().toISOString(),current:read(HORMONE_KEY,{}),history:read(HISTORY_KEY,[])};
    const u=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`HormoneSignal_Backup_${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  function importHormoneBackup(file){
    const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.format!=='HormoneSignalBackup')throw Error('Kein gültiges Hormone-Signal-Backup');write(HORMONE_KEY,d.current||{});write(HISTORY_KEY,(d.history||[]).slice(-90));fillHormoneForm(d.current||{});renderHistory()}catch(e){alert(e.message)}};r.readAsText(file);
  }

  function renderPlan(data){
    document.getElementById('viewerTitle').textContent=data.title||'Wochenplan';document.getElementById('viewerDates').textContent=data.dates||'';
    document.getElementById('viewerDays').innerHTML=(data.days||[]).map((d,i)=>`<article class="viewerDay" style="background:${d.color||COLORS[i%7]}"><b>${esc(d.day)} · ${esc(d.date)}</b><div class="viewerEvents">${d.eventsHtml||'&nbsp;'}</div><div class="viewerMeal">${iconize(d.mealHtml||'&nbsp;')}</div></article>`).join('');
  }
  function showModule(name){
    document.getElementById('planModule').hidden=name!=='plan';document.getElementById('hormoneModule').hidden=name!=='hormone';
    document.querySelectorAll('[data-module]').forEach(b=>b.classList.toggle('on',b.dataset.module===name));
  }

  function mobileShell(){
    document.querySelectorAll('body>*').forEach(x=>x.style.display='none');
    const root=document.createElement('div');root.id='phoneViewer';root.innerHTML=`<style>
#phoneViewer{min-height:100vh;background:#eef6ff;padding:env(safe-area-inset-top) 12px calc(22px + env(safe-area-inset-bottom));font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#172033}.mobileHead{position:sticky;top:0;z-index:10;background:#4f7fa8;color:#fff;border-radius:0 0 18px 18px;padding:13px;margin:-12px -12px 12px}.mobileHead h1{margin:0 0 8px}.moduleTabs{display:grid;grid-template-columns:1fr 1fr;gap:7px}.moduleTabs button{border:0;border-radius:10px;padding:10px;background:#dceaf5;color:#234c6a;font-weight:850}.moduleTabs button.on{background:#fff}.viewerTop{margin-bottom:10px}.viewerTop h2,.viewerTop p{margin:2px}.viewerTop button,.hsActions button{border:0;border-radius:10px;padding:10px;background:#4f7fa8;color:#fff;font-weight:800}.viewerDays{display:grid;gap:10px}.viewerDay{border-radius:16px;padding:11px}.viewerEvents{background:#ffffffbf;padding:8px;border-radius:9px;margin:8px 0;min-height:38px}.viewerMeal{background:#ffffffe6;padding:10px;border-radius:10px;font-weight:850;font-size:17px}.hsCard{background:#fff;border-radius:18px;padding:13px;box-shadow:0 8px 24px #20384e18}.hsGrid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.hsGrid label{font-size:13px;font-weight:750;color:#496174}.hsGrid input,.hsGrid select{width:100%;margin-top:4px;padding:9px;border:1px solid #c9d8e4;border-radius:9px;font-size:16px}.hsWide{grid-column:1/-1}.hsSignal{display:flex;flex-direction:column;gap:3px;border-radius:14px;padding:13px;margin:11px 0}.hsSignal strong{font-size:20px}.hsSignal.green{background:#dff3e4}.hsSignal.yellow{background:#fff2b3}.hsSignal.orange{background:#ffd2ad}.hsSignal.blue{background:#dcecff}.hsSignal.grey{background:#e8edf1}.hsActions{display:grid;grid-template-columns:1fr 1fr;gap:7px}.hsHistory{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:12px}.hsHistoryItem{background:#f3f7fa;border-radius:10px;padding:6px 3px;text-align:center;min-width:0}.hsHistoryItem b,.hsHistoryItem span,.hsHistoryItem small{display:block}.hsHistoryItem small{font-size:9px;overflow:hidden}.hsNote{font-size:12px;color:#607080;margin-top:10px}@media(max-width:390px){#phoneViewer{padding-left:8px;padding-right:8px}.hsGrid{gap:6px}.hsGrid input,.hsGrid select{padding:8px}.hsHistory{gap:3px}}
</style><div class="mobileHead"><h1>🏠 FamilyHub</h1><div class="moduleTabs"><button data-module="plan" class="on">🍽️ Wochenplan</button><button data-module="hormone">🚦 Hormone Signal</button></div></div>
<section id="planModule"><div class="viewerTop"><h2 id="viewerTitle">Wochenplan</h2><p id="viewerDates"></p><button id="viewerLoad">📂 Neue Woche laden</button><input id="viewerFile" type="file" accept=".json,application/json" hidden></div><main id="viewerDays" class="viewerDays"></main></section>
<section id="hormoneModule" hidden><div class="hsCard"><h2>🚦 Hormone Signal V4.1</h2><div class="hsGrid"><label class="hsWide">Datum<input id="hsDate" type="date"></label><label>Temperatur heute<input id="hsTempToday" type="number" step="0.01" placeholder="36.45"></label><label>Temperatur gestern<input id="hsTempYesterday" type="number" step="0.01" placeholder="36.38"></label><label>Energie VM<input id="hsEnergyAM" type="number" min="1" max="10"></label><label>Energie NM<input id="hsEnergyPM" type="number" min="1" max="10"></label><label>Stimmung VM<input id="hsMoodAM" type="number" min="1" max="10"></label><label>Stimmung NM<input id="hsMoodPM" type="number" min="1" max="10"></label><label>Kopfzeichen 0–3<select id="hsHead"><option>0</option><option>1</option><option>2</option><option>3</option></select></label><label>Magen langsam 0–3<select id="hsStomach"><option>0</option><option>1</option><option>2</option><option>3</option></select></label><label>Übelkeit 0–3<select id="hsNausea"><option>0</option><option>1</option><option>2</option><option>3</option></select></label><label>Kreislauf 0–3<select id="hsCirculation"><option>0</option><option>1</option><option>2</option><option>3</option></select></label></div><div id="hsSignal" class="hsSignal grey"></div><div class="hsActions"><button id="hsSave">💾 Speichern</button><button id="hsBackupOut">Backup ⬇️</button><button id="hsBackupIn">Backup ⬆️</button><button id="hsClear">Verlauf löschen</button></div><input id="hsBackupFile" type="file" accept=".json,application/json" hidden><div id="hsHistory" class="hsHistory"></div><p class="hsNote">Lokale Orientierungshilfe, keine medizinische Diagnose. Gesundheitsdaten bleiben auf diesem Gerät.</p></div></section>`;
    document.body.appendChild(root);
    document.querySelectorAll('[data-module]').forEach(b=>b.onclick=()=>showModule(b.dataset.module));
    const cached=read(PLAN_KEY,null);if(cached)renderPlan(cached);
    document.getElementById('viewerLoad').onclick=()=>document.getElementById('viewerFile').click();
    document.getElementById('viewerFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.format!=='FamilyHubViewer')throw Error('Keine gültige FamilyHub-Wochenplandatei');write(PLAN_KEY,d);renderPlan(d)}catch(err){alert(err.message)}};r.readAsText(f)};
    const current=read(HORMONE_KEY,{date:today()});fillHormoneForm(current);renderHistory();
    root.querySelectorAll('#hormoneModule input,#hormoneModule select').forEach(e=>e.addEventListener('input',updateSignal));
    document.getElementById('hsSave').onclick=saveHormone;document.getElementById('hsBackupOut').onclick=exportHormoneBackup;document.getElementById('hsBackupIn').onclick=()=>document.getElementById('hsBackupFile').click();document.getElementById('hsBackupFile').onchange=e=>e.target.files[0]&&importHormoneBackup(e.target.files[0]);document.getElementById('hsClear').onclick=()=>{if(confirm('Hormone-Signal-Verlauf wirklich löschen?')){localStorage.removeItem(HISTORY_KEY);renderHistory()}};
  }
  function desktop(){/* index.html ruft window.exportIphonePlan direkt über 💾 auf */}
  function start(){phone()?mobileShell():desktop()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
