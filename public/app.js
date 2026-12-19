async function requestDraft(url,payload,controller,limit){
  let timer
  const deadline=new Promise((_,reject)=>{
    timer=setTimeout(()=>{
      reject(new Error('Gemini timed out'))
      controller.abort()
    },8000)
  })
  async function read(){
    const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload),signal:controller.signal,redirect:'error'})
    if(!response.ok){
      if(response.status===429)throw Error('Gemini rate limited')
      if(response.status===504)throw Error('Gemini timed out')
      throw Error('Gemini unavailable')
    }
    if(!/^application\/json\b/i.test(response.headers.get('content-type')))throw Error()
    const data=await response.json()
    const text=typeof data?.text==='string'?data.text.trim():''
    if(!text||text.length>limit||/^[<{\[]/.test(text))throw Error()
    return text
  }
  try{return await Promise.race([read(),deadline])}
  finally{clearTimeout(timer)}
}
let pending

const el=id=>document.getElementById(id)
const set=(id,value)=>el(id).textContent=tr(value)
const money=n=>'$'+n.toLocaleString('en-US')
const sec=n=>n.toLocaleString('en-US',{maximumFractionDigits:9})+' s'
const form=el('scenario'),ask=el('ask')
let version=0
function render(){
  const current=++version
  // A late answer belongs to the old scenario.
  pending?.abort()
  pending=null
  const input={language:language.value,preset:picker.selectedIndex,shared:form.elements.shared.checked}
  let error=''
  for(const field of form.querySelectorAll('input[type=number]')){
    input[field.name]=field.valueAsNumber
    if(!field.validity.valid&&!error) error=field.parentElement.parentElement.firstChild.textContent+' — '+(uz()?'Qiymatni tekshiring. Oraliq '+field.min+' – '+field.max+', qadam '+field.step:'Enter a value from '+field.min+' to '+field.max+' in steps of '+field.step)
  }
  set('error',error); updateReview(error?null:input)
  set('mode','Local · Rule-based explanation')
  ask.hidden=location.protocol==='file:'||!!error||!!input.preset
  ask.disabled=false
  for(const id of ['monthly','annual','estimate','allow','left','margin'])set(id,'—')
  if(error){
    set('status','Incomplete scenario');set('choice','Check inputs');set('detail','')
    set('reason','Correct the highlighted values to compare backups.')
    set('count','');set('rows','');return
  }
  const result=calculate(input)
  const {allowance,remaining,rows,recommendation,margin}=result
  const best=recommendation?rows[0]:null
  const eligible=rows.filter(r=>!r.reasons.length)
  set('allow',sec(allowance));set('left',sec(Math.max(0,remaining)))
  set('count',eligible.length+' of '+rows.length+(input.preset?' pass model limits':' eligible'))
  set('status',input.preset?'Modeled storage class':best?'Recommended backup':'No eligible backup')
  set('choice',recommendation||'No match')
  set('detail',input.preset?((best?'Modeled downtime '+sec(best.downtime):remaining<=0?'Downtime allowance exhausted':'No class meets both model limits')+'. Storage pricing excludes failover and cannot verify SLA eligibility.'):best?(best.dependent?'Shared dependency':'Independent')+' · '+money(best.upfront)+' upfront':remaining<=0?'Downtime allowance exhausted':'No backup fits both limits')
  let explanation=remaining<=0?'No downtime remains in this 30-day period.':rows.every(r=>r.monthly>input.budget)?'Every backup exceeds the monthly budget.':'All backups within budget exceed the remaining downtime. See the decisions below.'
  if(best){
    set('monthly',money(best.monthly));set('annual',money(best.annual));set('estimate',sec(best.downtime));set('margin',sec(margin))
    explanation='Lowest first-year cost among eligible backups. It leaves '+money(Math.round((input.budget-best.monthly)*100)/100)+' in the monthly budget and '+sec(margin)+' of downtime.'
  }
  if(input.preset){
    explanation=best?'Lowest modeled first-year storage cost within the input limits. Recovery and identity isolation are assumptions.':remaining<=0?'No downtime remains.':'Every class exceeds at least one modeled limit.'
    if(input.shared)explanation+=' The Coldline design assumes a shared identity failure lasting '+sec(input.outage*60)+'.'
    set('estimate',sec(rows[0].recovery))
  }else if(input.shared)explanation+=' Shared backups face the full '+sec(input.outage*60)+' outage.'
  if(input.preset&&best)explanation+=' '+best.name+' costs '+money(best.monthly)+' per modeled month and leaves '+sec(margin)+' of downtime.'
  if(!best)explanation+=' Budget: '+money(input.budget)+'. Remaining downtime: '+sec(Math.max(0,remaining))+'.'
  if(uz()){
    set('count',rows.length+' variantdan '+eligible.length+' tasi '+(input.preset?'model chegarasida':'mos'))
    const none=remaining<=0?'Uzilish limiti tugagan':'Ikkala chegaraga mos variant yo‘q'
    set('detail',input.preset?((best?'Modeldagi uzilish '+sec(best.downtime):none)+'. Saqlash narxiga zaxiraga o‘tish kirmaydi va u SLA talablariga moslikni tasdiqlamaydi.'):best?(best.dependent?'Umumiy xizmat':'Mustaqil')+' · boshlang‘ich to‘lov '+money(best.upfront):none)
    explanation=best?(input.preset?'Model chegarasidagi birinchi yil uchun eng arzon saqlash sinfi. Tiklanish va alohida kirish tizimi faraz qilingan. ':'Mos variantlar orasida birinchi yil xarajati eng past. ')+tr(best.name)+' oyiga '+money(best.monthly)+'. Byudjetdan '+money(Math.round((input.budget-best.monthly)*100)/100)+', uzilish limitidan '+sec(margin)+' qoladi.':none+'. Byudjet '+money(input.budget)+', qolgan vaqt '+sec(Math.max(0,remaining))+'.'
    if(input.shared)explanation+=(input.preset?' Coldline loyihasida':' Umumiy xizmatga bog‘liq zaxiralarda')+' uzilish '+sec(input.outage*60)+' davom etadi.'
  }
  if(input.preset)explanation+=uz()?' Faqat saqlash narxi hisoblangan. Gemini ishlatilmaydi.':' Storage costs only. Gemini is off for these presets.'
  set('reason',explanation)
  el('rows').innerHTML=rows.map(r=>'<tr>'+[tr(r.name),tr(r.dependent?'Shared':'Independent'),money(r.monthly),input.preset?tr('Excluded'):money(r.upfront),sec(r.recovery),sec(r.downtime),money(r.annual),r===best?(input.preset?'<mark>'+tr('Model pick')+'</mark>':'<mark>'+tr('Best fit')+'</mark>'):r.reasons.map(tr).join(' · ')||tr(input.preset?'Within model limits':'Eligible')].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')
  for(const cell of el('rows').querySelectorAll('td')) cell.dataset.label=document.querySelectorAll('th')[cell.cellIndex].textContent
  ask.onclick=async()=>{
    if(input.preset||ask.disabled||current!==version)return
    ask.disabled=true
    pending=new AbortController()
    set('mode','Local · Rule-based explanation · Waiting for Gemini…')
    set('reason',explanation)
    try{
      const text=await requestDraft('/api/explain',input,pending,2000)
      if(!approvedExplanations(input,result).includes(text))throw Error()
      if(current===version){set('mode',uz()?'Gemini tanlagan tekshirilgan izoh':'Gemini · AI-selected verified wording');set('reason',text)}
    }catch(error){
      const status=['Gemini rate limited','Gemini timed out'].includes(error.message)?error.message:'Gemini unavailable'
      if(current===version){set('mode',tr('Local · Rule-based explanation')+' · '+tr(status));set('reason',explanation)}
    }finally{
      if(current===version){pending=null;ask.disabled=false}
    }
  }
}

form.oninput=render

form.onsubmit=e=>e.preventDefault()
const picker=el('preset')
workloads.forEach(([label])=>picker.add(new Option(label)))
function updateRates(){el('rates').innerHTML=rates.map(([name,h,a,b,r])=>'<div><b>'+name+'</b> · $'+h.toFixed(9)+(uz()?'/GiB-soat':'/GiB-hour')+' · $'+a+'/1k A · $'+b+'/1k B · $'+r+(uz()?'/GiB o‘qish</div>':'/GiB retrieved</div>')).join('')}
function selectScenario(keep=false){
 updateRates()
 const n=picker.selectedIndex
 if(n){
  const [,capacity,reads,budget,sla,used,outage,shared]=workloads[n-1]
  if(keep!==true)for(const [key,value] of Object.entries({budget,sla,used,outage}))form.elements[key].value=value
  if(keep!==true)form.elements.shared.checked=shared
  set('scope','Iowa · '+capacity.toLocaleString('en-US')+' GiB stored · '+reads.toLocaleString('en-US')+' GiB retrieved per 30 days. Published rates, modeled storage costs only. Assumed 300 s recovery, shared identity on Coldline only.')
 }else{
  if(keep!==true)for(const field of form.querySelectorAll('input[type=number]'))field.value=field.defaultValue
  if(keep!==true)form.elements.shared.checked=true
  set('scope','Hypothetical pitch. Fictional backup prices and recovery assumptions. Select a numbered workload for published Google Cloud rates.')
 }
 if(uz())set('scope',n?'Ayova · '+workloads[n-1][1]+' GiB saqlanadi, 30 kunda '+workloads[n-1][2]+' GiB o‘qiladi. E’lon qilingan tariflarga asoslangan faqat saqlash hisobi. Tiklanish 300 s deb faraz qilingan. Faqat Coldline umumiy kirish tizimiga bog‘liq.':'Faraziy misol. Narxlar va tiklanish vaqti shartli. Google Cloud tariflari uchun raqamlangan misolni tanlang.')
 set('metric0',n?'Modeled storage-only cost / month':'Monthly cost')
 set('metric1',n?'Modeled storage-only cost / year':'First-year cost')
 set('metric2',n?'Assumed recovery':'Est. downtime')
 const headers=document.querySelectorAll('th')
 headers[0].textContent=tr(n?'Storage class':'Backup')
 headers[1].textContent=tr(n?'Assumed identity':'Dependency')
 headers[4].textContent=tr(n?'Assumed recovery':'Recovery')
 headers[7].textContent=tr(n?'Model result':'Decision')
 el('evidence').hidden=!n
 set('comparison',n?'Storage-only estimates':'Hypothetical backups')
 render()
}
picker.onchange=selectScenario
form.onreset=event=>{event.preventDefault();picker.selectedIndex=0;selectScenario()}
language.onchange=()=>{translatePage();translateReview();selectScenario(true)}
translatePage()
translateReview()
selectScenario()
