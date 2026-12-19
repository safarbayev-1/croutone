const {explain,gemini,statusFor}=require('../lib/adapter')
module.exports=async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  if(req.method!=='POST'||req.headers['content-type']!=='application/json'||
     req.headers.origin!=='https://'+req.headers.host) return res.status(403).end()
  if(process.env.ENABLE_PUBLIC_GEMINI!=='true'||process.env.ENABLE_GEMINI!=='true')return res.status(503).end()
  try{
    const text=await explain(req.body,gemini)
    res.status(200).json({text})
  }catch(error){res.status(statusFor(error)).end()}
}
