const promptText = document.querySelector('#prompt')
const fullPrompt=promptText.textContent
const label = document.querySelector('#copy b')
let timer
document.querySelector('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(fullPrompt)
    label.textContent = 'Copied!'
  } catch {
    promptText.textContent=fullPrompt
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
  node:el.lastChild, text:el.lastChild.textContent, start:[.235,.355][i], duration:[.11,.19][i]
}))
function draw(){
  if(!getSelection().containsNode(promptText,true))promptText.textContent=fullPrompt.slice(0,Math.max(0,Math.floor((progress-.035)*fullPrompt.length/.185)))
  const p = progress, reveal = Math.min(1,Math.max(0,(p-.59)/.4))
  $('#build i').style.transform='scaleX('+Math.min(1,p/.77)+')'
  $('#build small').textContent=p<.18?'Preparing build…':p<.48?'Building app…':p<.7?'Installing…':'Ready'
  app.style.clipPath = 'inset(0 0 '+(100-reveal*100)+'%)'
  app.inert = p<1
  $('#beam').style.top = reveal*100+'%'
  $('#beam').hidden = !reveal || reveal===1
  $('.mobile-top').style.color = reveal>.04 ? '#142f29' : 'white'
  $('.chin').style.color = reveal>.98 ? '#142f29' : 'white'

  document.querySelectorAll('.conversation div').forEach((el,i)=>el.classList.toggle('visible',p>=[.235,.355,.55][i]))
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
  promptText.style.minHeight=promptText.offsetHeight+'px'
  renderTrail()
  startDemo()
  runStory()
  rotate(performance.now())
})
const trails = [
 ['Alta Via','Dolomites, Italy','8.4 km','640 m','3h 20m',0],
 ['Blue Lake','Colorado, USA','6.1 km','410 m','2h 15m',37],
 ['Cedar Pass','Alberta, Canada','10.2 km','810 m','4h 10m',-32]
]
let index=0
const saved = new Set()
let imperial=false, onlySaved=false
function renderTrail(){
  const trail=trails[index]
  ;['trail','region','distance','rise','time'].forEach((id,i)=>$('#'+id).textContent=i===1?trail[i].toUpperCase():trail[i])
  $('.land img').style.filter='hue-rotate('+trail[5]+'deg)'
  drawProfile()
  updateUnits()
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
  $('#scrub').value=0
  $('.more ol').innerHTML=stops[index].map((name,i)=>'<li>'+name+'<b>'+(parseFloat(trails[index][2])*i/2).toFixed(1)+' km</b></li>').join('')
  $('#bookmarks').textContent=onlySaved?'All trails':'Saved ('+saved.size+')'
  $('#listTitle').textContent=onlySaved?'Saved trails':'Explore more'
  $('#routes').replaceChildren()
  if(onlySaved && !saved.size)$('#routes').innerHTML='<p>Tap the heart to save a trail.</p>'
  trails.forEach(([name,,,,,hue],i)=>{
    if(onlySaved?!saved.has(i):i===index)return
    const button=document.createElement('button')
    button.innerHTML='<img src="summit.svg" alt="" style="filter:hue-rotate('+hue+'deg)">'+name+' →'
    button.dataset.trail=i
    if(index===i)button.className='active'
    button.onclick=()=>selectTrail(i)
    $('#routes').append(button)
  })
}
function scrollToY(top){
  app.scrollTo({top,behavior:reducedMotion.matches?'instant':'smooth'})
}
function selectTrail(i){
  onlySaved=false
  index=i
  renderTrail()
  scrollToY(0)
}
function rotate(now){
  const dt=Math.min(.06,(now-lastTime)/1000)
  lastTime=now
  if(!drag && !reducedMotion.matches && !model.matches(':focus-visible,:has(:focus-visible)')){
    angle+=direction*dt*(progress<1?5:spinSpeed())
  }
  phone.style.transform='rotateX(3deg) rotateY('+angle+'deg) rotateZ(4deg)'
  if(!reducedMotion.matches) requestAnimationFrame(rotate)
}
model.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0 || e.target.id==='scrub')return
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
  else if(e.isTrusted)takeOver()
},true)
model.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  direction=e.key==='ArrowRight'?1:-1
  angle+=direction*15
  if(reducedMotion.matches)rotate(performance.now())
  e.preventDefault()
})
for(const type of ['wheel','touchstart','focusin'])app.addEventListener(type,takeOver,{passive:true})
reducedMotion.addEventListener('change',()=>{ if(!reducedMotion.matches)rotate(performance.now()) })

const conversation=$('.conversation')
function distance(km){
  return (imperial?km*.621371:km).toFixed(1)+(imperial?' mi':' km')
}
function height(m){
  return Math.round(imperial?m*3.28084:m)+(imperial?' ft':' m')
}
function updateUnits(){
  $('#units').textContent=imperial?'Use km':'Use miles'
  $('#distance').textContent=distance(parseFloat(trails[index][2]))
  $('#rise').textContent=height(parseFloat(trails[index][3]))
  document.querySelectorAll('.more li b').forEach((el,i)=>el.textContent=distance(parseFloat(trails[index][2])*i/2))
  sample()
}
function sample(){
  const f=$('#scrub').value/100
  const path=$('.route svg path:last-of-type')
  const dot=path.getPointAtLength(path.getTotalLength()*f)
  let marker=$('.route circle')
  if(!marker){
    marker=document.createElementNS('http://www.w3.org/2000/svg','circle')
    marker.setAttribute('r',4)
    marker.setAttribute('fill','#124837')
    $('.route svg').append(marker)
  }
  marker.setAttribute('cx',dot.x)
  marker.setAttribute('cy',dot.y)
  const elevation=[1450,2360,960][index]+(56-dot.y)*parseFloat(trails[index][3])/60
  $('#sample').textContent=distance(f*parseFloat(trails[index][2]))+' · '+height(elevation)
}
$('#scrub').oninput=sample
$('#units').onclick=()=>{imperial=!imperial;updateUnits()}
$('#bookmarks').onclick=()=>{
  onlySaved=!onlySaved
  renderTrail()
  scrollToY(app.scrollHeight)
}
function takeOver(){
  if(manual)return
  manual=true
  app.scrollTo({top:app.scrollTop,behavior:'instant'})
}
$('#scrub').addEventListener('pointerdown',takeOver)
conversation.addEventListener('wheel',takeOver)
conversation.addEventListener('touchstart',takeOver)
function spinSpeed(){
  if(manual)return 10
  // Slow down on the screen side so the trail interactions stay visible.
  return Math.cos(angle*Math.PI/180)>.65?3:28
}
function message(user,text){
  const row=document.createElement('div')
  const role=document.createElement('small')
  role.textContent=user?'YOU':'✳ CLAUDE · DEMO'
  row.append(role,document.createTextNode(''))
  conversation.append(row)
  row.className='visible'
  const start=performance.now()
  function type(now){
    const n=Math.floor((now-start)/20)
    row.lastChild.textContent=text.slice(0,n)
    if(!manual)conversation.scrollTop=conversation.scrollHeight
    if(n<text.length)requestAnimationFrame(type)
  }
  requestAnimationFrame(type)
}
function tap(selector){
  const target=$(selector)
  if(!target)return
  const ripple=$('#tap')
  let x=0,y=-app.scrollTop
  for(let el=target;el && el!==$('.screen');el=el.offsetParent){
    x+=el.offsetLeft
    y+=el.offsetTop
  }
  ripple.style.left=x+target.offsetWidth/2-14+'px'
  ripple.style.top=y+target.offsetHeight/2-14+'px'
  ripple.animate([{opacity:1,transform:'scale(.6)'},{opacity:0,transform:'scale(1.7)'}],{duration:570})
  target.click()
}
function scrub(){
  const start=performance.now()
  function step(now){
    if(manual)return
    const f=Math.min(1,(now-start)/2600)
    $('#scrub').value=f*91
    sample()
    if(f<1)requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
const ask=text=>()=>message(true,text)
const say=text=>()=>message(false,text)
const press=selector=>()=>tap(selector)
const down=()=>scrollToY(app.scrollHeight)
const story=[
 [7,ask('Can I save Alta Via for later?')],
 [9,say('Tap the heart. You can find it under Saved.')],
 [10,press('#save')],
 [12,ask('Show me a shorter hike.')],
 [13.5,down],
 [14,say('Blue Lake is 6.1 km. It takes about two hours.')],
 [16,press('[data-trail="1"]')],
 [18,ask('How steep is the climb?')],
 [20,say('Drag across the profile to check the elevation.')],
 [21,scrub],
 [24,ask('Save this one too. Can I see both in miles?')],
 [25,press('#save')],
 [26.5,down],
 [28,say('Switch to miles, then open Saved.')],
 [30,press('#units')],
 [32,press('#bookmarks')],
 [35,press('[data-trail="0"]')],
 [37,say('Alta Via is 5.2 miles. Blue Lake is 3.8.')],
 [40,ask('Which trail has the biggest climb?')],
 [42,say('Cedar Pass. You’ll climb about 2,657 feet.')],
 [43.5,down],
 [45,press('[data-trail="2"]')],
 [47,scrub],
 [50,ask('What’s halfway along the trail?')],
 [51.5,down],
 [53,say('Rock ledge, about 3.2 miles from the start.')],
 [56,ask('Switch back to kilometers.')],
 [58,press('#units')],
 [60,say('The ledge is 5.1 km in. The full route is 10.2 km.')],
 [63,ask('I’ll take the shorter one. Find it in Saved.')],
 [65,press('#bookmarks')],
 [67,say('Here’s Blue Lake. It’s still on your list.')],
 [69,press('[data-trail="1"]')],
 [71,scrub],
 [75,ask('Where does it end?')],
 [76.5,down],
 [78,say('At the lake shore, 6.1 km from the start.')],
 [81,()=>scrollToY(0)]
]
function runStory(){
  let cursor=0,last=performance.now(),elapsed=0
  const timer=setInterval(()=>{
    if(manual||reducedMotion.matches||cursor===story.length){clearInterval(timer);return}
    const now=performance.now()
    if(!document.hidden && !drag && Math.cos(angle*Math.PI/180)>.65)elapsed+=Math.min(150,now-last)
    last=now
    if(elapsed>=story[cursor][0]*1000)story[cursor++][1]()
  },75)
}
