{
 const panel=document.getElementById('riskPanel')
 const frame=document.getElementById('riskFrame')
 function syncRisk(){
  const link=document.getElementById('stackLink')
  link.textContent=uz()?'Beshta provayderni sinash ↗':'Simulate five providers ↗'
  link.href='stack.html?lang='+language.value
  document.getElementById('riskLabel').textContent=uz()?'Shartnoma xavfi · bosqichli misol':'Contract risk · guided example'
  if(!frame.hasAttribute('src') && panel.open)frame.src='risk.html?lang='+language.value
  else if(frame.hasAttribute('src'))frame.contentWindow.postMessage({riskLang:language.value},'*')
 }
 panel.ontoggle=syncRisk
 language.addEventListener('change',syncRisk)
 if(location.hash==='#riskPanel')panel.open=true
 syncRisk()
}

{
// Small multinomial Naive Bayes classifier trained from paired fictional clauses.
const topics=[
 ['Privacy','Maxfiylik','encrypt personal data backups retention region deletion privacy access','shifrlash shaxsiy ma’lumotlar nusxalar saqlash hudud o‘chirish maxfiylik kirish','Check approved regions, access and the deletion deadline.','Ruxsat etilgan hududlar, kirish va o‘chirish muddatini tekshiring.'],
 ['Availability','Uzluksizlik','uptime service availability downtime recovery outage incidents unavailable minutes SLA','ishlash xizmat uzluksizlik uzilish tiklanish hodisa daqiqa SLA','Compare recovery time with the remaining SLA allowance below.','Tiklanish vaqtini quyidagi qolgan SLA vaqti bilan solishtiring.'],
 ['Pricing','Narx','monthly fee invoice price cost charges setup taxes payments dollars','oylik haq hisob narx xarajat to‘lov sozlash soliq dollar','Compare the fee with first-year backup costs and setup charges.','Narxni birinchi yildagi zaxira va sozlash xarajatlari bilan solishtiring.'],
 ['Dependencies','Bog‘liqliklar','shared region dependency failover authentication identity provider login backup standby','umumiy hudud bog‘liqlik zaxira autentifikatsiya provayder tizim kirish','Test a shared failure below. Confirm whether the backup depends on the same service.','Quyida umumiy nosozlikni sinang. Zaxira ham bir xil xizmatga bog‘liqligini tekshiring.']
]
const samples=[
 ['The provider may store personal data in any region without encryption.','Provayder shaxsiy ma’lumotlarni istalgan hududda shifrlashsiz saqlaydi.'],
 ['The service promises 99.99% uptime and recovery in five minutes.','Xizmat SLA bo‘yicha 99.99% ishlash va besh daqiqada tiklanish va’dasini beradi.'],
 ['The monthly fee includes setup and taxes.','Oylik to‘lov sozlash va soliqlarni qoplaydi.'],
 ['The standby and primary share a login provider.','Asosiy va zaxira tizim umumiy kirish xizmatidan foydalanadi.']
]
const words=s=>s.toLowerCase().replace(/[’‘']/g,'').match(/[a-zа-я]{3,}/gu)||[]
const vocab=new Set()
const model=topics.map((row,i)=>{
 const counts=new Map(), list=words([...row.slice(2,4),...samples[i]].join(' '))
 for(const w of list){counts.set(w,(counts.get(w)||0)+1);vocab.add(w)}
 return {counts,total:list.length}
})
const node=id=>document.getElementById(id)
const trAI=(en,uzText)=>uz()?uzText:en
let active=3
const section=node('assistantBox')
function classify(){
 const tokens=[...new Set(words(node('clause').value).filter(x=>vocab.has(x)))]
 const ranked=model.map(({counts,total},i)=>({i,counts,score:tokens.reduce((v,x)=>v+Math.log(((counts.get(x)||0)+1)/(total+vocab.size)),0)})).sort((a,b)=>b.score-a.score)
 const top=ranked[0],category=topics[top.i]
 const evidence=tokens.filter(x=>top.counts.has(x))
 node('answer').textContent=evidence.length<2||top.score-ranked[1].score<.5?trAI('Uncertain. Supply a clearer synthetic clause.','Noaniq. Aniqroq sun’iy band kiriting.'):
 trAI(...category)+' · '+trAI('Matched words','Mos so‘zlar')+' — '+evidence.slice(0,8).join(', ')+'. '+trAI(category[4],category[5])
}
function assistant(){
 const saved=node('clause')?.value
 section.innerHTML='<small>'+trAI('Local AI · clause classifier','Mahalliy AI · band tasnifi')+'</small><h2>'+trAI('What should the agency check?','Agentlik nimani tekshirishi kerak?')+'</h2><p>'+trAI('Try a fictional clause. A small Naive Bayes model trained on demo examples suggests a topic. Review prompts are written in advance. Mistakes are possible. Professional legal review required.','Sun’iy bandni sinang. Demo misollarida o‘qitilgan kichik Naive Bayes modeli mavzuni aniqlaydi. Tavsiyalar oldindan yozilgan. Xato bo‘lishi mumkin. Yurist tekshiruvi zarur.')+'</p><div>'+topics.map((x,i)=>'<button data-topic="'+i+'">'+trAI(...x)+'</button>').join('')+'</div><label for="clause">'+trAI('Synthetic text only · stays in this browser','Faqat sun’iy matn · brauzerdan chiqmaydi')+'</label><textarea id="clause" maxlength="1200" autocomplete="off"></textarea><p id="answer" role="status"></p><a href="#mode">'+trAI('Gemini explanation ↓','Gemini izohi ↓')+'</a> · '+trAI('Optional. Only the fictional pitch inputs and results go to Google on request. If unavailable, local rules explain the calculation.','Ixtiyoriy. So‘rov bo‘lsa, Googlega faqat faraziy misol qiymatlari va natijalari yuboriladi. Xizmat ishlamasa, mahalliy qoidalar hisobni tushuntiradi.')
 const input=node('clause')
 function choose(i){active=i;input.value=trAI(...samples[i]);classify()}
 if(active===null){input.value=saved||'';classify()}else choose(active)
 input.oninput=()=>{active=null;classify()}
 section.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(+b.dataset.topic))
}
language.addEventListener('change',assistant)
window.addEventListener('pagehide',()=>{active=3;assistant()})
assistant()
}
