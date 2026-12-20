const box=$('contracts')
let intake=0,verified=null,sourceMode='',pendingAI
const isUz=()=>lang.value==='uz'
function download(name,text){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 link.download=name+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function invalidate(){
 intake++;pendingAI?.abort();pendingAI=null;verified=null;sourceMode=''
 $('share').checked=false;$('ai').disabled=true
 $('apply').hidden=true;$('preview').replaceChildren();$('notice').textContent=''
 stop();$('status').textContent=''
}
function sample(lower){
 invalidate()
 box.value=Terms.generate(isUz(),lower)
}
$('original').onclick=()=>sample(false)
$('lower').onclick=()=>sample(true)
$('save').onclick=()=>download('MiraPay-contracts',box.value)
box.oninput=invalidate
$('share').onchange=()=>{
 $('ai').disabled=!$('share').checked
 if(!$('share').checked&&pendingAI)pendingAI.abort()
}
function review(){
 const mode=sourceMode==='ai'?t('Gemini · checked against source','Gemini · matn bilan tekshirildi'):sourceMode==='fallback'?t('Gemini unavailable or mismatch · local rules','Gemini ishlamadi yoki mos kelmadi · mahalliy qoidalar'):t('Local rules','Mahalliy qoidalar')
 $('notice').textContent=mode
 $('preview').innerHTML='<table><thead><tr><th>'+t('Supplier','Provayder')+'</th><th>SLA</th><th>'+t('Monthly','Oyiga')+'</th><th>'+t('Credit','Qoplama')+'</th></tr></thead><tbody>'+verified.map(([a,b,c],i)=>'<tr><th>'+Terms.suppliers[i]+'</th><td>'+pct(a)+'</td><td>'+money(b)+'</td><td>'+pct(c)+'</td></tr>').join('')+'</tbody></table><p>'+t('Confirm to reset to the bank example and use these five monthly prices, SLAs and credits. All other inputs are assumptions.','Tasdiqlash bank misolini tiklaydi va beshta narx, SLA va qoplamani qo‘llaydi. Qolgan qiymatlar faraziy.')+'</p>'
 $('apply').hidden=false
}
async function inspect(useAI){
 if(useAI&&!$('share').checked)return
 const token=++intake,text=box.value
 pendingAI?.abort();pendingAI=null
 $('share').checked=false;$('ai').disabled=true
 verified=null;$('preview').replaceChildren();$('apply').hidden=true
 stop();$('status').textContent=''
 let rows
 try{rows=Terms.read(text)}catch{
  $('notice').textContent=t('Use all five sample lines. Change only the numbers. Nothing was sent.','Beshta namunani kiriting. Faqat raqamlarni o‘zgartiring. Hech narsa yuborilmadi.');return
 }
 let mode='local'
 if(useAI){
  $('notice').textContent=t('Checking five contracts…','Beshta shartnoma tekshirilmoqda…')
  $('ai').disabled=true
  const ctrl=new AbortController()
  pendingAI=ctrl
  const timeout=setTimeout(()=>ctrl.abort(),8000)
  try{
   const reply=await fetch('/api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:ctrl.signal,redirect:'error'})
   if(!reply.ok)throw Error()
   const extracted=(await reply.json()).rows
   if(JSON.stringify(extracted)!==JSON.stringify(rows))throw Error()
   rows=extracted;mode='ai'
  }catch{mode='fallback'}
  finally{clearTimeout(timeout);if(token===intake){pendingAI=null;$('share').checked=false}}
 }
 if(token!==intake)return
 verified=rows;sourceMode=mode;review()
}
$('local').onclick=()=>inspect(false)
$('ai').onclick=()=>inspect(true)
$('apply').onclick=()=>{
 if(!verified)return
 cfg=structuredClone(original);chosen=-1
 verified.forEach(([sla,fee,credit],i)=>{
  const p=cfg.services[i]
  Object.assign(p,{sla,credit})
  if(fee!==p.units*p.rate)Object.assign(p,{bundle:true,units:1,rate:fee})
 })
 labels();start(false)
}
function presentDraft(r){
 const area=$('results'),metrics=area.querySelector('.metrics')
 const more=document.createElement('details')
 more.innerHTML='<summary>'+t('See costs, exposure & evidence','Xarajatlar, xavf va dalillar')+'</summary>'
 while(metrics.nextSibling)more.append(metrics.nextSibling)
 area.append(more)
 const draft=document.createElement('article')
 draft.className='glass'
 const target=Math.min(cfg.target,r.offer)
 const clause=target?t(
 'MiraPay proposes '+pct(target)+' checkout availability per 30 days for the bank. Count each unavailable second once. Allowance: '+minutes(allowance(target))+'. Monthly fee: '+money(cfg.price)+'. Below target, credit '+pct(cfg.penalty)+' of the fee once per period. Agree on monitoring, exceptions and claims before signing.',
 'MiraPay bankka har 30 kunda '+pct(target)+' uzluksiz to‘lov xizmatini taklif qiladi. Har bir uzilish soniyasi bir marta hisoblanadi. Chegara: '+minutes(allowance(target))+'. Oylik narx: '+money(cfg.price)+'. Talab bajarilmasa, davr uchun bir marta '+pct(cfg.penalty)+' qoplanadi. Imzodan oldin o‘lchov, istisno va da’vo tartibini kelishing.'
 ):t('Withhold the offer. No positive target fits.','Taklif bermang. Mos ijobiy ko‘rsatkich yo‘q.')
 const action=cfg.target>target?t('Renegotiate or test faster recovery.','Qayta kelishing yoki tezroq tiklanishni sinang.'):t('Test recovery before signing.','Imzolashdan oldin tiklanishni sinang.')
 const cost=t('Uncovered per month','Oylik qoplanmagan summa')+' · '+money(base.mean)+' → '+money(r.mean)
 const sameTime=cfg.services.some((p,i)=>p.sla!==original.services[i].sla)&&r.rows.every((x,i)=>x.down===base.rows[i].down)
 const note=sameTime?t('Downtime stayed the same. Supplier terms affect credits.','Uzilish vaqti o‘zgarmadi. Provayder shartlari qoplamaga ta’sir qiladi.'):''
 const pricing=cfg.price<r.minPrice?t('Review the fee. Before credits, the margin needs at least ','Narxni ko‘rib chiqing. Qoplamadan oldin marja uchun kamida ')+money(r.minPrice)+t(' per month.',' oylik haq kerak.'):''
 const warning=t('Draft only. No uptime guarantee. Engineering and legal review required.','Faqat loyiha. Kafolat emas. Muhandis va yurist tekshiruvi zarur.')
 draft.innerHTML='<small>02 · '+t('Proposed SLA','SLA loyihasi')+'</small><h3>'+action+'</h3><p><b>'+cost+'</b> '+note+' '+pricing+'</p><p>'+clause+'</p><p>'+warning+'</p><button id="exportDraft">'+t('Download draft','Loyihani yuklash')+'</button> <button id="editDeal">'+t('Change assumptions','Farazlarni o‘zgartirish')+'</button>'
 area.insertBefore(draft,more)
 const explainResults=document.createElement('button')
 explainResults.type='button'
 explainResults.dataset.tour='results'
 explainResults.textContent=t('Explain these results','Natijalar bilan tanishish')+' →'
 area.insertBefore(explainResults,metrics)
 const proof=document.createElement('p')
 proof.textContent=$('status').textContent
 draft.append(proof)
 const offer=more.querySelector('#testOffer')
 if(offer)draft.append(offer)
 $('exportDraft').hidden=!target
 $('exportDraft').onclick=()=>download('MiraPay-SLA',warning+'\n\n'+clause+'\n\n'+action+' '+pricing+'\n'+cost+' '+note+'\n'+proof.textContent)
 $('editDeal').onclick=()=>{$('tune').open=true;$('tune').scrollIntoView()}
}
const frame=$('backup')
$('tools').ontoggle=()=>{
 if($('tools').open&&!frame.hasAttribute('src'))frame.src='planner.html?lang='+lang.value
}
window.addEventListener('message',e=>{
 if(e.source===frame.contentWindow&&Number.isFinite(e.data?.plannerHeight))frame.style.height=Math.min(24000,e.data.plannerHeight)+'px'
})
lang.addEventListener('change',()=>{
 frame.contentWindow?.postMessage({plannerLang:lang.value},'*')
 if(pendingAI)invalidate()
 try{
  const rows=Terms.read(box.value)
  box.value=rows.map((r,i)=>Terms.line(i,r,isUz())).join('\n')
 }catch{}
 $('share').checked=false;$('ai').disabled=true
 if(verified)review()
 else $('notice').textContent=''
})
sample(false)

if(location.hash==='#tools') $('tools').open=true

function resumeDashboard(){
 const q=new URLSearchParams(location.search)
 const scenario=['original','ai-drop','storm','regions'].indexOf(q.get('scenario'))
 const target=Number(q.get('target'))
 const value=Number(q.get('seed'))
 if(scenario<0||!q.has('seed')||!Number.isInteger(value)||value<0||value>4294967295||target<98||target>100||!Number.isFinite(target))return
 sample(scenario===1||scenario===2)
 $('presets').querySelector('[data-case="'+scenario+'"]').click()
 cfg.target=target
 labels()
 $('seed').value=value
 start(true)
}
resumeDashboard()
