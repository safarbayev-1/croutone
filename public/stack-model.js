const StackModel = (() => {
 const month = 2592000, years = 1000, trials = years*12
 const original = {
  jitter:40, impact:10, fx:50, tariff:0, target:99.9, price:5000, penalty:20, margin:20, regionChance:4, regionMinutes:120,
  services:[
   {sla:99.8,chance:20,minutes:100,units:500,rate:3,credit:10,shared:false},
   {sla:99.95,chance:12,minutes:35,units:500,rate:1.2,credit:15,shared:true},
   {sla:99.99,chance:8,minutes:25,units:1000,rate:0.5,credit:10,shared:true},
   {sla:99.99,chance:6,minutes:15,units:100,rate:4,credit:10,shared:false},
   {sla:99.97,chance:10,minutes:20,units:10,rate:50,credit:15,shared:false}
  ]
 }
 for(const p of original.services)Object.assign(p,{extraUnits:0,extraRate:0,standby:false,switchTime:5,standbyFee:0})
 function fee(p,i,tariff){
  return (p.rate*p.units+p.extraUnits*p.extraRate)*(i===1?1+tariff/100:1)+(p.standby?p.standbyFee:0)
 }
 // Beta(1,1) prior. Integer beta quantiles via the binomial tail identity.
 function forecast(bits){
  if(!/^[01]{12}$/.test(bits))throw Error('Expected twelve binary observations')
  const samples=Array.from(bits,Number)
  const estimate=history=>(1+history.reduce((a,b)=>a+b,0))/(history.length+2)
  const hits=samples.reduce((a,b)=>a+b,0)
  function quantile(q){
   let left=0,right=1
   for(let iter=0;iter<50;iter++){
    const x=(left+right)/2
    let cdf=0,comb=1
    for(let k=0;k<=13;k++){
     if(k>hits)cdf+=comb*x**k*(1-x)**(13-k)
     comb*= (13-k)/(k+1)
    }
    if(cdf<q)left=x
    else right=x
   }
   return (left+right)/2
  }
  let brier=0,naive=0
  for(let m=6;m<12;m++){
   brier+=(estimate(samples.slice(0,m))-samples[m])**2
   naive+=(samples[m-1]-samples[m])**2
  }
  return {hits,prob:estimate(samples),lo:quantile(.05),hi:quantile(.95),brier:brier/6,naive:naive/6}
 }
 const allowance = sla => month*(100000-Math.round(sla*1000))/100000
 function union(intervals){
  let end=0,seconds=0
  for(const [a,b] of intervals.sort((x,y)=>x[0]-y[0])){
   seconds+=Math.max(0,b-Math.max(a,end))
   end=Math.max(end,b)
  }
  return seconds
 }
 const data=typeof module==='undefined'?observations:require('./observations')
 const reports=Array.from({length:12},()=>[])
 for(const row of Object.values(data.reports)){
  const [,m,d]=row.day.split('-').map(Number)
  reports[m-1].push({start:(d-1)*86400,minutes:row.minutes})
 }
 // Mulberry32. All settings consume the same draws, including disabled hazards.
 function generator(seed){
  return ()=>{
   seed=(seed+0x6D2B79F5)>>>0
   let z=Math.imul(seed^(seed>>>15),1|seed)
   z^=z+Math.imul(z^(z>>>7),61|z)
   return ((z^(z>>>14))>>>0)/4294967296
  }
 }
 function simulate(cfg,seed=20261220){
  const random=generator(seed)
  function event(chance,minutes){
   const occurs=random()*100<chance
   const scale=1+(2*random()-1)*cfg.jitter/100
   const length=Math.min(month,Math.floor(minutes*60*scale+.5))
   const start=Math.floor(random()*(month-length+1))
   return occurs && length ? [start,start+length] : null
  }
  const all=cfg.services
  const fees=all.map((p,i)=>fee(p,i,cfg.tariff))
  const cost=fees.reduce((x,y)=>x+y,0)
  const sum=all.reduce((s,p)=>s+100000-Math.round(p.sla*1000),0)
  const floor=Math.max(0,100000-sum)/1000
  const rows=[],totals=all.map(()=>0),misses=all.map(()=>0),annual=[]
  let passed=0,loss=0,worst=0,sharedMonths=0,negative=0,billSum=0,historyMonths=0
  const rates=data.usdPerEur
  for(let y=0;y<years;y++){
   // One complete FX year preserves the sequence of changes within each year.
   const offset=Math.floor(random()*18)*12
   let balance=0,good=0
   for(let m=0;m<12;m++){
    const currency=1+cfg.fx/100*(rates[offset]/rates[offset+m+1]-1)
    const bill=cost*currency
    const sample=Math.floor(random()*12)
    const region=event(cfg.regionChance,cfg.regionMinutes)
    const spans=[]
    if(region && all.some(p=>p.shared))sharedMonths++
    if(cfg.impact && reports[sample].length)historyMonths++
    let credits=0
    all.forEach((p,i)=>{
     const single=event(p.chance,p.minutes)
     const events=[single,p.shared&&region].filter(Boolean)
     for(const report of reports[sample]){
      const length=i===4?0:Math.floor(report.minutes[i]*60*cfg.impact/100+.5)
      if(length)events.push([report.start,Math.min(month,report.start+length)])
     }
     // Standby shortens only isolated incidents for the buyer. Credits use raw supplier outages.
     if(single)spans.push(p.standby?[single[0],Math.min(single[1],single[0]+p.switchTime*60)]:single)
     spans.push(...events.slice(single?1:0))
     const outage=union(events)
     totals[i]+=outage
     if(outage>allowance(p.sla)){
      misses[i]++
      credits+=fees[i]*currency*p.credit/100
     }
    })
    const down=union(spans),ok=down<=allowance(cfg.target)
    const owed=ok?0:cfg.price*cfg.penalty/100
    const gap=Math.max(0,owed-credits)
    const net=cfg.price-bill-gap
    balance+=net;good+=Number(ok);billSum+=bill
    loss+=gap;worst=Math.max(worst,gap)
    rows.push({down,ok,owed,credits,gap,bill,net,sample:sample+1,fxYear:2008+offset/12})
   }
   passed+=good;negative+=Number(balance<0)
   annual.push({balance,good})
  }
  const sorted=rows.map(r=>r.down).sort((a,b)=>a-b)
  const p95=sorted[Math.ceil(.95*trials)-1]
  const offer=Math.min(Math.floor(Math.max(0,100000-sum)/10),Math.floor((month-p95)*10000/month))/100
  const passAtOffer=sorted.filter(d=>d<=allowance(offer)).length
  const meanBill=billSum/trials
  const minPrice=Math.ceil(meanBill*100/(100-cfg.margin)*100-1e-7)/100
  const balances=annual.map(a=>a.balance).sort((a,b)=>a-b)
  const quantiles=[.05,.5,.95].map(q=>balances[Math.ceil(q*years)-1])
  return {seed,cost,meanBill,annual,negative,quantiles,historyMonths,floor,passed,p95,offer,passAtOffer,minPrice,mean:loss/trials,worst,sharedMonths,totals,misses,rows}
 }
 return {forecast,fee,original,simulate,union,allowance,trials,years}
})()
if(typeof module!=='undefined')module.exports=StackModel
