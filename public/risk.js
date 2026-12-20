const get=id=>document.getElementById(id)
const lang=get('lang'),provider=get('provider'),change=get('change')
lang.value=new URLSearchParams(location.search).get('lang')==='uz'?'uz':'en'
const t=(en,uz)=>lang.value==='uz'?uz:en
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')
const total=providers.reduce((sum,p)=>sum+p[3],0)
function model(i,k){
 const [, , ,fee,recovery,rate]=providers[i]
 const cost=total+(k===3?600:0)
 const down=k===1?3600:recovery
 const limit=k===4?25.92:259.2
 const bank=down>limit?5000*.2:0
 const supplier=k===5?0:(fee+cost-total)*rate/100
 return {cost,down,limit,bank,supplier,gap:Math.max(0,bank-supplier),balance:5000-cost-bank+supplier}
}
let seconds=0,timer
function options(node,items){
 const old=node.selectedIndex
 node.innerHTML=items.map(s=>'<option>'+s+'</option>').join('')
 node.selectedIndex=Math.max(0,old)
}
function render(){
 document.documentElement.lang=lang.value
 get('back').hidden=parent!==window
 get('back').textContent=t('← Backup planner','← Zaxira rejasi')
 get('back').href='planner.html?lang='+lang.value
 get('heading').textContent=t('Who pays when a service fails?','Xizmat uzilsa, kim to‘laydi?')
 get('intro').textContent=t('Separate fictional case. Choose the supplier that goes offline for one hour. Compare one change against its original contract. Planner inputs stay unchanged.','Alohida faraziy misol. Bir soat ishlamaydigan provayderni tanlang. Bitta o‘zgarishni dastlabki shartnoma bilan solishtiring. Rejadagi qiymatlar o‘zgarmaydi.')
 get('who').textContent=t('Affected provider','Uzilish yuz bergan provayder')
 options(provider,providers.map(p=>p[0]+' · '+t(p[1],p[2])+' · '+money(p[3])))
 get('what').textContent=t('Amendment to simulate','Sinov uchun o‘zgarish')
 options(change,[t('No change','O‘zgarishsiz'),t('Backup shares failed service','Zaxira ham nosoz xizmatga bog‘liq'),t('Privacy policy allows region B too','Maxfiylik qoidasi B hududiga ham ruxsat beradi'),t('Provider adds $600 per month','Provayder oyiga $600 qo‘shadi'),t('Bank requires 99.999% uptime','Bank 99.999% uzluksiz ishlashni talab qiladi'),t('Provider removes credits','Provayder kompensatsiyani bekor qiladi')])
 get('run').textContent=t('Run 12-second walkthrough','12 soniyalik sinovni boshlash')
 get('skip').textContent=t('Show result now','Natijani hozir ko‘rish')
 get('skip').disabled=seconds===12
 get('progress').value=seconds
 const i=provider.selectedIndex,k=change.selectedIndex
 const p=providers[i],a=model(i,0),b=model(i,k)
 const stage=Math.floor(seconds/4)
 const phase=[t('Provider · Check the changed clause and credit.','Provayder · Band va kompensatsiyani tekshiring.'),t('Agency · Compare recovery against the allowance.','Agentlik · Tiklanish vaqtini chegara bilan solishtiring.'),t('Bank · Calculate the customer credit.','Bank · Mijoz kompensatsiyasini hisoblang.'),t('Complete · Compare the two outcomes.','Yakun · Ikki natijani solishtiring.')]
 get('stage').textContent=seconds===0&&!timer?t('Ready · Calculations are instant. Playback explains each step.','Tayyor · Hisob darhol bajariladi. Namoyish har bir qadamni tushuntiradi.'):phase[stage]
 const card=(n,title,detail)=>'<article class="'+(stage===n?'active':'')+'"><b>'+title+'</b>'+detail+'</article>'
 get('flow').innerHTML=card(0,p[0],money(b.supplier)+t(' supplier credit',' kompensatsiya'))+'<i>→</i>'+
 card(1,t('IT agency','IT agentligi'),stage<1?'…':b.down+' s / '+b.limit+' s '+t('allowed','chegara'))+'<i>→</i>'+
 card(2,t('Bank','Bank'),stage<2?'…':money(b.bank)+t(' bank credit',' kompensatsiya'))
 const advice=[b.down>b.limit?t('Recovery is too slow even before changes. Test a faster backup.','Dastlab ham tiklanish sekin. Tezroq zaxirani sinang.'):t('This outage fits the time limit. Verify recovery through testing.','Bu uzilish chegaraga mos. Tiklanishni amalda sinang.'),t('Both paths fail. Test an independent backup.','Ikkala yo‘l ham ishlamaydi. Mustaqil zaxirani sinang.'),t('Region B conflicts with the bank’s restriction. Require region A only. No transfer is assumed.','B hududi bank talabiga zid. Faqat A hududini talab qiling. Ma’lumot ko‘chirilgani faraz qilinmaydi.'),t('Fees exceed revenue. Compare alternatives or renegotiate price.','Xarajat tushumdan yuqori. Muqobillarni solishtiring yoki narxni qayta kelishing.'),t('The tighter limit requires faster recovery or revised terms.','Qisqaroq chegara tezroq tiklanish yoki yangi shartlarni talab qiladi.'),t('No supplier credit remains. Reassess what the agency can cover.','Provayder kompensatsiyasi yo‘q. Agentlik qancha qoplay olishini qayta baholang.')][k]
 get('result').innerHTML=stage===3?'<b>'+t('Uncovered bank credit · original → scenario','Qoplanmagan summa · avval → hozir')+'</b><strong>'+money(a.gap)+' → '+money(b.gap)+'</strong>'+t('Bank credit less supplier credit, minimum $0.','Bank kompensatsiyasidan provayder qoplamasi ayriladi, eng kami $0.')+'<br>'+t('Monthly provider costs','Oylik xarajatlar')+' '+money(a.cost)+' → '+money(b.cost)+'<br>'+t('Balance after credits','Kompensatsiyalardan keyingi qoldiq')+' '+money(a.balance)+' → '+money(b.balance)+'<br>$5,000 − '+money(b.cost)+' − '+money(b.bank)+' + '+money(b.supplier)+' = '+money(b.balance)+'<p>'+advice+'</p>':t('Original uncovered amount','Dastlabki qoplanmagan summa')+' · '+money(a.gap)+'<br>'+change.value
 get('assume').textContent=t('30 days, no previous downtime. Only the selected primary fails. Independent recovery uses the quoted estimate. Shared recovery takes the full hour. Credits are fully usable at face value. Balance excludes tax, labor and other losses.','30 kun, avval uzilish yo‘q. Faqat tanlangan asosiy xizmat uziladi. Mustaqil tiklanish uchun hujjatdagi taxmin olinadi. Umumiy nosozlik bir soat davom etadi. Kompensatsiya to‘liq ishlatiladi. Soliq, mehnat va boshqa zararlar hisobga olinmagan.')
 get('docs').textContent=t('Original documents · 10 files','Asl hujjatlar · 10 ta fayl')
 get('note').textContent=t('Synthetic excerpts. Changes above are hypothetical overrides. Professional legal review required.','Sun’iy parchalar. Yuqoridagi o‘zgarishlar faraziy. Professional yuridik tekshiruv zarur.')
 const names=[t('Privacy','Maxfiylik'),t('Service terms','Xizmat shartlari'),t('Price','Narx'),t('Agreement','Shartnoma')]
 const rows=Object.entries(documentsByName)
 get('files').innerHTML=[i,...[0,1,2].filter(j=>j!==i),3].map(j=>card(-1,j===3?t('Agency → Bank','Agentlik → Bank'):providers[j][0],rows.slice(j*3,j*3+3).map(([name,text],n)=>'<details><summary>'+names[j===3?3:n]+'</summary><blockquote>“'+t(...text)+'”</blockquote><a download href="'+name+'.txt">'+t('Download','Yuklash')+' · TXT</a></details>').join(''))).join('')
}
function finish(){
 clearInterval(timer);timer=null;seconds=12;render()
}
function reset(){
 clearInterval(timer);timer=null;seconds=0;render()
}
get('run').onclick=()=>{
 clearInterval(timer)
 const start=performance.now()
 seconds=0
 timer=setInterval(()=>{
  const next=Math.floor((performance.now()-start)/1000)
  if(next>=12)return finish()
  if(seconds===next)return
  seconds=next
  if(seconds%4===0)render()
  else get('progress').value=seconds
 },100)
 render()
}
get('skip').onclick=finish
provider.onchange=change.onchange=reset
lang.onchange=render
window.addEventListener('message',e=>{
 if(e.source===parent && ['en','uz'].includes(e.data?.riskLang)){
  lang.value=e.data.riskLang;render()
 }
})
reset()
