const promptText = document.querySelector('#prompt')
const label = document.querySelector('#copy b')
let timer
document.querySelector('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(promptText.textContent)
    label.textContent = 'Copied!'
  } catch {
    getSelection().selectAllChildren(promptText)
    label.textContent = 'Use Copy'
  }
  clearTimeout(timer)
  timer = setTimeout(() => label.textContent = 'Copy for agent', 2500)
}

const $ = selector => document.querySelector(selector)
const phone = $('#phone'), app = $('#app')
for (let i=18;i>0;i--) {
  const layer = document.createElement('div')
  layer.className = 'layer'
  layer.style.transform = 'translateZ(-'+i+'px)'
  $('.edge').append(layer)
}
const chat = [...document.querySelectorAll('.conversation div')].slice(0,2).map((el,i)=>({
  node:el.lastChild, text:el.lastChild.textContent, start:[.03,.18][i], duration:[.13,.19][i]
}))
function draw(){
  const p = progress, reveal = Math.min(1,Math.max(0,(p-.59)/.4))
  $('#build i').style.transform='scaleX('+Math.min(1,p/.77)+')'
  $('#build small').textContent=p<.18?'Preparing build…':p<.48?'Building app…':p<.7?'Installing…':'Ready'
  app.style.clipPath = 'inset(0 0 '+(100-reveal*100)+'%)'
  app.inert = p<1
  $('#beam').style.top = reveal*100+'%'
  $('#beam').hidden = !reveal || reveal===1
  $('.mobile-top').style.color = reveal>.04 ? '#142f29' : 'white'
  $('.chin').style.color = reveal>.98 ? '#142f29' : 'white'

  document.querySelectorAll('.conversation div').forEach((el,i)=>el.classList.toggle('visible',p>=[.03,.18,.38][i]))
  for(const {node,text,start,duration} of chat) {
    node.textContent=text.slice(0,Math.floor(text.length*Math.max(0,(p-start)/duration)))
  }
  $('#reply').textContent=p===1?'✓ App ready. Try Next trail.':p>.64?'› Rendering trail profiles…':'› Building the app in Kotlin…'
  phone.classList.toggle('done',p===1)
}
let progress=0, frame
function startDemo(){
  cancelAnimationFrame(frame)
  const start=performance.now()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function tick(now){
    progress=reduced?1:Math.min(1,(now-start)/6000)
    draw()
    if(progress<1) frame=requestAnimationFrame(tick)
  }
  tick(start)
}
window.addEventListener('load',async()=>{
  await document.fonts.ready
  document.documentElement.classList.remove('loading')
  renderTrail()
  startDemo()
  rotate(performance.now())
})
const trails = [
 ['Alta Via','Dolomites, Italy','8.4 km','640 m','3h 20m',0],
 ['Blue Lake','Colorado, USA','6.1 km','410 m','2h 15m',37],
 ['Cedar Pass','Alberta, Canada','10.2 km','810 m','4h 10m',-32]
]
let index=0
const saved = new Set()
function renderTrail(){
  const trail=trails[index]
  ;['trail','region','distance','rise','time'].forEach((id,i)=>$('#'+id).textContent=i===1?trail[i].toUpperCase():trail[i])
  $('.land img').style.filter='hue-rotate('+trail[5]+'deg)'
  drawProfile()
  $('#save').textContent=saved.has(index)?'♥':'♡'
  $('#save').setAttribute('aria-pressed',saved.has(index))
}
$('#next').onclick=()=>selectTrail((index+1)%trails.length)
$('#save').onclick=()=>{saved.has(index)?saved.delete(index):saved.add(index);renderTrail()}

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const model=$('.model')
let angle=reducedMotion.matches?-9:-34, direction=1, lastTime=0, drag=null, manual=false, ignoreClick=false
const points=[
  [56,42,45,24,29,15,22,10,25,19,33,24,39,31,54],
  [55,47,38,44,31,34,32,28,32,18,21,30,35,38,48],
  [53,42,36,22,31,33,23,25,16,6,12,23,27,42,47]
]
const stops=[['Pine trailhead','Ridge overlook','Valley hut'],['Creek crossing','Aspen grove','Lake shore'],['Cedar grove','Rock ledge','High pass']]
function drawProfile(){
  const path=points[index].map((y,i)=>(i?'L':'M')+(i*250/14)+' '+y).join(' ')
  const svg=$('.route svg')
  svg.innerHTML='<path fill="#d4eadb" d="'+path+'V60H0Z"/><path pathLength="1" fill="none" stroke="#1b805e" stroke-width="2.5" d="'+path+'"/>'
  $('.more ol').innerHTML=stops[index].map((name,i)=>'<li>'+name+'<b>'+(parseFloat(trails[index][2])*i/2).toFixed(1)+' km</b></li>').join('')
  $('#routes').replaceChildren()
  trails.forEach(([name,,,,,hue],i)=>{
    if(i===index)return
    const button=document.createElement('button')
    button.innerHTML='<img src="summit.svg" alt="" style="filter:hue-rotate('+hue+'deg)">'+name+' →'
    button.onclick=()=>selectTrail(i)
    $('#routes').append(button)
  })
}
function scrollToY(top){
  app.scrollTo({top,behavior:reducedMotion.matches?'instant':'smooth'})
}
function selectTrail(i){
  index=i
  renderTrail()
  scrollToY(0)
}
function rotate(now){
  const dt=Math.min(.06,(now-lastTime)/1000)
  lastTime=now
  if(!drag && !reducedMotion.matches && !model.matches(':focus-visible,:has(:focus-visible)')){
    angle+=direction*dt*(progress<1?5:12)
  }
  phone.style.transform='rotateX(3deg) rotateY('+angle+'deg) rotateZ(4deg)'
  if(!reducedMotion.matches) requestAnimationFrame(rotate)
}
model.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return
  ignoreClick=false
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX}
})
model.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!ignoreClick){
    if(Math.abs(e.clientX-drag.x)<5)return
    if(Math.abs(e.clientY-drag.y)>Math.abs(e.clientX-drag.x)){drag=null;return}
    ignoreClick=true
    model.setPointerCapture(e.pointerId)
    model.classList.add('drag')
  }
  const dx=e.clientX-drag.last
  if(dx)direction=Math.sign(dx)
  angle+=dx*165/model.getBoundingClientRect().width
  if(reducedMotion.matches)rotate(performance.now())
  drag.last=e.clientX
})
function endDrag(e){
  if(e.pointerId!==drag?.id)return
  drag=null
  model.classList.remove('drag')
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,endDrag)
model.addEventListener('click',e=>{
  if(ignoreClick && e.detail){e.preventDefault();e.stopPropagation()}
  else manual=true
},true)
model.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  direction=e.key==='ArrowRight'?1:-1
  angle+=direction*15
  if(reducedMotion.matches)rotate(performance.now())
  e.preventDefault()
})
for(const type of ['wheel','touchstart','focusin'])app.addEventListener(type,()=>manual=true,{passive:true})
reducedMotion.addEventListener('change',()=>{ if(!reducedMotion.matches)rotate(performance.now()) })
let phase=0
setInterval(()=>{
  if(progress<1 || manual || drag || reducedMotion.matches || document.hidden || Math.cos(angle*Math.PI/180)<.44)return
  if(phase===0)scrollToY(265)
  if(phase===1)scrollToY(0)
  if(phase===2)selectTrail((index+1)%trails.length)
  phase=(phase+1)%3
},4400)
