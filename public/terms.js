const Terms=(()=>{
 const suppliers=['Aster AI','Delta DB','Halo Host','Keyway ID','Pico Pay']
 function line(i,[sla,fee,credit],uz){
  const title=suppliers[i]+' → MiraPay'
  return uz?title+': 30 kunlik SLA '+sla+'%. Oylik haq $'+fee+'. SLA buzilsa, oylik haqning '+credit+'% qoplanadi.':
   title+': '+sla+'% uptime over 30 days. Monthly fee $'+fee+'. Credit if missed: '+credit+'% of the fee.'
 }
 function generate(uz,changed=false){
  return [[changed?99.5:99.8,1500,10],[99.95,600,15],[99.99,500,10],[99.99,400,10],[99.97,500,15]].map((values,i)=>line(i,values,uz)).join('\n')
 }
 function read(text){
  if(typeof text!=='string'||text.length>1800)throw Error('Invalid')
  const lines=text.trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
  if(lines.length!==5)throw Error('Missing agreement')
  return suppliers.map((name,i)=>{
   const s=lines.find(x=>x.startsWith(name+' → '))
   if(!s)throw Error('Unknown provider')
   const uz=s.includes('kunlik')
   const parts=s.slice(name.length).match(/\d+(?:\.\d+)?/g)||[]
   if(uz)parts.shift()
   else parts.splice(1,1)
   if(parts.length!==3||line(i,parts,uz)!==s)throw Error('Unsupported wording')
   const [a,b,c]=parts
   if(!/^\d{1,3}(\.\d{1,3})?$/.test(a)||!/^\d{1,7}(\.\d{1,2})?$/.test(b)||!/^\d{1,3}(\.\d{1,2})?$/.test(c)||+a<=0||+a>100||+c>100)throw Error('Range')
   return [Number(a),Number(b),Number(c)]
  })
 }
 return {line,generate,read,suppliers}
})()
if(typeof module!=='undefined')module.exports=Terms
