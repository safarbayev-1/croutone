const samples=[
 ['The provider may retain backup copies indefinitely and store them anywhere.',
 'The provider guarantees 99.99% monthly uptime and recovery within 90 seconds.',
 'The bank will pay $4,200 per month, including setup.',
 'The provider may use shared infrastructure. Incident handling will be agreed later.'],
 ['Store encrypted backups in approved regions and delete copies after 30 days.',
 'Target 99.99% uptime over 30 days. Estimated recovery is 184 seconds.',
 'The bank will pay $4,600 per month plus $0 upfront.',
 'The agency will notify the bank within 30 minutes and test failover quarterly. Shared dependencies are listed in Annex A.']
]
const uzSamples=[
 ['Yetkazib beruvchi zaxira nusxalarini istalgan joyda cheksiz saqlashi mumkin.',
 'Yetkazib beruvchi oyiga 99.99% uzluksiz ishlash va 90 soniyada tiklanishni kafolatlaydi.',
 'Bank sozlash bilan birga oyiga $4,200 to‘laydi.',
 'Umumiy infratuzilmadan foydalanish mumkin. Hodisa tartibi keyin kelishiladi.'],
 ['Zaxiralarni tasdiqlangan hududlarda shifrlab saqlang va 30 kundan keyin o‘chiring.',
 '30 kun uchun maqsad 99.99% uzluksiz ishlash. Taxminiy tiklanish vaqti 184 soniya.',
 'Bank oyiga $4,600 va boshlanishida $0 to‘laydi.',
 'Agentlik 30 daqiqa ichida bankni xabardor qiladi va har chorakda zaxiraga o‘tishni sinaydi. Umumiy bog‘liqliklar A ilovada.']
]
function translateReview(){
 const n=reviewNode('sample').selectedIndex
 editors.forEach((e,i)=>{
   e.parentElement.firstChild.data=(i+1)+'. '+tr(titles[i])
   if(!e.dataset.edited)e.value=(uz()?uzSamples:samples)[n][i]
 })
}
const titles=['Privacy & retention','SLA terms','Offer price','Operating agreement']
const reviewNode=id=>document.getElementById(id)
let activeScenario
const editors=titles.map((title,i)=>{
  const label=document.createElement('label')
  label.textContent=(i+1)+'. '+title
  const area=document.createElement('textarea')
  area.autocomplete="off";area.spellcheck=false;area.maxLength=1200
  area.oninput=()=>{area.dataset.edited=1;updateReview(activeScenario)}
  label.append(area)
  reviewNode('sources').append(label)
  return area
})
function restoreSample(){
  editors.forEach(e=>delete e.dataset.edited)
  translateReview()
  updateReview(activeScenario)
}
reviewNode('sample').onchange=reviewNode('restore').onclick=restoreSample
function updateReview(input){
  activeScenario=input
  const local=pasted.value.trim()
  document.querySelector('.clauses').classList.toggle('pasted',!!local)
  document.querySelector('.tools').hidden=!!local
  reviewNode('localState').textContent=local?(uz()?'Faqat mahalliy · '+local.length+' belgi':'Local only · '+local.length+' characters'):tr('Showing synthetic sample')
  const box=reviewNode('findings')
  box.replaceChildren()
  if(!input){box.textContent=tr('Enter a valid scenario to review the agreement.');return}
  const result=calculate(input)
  const best=result.recommendation?result.rows[0]:null
  const sources=local?extract(local):editors.map(e=>e.value.trim())
  const [privacy,terms,price,ops]=sources
  const missing=(text,checks)=>checks.filter(([pattern])=>!pattern.test(text)).map(pair=>pair[1]).join(', ')
  const gaps=missing(privacy,[[/encrypt|shifrl/i,'encryption'],[/approved region|tasdiqlangan hudud/i,'approved storage regions'],[/delet\w*.*\d+ days|[0-9]+ kun.*chiri/i,'a deletion deadline']])
  const duties=missing(ops,[[/notif\w*.*\d+ minutes|[0-9]+ daqiqa.*xabar/i,'notification owner and deadline'],[/test.*failover|zaxiraga.*sina/i,'failover tests'],[/dependenc|bog.liqlik/i,'a dependency register']])
  const percent=terms.match(/(\d+(?:\.\d+)?)\s*%/)
  const seconds=terms.match(/(\d+(?:\.\d+)?)\s*(?:seconds?|soniya)/i)
  const fee=price.match(/\$([\d,]+(?:\.\d+)?)\s*(?:per month|\/month|monthly)/i)
  const uzFee=price.match(/oyiga\s*\$([\d,]+(?:\.\d+)?)/i)
  const amount=uzFee?Number(uzFee[1].replaceAll(",","")):fee?Number(fee[1].replaceAll(',','')):null
  const usd=n=>'$'+n.toLocaleString('en-US',{maximumFractionDigits:2})
  const findings=[
    [gaps?'Specify '+gaps+' for backup copies.':'Confirm how the agency proves deletion and restricts access to restored copies.',
    'Verify retention exceptions, locations and permitted access with the bank.'],
    [(!percent||+percent[1]!==input.sla?'Align the draft with '+input.sla+'% uptime. ':'')+
    (/guarantee|kafolat/i.test(terms)?'Separate the uptime commitment from recovery estimates. ':'')+
    'Define a 30-day window and how downtime is measured. '+(best?
    (seconds&&+seconds[1]<best.downtime?'The stated recovery is shorter than modeled downtime. ':'')+
    'Use '+best.recovery+' s as an assumed recovery time. This outage models '+best.downtime+' s down.':'Pause the commitment until a backup fits both limits.'),
    'Confirm exclusions, monitoring evidence and service credits. One outage cannot establish compliance.'],
    [best?((input.preset?'Storage pricing cannot establish the full service fee. ':amount===null?'Monthly fee unclear. ':amount<best.monthly?'Draft fee is below backup cost. ':amount>input.budget?'Draft fee exceeds budget. ':'Draft fee covers monthly backup cost. ')+
    (input.preset?'Storage-only pass-through estimate, not a service offer, for ':'Illustrative pass-through offer for ')+best.name+' — '+usd(best.monthly)+'/month plus '+usd(best.upfront)+' upfront ('+usd(best.annual)+' in year one). '+(/including setup|sozlash bilan/i.test(price)&&best.upfront?'Revise the setup inclusion.':'')):
    'No match. Withhold the offer and revisit the budget or recovery design.',
    'Assumes zero markup. Confirm labor, taxes, margin and separate upfront approval before quoting.'],
    [(duties?'Add '+duties+'. ':'Verify named contacts and test records. ')+(input.shared?'Record the shared failure and require evidence of isolation for any independent backup.':'Document how a shared failure would change recovery.')+
    ' Assign failover authority and link the incident plan to the service agreement.',
    'Confirm third-party responsibilities and whether referenced annexes are signed.']
  ]
  if(uz()){
    const termsUz={'encryption':'shifrlash','approved storage regions':'ruxsat etilgan hududlar','a deletion deadline':'o‘chirish muddati','notification owner and deadline':'xabar beruvchi va muddat','failover tests':'zaxiraga o‘tish sinovlari','a dependency register':'bog‘liqliklar ro‘yxati'}
    const list=s=>s.split(', ').map(x=>termsUz[x]).join(', ')
    findings[0]=[gaps?'Zaxira nusxalari uchun quyidagilarni belgilang: '+list(gaps)+'.':'O‘chirilganini qanday isbotlash va tiklangan nusxalarga kirishni cheklashni aniqlang.','Saqlash istisnolari, joylar va kirish huquqlarini bank bilan tekshiring.']
    findings[1]=[(!percent||+percent[1]!==input.sla?'Ishlash maqsadini '+input.sla+'% bilan moslang. ':'')+(/guarantee|kafolat/i.test(terms)?'Majburiyatni tiklanish taxminidan ajrating. ':'')+'30 kunlik davr va uzilishni o‘lchash usulini belgilang. '+(best?((seconds&&+seconds[1]<best.downtime?'Banddagi tiklanish muddati modeldagi uzilishdan qisqa. ':'')+'Faraziy tiklanish '+best.recovery+' s. Modeldagi uzilish '+best.downtime+' s.'):'Ikkala chegaraga mos variant topilguncha majburiyatni tasdiqlamang.'),'Istisnolar, kuzatuv dalillari va xizmat kompensatsiyasini tekshiring. Bitta uzilish talablar bajarilishini isbotlamaydi.']
    findings[2]=[best?(input.preset?'Faqat saqlash hisobi. Bu xizmat narxi emas. ':(amount===null?'Oylik narx noaniq. ':amount<best.monthly?'Narx zaxira xarajatidan past. ':amount>input.budget?'Narx byudjetdan yuqori. ':'Narx zaxira xarajatini qoplaydi. ')+'Faraziy taklif. ')+tr(best.name)+' — oyiga '+usd(best.monthly)+(input.preset?', sozlash kiritilmagan':', boshlang‘ich to‘lov '+usd(best.upfront))+', birinchi yil '+usd(best.annual)+'. '+(/including setup|sozlash bilan/i.test(price)&&best.upfront?'Sozlash shartini qayta ko‘ring.':''):'Mos variant yo‘q. Taklif bermang, byudjet yoki tiklash rejasini qayta ko‘ring.','Ustama yo‘q deb faraz qilindi. Mehnat, soliq, foyda va boshlang‘ich to‘lovni tekshiring.']
    findings[3]=[(duties?'Qo‘shing: '+list(duties)+'. ':'Mas’ullar va sinov yozuvlarini tekshiring. ')+(input.shared?'Umumiy nosozlikni qayd eting va mustaqillik dalilini so‘rang. ':'Umumiy nosozlik ta’sirini yozing. ')+'Zaxiraga o‘tish vakolatini belgilang va hodisa rejasini shartnomaga bog‘lang.','Uchinchi tomon vazifalari va ilovalar imzolanganini tekshiring.']
  }
  findings.forEach(([action,unknown],i)=>{
    const section=document.createElement('section')
    const source=sources[i]
    for(const [tag,text] of [['b',(i+1)+'. '+tr(titles[i])],['blockquote',source?'“'+source+'”':'No source supplied'],['p',source?action:'Request this clause before assessing it.'],['em',unknown]]){
      const node=document.createElement(tag)
      node.textContent=tag==='blockquote'&&source?text:tr(text)
      section.append(node)
    }
    box.append(section)
  })
}
const pasted=reviewNode('documentText')
pasted.oninput=()=>updateReview(activeScenario)
reviewNode('clearDoc').onclick=()=>{pasted.value='';pasted.oninput()}
window.addEventListener('pagehide',()=>{pasted.value='';restoreSample()})
function extract(text){
 const sentences=text.split(/(?<=[.!?])\s+|\n+/)
 return [/retention|retain|delet|privacy|encrypt|personal data|backup copies|maxfiy|saqla|shifrl|o.chir/i,/uptime|recovery|downtime|tiklan|uzilish|uzluksiz|\bSLA\b/i,/\$|monthly fee|per month|price|oyiga|narx/i,/notif|incident|failover|dependenc|shared infrastructure|xabar|hodisa|zaxiraga|umumiy/i].map(re=>sentences.find(s=>re.test(s))?.trim()||'')
}
restoreSample()
