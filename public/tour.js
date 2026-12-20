;(() => {
  if (window.croutoneGuide) return
  window.croutoneGuide = true
  const dashboard = [
    ['main h1','MiraPay relies on five suppliers. Can it meet the bank’s uptime target?','MiraPay beshta provayderga tayanadi. U bankning uzluksizlik talabini bajara oladimi?'],
    ['#choices button:first-child','Start with the original bank deal. This is the baseline for every comparison.','Avval bank bilan tuzilgan dastlabki bitimni ko‘ring. Boshqa variantlar shu bitim bilan solishtiriladi.'],
    ['#choices button:nth-child(2)','A lower AI guarantee can reduce compensation even if outages stay the same.','Uzilishlar o‘zgarmasa ham, AI provayderi kafolatni pasaytirsa, kamroq kompensatsiya to‘lashi mumkin.'],
    ['#choices button:nth-child(3)','Test longer outages, higher costs and a shared failure together.','Uzilishlar cho‘zilsa, xarajatlar oshsa va bir nechta xizmat birdan ishlamay qolsa, nima bo‘lishini ko‘ring.'],
    ['#choices button:nth-child(4)','See what changes if the database leaves the shared region.','Ma’lumotlar bazasi boshqa hududga ko‘chirilsa, natija qanday o‘zgarishini ko‘ring.'],
    ['main label','Set the bank’s target here. At 99.9%, a 30-day month allows 43 minutes and 12 seconds of downtime.','Bank talabini shu yerda belgilang. 99,9% bo‘lsa, 30 kunda jami 43 daqiqa 12 soniyagacha uzilishga yo‘l qo‘yiladi.'],
    ['main [aria-live] > :first-child','How many of the 12,000 simulated months met the target?','Sinovdagi 12 000 oyning nechtasida bank talabi bajarilganini ko‘ring.'],
    ['main [aria-live] > :nth-child(2)','This is a proposed uptime target for negotiation, not a guarantee.','Bu bank bilan muhokama qilish uchun taklif. Haqiqiy uzluksizlik kafolatlanmaydi.'],
    ['main [aria-live] > :nth-child(3)','This is what MiraPay covers each month on average after supplier credits.','Provayderlar kompensatsiyasidan so‘ng o‘rtacha har oy MiraPay zimmasida shuncha xarajat qoladi.'],
    ['#charts > :first-child','Compare the first 60 months of downtime with the bank’s limit.','Dastlabki 60 oydagi uzilishlarni bank belgilagan chegara bilan solishtiring.'],
    ['#charts > :last-child','Each supplier has its own uptime commitment. All five services must work for checkout.','Har bir provayderning o‘z kafolati bor. To‘lov o‘tishi uchun beshala xizmat ham ishlashi kerak.'],
    ['main > div:first-child button','Run again to sample new events with the same settings.','Sozlamalarni saqlagan holda boshqa tasodifiy hodisalar bilan sinovni takrorlang.'],
    ['main > p:last-child','Keep this seed to repeat the same sequence of events.','Aynan shu hodisalarni qayta sinash uchun sinov raqamini saqlab qo‘ying.'],
    ['main section','Review the advice. The yellow link takes your scenario, target and seed into the lab.','Tavsiyani o‘qing. Sariq havola tanlangan vaziyat, bank talabi va sinov raqamini laboratoriyaga olib o‘tadi.']
  ]
  const results = [
    ['.metrics > :first-child','The share of simulated months that met the bank target.','Bank talabi bajarilgan oylar ulushi.'],
    ['.metrics > :nth-child(2)','The model’s suggested upper limit for the uptime you offer.','Model hisobiga ko‘ra, bankka taklif qilish mumkin bo‘lgan eng yuqori uzluksizlik darajasi.'],
    ['.metrics > :nth-child(3)','Average monthly credit left for MiraPay to cover.','MiraPay o‘z hisobidan qoplaydigan o‘rtacha oylik summa.'],
    ['#results article h3','Read the recommended next step before changing the deal.','Bitimni o‘zgartirishdan oldin tavsiyani o‘qing.'],
    ['#results article p:nth-of-type(2)','Review the proposed target, price and compensation with an engineer and a lawyer.','Taklif etilgan uzluksizlik darajasi, narx va kompensatsiyani muhandis va yurist bilan ko‘rib chiqing.'],
    ['#exportDraft','Download a draft to discuss with the bank.','Bank bilan muhokama qilish uchun loyiha matnini yuklab oling.'],
    ['#editDeal','Go back to the assumptions and test a different deal.','Hisoblash shartlarini o‘zgartirib, boshqa variantni sinang.'],
    ['#testOffer','Test the suggested target with the same events.','Taklif etilgan ko‘rsatkichni ayni hodisalar bilan sinang.'],
    ['#results > details > summary','Open this breakdown for pricing, comparisons and a CSV of the simulated months.','Narx hisobi va taqqoslashni ko‘rish hamda oylik natijalarni CSV shaklida yuklab olish uchun bo‘limni oching.']
  ]
  const lab = [
    ['main h1','Test a fictional payment service before promising uptime to a bank.','Bankka kafolat berishdan oldin misol tariqasida olingan to‘lov xizmatini sinab ko‘ring.'],
    ['#original','Load the original five sample agreements.','Beshta shartnomaning dastlabki namunalarini oching.'],
    ['#lower','Compare a weaker AI commitment of 99.5% with the original 99.8%.','AI provayderining kafolati 99,8% dan 99,5% ga tushsa, nima o‘zgarishini tekshiring.'],
    ['#save','Save the sample text for later.','Namuna matnini keyin ishlatish uchun saqlang.'],
    ['#contracts','Use only these five fictional lines. Edit uptime, monthly fees and compensation.','Faqat shu besh qatorli namunadan foydalaning. Uzluksizlik foizi, oylik haq va kompensatsiyani o‘zgartiring.'],
    ['#local','Read the sample on this device without sending it anywhere.','Namunani hech qayerga yubormasdan shu qurilmada tahlil qiling.'],
    ['label:has(#share)','Optional. Allow Google to receive the sample only if you want Gemini to read it.','Gemini yordamidan foydalanmoqchi bo‘lsangiz, namunani Google xizmatiga yuborishga ruxsat bering.'],
    ['#ai','Click to send the sample. Local rules take over if Gemini fails or the numbers differ.','Tugmani bossangiz, namuna yuboriladi. Gemini ishlamasa yoki raqamlar mos kelmasa, tahlil qurilmada bajariladi.'],
    ['#preview table','Check each extracted value against the sample.','Jadvaldagi har bir qiymatni namuna bilan solishtiring.'],
    ['#apply','Confirm to reset the bank example and run with the reviewed terms.','Tasdiqlasangiz, bank misoli dastlabki holatiga qaytadi va sinov tekshirilgan shartlar bilan boshlanadi.'],
    ['#forecastSection > summary','Estimate next month’s incident risk from a short history.','O‘tgan oylardagi ma’lumotlar asosida kelasi oyda uzilish yuz berish ehtimolini baholang.'],
    ['#forecasts .presets','Switch between fictional records and public reports. Reports do not measure MiraPay downtime.','Misoldagi ma’lumotlar yoki ochiq hisobotlarni tanlang. Hisobotlar MiraPay xizmatidagi uzilishlarni ko‘rsatmaydi.'],
    ['#forecastRows .frow','Mark the months with incidents to see how the estimate changes.','Uzilish bo‘lgan oylarni belgilang va taxmin qanday o‘zgarishini ko‘ring.'],
    ['#useForecast','Use the five estimated probabilities in a new run.','Hisoblangan beshta ehtimol bilan yangi sinovni boshlang.'],
    ['#tune > summary','Open the full set of simulation controls here.','Sinovning barcha sozlamalarini shu yerdan oching.'],
    ['#presets','Choose a starting scenario before editing individual suppliers.','Alohida provayderlarni sozlashdan oldin boshlang‘ich vaziyatni tanlang.'],
    ['#drivers > summary','Vary outage duration, currency exposure and the impact of reported incidents.','Uzilish davomiyligi, valyuta kursi va hisobotlardagi hodisalar ta’sirini o‘zgartiring.'],
    ['#shocks','Try a database price increase or discount.','Ma’lumotlar bazasi narxi oshsa yoki arzonlashsa, xarajat qanday o‘zgarishini ko‘ring.'],
    ['#sources > summary','Check the dates, sources and limits of the historical data.','Tarixiy ma’lumotlarning sanasi, manbalari va cheklovlarini tekshiring.'],
    ...['AI API','Database','Hosting','Sign-in','Payments'].map((name,i)=>['#services > details:nth-child('+(i+1)+') > summary',name+': adjust fees, outage risk, credits and backup recovery.', ['AI xizmati','Ma’lumotlar bazasi','Hosting','Tizimga kirish','To‘lovlar'][i]+' uchun narx, uzilish ehtimoli, kompensatsiya va zaxiraga o‘tish vaqtini sozlang.']),
    ['#deal > summary','Set the bank’s price, uptime target, credit and shared outage assumptions.','Bank uchun narx, uzluksizlik talabi, kompensatsiya va umumiy uzilish shartlarini belgilang.'],
    ['#run','Compare both deals over 12,000 months each. After a run, choose Explain these results.','Har ikkala bitimni 12 000 oy davomida solishtiring. So‘ng «Natijalar bilan tanishish» tugmasini bosing.'],
    ['#seed','This number identifies the random sequence. Try 20261220.','Bu raqam tasodifiy hodisalar ketma-ketligini belgilaydi. 20261220 ni kiriting.'],
    ['#now','Replay the same events to isolate the effect of your edits.','O‘zgarishlar ta’sirini alohida ko‘rish uchun ayni hodisalarni qayta sinang.'],
    ...results,
    ['#tools > summary','Compare backup options and check sample clauses separately.','Zaxira variantlarini solishtiring va shartnoma namunalarini alohida tekshiring.'],
    ['#method > summary','Check the assumptions and limitations before relying on a result.','Natijadan foydalanishdan oldin hisob qanday bajarilgani va uning cheklovlarini ko‘rib chiqing.']
  ]
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-tour]')
    if (!trigger) return
    const uz = document.documentElement.lang === 'uz'
    const entries = {lab, dashboard, results}[trigger.dataset.tour]
    const steps = entries.map(([selector,en,u])=>[document.querySelector(selector),uz?u:en])
      .filter(([el])=>el && !el.hidden)
    if (!steps.length) return
    const originalY = scrollY
    const opened = new Set()
    const dialog = document.createElement('dialog')
    dialog.setAttribute('aria-label',uz?'Yo‘riqnoma':'Guided tour')
    dialog.style.cssText='position:fixed;inset:0;margin:0;padding:0;border:0;background:transparent;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden'
    const root=document.createElement('div')
    dialog.append(root)
    const shadow=root.attachShadow({mode:'open'})
    shadow.innerHTML=`
      <style>
      *{box-sizing:border-box}
      aside,section{position:fixed}
      aside{border-radius:12px;border:3px solid #ffda22;box-shadow:0 0 0 100vmax #08111dbf,0 0 22px #ffda2288;pointer-events:none}
      section{width:min(350px,calc(100vw - 24px));max-height:48dvh;overflow:auto;border-radius:18px;padding:17px;background:#fffbee;color:#202b31;font:15px/1.42 "Segoe UI",Arial,sans-serif;box-shadow:0 12px 36px #0004}
      header,footer{display:flex;align-items:center;gap:8px;justify-content:space-between}
      header{font-size:13px;font-weight:700}
      p{margin:9px 0 17px}
      button{border:0;border-radius:20px;background:#ffda22;color:#152029;padding:10px 16px;font:600 14px "Segoe UI",Arial;cursor:pointer}
      button:first-child{background:#eeeadd}
      header button{background:none;padding:6px;text-decoration:underline}
      button:disabled{opacity:.45;cursor:default}
      button:focus-visible{outline:3px solid #18665f}
      @media (prefers-reduced-motion:no-preference) {
        section{animation:float 4s ease-in-out infinite}
        section:hover{animation-play-state:paused}
        button{transition:background-color .18s, transform .18s}
        button:active{transform:scale(.96)}
        @keyframes float{50%{translate:0 -3px}}
      }
      </style>
      <aside></aside><section><header><span></span><button></button></header>
      <p aria-live="polite" aria-atomic="true"></p><footer><button></button><button autofocus></button></footer></section>`
    const [skip,back,next]=shadow.querySelectorAll('button')
    const ring=shadow.querySelector('aside'), panel=shadow.querySelector('section')
    skip.textContent=uz?'O‘tkazib yuborish':'Skip'
    back.textContent=uz?'Orqaga':'Back'
    let i=0
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0, current
    function paint(coords){
      current=coords
      const [left,top,width,height,x,y]=coords
      ring.style.transform='translate3d('+left+'px,'+top+'px,0)'
      ring.style.width=width+'px'
      ring.style.height=height+'px'
      panel.style.transform='translate3d('+x+'px,'+y+'px,0)'
    }
    ring.style.inset=panel.style.inset='0 auto auto 0'
    function position(r){
      const w=panel.offsetWidth,h=panel.offsetHeight
      const clamp=(x,max)=>Math.min(Math.max(12,x),max-12)
      const cx=r.left+r.width/2,cy=r.top+r.height/2
      let x=clamp(cx-w/2,innerWidth-w)
      let y=r.bottom+18
      if (y+h>innerHeight-12){
        if(r.top>=h+30)y=r.top-h-18
        else if(innerWidth-r.right>w+30){x=r.right+18;y=clamp(cy-h/2,innerHeight-h)}
        else if(r.left>w+30){x=r.left-w-18;y=clamp(cy-h/2,innerHeight-h)}
        else y=innerHeight-h-12
      }
      return [r.left-5,r.top-5,r.width+10,r.height+10,x,y]
    }
    function place(){
      if(frame || !dialog.open)return
      const el=steps[i][0]
      if(!el.isConnected)return dialog.close()
      paint(position(el.getBoundingClientRect()))
    }
    function show(){
      cancelAnimationFrame(frame)
      frame=0
      const [el,msg]=steps[i]
      for(let ancestor=el.parentElement;ancestor;ancestor=ancestor.parentElement){
        if(ancestor.tagName==='DETAILS'&&!ancestor.open&&ancestor.querySelector('summary')!==el){
          ancestor.open=true
          opened.add(ancestor)
        }
      }
      shadow.querySelector('span').textContent=(i+1)+' / '+steps.length
      shadow.querySelector('p').textContent=msg
      back.disabled=i===0
      next.textContent=i===steps.length-1?(uz?'Yakunlash':'Finish'):(uz?'Keyingi →':'Next →')
      const r=el.getBoundingClientRect()
      const room=innerHeight-panel.offsetHeight-44
      const top=Math.max(12,Math.min((innerHeight-r.height)/2,room-r.height))
      const startY=scrollY
      const maxY=Math.max(0,document.documentElement.scrollHeight-innerHeight)
      const endY=Math.min(maxY,Math.max(0,startY+r.top-top))
      const delta=endY-startY
      const dest=position({left:r.left,right:r.right,top:r.top-delta,bottom:r.bottom-delta,width:r.width,height:r.height})
      const from=current || dest
      const duration=Math.min(570,360+Math.abs(delta)*0.12)
      const start=performance.now()
      const text=shadow.querySelector('p')
      text.getAnimations().forEach(a=>a.cancel())
      if(!reduced.matches){
        text.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],
          {duration:220,delay:90,fill:'backwards',easing:'ease-out'})
      }
      // Move the page, spotlight and tip on one clock. A quick second click
      // starts from the visible position, even halfway through a move.
      function tick(now){
        if(!dialog.open)return
        const t=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/duration))
        const k=t*t*t*(10+t*(-15+6*t))
        if(delta)window.scrollTo({top:startY+delta*k,behavior:'instant'})
        paint(from.map((v,j)=>v+(dest[j]-v)*k))
        if(t<1)frame=requestAnimationFrame(tick)
        else{frame=0;place()}
      }
      if(!current&&!reduced.matches)panel.animate([{opacity:0,scale:'.96'},{opacity:1,scale:'1'}],{duration:250,easing:'ease-out'})
      tick(start)
      next.focus({preventScroll:true})
    }
    function advance(){if(i+1===steps.length)dialog.close();else{i++;show()}}
    function previous(){if(i>0){i--;show()}}
    next.onclick=advance
    back.onclick=previous
    skip.onclick=()=>dialog.close()
    dialog.onkeydown=e=>{
      if(e.key==='ArrowRight')advance()
      if(e.key==='ArrowLeft')previous()
      if(['PageDown','PageUp','Home','End','ArrowDown','ArrowUp'].includes(e.key))e.preventDefault()
    }
    dialog.onwheel=e=>{if(!e.composedPath().includes(panel))e.preventDefault()}
    dialog.style.overscrollBehavior='contain'
    const observer=new ResizeObserver(place)
    observer.observe(panel)
    dialog.onclose=()=>{
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize',show)
      window.removeEventListener('scroll',place)
      opened.forEach(d=>d.open=false)
      dialog.remove()
      trigger.focus({preventScroll:true})
      window.scrollTo({top:originalY,behavior:'instant'})
    }
    document.body.append(dialog)
    dialog.showModal()
    window.addEventListener('resize',show)
    window.addEventListener('scroll',place,{passive:true})
    show()
  })
})()
