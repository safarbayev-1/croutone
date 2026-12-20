// Consent-gated Gemini extraction of the five fictional supplier clauses.
// The reply must exactly match the local parser, otherwise it is rejected.
const {read,suppliers}=require('../public/terms')
async function extract(text,send){
 let expected
 try{expected=read(text)}catch{throw Object.assign(Error(),{status:400})}
 const prompt='Extract each fictional contract as [uptime percentage, monthly USD, credit percentage]. Return only one JSON array of five arrays of numbers, in this order: '+suppliers.join(', ')+'.\n'+text
 const reply=await send({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})
 const first=reply?.candidates?.[0]
 const raw=first?.content?.parts?.filter(p=>!p.thought).map(p=>p.text).join('')
 if(first?.finishReason!=='STOP'||!raw||raw.length>500)throw Error()
 const rows=JSON.parse(raw)
 if(JSON.stringify(rows)!==JSON.stringify(expected))throw Error()
 return rows
}
module.exports={extract}
