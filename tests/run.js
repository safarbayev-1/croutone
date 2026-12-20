const assert=require('node:assert/strict')
const calculate=require('../public/model')
const {explain}=require('../lib/adapter')
const seed={budget:5000,sla:99.99,used:0,outage:60,shared:true}
const run=changes=>calculate({...seed,...changes})
const pitch=run()
assert.equal(pitch.allowance,259.2)
assert.equal(pitch.margin,75.2)
assert.equal(pitch.recommendation,'Standalone backup')
assert.equal(pitch.rows[0].annual,55200)
assert.equal(pitch.rows.find(r=>r.dependent).downtime,3600)
assert.deepEqual(pitch.rows.find(r=>r.name==='Hot mirror').reasons,['Over monthly budget'])
assert.equal(run({shared:false}).recommendation,'Shared standby')
assert.equal(run({used:259.2}).recommendation,null)
assert.equal(run({sla:100}).recommendation,null)
assert.equal(run({budget:4000}).recommendation,null)
assert.equal(run({budget:0}).recommendation,null)
assert.equal(run({outage:1}).rows[0].downtime,60)
assert.equal(run({used:75.2,budget:4600}).margin,0)
assert.throws(()=>run({used:-1}))
assert.throws(()=>run({sla:101}))
const goodText=calculate.approvedExplanations(seed,pitch)[0]
async function test(){
  const reply=await explain({...seed,client:'secret',recommendation:'fake'},async body=>{
    const prompt=body.contents[0].parts[0].text
    assert.ok(prompt.includes('"recommendation":"Standalone backup"'))
    assert.ok(!/secret|fake/.test(prompt))
    return {candidates:[{content:{parts:[{text:goodText}]}}]}
  })
  assert.equal(reply,goodText)
  await assert.rejects(explain(seed,async()=>({})))
  console.log('Scenario checks and mocked Gemini adapter passed')
}
test()


async function verifyExtensions(){
 const sample='Synthetic bank requires 99.99% uptime.'
 for(const language of ['en','uz']){
  let calls=0
  for(let preset=1;preset<=5;preset++)await assert.rejects(explain({...seed,preset,language},async()=>{calls++;return {}}))
  assert.equal(calls,0)
  const input={...seed,language,document:sample}
  const approved=calculate.approvedExplanations(input,pitch)
  const reply=text=>async body=>{
    const prompt=body.contents[0].parts[0].text
    assert.ok(!prompt.includes(sample))
    assert.ok(prompt.includes(language==='uz'?'Uzbek in Latin script':'English'))
    return {candidates:[{content:{parts:[{text}]}}]}
  }
  assert.equal(await explain(input,reply(approved[1])),approved[1])
  for(const bad of ['This option satisfies the required uptime constraint','SLA bajarilishi kafolatlanadi.',approved[0]+' SLA guaranteed.',approved[0].replace('184','12')])
    await assert.rejects(explain(input,reply(bad)))
 }
 const cases=[[20,false,'Coldline',5.44],[80,false,'Nearline',70.6],[180,false,'Standard',161.68],[120,true,'Nearline',102.2],[500,true,null,null]]
 cases.forEach(([budget,shared,name,price],i)=>{
   const r=run({preset:i+1,budget,shared,sla:i===4?99.99:99.9,used:i===4?60:0,outage:i<2?90:i===4?60:120})
   assert.equal(r.recommendation,name)
   if(name)assert.equal(r.rows[0].monthly,price)
 })
 console.log('Five presets and document separation checks passed')
}
verifyExtensions()
const {requestJSON,statusFor}=require('../lib/adapter')
async function resilience(){
 const good={candidates:[{finishReason:'STOP',content:{parts:[{text:goodText}]}}]}
 const cases=[
  [200,async()=>Response.json(good)],
  [429,async()=>new Response('',{status:429})],
  [502,async()=>new Response('',{status:500})],
  [503,async()=>{throw TypeError('network')}],
  [503,async()=>new Response('{')],
  [502,async()=>Response.json({candidates:[{content:{parts:[{text:42}]}}]})],
  [502,async()=>Response.json({candidates:[{content:{parts:[{text:'  '}]}}]})],
  [504,signal=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))]
 ]
 const hold=setTimeout(()=>assert.fail('deadline exceeded'),2000)
 for(const [expected,request] of cases){
   let attempts=0
   const status=await explain(seed,()=>requestJSON(signal=>{attempts++;return request(signal)},50))
     .then(value=>value===goodText?200:0,statusFor)
   assert.equal(status,expected)
   assert.equal(attempts,1)
 }
 clearTimeout(hold)
 console.log('Adapter success, 429, 500, network, malformed, blank and timeout passed')
}
resilience()
const forecastModel = require('../public/stack-model')
const unseen=forecastModel.forecast('000000000000')
require('node:assert/strict').ok(Math.abs(unseen.hi-(1-.05**(1/13)))<1e-10)
require('node:assert/strict').equal(unseen.naive,0)
require('node:assert/strict').equal(forecastModel.forecast('101010101010').prob,.5)
require('node:assert/strict').throws(()=>forecastModel.forecast('01'))
console.log('Forecast posterior and baseline checks passed')
