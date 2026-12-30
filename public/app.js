const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>',heart=icon('M12 21 3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z')
search.insertAdjacentHTML('afterbegin',icon('M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0'))
filterBtn.insertAdjacentHTML('afterbegin',icon('M2 7h6m4 0h10M2 17h11m4 0h5M8 5h4v4H8zM13 15h4v4h-4z'))
let saved=JSON.parse(localStorage.favorites||'[]'),only=false,range=0,current=plots[0],rows,listing=false,scale=1,cx=0,cy=0
const homes=plots.slice(0,69),ranges=['Все площади','До 8 соток','От 8 до 12 соток','От 12 соток'],area=t=>(t.area/100).toLocaleString('ru',{maximumFractionDigits:4})+' сот.',price=t=>(t.area*1500).toLocaleString('ru-RU')+' ₽'
for(const t of homes)Object.assign(t,registry[t.id],{area:registry[t.id].sqm})
const label=t=>t.num?'№ '+t.num:'Кад. '+t.id
const status=t=>t.sale==='sold'?(report?.stale?'Архив · Продан':'Продан'):t.sale==='reserved'?(report?.stale?'Архив · Бронь':'Бронь'):t.num?'Наличие уточняется':'Вне списка продаж'
const summary=t=>'<div class=row><b>'+label(t)+' · '+area(t)+'</b><button aria-label="В избранное" class="heart '+(saved.includes(t.id)?'saved':'')+'" data-save="'+t.id+'">'+heart+'</button></div><div class=cad>'+t.cad+'</div><div class=estimate>≈ '+price(t)+' <small>'+status(t)+'</small></div>'
function matches(t){
 const v=q.value.trim().replace(/^№\s*/,'')
 if(!v)return true
 if(v.includes(':')||v.length>4)return t.cad.startsWith(v)||t.cad.replaceAll(':','')===v
 if(v.length<=2)return t.num===v.padStart(2,'0')
 return String(t.id).startsWith(v)
}
function render(){
rows=homes.filter(t=>matches(t)&&(!only||saved.includes(t.id))&&(!range||range===(t.area<800?1:t.area<1200?2:3)))
if(!rows.includes(current))current=rows[0]
document.body.classList.toggle('list',listing)
for(let [el,on] of [[mapTab,!listing],[listTab,listing],[fav,only],[filterBtn,!!range]])el.classList.toggle('active',on)
fav.innerHTML=heart+saved.length
count.textContent=rows.length+' из '+homes.length
const empty='<p>Нет подходящих участков</p><button class=cta onclick="resetAll()">Сбросить фильтры</button>'
list.innerHTML=[...rows].sort((a,b)=>(a.num||"99").localeCompare(b.num||"99")).map(t=>'<div class="item '+(t===current?'chosen':'')+'" data-id="'+t.id+'">'+summary(t)+'</div>').join('')||empty
card.innerHTML=current?summary(current)+'<button class=cta onclick="detail()">Подробнее об участке →</button>':empty
plan.innerHTML=forest+road+plots.map((t,i)=>{
let park=i>=69,active=t===current,match=rows.includes(t),color=park?'#80a27b':active?'#ba582d':t.sale==='sold'?'#d29691':t.sale==='reserved'?'#f6ce83':!t.num?'#d5d9d4':match?['#c8dbae','#d4e4bc','#bfd6ac'][i%3]:'#e3e5d7'
return '<g '+(match?'data-id="'+t.id+'"':'')+'><polygon points="'+t.p.map(p=>p.join(',')).join(' ')+'" fill="'+color+'" stroke="'+(active?'#873915':'#829571')+'" stroke-width=".9"/><text x="'+t.x+'" y="'+t.y+'" fill="'+(active||park?'white':match?'#264b34':'#afb3a3')+'">'+(park?(i===69?'Парк':''):(t.num||t.id))+'</text>'+(saved.includes(t.id)?'<circle cx="'+t.x+'" cy="'+(t.y-9)+'" r="2.6" fill="#ec923a"/>':'')+'</g>'
}).join('')+'<g id="signs" pointer-events="none"></g>'
drawSigns()
}
// 84К-39, osm-api.json. Same east/south projection as extract.cjs.
const route=[[-551,-179],[-339,-172],[-300,-172],[-168,-177],[-127,-177],[658,-141],[689,-142]]
 .map(([x,y])=>[x-.75*y,y+.75*x]).join(' ')
const road='<g pointer-events="none" fill="none" stroke-linejoin="round">'+
 ['#faf5e5','#918977','#fff9de'].map((stroke,i)=>'<polyline points="'+route+'" stroke="'+stroke+'" stroke-width="'+[19,13,1.4][i]+'" '+(i===2?'stroke-dasharray="9 7"':'')+'/>').join('')+'</g>'
function drawSigns(){
 const layer=plan.querySelector('#signs')
 if(!layer)return
 function sign(x,y,w,title,color){
  return '<g transform="translate('+x+' '+y+') scale('+1/scale+')"><path d="M0 0 L12 -17" stroke="'+color+'" stroke-width="2"/><circle r="3" fill="white" stroke="'+color+'" stroke-width="2"/><rect x="-18" y="-43" width="'+w+'" height="27" rx="7" fill="'+color+'" stroke="white"/><text x="'+(w/2-18)+'" y="-30" style="font-size:12px;fill:white">'+title+'</text></g>'
 }
  const village=scale>1
 ? '<g transform="translate(-35 -303) scale('+1/scale+')"><path d="M0 0 L-30 4" stroke="#244d3b" stroke-width="2"/><circle r="3" fill="white" stroke="#244d3b" stroke-width="2"/><rect x="-169" y="-9" width="140" height="27" rx="7" fill="#244d3b" stroke="white"/><text x="-99" y="4" style="font-size:12px;fill:white">↖ д. Тихонькая</text></g>'
 : sign(-35,-303,140,'↖ д. Тихонькая','#244d3b')
 layer.innerHTML=village+
 sign(152,-152,86,'Катунь ↗','#28657b')+
 '<g transform="translate(57 -230) rotate(39.5) scale('+Math.min(1.7,1/scale)+')"><rect x="-23" y="-8" width="46" height="16" rx="4" fill="#655f53"/><text fill="white">84К-39</text></g>'
}
let seed=17,rand=()=>((seed=seed*16807%2147483647)/2147483647)
const forest='<defs><pattern id="trees" width="170" height="170" patternUnits="userSpaceOnUse">'+Array.from({length:210},()=>'<circle cx="'+rand()*170+'" cy="'+rand()*170+'" r="'+(4+rand()*9)+'" fill="'+['#a3bc91','#8ba67b','#cedcb7'][Math.floor(rand()*3)]+'" opacity=".38"/>').join('')+'</pattern></defs><rect x="-3000" y="-3000" width="6000" height="6000" fill="url(#trees)"/>'+plots.map(t=>'<polygon points="'+t.p.join(' ')+'" stroke="#f8f3e5" stroke-linejoin="round" stroke-width="21" fill="#f8f3e5"/>').join('')
function view(){
if(!plan.clientWidth)return
let w=plan.clientWidth/scale,h=plan.clientHeight/scale
const padX=w*.32,padY=Math.max(15,h-card.offsetHeight/scale)*.32
const nearest=homes.reduce((a,b)=>Math.hypot((cx-a.x)/padX,(cy-a.y)/padY)<Math.hypot((cx-b.x)/padX,(cy-b.y)/padY)?a:b)
cx=Math.max(nearest.x-padX,Math.min(cx,nearest.x+padX))
cy=Math.max(nearest.y-padY,Math.min(cy,nearest.y+padY))
plan.setAttribute('viewBox',[cx-w/2,cy-h/2+card.offsetHeight/2/scale,w,h].join(' '))
drawSigns()
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let motion=0
function revealLot(){
 const item=list.querySelector('.chosen')
 if(!item||!list.clientHeight)return
 const a=item.getBoundingClientRect(),b=list.getBoundingClientRect()
 if(a.top<b.top||a.bottom>b.bottom)list.scrollBy({top:a.top-b.top+(a.height-b.height)/2,behavior:reduced.matches?'instant':'smooth'})
}
function focusLot(){
 cancelAnimationFrame(motion)
 revealLot()
 if(listing)return
 if(!current)return fit.onclick()
 const x=cx,y=cy,z=scale,dx=current.x-x,dy=current.y-y
 const target=Math.max(1.65,plan.clientWidth/500)
 const duration=Math.min(560,280+Math.hypot(dx,dy)*.55)
 const start=performance.now()
 function step(now){
  const t=Math.max(0,Math.min(1,(now-start)/duration))
  const k=t*t*(3-2*t)
  cx=x+dx*k;cy=y+dy*k;scale=z+(target-z)*k
  view()
  if(t<1)motion=requestAnimationFrame(step)
 }
 if(reduced.matches||!plan.hasAttribute('viewBox'))step(start+duration+1)
 else motion=requestAnimationFrame(step)
}
fit.onclick=()=>{cancelAnimationFrame(motion);cx=10;scale=Math.max(.15,Math.min(plan.clientWidth/860,(plan.clientHeight-card.offsetHeight-135)/550));cy=-53-27/scale;view()}
function zoom(f){cancelAnimationFrame(motion);scale=Math.max(.25,Math.min(6,scale*f));view()}
plus.onclick=()=>zoom(1.35);minus.onclick=()=>zoom(1/1.35)
plan.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15)}
let drag,moved
plan.onpointerdown=e=>{
 if(!e.isPrimary)return
 cancelAnimationFrame(motion)
 drag=[e.clientX,e.clientY,cx,cy];moved=false
 e.target.setPointerCapture?.(e.pointerId)
}
plan.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
plan.onpointermove=e=>{if(!drag||!e.isPrimary)return
let dx=e.clientX-drag[0],dy=e.clientY-drag[1]
if(Math.hypot(dx,dy)>4){moved=true;cx=drag[2]-dx/scale;cy=drag[3]-dy/scale;view()}}
window.onpointerup=window.onpointercancel=e=>{if(e.isPrimary)drag=null}
document.onclick=e=>{
let save=e.target.closest('[data-save]'),lot=e.target.closest('[data-id]')
if(save){let id=+save.dataset.save;saved=saved.includes(id)?saved.filter(x=>x!==id):saved.concat(id);localStorage.favorites=JSON.stringify(saved);render();if(only)focusLot()}
else if(lot&&(!plan.contains(lot)||!moved)){current=homes.find(t=>t.id===+lot.dataset.id);listing=false;render();focusLot()}
}
function refresh(){render();focusLot()}
function resetAll(){range=0;only=false;q.value='';refresh()}
mapTab.onclick=()=>{listing=false;refresh()}
listTab.onclick=()=>{listing=true;refresh()}
q.oninput=refresh;fav.onclick=()=>{only=!only;refresh()}
function show(title,html){modal.innerHTML='<div class=row><h2>'+title+'</h2><button class=close onclick="modal.close()">×</button></div>'+html;modal.showModal()}
filterBtn.onclick=()=>show('Площадь',ranges.map((s,i)=>'<button class="'+(range===i?'active':'')+'" onclick="range='+i+';modal.close();refresh()">'+s+'</button>').join(''))
function detail(){
let t=current,key='draft'+t.id
show('Участок '+label(t),'<div class=cadbox><small>Кадастровый номер · '+status(t)+'</small><button id=copyCad>'+t.cad+' ⧉</button><a target="_blank" rel="noopener noreferrer" href="https://nspd.gov.ru/map?thematic=PKK&amp;selectedCard='+encodeURIComponent('undefined,undefined,'+t.cad)+'">Открыть кадастровую карту ↗</a></div><img src="barn.webp" alt="Визуализация проекта"><p>Пример дома из проекта</p><b>'+t.area+' м² · '+area(t)+'</b><div class=estimate>≈ '+price(t)+'</div><p>150 000 ₽ за сотку · только земля. Площадь по сохранённым данным ЕГРН. Границы на схеме условные. Точные границы, площадь и наличие уточняйте у Артура.</p><details><summary>Цена и контакт из презентации</summary><p>Артур Липатов · 8 916 237-54-65<br>Telegram · @Ar4ibas</p><p>7,5 сотки — 1 125 000 ₽<br>15 соток — 2 250 000 ₽</p></details><button class=cta id=ask>Черновик заявки</button>')
copyCad.onclick=async()=>{try{await navigator.clipboard.writeText(t.cad);copyCad.textContent='Скопировано ✓'}catch{copyCad.textContent=t.cad;const r=document.createRange();r.selectNodeContents(copyCad);getSelection().removeAllRanges();getSelection().addRange(r)}}
if(t.sale==='sold'){ask.hidden=true;ask.style.display='none';return}
ask.onclick=()=>{
show('Заявка · '+label(t),'<p>Сохранится только в этом браузере. Без отправки и бронирования.</p><div class=row><button id=buyer class=active>Для себя</button><button id=agent>Для клиента</button></div><textarea id=note></textarea><button class=cta id=keep>Сохранить черновик</button><p id=result></p>')
const personal=('Интересует участок '+label(t)+' ('+t.cad+'). Подскажите, доступен ли он, сколько стоит и когда можно приехать на просмотр?')
const forAgent='Подбираю участок '+label(t)+' ('+t.cad+') для клиента. Уточните наличие, цену, условия для агента и время показа.';
let role=localStorage[key+'Role']==='agent'?'agent':'buyer'
const drafts={buyer:localStorage[key]??personal,agent:localStorage[key+'Agent']??forAgent}
function choose(next){role=next;note.value=drafts[role];agent.classList.toggle('active',role==='agent');buyer.classList.toggle('active',role==='buyer');result.textContent=''}
choose(role)
agent.onclick=()=>choose('agent')
buyer.onclick=()=>choose('buyer')
keep.onclick=()=>{localStorage[key+(role==='agent'?'Agent':'')]=note.value;localStorage[key+'Role']=role;result.textContent='Черновик сохранён на устройстве'}
note.oninput=()=>{drafts[role]=note.value;result.textContent=''}
}}
window.onresize=()=>{if(!listing)view()}
if(location.hash.includes('tgWebAppVersion')){
 const sdk=document.createElement('script')
 sdk.src='https://telegram.org/js/telegram-web-app.js'
 sdk.onload=()=>{const tg=window.Telegram?.WebApp;tg?.ready();tg?.expand();if(tg?.isVersionAtLeast('7.7'))tg.disableVerticalSwipes?.()}
 document.head.append(sdk)
}
refresh()


var report
function displayReport(){
 const group=key=>report.items.filter(t=>t.status===key).map(t=>'№ '+t.id)
 const sold=group('sold'),reserved=group('reserved')
 const stamp=new Date(report.time).toLocaleString('ru',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
 salesInfo.textContent='Продано · '+sold.length+'   /   Бронь · '+reserved.length
 updateBtn.textContent=(report.stale?'Архив ':'')+stamp+' ↻'
 if(modal.open&&modal.querySelector('#numbers'))numbers.textContent='Проданы — '+(sold.join(', ')||'нет отметок')+'\nБронь — '+(reserved.join(', ')||'нет отметок')+'\n'+(report.stale?'Последние данные за ':'Проверено ')+stamp
}
async function checkSales(force=false){
 if(updateBtn.disabled)return
 updateBtn.disabled=true
 try{
 const data=await fetch(location.hostname==='arybashov.github.io'?'./sales.json?ts='+Math.floor(Date.now()/60000):'/architect'+(force?'?refresh':'')).then(r=>r.json())
 if(!data.time||!Array.isArray(data.items))throw Error()
 report=data;report.stale ||= Date.now()-data.time>3600000
 let changed=false
 for(const t of homes){
  const next=report.items.find(v=>t.num&&+v.id===+t.num)?.status
  if(next!==t.sale){t.sale=next;changed=true}
 }
 if(changed){render();view()}
 }catch{if(report)report.stale=true;else updateBtn.textContent='Нет связи ↻'}
 finally{updateBtn.disabled=false;if(report)displayReport()}
}
salesInfo.onclick=()=>{
 show('Продажи и бронь','<p>Номера 01–64 соответствуют сайту проекта. Пять серых участков показаны по последним цифрам кадастрового номера. Их нет в списке продаж.</p><div id=numbers style="white-space:pre-line;line-height:2">Данные пока недоступны</div><p>Проверка запланирована каждые 15 минут, возможны задержки. Отсутствие отметки не гарантирует, что участок свободен.</p><a href="https://zveni-gorod.com/#masterplan" target="_blank" rel="noopener">Проверить источник ↗</a>')
 if(report)displayReport()
}
updateBtn.onclick=()=>checkSales(true)
setInterval(()=>{if(!document.hidden)checkSales()},60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSales()})
checkSales()





