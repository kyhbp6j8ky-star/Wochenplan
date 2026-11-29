(() => {
  const COLORS=['#a9d8b3','#ffe16a','#94c5ef','#c5a3e8','#ef9595','#f4b260','#86d4c4'];
  const PREP={'Backofen':'♨️','Steamer':'💨','Grill':'🔥','Aufwärmen':'🔄','TK / Fertiggericht':'❄️'};
  const iconize=(html='')=>Object.entries(PREP).reduce((v,[name,icon])=>v.replaceAll(name,icon),html);

  function buildIphonePlan(){
    if(typeof renderFridge==='function') renderFridge();
    return {
      format:'FamilyHubViewer',
      version:3,
      exportedAt:new Date().toISOString(),
      title:document.getElementById('weekTitle')?.textContent?.trim()||'Wochenplan',
      dates:document.getElementById('weekDates')?.textContent?.trim()||'',
      days:[...document.querySelectorAll('#weekGrid .weekCard')].map((card,i)=>({
        day:card.querySelector('h3')?.childNodes[0]?.textContent?.trim()||'',
        date:card.querySelector('h3 small')?.textContent?.trim()||'',
        eventsHtml:card.querySelector('.weekEvents')?.innerHTML||'&nbsp;',
        mealHtml:iconize(card.querySelector('.weekMeal')?.innerHTML||'&nbsp;'),
        color:COLORS[i%7]
      }))
    };
  }

  function exportIphonePlan(){
    const blob=new Blob([JSON.stringify(buildIphonePlan(),null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download='iphone_plan.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  window.exportIphonePlan=exportIphonePlan;
})();
