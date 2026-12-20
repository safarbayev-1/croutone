const $=id=>document.getElementById(id)
const {original,allowance,trials,simulate,years}=StackModel
let base,seed,elapsed
const lang=$('language')
lang.value=new URLSearchParams(location.search).get('lang')==='uz'?'uz':'en'
const t=(en,uz)=>lang.value==='uz'?uz:en
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
const pct=n=>Number(n.toFixed(3))+'%'
const minutes=s=>Number((s/60).toFixed(3))+' min'
const names=[['AI API','AI API'],['Database','Ma’lumotlar bazasi'],['Hosting','Hosting'],['Authentication','Hisobga kirish'],['Payments','To‘lovlar']]
const units=[['Million input tokens','Million kirish tokeni'],['GB stored','Saqlangan GB'],['Compute hours','Hisoblash soati'],['1,000 active users','1 000 faol foydalanuvchi'],['1,000 payments','1 000 to‘lov']]
let chosen=0,output=null,cfg=structuredClone(original)
const serviceFields=[
 ['sla','SLA %','SLA %',100,.001],['chance','Incident chance / month %','Bir oyda uzilish ehtimoli %',100,.01],
 ['minutes','Incident length (min)','Uzilish (daqiqa)',43200,1],['credit','Credit if SLA missed %','SLA buzilsa qoplama %',100,.01],
 ['units','','',100000,.001],['rate','USD per unit','Birlik narxi ($)',10000,.0001],['shared','Uses region A','A hududiga bog‘liq']
]
const extras=[
 ['Output tokens (millions)','Javob tokenlari (million)','USD / million output tokens','Million javob tokeni ($)','Model fallback','Zaxira model'],
 ['Million read operations','Million o‘qish amali','USD / million reads','Million o‘qish ($)','Read replica','Zaxira baza'],
 ['Outbound GB','Chiquvchi GB','USD / GB out','Chiquvchi GB ($)','Standby host','Zaxira server'],
 ['SMS challenges','SMS tasdiqlashlar','USD / SMS','Har SMS ($)','Second identity service','Zaxira kirish xizmati'],
 ['Processed value ($)','To‘lovlar hajmi ($)','Fee per dollar (0.02 = 2%)','Har dollar uchun (0.02 = 2%)','Alternate gateway','Zaxira to‘lov tizimi']
]
function providerFields(i){
 const [a,b,c,d,e,f]=extras[i]
 return [...serviceFields,['extraUnits',a,b,100000000,.001],['extraRate',c,d,i===4?1:10000,.0001],['standby',e,f],['switchTime','Switch time (min)','O‘tish vaqti (daqiqa)',43200,1],['standbyFee','Standby fee / month ($)','Oylik zaxira haqi ($)',1000000,.01]]
}
const outside=[
 ['jitter','Duration swing ± %','Davomiylik tebranishi ± %',100,.1],
 ['impact','Reported duration used %','Hodisa vaqtidan ulush %',100,.1],
 ['fx','USD cost exposure %','Dollar xarajatlari ulushi %',100,.1],
 ['tariff','Database price change %','Baza narxi o‘zgarishi %',500,.1]
]
const dealFields=[
 ['target','Bank SLA %','Bank SLA %',100,.001],['price','Monthly price ($)','Oylik narx ($)',10000000,.01],
 ['penalty','Bank credit %','Bankka qoplama %',100,.01],['margin','Desired gross margin %','Yalpi foyda maqsadi %',99,.01],
 ['regionChance','Region A incident / month %','A hududida oylik uzilish ehtimoli %',100,.01],
 ['regionMinutes','Region outage (min)','Hudud uzilishi (daqiqa)',43200,1]
]
function fields(list,i){
 const obj=i===-1?cfg:cfg.services[i]
 return list.map(([key,en,uz,max,step])=>{
  const title=obj.bundle&&key==='units'?t('Packages / month','Oylik paketlar'):obj.bundle&&key==='rate'?t('USD / package','Paket narxi ($)'):key==='units'?t(...units[i])+t(' / month',' / oy'):t(en,uz)
  const attrs=['shared','standby'].includes(key)?'type="checkbox" '+(obj[key]?'checked':''):
   'type="number" required min="'+(key==='tariff'?-100:['sla','target'].includes(key)?0.001:0)+'" max="'+(obj.bundle&&key==='rate'?10000000:max)+'" step="'+step+'" value="'+obj[key]+'"'
  return '<label>'+title+'<input data-index="'+i+'" data-key="'+key+'" id="p'+i+key+'" '+attrs+'></label>'
 }).join('')
}
function labels(){
 document.documentElement.lang=lang.value
 document.title='Croutone · '+t('Deal simulator','Bitim simulyatori')
 $('home').href='index.html?lang='+lang.value

 $('presets').innerHTML=[t('Original deal','Asl bitim'),t('AI SLA 99.8 → 99.5%','AI SLA 99.8 → 99.5%'),t('Multiple changes','Bir nechta o‘zgarish'),t('Separate regions','Alohida hududlar')].map((s,i)=>'<button data-case="'+i+'" aria-pressed="'+(chosen===i)+'">'+s+'</button>').join('')
 const opened=[...$('services').children].map(x=>x.open)
 $('services').innerHTML=names.map((name,i)=>'<details '+((opened[i]??false)?'open':'')+'><summary>0'+(i+1)+' · '+t(...name)+'<em id="summary'+i+'"></em></summary><div class="fields">'+fields(providerFields(i),i)+'</div></details>').join('')
 refreshForecast()
 $('external').innerHTML=fields(outside,-1)
 evidence()
 $('business').innerHTML=fields(dealFields,-1)
 $('explain').innerHTML=[
 t('Company settings are fictional. SLA is a contractual target. Incident chance and length are separate assumptions. The listed fee is monthly units × USD per unit. For payments and login, one unit is 1,000 transactions or users.','Kompaniya parametrlari faraziy. SLA shartnomadagi maqsad. Uzilish ehtimoli va davomiyligi alohida farazlar. Oylik xarajat birliklar soni × birlik narxi. To‘lov va kirish uchun bir birlik 1 000 ta to‘lov yoki foydalanuvchi.'),
 t('One fresh seed generates 1,000 years. Each 30-day month has at most one simulated private incident per service and one for region A. Times are uniform and durations vary uniformly by the selected swing, capped at a month. Public incidents are an extra layer. Overlaps count once. Optional standby caps private incidents at the switch time. Regional and public incidents bypass it. Credits use full supplier downtime and the supplier bill including standby. Both deals use identical random draws. Replay holds the seed fixed.','Har sinovda yangi boshlang‘ich son bilan 1 000 yil hisoblanadi. Har 30 kunlik oyda har bir xizmat va A hududi uchun ko‘pi bilan bittadan ichki uzilish olinadi. Boshlanish va davomiylik belgilangan oraliqda teng ehtimol bilan tanlanadi. Davomiylik bir oydan oshmaydi. Ommaviy hodisalar alohida qo‘shiladi. Ustma-ust vaqt bir marta hisoblanadi. Zaxira faqat ichki uzilish vaqtini cheklaydi. Hududiy va ommaviy hodisalarga ta’sir qilmaydi. Qoplama provayderning to‘liq uzilishi va zaxira bilan umumiy narxidan hisoblanadi. Ikkala bitim bir xil tasodifiy sharoitda sinaladi. Takrorlashda boshlang‘ich son saqlanadi.'),
 t('All contracts count every second equally. A missed SLA triggers one full percentage credit on that party’s monthly fee. The uncovered amount is bank credit minus usable supplier credits, minimum zero. Credits are assumed automatic and usable at face value. No exclusions or claim delays.','Barcha shartnomada har soniya hisobga olinadi. SLA buzilsa, tegishli oylik to‘lovdan belgilangan foiz bir marta qoplanadi. Qoplanmagan summa bank kompensatsiyasidan provayderlar qoplamasini ayirish orqali olinadi, eng kami nol. Qoplama to‘liq, avtomatik, istisno va kechikishsiz deb olingan.'),
 t('Policy rule for discussion only. Add the five downtime allowances as if they did not overlap and each supplier met its SLA. Compare that uptime with the uptime implied by the 11,400th shortest simulated outage total. Use the lower value rounded down to 0.01 percentage point. This is a planning screen, not a guaranteed SLA or a forecast. Prices exclude labor, taxes and other costs. Validate with incident data, engineers and legal counsel before making commitments.','Muhokama uchun qoida. Har bir provayder SLA ni bajarsa va uzilishlar ustma-ust tushmasa, beshta ruxsat etilgan vaqtni qo‘shamiz. Shundan chiqqan uzluksizlikni oylik uzilish bo‘yicha o‘sish tartibida 11 400-o‘rindagi oy natijasi bilan solishtiramiz. Kichik qiymat 0.01 foiz bandigacha pastga yaxlitlanadi. Bu rejalash uchun, kafolat yoki bashorat emas. Narx mehnat, soliq va boshqa xarajatlarni qamramaydi. Qaror oldidan natijani hodisa ma’lumotlari, muhandis va yurist bilan tekshiring.')
 ].map(s=>'<p>'+s+'</p>').join('')
 summaries()
}
function summaries(){
 cfg.services.forEach((p,i)=>{
  $('summary'+i).textContent=pct(p.sla)+' · '+money(StackModel.fee(p,i,cfg.tariff))+(p.shared?t(' · Region A',' · A hududi'):'')
 })
}
function stop(){
 output=null
 $('results').replaceChildren()
 $('status').textContent=t('Inputs changed. Run to compare.','Qiymatlar o‘zgardi. Solishtirish uchun sinovni boshlang.')
}
$('config').oninput=e=>{
 const el=e.target
 if(!el.dataset.key)return
 stop()
 chosen=-1
 $('presets').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'))
 const obj=el.dataset.index==='-1'?cfg:cfg.services[el.dataset.index]
 obj[el.dataset.key]=el.type==='checkbox'?el.checked:el.value===''?'':el.valueAsNumber
 summaries()
}
$('config').addEventListener('invalid',e=>{const box=e.target.closest('details');if(box)box.open},true)
$('presets').onclick=e=>{
 if(!e.target.dataset.case)return
 stop()
 chosen=Number(e.target.dataset.case)
 cfg=structuredClone(original)
 const s=cfg.services
 if(chosen===1||chosen===2)s[0].sla=99.5
 if(chosen===2){
  Object.assign(s[0],{chance:35,minutes:180,rate:4})
  Object.assign(s[1],{minutes:90,chance:25})
  s[3].shared=true;cfg.regionChance=15;cfg.target=99.95
 }
 if(chosen===3)s[1].shared=false
 labels()
 $('business').parentElement.open=chosen===2
 $('status').textContent=t('Preset loaded. Run to compare.','Misol yuklandi. Solishtirish uchun sinovni boshlang.')
}
function start(replay,initial=false){
 if(!$('config').checkValidity()){$('tune').open=true;$('config').reportValidity();return}
 if(!replay || seed===undefined){
  let fresh
  do{fresh=crypto.getRandomValues(new Uint32Array(1))[0]}while(fresh===seed)
  seed=fresh
  document.getElementById("seed").value=seed
 }
 if(replay)seed=Number(document.getElementById("seed").value)
 const begin=performance.now()
 base=simulate(original,seed)
 output=simulate(cfg,seed)
 elapsed=performance.now()-begin
 results()
 if(!initial){
  $('results').focus({preventScroll:true})
  $('results').scrollIntoView({block:'start'})
 }
}
$('config').onsubmit=e=>{e.preventDefault();start(false)}
$('now').onclick=()=>start(true)
lang.onchange=()=>{
 labels()
 if(output)results()
 else $('status').textContent=t('Run to compare.','Solishtirish uchun sinovni boshlang.')
}
function results(){
 const r=output
 $('status').textContent=t('Seed ','Boshlang‘ich son ')+seed+' · '+elapsed.toFixed(1)+' ms · '+t('2 × 12,000 months computed','2 × 12 000 oy hisoblandi')
 const metric=(title,value,hint)=>'<div><small>'+title+'</small><b>'+value+'</b><span>'+hint+'</span></div>'
 const card=(title,text)=>'<div><h3>'+title+'</h3><p>'+text+'</p></div>'
 const group=cfg.services.flatMap((p,i)=>p.shared?[t(...names[i])]:[])
 const list=group.join(', ')
 const rule=r.offer===0?t('Withhold an uptime offer.','Uzluksizlik bo‘yicha taklif bermang.'):
  cfg.target>r.offer?t('Revisit the bank target or improve the architecture before signing.','Imzolashdan oldin bank talabini qayta ko‘ring yoki tizimni yaxshilang.'):
  t('The target passes this screen. Test recovery before signing.','Maqsad ushbu mezonga mos. Imzolashdan oldin tiklanishni sinang.')
 const budget=allowance(cfg.target)
 const supplierSum=cfg.services.reduce((sum,p)=>sum+allowance(p.sla),0)
 const excess=Math.max(0,supplierSum-budget)
 const budgetText=t('Supplier allowances total ','Provayderlar bo‘yicha jami ruxsat etilgan vaqt ')+minutes(supplierSum)+t(' versus a customer limit of ',' va mijoz chegarasi ')+minutes(budget)+'. '+
  (excess>.0001?t('To keep this promise under the contract screen, reduce the combined allowance by ','Amaldagi va’dani hisob bo‘yicha saqlash uchun umumiy chegarani ')+minutes(excess)+t(' through stronger supplier terms. ',' ga qisqartirish uchun provayder shartlarini yaxshilang. '):'')+
  (r.p95>budget?t('Faster recovery or an independent fallback is also needed to reach the 95% simulation threshold.','95% simulyatsiya mezoniga yetish uchun tezroq tiklanish yoki mustaqil zaxira ham kerak.'):t('At least 95% of trials meet the requested target.','Sinovlarning kamida 95% i talabga mos.'))
 const testOffer=r.offer && cfg.target>r.offer?'<button type="button" id="testOffer">'+t('Test a revised bank SLA of ','Yangi bank SLA sini sinang · ')+pct(r.offer)+' →</button>':''
 const rows=[
  [t('Bank uptime target','Bank talabi'),pct(original.target),pct(cfg.target)],
  [t('Allowed downtime','Ruxsat etilgan uzilish'),minutes(allowance(original.target)),minutes(allowance(cfg.target))],
  [t('AI contract allowance','AI shartnomasidagi chegara'),minutes(allowance(original.services[0].sla)),minutes(allowance(cfg.services[0].sla))],
  [t('Combined contractual screen','Shartnomalar bo‘yicha hisob'),pct(base.floor),pct(r.floor)],
  [t('Months meeting target','Maqsadga mos oylar'),pct(base.passed*100/trials),pct(r.passed*100/trials)],
  [t('95th percentile downtime','95-persentil uzilish vaqti'),minutes(base.p95),minutes(r.p95)],
  [t('Draft uptime ceiling','Taklif uchun yuqori chegara'),pct(base.offer),pct(r.offer)],
  [t('Mean uncovered / month','O‘rtacha oylik qoplanmagan summa'),money(base.mean),money(r.mean)],
  [t('Largest simulated gap','Sinovdagi eng katta farq'),money(base.worst),money(r.worst)],
  [t('Mean monthly fees','O‘rtacha oylik xarajat'),money(base.meanBill),money(r.meanBill)],
  [t('Monthly price to bank','Bankka oylik narx'),money(original.price),money(cfg.price)],
  [t('Price less fees and mean gap','Narxdan xarajat va o‘rtacha farq ayrilganda'),money(original.price-base.meanBill-base.mean),money(cfg.price-r.meanBill-r.mean)]
 ]
 const same=r.rows.every((row,i)=>row.down===base.rows[i].down)
 const explain=JSON.stringify(cfg)===JSON.stringify(original)?t('Original inputs. Change any supplier and replay to isolate its effect.','Asl qiymatlar. Ta’sirni ajratish uchun provayderni o‘zgartirib, sinovni takrorlang.'):same?t('The downtime samples are unchanged. A weaker supplier SLA can reduce credit coverage without changing real service behavior.','Uzilish namunalari o‘zgarmadi. Kuchsizroq SLA xizmat ishlashiga ta’sir qilmay turib, provayder qoplamasini kamaytirishi mumkin.'):
 t('Compare the same random draws under the edited assumptions. The percentage refers to simulated months, not real-world reliability.','O‘zgargan farazlar bir xil tasodifiy sonlar bilan sinovdan o‘tdi. Foiz faqat sinov oylariga tegishli, haqiqiy ishonchlilikni bildirmaydi.')
 const diff=[]
 function changes(fields,old,obj,title){
  for(const [key,en,uz] of fields){
   if(old[key]===obj[key])continue
   const show=x=>typeof x==='boolean'?(x?t('Yes','Ha'):t('No','Yo‘q')):x
   diff.push('<li>'+title+' · '+(t(en,uz)||t('Monthly units','Oylik birliklar'))+' '+show(old[key])+' → '+show(obj[key])+'</li>')
  }
 }
 cfg.services.forEach((p,i)=>changes(providerFields(i),original.services[i],p,t(...names[i])))
 changes(outside,original,cfg,t('Shocks','Tashqi omillar'))
 changes(dealFields,original,cfg,t('Deal','Bitim'))
 $('results').innerHTML='<h2>'+t('Deal comparison','Bitimlarni taqqoslash')+'</h2><div class="metrics">'+
  metric(t('Simulated success rate','Muvaffaqiyatli oylar ulushi'),pct(r.passed*100/trials),r.passed+' / 12,000 · '+pct(cfg.target)+' SLA')+
  metric(t('Draft uptime ceiling','Taklif chegarasi'),r.offer?pct(r.offer):'—',r.offer?minutes(allowance(r.offer))+t(' per 30 days',' / 30 kun'):t('No offer','Taklif yo‘q'))+
  metric(t('Mean uncovered credit','O‘rtacha qoplanmagan summa'),money(r.mean),t('per simulated month','har bir sinov oyida'))+'</div>'+distribution(r)+'<p>'+explain+'</p>'+
  (diff.length?'<details open><summary>'+t('Changes from original','Asl bitimdan farqlar')+' · '+diff.length+'</summary><ul>'+diff.join('')+'</ul></details>':'')+
  '<div class="policy"><h3>'+t('Keep the target or renegotiate?','Talab saqlansinmi yoki qayta kelishilsinmi?')+'</h3><p>'+budgetText+'</p>'+testOffer+'</div>'+
  '<div class="advice">'+card(t('01 · Draft the promise','01 · Va’dani belgilang'),rule+' '+t('Take the lower of the combined supplier screen and the 95% simulation screen. Round down. ','Shartnomalar hisobi va simulyatsiyaning 95% mezonidan kichigini tanlab, pastga yaxlitlang. ')+(r.offer?t('Months meeting this ceiling: ','Bu chegaraga mos oylar: ')+r.passAtOffer+'/12,000. ':'')+t('A proposal for review only. Existing obligations do not change automatically.','Faqat muhokama uchun. Amaldagi majburiyatlar avtomatik o‘zgarmaydi.'))+
  card(t('02 · Check exposure','02 · Moliyaviy xavfni tekshiring'),t('Largest uncovered credit in these trials: ','Sinovdagi eng katta qoplanmagan summa: ')+money(r.worst)+'. '+t('Review supplier thresholds and claim conditions before relying on credits.','Qoplamaga tayanishdan oldin provayder mezonlari va talab qilish shartlarini tekshiring.'))+
  card(t('03 · Check independence','03 · Mustaqillikni tekshiring'),(group.length>1?list+'. '+t('These services share region A. Test a separate recovery path. Moving one service alone may leave checkout exposed.','Bu xizmatlar A hududiga bog‘liq. Mustaqil tiklanish yo‘lini sinang. Faqat bitta xizmatni ko‘chirish yetarli bo‘lmasligi mumkin.'):t('No pair is marked as sharing region A. Other dependencies are unknown.','A hududiga birga bog‘liq juftlik belgilanmagan. Boshqa bog‘liqliklar noma’lum.'))+' '+t('Months hit by region A: ','A hududi ta’sir qilgan oylar: ')+r.sharedMonths+'.')+
  card(t('04 · Price the deal','04 · Bitim narxini hisoblang'),pct(cfg.margin)+t(' gross margin requires at least ',' yalpi foyda uchun eng kam narx ')+money(r.minPrice)+t(' per month before credits and overhead. ',' oyiga, qoplama va boshqa xarajatlardan oldin. ')+(cfg.price<r.minPrice?t('Raise the price or reduce provider costs.','Narxni oshiring yoki xizmat xarajatini kamaytiring.'):t('Check whether the margin still covers incident losses.','Foyda uzilishdagi yo‘qotishlarni qoplashini tekshiring.')))+'</div>'+
  '<table><thead><tr><th>'+t('Monthly metric','Oylik ko‘rsatkich')+'</th><th>'+t('Original','Asl')+'</th><th>'+t('Edited','Joriy')+'</th></tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th><td>'+row[1]+'</td><td>'+row[2]+'</td></tr>').join('')+'</tbody></table>'+
  '<h2>'+t('Supplier impact','Provayderlar ta’siri')+'</h2><table><thead><tr><th>'+t('Service','Xizmat')+'</th><th>'+t('Mean downtime','O‘rtacha uzilish')+'</th><th>'+t('SLA misses / 12,000','SLA buzilishi / 12 000')+'</th></tr></thead><tbody>'+names.map((name,i)=>'<tr><th scope="row">'+t(...name)+'</th><td>'+minutes(r.totals[i]/trials)+'</td><td>'+r.misses[i]+'</td></tr>').join('')+'</tbody></table>'+
  '<p>'+t('Historical stress test with fictional assumptions. Review with engineering and legal professionals.','Tarixiy ma’lumot va farazlar asosidagi sinov. Muhandis va yurist bilan tekshiring.')+'</p><button id="csv">'+t('Download all 12,000 months · CSV','12 000 oyni yuklash · CSV')+'</button>'
 presentDraft(r)
 if($('testOffer'))$('testOffer').onclick=()=>{
  const target=$('p-1target')
  target.value=r.offer
  target.dispatchEvent(new Event('input',{bubbles:true}))
  document.getElementById("seed").value=r.seed
  start(true)
 }
 $('csv').onclick=()=>{
  const csv=['seed,year,month,public_month_2025,fx_year,original_seconds,edited_seconds,target_met,customer_credit_usd_equivalent,supplier_credits_usd_equivalent,uncovered_usd_equivalent,bill_usd_equivalent,balance_usd_equivalent',...r.rows.map((x,i)=>[seed,Math.floor(i/12)+1,i%12+1,x.sample,x.fxYear,base.rows[i].down,x.down,Number(x.ok),x.owed.toFixed(2),x.credits.toFixed(2),x.gap.toFixed(2),x.bill.toFixed(2),x.net.toFixed(2)].join(','))]
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([csv.join('\n')],{type:'text/csv'}))
  link.download='croutone-'+r.seed+'-months.csv';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
}
// The case opens before the first simulation.

function distribution(r){
 const labels=[t('Difficult · P5','Og‘ir · P5'),t('Median · P50','O‘rtacha nuqta · P50'),t('Favorable · P95','Qulay · P95')]
 const series=r.annual.map(a=>a.balance)
 const min=Math.min(...series),max=Math.max(...series)
 const bins=Array(24).fill(0)
 for(const v of series)bins[max===min?12:Math.min(23,Math.floor((v-min)*24/(max-min)))]++
 const bars=bins.map(n=>'<i title="'+n+'" style="height:'+100*n/Math.max(...bins)+'%"></i>').join('')
 return '<div class="range"><h3>'+t('1,000 possible years · annual balance','1 000 ta ehtimoliy yil · yillik qoldiq')+'</h3><p>'+t('Bank fees less supplier bills and uncovered credits. The bars count years from lowest to highest balance.','Bank tushumidan provayder xarajatlari va qoplanmagan summalar ayriladi. Ustunlar eng kam qoldiqdan eng ko‘pigacha bo‘lgan yillar sonini ko‘rsatadi.')+'</p><div class="bins" aria-hidden="true">'+bars+'</div><div class="quant">'+r.quantiles.map((v,i)=>'<span>'+labels[i]+'<b>'+money(v)+'</b></span>').join('')+'</div><p>'+t('Loss-making years','Zararli yillar')+' <b>'+r.negative+' / 1,000</b> · '+t('All 12 months met the SLA','12 oyda ham SLA bajarilgan')+' <b>'+r.annual.filter(x=>x.good===12).length+' / 1,000</b></p><p>'+t('Percentiles describe these samples only. New seeds can give similar results. Replay holds the draws fixed.','Persentillar faqat shu namunalarni ifodalaydi. Yangi sinovlar o‘xshash natija berishi mumkin. Takrorlashda tasodifiy tanlovlar o‘zgarmaydi.')+'</p></div>'
}
function evidence(){
 const docs=['Gemini on Agent Platform','Cloud SQL','Compute Engine','Identity Platform','Cloud Spanner','Cloud Firestore']
 const rows=docs.map((n,i)=>{
  const incidents=Object.values(observations.reports).filter(row=>row.minutes[i])
  return '<tr><th scope="row"><a target="_blank" rel="noopener" href="https://status.cloud.google.com/products/'+observations.codes[i]+'/history">'+n+' ↗</a></th><td>'+incidents.length+'</td><td>'+new Set(incidents.map(row=>row.day.slice(0,7))).size+' / 12</td></tr>'
 }).join('')
 $('shocks').innerHTML=[[-40,t('Price cut','Narx pasayishi')],[0,t('No change','O‘zgarishsiz')],[25,t('Price rise','Narx oshishi')]].map(([v,n])=>'<button type="button" data-price="'+v+'">'+n+' '+(v>0?'+':'')+v+'%</button>').join('')
 $('shocks').onclick=e=>{
  if(e.target.dataset.price===undefined)return
  const node=$('p-1tariff')
  node.value=e.target.dataset.price
  node.dispatchEvent(new Event('input',{bubbles:true}))
 }
 $('sourceBody').innerHTML='<h3>'+t('Public incident reports · Google Cloud, 2025','Ochiq hodisa hisobotlari · Google Cloud, 2025')+'</h3><table><thead><tr><th>'+t('Official history','Rasmiy tarix')+'</th><th>'+t('Reports','Hisobotlar')+'</th><th>'+t('Months with reports','Hodisali oylar')+'</th></tr></thead><tbody>'+rows+'</tbody></table><p>'+
 t('Pacific dates, all regions. One 2025 month is sampled with replacement for each modeled month. The first four rows map to AI, database, hosting and login. The last two are comparisons only. The three database products averaged three reports each, with common incidents. No historical payment feed is used.','Tinch okeani vaqti, barcha hududlar. Har oy uchun 2025-yildan bir oy qayta tanlanadi. Ilk to‘rtta qator AI, baza, hosting va kirishga mos. Oxirgi ikkitasi faqat taqqoslash uchun. Uchta baza xizmatiga o‘rtacha uchtadan hisobot to‘g‘ri kelgan, ayrimlari umumiy. To‘lov bo‘yicha tarixiy ma’lumot ishlatilmaydi.')+'</p><p>'+
 t('Reports include partial errors and local disruptions. The model aligns their starts at midnight on the listed day and applies only your chosen fraction of each reported duration. Shared incidents overlap. This is a stress assumption, not measured client downtime or worldwide failure frequency.','Hisobotlar qisman xato va hududiy uzilishlarni ham qamraydi. Model ularni ko‘rsatilgan kun boshida boshlaydi va davomiylikning siz tanlagan ulushini oladi. Umumiy hodisalar bir marta sanaladi. Bu faraz, haqiqiy mijoz uzilishi yoki dunyo bo‘yicha nosozlik chastotasi emas.')+'</p><h3>'+
 t('Currency and pricing','Valyuta va narx')+'</h3><p><a href="https://data.ecb.europa.eu/data/datasets/EXR/EXR.M.USD.EUR.SP00.A" target="_blank" rel="noopener">ECB · USD/EUR ↗</a> · '+
 t('Monthly averages, Dec 2007 to Dec 2025. A fixed USD bill rose at least 5% in euros in 4 of 216 monthly changes and fell at least 5% in 3. Each year draws a full year from 2008–25. A euro buyer pays the exposed share in dollars. Costs and supplier credits scale by prior December’s rate divided by the sampled month’s rate. Amounts are shown as base-date USD equivalents. FX and incident samples are independent.','Oylik o‘rtacha kurslar, 2007-yil dekabridan 2025-yil dekabrigacha. Bir xil dollar to‘lovi yevroda 216 ta oylik o‘zgarishning 4 tasida kamida 5% oshgan, 3 tasida kamida 5% kamaygan. Har yil 2008–25 yillaridan biri tanlanadi. Yevrodagi xaridor belgilangan ulushni dollarda to‘laydi. Xarajat va provayder qoplamasi uchun oldingi dekabr kursi oy kursiga bo‘linadi. Summalar boshlang‘ich dollar ekvivalentida. Kurs va hodisa tanlovi mustaqil.')+'</p><p><a href="https://cloud.google.com/storage/pricing-announce" target="_blank" rel="noopener">Google Cloud Storage ↗</a> · '+
 t('2022–23 announcements, USD per GB-month. Asia Coldline $0.007 → $0.00875 (+25%). US/EU Archive $0.004 → $0.0024 (−40%). The buttons apply these sizes to the fictional database bill only. They are not database quotes or crisis probabilities. No global crisis-to-price estimate was verified.','2022–23 e’lonlari, GB uchun oylik dollar narxi. Osiyo Coldline $0.007 → $0.00875 (+25%). AQSH/Yevropa Archive $0.004 → $0.0024 (−40%). Tugmalar bu foizlarni faqat faraziy baza xarajatiga qo‘llaydi. Ular baza tarifi yoki inqiroz ehtimoli emas. Inqirozning narxga global ta’siri tasdiqlanmagan.')+'</p>'
}
const histories=['001000010010','000100001000','010000000000','000000010000','000010000010']
let historyMode='company'
const publicBits=names.slice(0,4).map((_,i)=>Array.from({length:12},(_,m)=>Number(Object.values(observations.reports).some(r=>Number(r.day.slice(5,7))===m+1&&r.minutes[i]))).join(''))
function refreshForecast(){
 const local=historyMode==='company'
 const series=local?histories:publicBits
 $('forecasts').innerHTML='<div class="presets"><button id="companyMode" aria-pressed="'+local+'">'+t('MiraPay · fictional','MiraPay · faraziy')+'</button><button id="publicMode" aria-pressed="'+!local+'">'+t('Google Cloud · 2025 reports','Google Cloud · 2025 hisobotlari')+'</button></div><p>'+
 (local?t('Toggle the twelve months below. A marked month means at least one private service interruption. Regional incidents are excluded.','Quyidagi o‘n ikki oyni belgilang. Belgili oyda kamida bitta ichki uzilish bo‘lgan. Hududiy hodisalar hisobga olinmaydi.'):
 t('One mark means a public report, including partial errors. This estimates the chance of another report after December 2025, not a customer outage. No payment series.','Har belgi ochiq hisobotni anglatadi, jumladan qisman xatolarni. Bu 2025-yil dekabridan keyingi oyda hisobot chiqishi ehtimoli. Bu mijoz uzilishi emas. To‘lov ma’lumoti yo‘q.'))+
 '</p><div id="forecastRows">'+series.map((bits,i)=>{
 const name=local?t(...names[i]):['Gemini on Agent Platform','Cloud SQL','Compute Engine','Identity Platform'][i]
 return '<div class="frow"><div><b>'+name+'</b><div class="months">'+Array.from(bits,(hit,m)=>'<button data-i="'+i+'" data-month="'+m+'" aria-label="'+name+' · '+t('Month ','Oy ')+(m+1)+'" aria-pressed="'+(hit==='1')+'" '+(local?'':'disabled')+'>'+(m+1)+(hit==='1'?'•':'')+'</button>').join('')+'</div></div><div class="stats" id="pred'+i+'"></div></div>'
 }).join('')+'</div><p id="score" role="status"></p><details><summary>'+t('How reliable is this forecast?','Prognoz qanchalik ishonchli?')+'</summary><p>'+
 t('A Beta(1,1) prior gives (marked months + 1) / 14. The 90% credible range describes uncertainty about a constant monthly probability. For months 7–12 we predict each month using earlier months only. Brier score averages squared errors across services. Lower is better. The comparison predicts a repeat of the last month. Twelve months are too few for a validated production forecast.','Beta(1,1) usulida ehtimol (belgilangan oylar + 1) / 14. 90% oraliq o‘zgarmas oylik ehtimolning noaniqligini ko‘rsatadi. 7–12-oylarning har biri uchun faqat oldingi oylar ishlatiladi. Brier balli kvadratik xatolarning o‘rtachasi. Kichigi yaxshi. Solishtirish uchun avvalgi oy takrorlanadi deb olinadi. 12 oy ishonchli amaliy prognoz uchun yetarli emas.')+'</p></details>'+
 (local?'<button id="useForecast">'+t('Apply five estimates & run →','Besh bahoni qo‘llash va sinash →')+'</button><p>'+t('Replaces the five private incident probabilities only. The run uses point estimates. Apply again after changing the history.','Faqat beshta ichki uzilish ehtimolini almashtiradi. Hisobda nuqtaviy baholar ishlatiladi. Tarix o‘zgarsa qayta qo‘llang.')+'</p>':'<p><a href="#sources">'+t('Inspect the source histories','Manbalarni ko‘rish')+'</a></p>')
 function update(){
  const estimates=series.map(StackModel.forecast)
  const fmt=x=>(100*x).toFixed(1)+'%'
  estimates.forEach((f,i)=>$('pred'+i).innerHTML='<strong>'+fmt(f.prob)+'</strong> · '+f.hits+'/12<br>90% '+t('range','oraliq')+' '+fmt(f.lo)+' – '+fmt(f.hi))
  const avg=k=>estimates.reduce((a,f)=>a+f[k],0)/series.length
  $('score').textContent=t('Backtest · Brier score ','Tarixiy sinov · Brier balli ')+avg('brier').toFixed(3)+t(' vs last month ',' · avvalgi oy bo‘yicha ')+avg('naive').toFixed(3)+t(' · lower is better',' · kichigi yaxshi')
 }
 update()
 $('companyMode').onclick=()=>{historyMode='company';refreshForecast()}
 $('publicMode').onclick=()=>{historyMode='public';refreshForecast()}
 if(!local){
  $('forecasts').querySelector('a').onclick=()=>{$('tune').open=true;$('sources').open=true}
  return
 }
 $('forecastRows').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const i=Number(b.dataset.i),m=Number(b.dataset.month),bits=series[i],hit=bits[m]==='0'
  series[i]=bits.slice(0,m)+Number(hit)+bits.slice(m+1)
  b.setAttribute('aria-pressed',String(hit));b.textContent=(m+1)+(hit?'•':'')
  update()
 }
 $('useForecast').onclick=()=>{
  histories.forEach((bits,i)=>{
   const input=$('p'+i+'chance')
   input.value=(100*StackModel.forecast(bits).prob).toFixed(2)
   input.dispatchEvent(new Event('input',{bubbles:true}))
  })
  start(false)
 }
}
labels()
