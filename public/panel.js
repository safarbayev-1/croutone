{
 const panel=document.getElementById('riskPanel')
 const frame=document.getElementById('riskFrame')
 function syncRisk(){
  document.getElementById('riskLabel').textContent=uz()?'Shartnoma xavfi · 12 soniyalik simulyatsiya':'Contract risk · 12-second simulation'
  if(!frame.hasAttribute('src') && panel.open)frame.src='risk.html?lang='+language.value
  else if(frame.hasAttribute('src'))frame.contentWindow.postMessage({riskLang:language.value},'*')
 }
 panel.ontoggle=syncRisk
 language.addEventListener('change',syncRisk)
 if(location.hash==='#riskPanel')panel.open=true
 syncRisk()
}
