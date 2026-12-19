const options = [
  ['Standalone backup',4600,0,184,false],
  ['Shared standby',2400,3200,90,true],
  ['Dedicated replica',4250,9000,120,false],
  ['Hot mirror',6200,0,30,false]
]
// Name, stored GiB, monthly reads in GiB, budget, SLA, seconds used, outage minutes, shared failure.
const workloads=[
 ['01 · Long retention',1024,10,20,99.9,0,90,false],
 ['02 · Weekly checks',4096,3000,80,99.9,0,90,false],
 ['03 · Full restore drill',8192,8192,180,99.9,0,120,false],
 ['04 · Shared identity failure',10240,100,120,99.9,0,120,true],
 ['05 · Last minutes of SLA',20480,500,500,99.99,60,60,true]
]
// USD per GiB-hour, per 1k A, per 1k B, per retrieved GiB, shared identity
const rates=[
 ['Standard',.000027397,.005,.0004,0,false],
 ['Nearline',.000013699,.01,.001,.01,false],
 ['Coldline',.000005479,.02,.01,.02,true]
]
function candidates(preset){
 if(!preset)return options
 const [,capacity,reads]=workloads[preset-1]
 return rates.map(([name,hour,a,b,retrieve,shared])=>{
   // A 30-day month has 720 hours. A and B operations are priced per thousand.
   const cost=capacity*720*hour+10*a+100*b+reads*retrieve
   return [name,Math.round(cost*100)/100,0,300,shared]
 })
}
function calculate({budget,sla,used,outage,shared,preset=0}) {
  if(!Number.isInteger(preset)||preset<0||preset>workloads.length)throw Error("Invalid preset")
  if (![budget,sla,used,outage].every(Number.isFinite) || budget<0 || sla<=0 || sla>100 || used<0 || outage<=0 || typeof shared!=='boolean' ||
      budget>1e9 || used>2592000 || outage>43200)
    throw Error('Check the scenario values.')
  // Round before comparing so an exact budget of seconds stays usable.
  const round=n=>Math.round(n*1e9)/1e9
  const allowance=round(2592000*(1-sla/100))
  const remaining=round(allowance-used)
  const rows=candidates(preset).map(([name,monthly,upfront,recovery,dependent])=>{
    // If both paths need the failed service, switching cannot shorten the outage.
    const blocked=shared && dependent
    const downtime=round(blocked?outage*60:Math.min(recovery,outage*60))
    const reasons=[]
    if(monthly>budget) reasons.push('Over monthly budget')
    if(remaining<=0) reasons.push('Allowance exhausted')
    else if(downtime>remaining) reasons.push('Exceeds remaining time')
    return {name,monthly,upfront,recovery,dependent,blocked,downtime,annual:Math.round((12*monthly+upfront)*100)/100,reasons}
  }).sort((a,b)=>Number(!!a.reasons.length)-Number(!!b.reasons.length)||a.annual-b.annual)
  const winner=rows.find(r=>!r.reasons.length)
  return {allowance,remaining,rows,recommendation:winner?.name??null,margin:winner?round(remaining-winner.downtime):null}
}
if(typeof module!=='undefined') module.exports=calculate



function approvedExplanations(input,result){
 if(input.preset)return []
 const isUz=input.language==='uz'
 const left=Math.max(0,result.remaining)
 const best=result.recommendation?result.rows[0]:null
 const names=['Mustaqil zaxira','Umumiy zaxira tizimi','Ajratilgan nusxa','Doimiy sinxron nusxa']
 if(!best)return isUz?[
  'Mos variant yo‘q. Oylik byudjet $'+input.budget+', qolgan vaqt '+left+' s.',
  'Qolgan '+left+' s va $'+input.budget+' oylik byudjetga mos variant yo‘q.'
 ]:[
  'No match in this simulation. The monthly budget is $'+input.budget+' and '+left+' s remain.',
  'With '+left+' s left and $'+input.budget+' per month, no modeled option fits both limits.'
 ]
 const name=isUz?names[options.findIndex(row=>row[0]===best.name)]:best.name
 const cost=isUz?name+' — faraziy oylik xarajat $'+best.monthly+'.':name+' costs $'+best.monthly+' per month in this example.'
 const time=isUz?'Modeldagi uzilish '+best.downtime+' s, qoladigan vaqt '+result.margin+' s.':'Modeled downtime is '+best.downtime+' s, leaving '+result.margin+' s.'
 return [cost+' '+time,time+' '+cost]
}
if(typeof module!=='undefined')module.exports.approvedExplanations=approvedExplanations
