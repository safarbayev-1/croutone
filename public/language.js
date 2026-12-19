const language=document.getElementById('language')
language.value=new URLSearchParams(location.search).get('lang')==='uz'?'uz':'en'
const uz=()=>language.value==='uz'
const words=new Map(`Local demo|Mahalliy demo
Backup planner|Zaxiralash rejasi
Find the lowest first-year cost within a bank’s monthly budget and downtime allowance.|Bankning oylik byudjeti va ruxsat etilgan uzilish vaqtiga mos eng arzon birinchi yil variantini toping.
Jury scenario|Hakamlar uchun ssenariy
Original pitch · hypothetical|Dastlabki misol · faraziy
Published rates & workload assumptions|E’lon qilingan tariflar va yuklama farazlari
Google Cloud Storage pricing ↗|Google Cloud Storage tariflari ↗
Client scenario|Mijoz ssenariysi
↺ Reset example|↺ Misolni tiklash
Monthly budget|Oylik byudjet
Uptime SLA|Uzluksiz ishlash SLA
Downtime already used|Sarflangan uzilish vaqti
Outage length|Uzilish davomiyligi
Shared dependency affected|Umumiy xizmat ishdan chiqdi
sec|soniya
min|daqiqa
30-day allowance|30 kunlik limit
Remaining now|Hozir qolgan vaqt
After outage|Uzilishdan so‘ng
Explain with Gemini|Gemini orqali izohlash
Monthly|Oyiga
Upfront|Boshlang‘ich
Est. down|Taxminiy uzilish
Year 1|1-yil
Backup agreement review|Zaxiralash shartnomasi tahlili
Professional legal review required|Malakali yurist tekshiruvi zarur
Paste agreement text for local review|Mahalliy tahlil uchun shartnoma matnini kiriting
Clear pasted text|Matnni tozalash
Optional Gemini review · disabled by default|Gemini tahlili · odatda o‘chiq
I authorize sharing this text and scenario with Google.|Matn va ssenariyni Google bilan ulashishga ruxsat beraman.
Send document to Gemini|Hujjatni Gemini’ga yuborish
Sample document|Hujjat namunasi
Draft service agreement|Xizmat shartnomasi loyihasi
Revised service agreement|Tahrirlangan shartnoma
↺ Restore sample|↺ Namunani tiklash
Model assumptions|Model farazlari
Standalone backup|Mustaqil zaxira
Shared standby|Umumiy zaxira tizimi
Dedicated replica|Ajratilgan nusxa
Hot mirror|Doimiy sinxron nusxa
Over monthly budget|Oylik byudjetdan oshadi
Allowance exhausted|Limit tugagan
Exceeds remaining time|Qolgan vaqtdan oshadi
Local · Rule-based explanation|Mahalliy · Qoidalar asosidagi izoh
Local · Rule-based explanation · Waiting for Gemini…|Mahalliy · Qoidalar asosidagi izoh · Gemini kutilmoqda…
Gemini · AI explanation|Gemini · Sun’iy intellekt izohi
Gemini rate limited|Gemini so‘rovlar chegarasiga yetildi
Gemini timed out|Gemini javobini kutish vaqti tugadi
Gemini unavailable|Gemini ishlamayapti
Incomplete scenario|Ssenariy to‘liq emas
Check inputs|Qiymatlarni tekshiring
Correct the highlighted values to compare backups.|Taqqoslash uchun belgilangan qiymatlarni tuzating.
Modeled storage class|Modeldagi saqlash sinfi
Recommended backup|Tavsiya etilgan zaxira
No eligible backup|Mos zaxira yo‘q
No match|Mos variant yo‘q
Modeled storage-only cost / month|Faqat saqlash xarajati · oyiga (model)
Modeled storage-only cost / year|Faqat saqlash xarajati · yiliga (model)
Monthly cost|Oylik xarajat
First-year cost|Birinchi yil xarajati
Assumed recovery|Faraziy tiklanish vaqti
Est. downtime|Taxminiy uzilish
Storage class|Saqlash sinfi
Backup|Zaxira
Assumed identity|Kirish tizimi (faraz)
Dependency|Bog‘liqlik
Recovery|Tiklanish
Model result|Model natijasi
Decision|Qaror
Storage-only estimates|Faqat saqlash xarajatlari hisobi
Hypothetical backups|Faraziy zaxira variantlari
Shared|Umumiy
Independent|Mustaqil
Excluded|Kiritilmagan
Model pick|Model tanlovi
Best fit|Eng mos
Within model limits|Model chegarasida
Eligible|Mos
Privacy & retention|Maxfiylik va saqlash
SLA terms|SLA shartlari
Offer price|Taklif narxi
Operating agreement|Ish tartibi bo‘yicha kelishuv
No source supplied|Manba topilmadi
Request this clause before assessing it.|Baholashdan avval ushbu bandni so‘rang.
Showing synthetic sample|Sun’iy namuna ko‘rsatilmoqda
Enter a valid scenario to review the agreement.|Shartnomani tekshirish uchun ssenariyni to‘g‘ri kiriting.
Offline mode. Document sharing is disabled.|Mahalliy rejim. Hujjat yuborish o‘chirilgan.
Requires authorization and 1–20,000 characters.|Ruxsat va 1–20 000 belgidan iborat matn zarur.
Requesting review…|Tahlil kutilmoqda…
Gemini unavailable. Local findings remain below.|Gemini ishlamayapti. Mahalliy tahlil quyida.
01 · Long retention|01 · Uzoq muddat saqlash
02 · Weekly checks|02 · Haftalik tekshiruvlar
03 · Full restore drill|03 · To‘liq tiklash mashqi
04 · Shared identity failure|04 · Umumiy kirish tizimi nosozligi
05 · Last minutes of SLA|05 · SLA limitining oxirgi daqiqalari`.split('\n').map(x=>x.split('|')))
function tr(text){return uz()?words.get(text)||text:text}
const longCopy=[
 ['· Iowa','· Ayova (us-central1) · 2026-yil 19-dekabrda (UTC) tekshirilgan. Bitta mintaqa, tekis nomlar maydoni, USD tariflari.'],
 ['Monthly estimate','Oylik hisob = saqlangan GiB × 720 soat × soatlik tarif + 10 × A tarifi + 100 × B tarifi + o‘qilgan GiB × o‘qish tarifi. Har 30 kunda 10 000 ta A va 100 000 ta B amali, o‘zgarmas hajm va bir mintaqada o‘qish faraz qilingan. Oy summasi sentgacha yaxlitlanib, yil uchun 12 ga ko‘paytiriladi. Kreditlar, erta o‘chirish, nusxalash, internet trafiki, soliqlar va chegirmalar hisobga olinmagan. Har bir obyekt kamida 90 kun saqlanadi. Standard uchun eng kam muddat yo‘q, Nearline uchun 30, Coldline uchun 90 kun.'],
 ['Assumed architecture','Faraziy tuzilma — tayyor hisoblash resurslari va kichik tiklash nuqtasi. Mashq uchun katta hajmda o‘qish zaxiraga o‘tishdan alohida. Uchala variantda ham 300 soniyalik tiklanish tekshirilmagan faraz. Faqat Coldline loyihasida asosiy tizim bilan kirish xizmati umumiy. Bu loyiha tanlovi, sinf xususiyati emas. Mustaqillik faqat alohida kirish tizimini bildiradi. Mintaqaning ishdan chiqishi, hisoblash, sozlash, xodimlar va tarmoq xarajatlari kiritilmagan. Boshlang‘ich $0 sozlash hisobga olinmaganini anglatadi. Bu tiklanish kafolati yoki to‘liq xizmat taklifi emas.'],
 ['Compare fictional','Faraziy shartnoma bandlarini joriy ssenariy bilan solishtiring. Namuna bandlarini tahrirlang yoki matn kiriting. Tekshiruv brauzerda bajariladi.'],
 ['Local review','Har mavzu uchun birinchi mos gap keltiriladi. O‘tkazib yuborilgan bandlarni to‘liq matndan tekshiring. Ilova matnni saqlamaydi va avtomatik yubormaydi. Brauzer kengaytmalari, nusxalash tarixi va qurilma sozlamalari ilova nazoratidan tashqarida.'],
 ['Sending shares','Yuborsangiz, butun matn va ssenariy server orqali Google’ga uzatiladi. Avval maxfiy va shaxsiy ma’lumotlarni olib tashlang. Faqat ulashishga ruxsat etilgan, tozalangan matndan foydalaning. Google’ning qayta ishlash va saqlash shartlari qo‘llanishi mumkin.'],
 ['Offline keyword','Kalit so‘z va raqamlar bo‘yicha mahalliy tekshiruv faqat shu to‘rt bandni qamraydi. Istisnolar, inkor va zid shartlar e’tibordan chetda qolishi mumkin. Yurisdiksiya, ma’lumot toifalari, haqiqiy tiklanish tezligi va tijoriy tasdiqlar noma’lum. Bu hujjat tayyorlashga yordam, yuridik maslahat emas.'],
 ['· A 30-day','· 30 kunlik uzilish limiti 2 592 000 × (1 − SLA / 100) soniyaga teng. Sarflangan vaqt ayriladi. Umumiy xizmat ishlamasa, unga bog‘liq zaxira butun uzilish davomida ishlamaydi. Aks holda tiklanish va uzilish vaqtining qisqasi olinadi. Ikkala chegaraga mos variantlar 12 oylik to‘lov va boshlang‘ich xarajat yig‘indisi bo‘yicha saralanadi. Kirish qiymatlari va tuzilmalar faraziy. Raqamlangan misollarda e’lon qilingan saqlash tariflari ishlatiladi. SLA kafolatlanmaydi. Infratuzilmaga ulanish yo‘q.']
]
const staticLabels=[]
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
while(walker.nextNode()){
 const node=walker.currentNode,en=node.data,key=en.trim()
 const translated=words.get(key)||longCopy.find(([start])=>key.startsWith(start))?.[1]
 if(translated)staticLabels.push([node,en,en.replace(key,translated)])
}
const placeholder=document.getElementById('documentText').placeholder
function translatePage(){
 document.documentElement.lang=language.value
 document.title='Croutone · '+tr('Backup planner')
 for(const [node,en,local] of staticLabels)node.data=uz()?local:en
 pasted.placeholder=uz()?'Oddiy matn kiriting. Namunaga qaytish uchun matnni tozalang.':placeholder
 workloads.forEach(([name],i)=>picker.options[i+1].text=tr(name))
 document.getElementById('home').href='index.html?lang='+language.value
 document.getElementById('home').ariaLabel=uz()?'Croutone bosh sahifasi':'Croutone home'
}
