const fs=require('fs')
const file='sales.cache'
let last, pending
try{last=JSON.parse(fs.readFileSync(file,'utf8'))}catch{}
function parse(html){
 const items=[],seen=new Set()
 for(const m of html.matchAll(/aria-label="Участок №([0-9]+), [0-9,.]+ сот[.], ([^"]+)"/g)){
  const id=m[1],label=m[2].trim()
  if(seen.has(+id))throw Error('duplicate')
  seen.add(+id)
  if(/^Свободен$/i.test(label))continue
  if(/^Продан$/i.test(label))items.push({id,status:'sold'})
  else if(/^(Забронирован|Бронь|В брони|Резерв|Зарезервирован|На брони)$/i.test(label))items.push({id,status:'reserved'})
  else throw Error('unknown status')
 }
 if(seen.size!==64||Math.min(...seen)!==1||Math.max(...seen)!==64)throw Error('incomplete')
 return items
}
async function load(){
 try{
 const res=await fetch('https://zveni-gorod.com/',{signal:AbortSignal.timeout(12000),cache:'no-store'})
 if(!res.ok)throw Error('http')
 const data={items:parse(await res.text()),time:Date.now()}
 fs.writeFileSync(file+'.new',JSON.stringify(data))
 fs.renameSync(file+'.new',file)
 last=data
 return last
 }catch{return {...last,stale:true}}
}
function sync(force=false){
 if(!force&&last&&Date.now()-last.time<900000)return Promise.resolve(last)
 return pending??=load().finally(()=>pending=null)
}
module.exports={sync,parse}
if(require.main===module)sync(true).then(d=>console.log(d.time,d.stale,d.items?.length,d.items?.filter(t=>t.status==='sold').length))
