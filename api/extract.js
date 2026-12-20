const {gemini,statusFor}=require('../lib/adapter')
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
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||req.headers['content-type']!=='application/json')return res.status(403).end()
 if(process.env.ENABLE_PUBLIC_GEMINI!=='true'||process.env.ENABLE_GEMINI!=='true')return res.status(503).end()
 try{res.status(200).json({rows:await extract(req.body?.text,gemini)})}
 catch(e){res.status(e.status===400?400:statusFor(e)).end()}
}
module.exports.extract=extract
