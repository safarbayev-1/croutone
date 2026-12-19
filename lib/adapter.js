const calculate=require('../public/model')
function failure(status){
  return Object.assign(Error('Explanation unavailable'),{status})
}
function statusFor(error){
  if(error?.name==='TimeoutError'||error?.name==='AbortError')return 504
  return [429,502,504].includes(error?.status)?error.status:503
}
function extractText(response,limit=2000){
  const candidate=response?.candidates?.[0]
  const parts=candidate?.content?.parts
  if(!Array.isArray(response?.candidates)||!Array.isArray(parts)||
     (candidate.finishReason!==undefined&&candidate.finishReason!=='STOP')||
     parts.some(p=>typeof p?.text!=='string'))throw failure(502)
  const text=parts.filter(p=>!p.thought).map(p=>p.text).join('').trim()
  if(!text||text.length>limit||/^[<{\[]/.test(text))throw failure(502)
  return text
}
async function explain(input,send){
  const {budget,sla,used,outage,shared,preset}=input
  const scenario={budget,sla,used,outage,shared,preset}
  const language=input.language==="uz"?"Uzbek in Latin script":"English"
  const result=calculate(scenario)
  const choices=calculate.approvedExplanations({ ...scenario,language:input.language },result)
  if(!choices.length)throw failure(503)
  const prompt='Choose the clearer '+language+' explanation for the scenario. Return exactly one provided sentence pair verbatim, with no changes, formatting or extra claims. '+JSON.stringify({scenario,result,choices})
  const answer=extractText(await send({contents:[{parts:[{text:prompt}]}]}))
  if(!choices.includes(answer))throw failure(502)
  return answer
}
async function requestJSON(request,ms=6000){
  const response=await request(AbortSignal.timeout(ms))
  if(!response.ok)throw failure(response.status===429?429:502)
  return response.json()
}
async function gemini(body){
  const key=process.env.GEMINI_API_KEY
  if(!key)throw Error('Offline')
  const model=process.env.GEMINI_MODEL||'gemini-2.5-flash'
  return requestJSON(signal=>fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{
    method:'POST',redirect:'error',signal,
    headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(body)
  }))
}
module.exports={explain,gemini,requestJSON,statusFor,extractText}
