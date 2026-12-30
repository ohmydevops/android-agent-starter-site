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
const intro = [...document.querySelectorAll('.conversation div')]
// Precompute uneven keystrokes so dropped frames don't change the timing.
// The repository URL arrives as a paste, the rest in short bursts.
function writer(node,text,user,seconds){
  const chunks=text.match(/https?:\/\/\S+|[\s\S]/gu)
  let time=0
  const stops=chunks.map((chunk,i)=>{
    const gap=[.82,1.14,.91,.72,1.24,.84,1.05][i%7]
    time+=chunk.length>1?4:/[.!?\n]/.test(chunk)?3.7:/[ ,]/.test(chunk)?1.55:gap
    return time
  })
  const duration=seconds ?? time*(user ? .043 : .029)
  let count=0
  return age=>{
    const previous=count
    while(count<stops.length && age>=duration*stops[count]/time) count++
    if(count!==previous || !count)node.textContent=chunks.slice(0,count).join('')
    node.parentElement.classList.toggle('typing',age>=0 && count<stops.length)
    return count===stops.length
  }
}
const typePrompt=writer(promptText,fullPrompt,true,1.95)
const typeQuestion=writer(intro[0].lastChild,intro[0].lastChild.textContent,false,.95)
const typeIdea=writer(intro[1].lastChild,intro[1].lastChild.textContent,true,1.98)
function draw(){
  const seconds=progress*6
  if(!getSelection().containsNode(promptText,true))typePrompt(seconds-.13)
  typeQuestion(seconds-2.27)
  typeIdea(seconds-3.46)
  const p = progress, reveal = Math.min(1,Math.max(0,(p-.59)/.4))
  $('#build i').style.transform='scaleX('+Math.min(1,p/.77)+')'
  $('#build small').textContent=p<.18?'Preparing build…':p<.48?'Building app…':p<.7?'Installing…':'Ready'
  app.style.clipPath = 'inset(0 0 '+(100-reveal*100)+'%)'
  app.inert = p<1
  $('#beam').style.top = reveal*100+'%'
  $('#beam').hidden = !reveal || reveal===1
  $('.mobile-top').style.color = reveal>.04 ? '#142f29' : 'white'
  $('.chin').style.color = reveal>.98 ? '#142f29' : 'white'

  intro.forEach((el,i)=>el.classList.toggle('visible',seconds>=[2.27,3.46,5.55][i]))
  $('#reply').textContent=p===1?'✓ App ready. Try Next trail.':'› Finishing the build…'
  followChat()
  phone.classList.toggle('done',p===1)
}
let progress=0, elapsed=0, cursor=0, frame
window.addEventListener('load',async()=>{
  await document.fonts.ready
  document.documentElement.classList.remove('loading')
  renderTrail()
  startClock()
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
let feedbackTimer
function feedback(text){
  clearTimeout(feedbackTimer)
  $('#feedback').textContent=text
  feedbackTimer=setTimeout(()=>$('#feedback').textContent='',1700)
}
$('#save').onclick=()=>{
  saved.has(index)?saved.delete(index):saved.add(index)
  const position=$('#scrub').value
  renderTrail()
  setPosition(position)
  feedback(saved.has(index)?'♥  '+trails[index][0]+' saved':'Removed from Saved')
}

const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const model=$('.model')
let angle=-16, direction=1, lastTime=0, drag=null, manual=false, ignoreClick=false
let turnSpeed=0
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
  $('.more ol').replaceChildren()
  stops[index].forEach((name,i)=>{
    const row=document.createElement('li')
    const button=document.createElement('button')
    button.innerHTML=name+'<b></b>'
    button.onclick=()=>{
      setPosition(i*50)
      scrollToY($('.route').offsetTop-94)
    }
    row.append(button)
    $('.more ol').append(row)
  })
  $('#bookmarks').textContent=onlySaved?'All trails':'Saved ('+saved.size+')'
  $('#listTitle').textContent=onlySaved?'Saved trails':'Explore more'
  $('#routes').replaceChildren()
  if(onlySaved && !saved.size)$('#routes').innerHTML='<p>Tap the heart to save a trail.</p>'
  trails.forEach(([name,,,,,hue],i)=>{
    if(onlySaved?!saved.has(i):i===index)return
    const button=document.createElement('button')
    button.innerHTML='<img src="summit.svg" alt="" style="filter:hue-rotate('+hue+'deg)"><span>'+name+'<small></small></span> →'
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
function paintPhone(){
  phone.style.transform='rotateX(3deg) rotateY('+angle+'deg) rotateZ(4deg)'
}
function startClock(){
  cancelAnimationFrame(frame)
  lastTime=performance.now()
  if(reducedMotion.matches){
    angle=-9
    progress=1
    elapsed=Math.max(elapsed,6)
    draw()
    paintPhone()
    return
  }
  tick(lastTime)
}
function tick(now){
  const dt=Math.min(.15,(now-lastTime)/1000)
  lastTime=now
  frame=requestAnimationFrame(tick)
  if(document.hidden || drag)return

  // The dialogue, app controls and gentle tilt share one visible-time clock.
  const presenting=!manual && cursor<story.length
  if(presenting){
    const target=-16*Math.cos(elapsed*Math.PI/21)
    const delta=(target-angle%360+540)%360-180
    // Ease back from any manual spin without jumping across the 360° boundary.
    angle+=delta*(1-Math.exp(-dt*2))
    if(Math.abs(delta)>30){
      paintPhone()
      return
    }
  }else if(!model.matches(':focus-visible,:has(:focus-visible)')){
    turnSpeed+=(8-turnSpeed)*(1-Math.exp(-dt*.65))
    angle+=direction*dt*turnSpeed
  }
  paintPhone()
  elapsed+=dt
  if(progress<1){
    progress=Math.min(1,elapsed/6)
    draw()
  }
  if(presenting && elapsed>=story[cursor][0])story[cursor++][1]()
  if(activeMessage){
    if(activeMessage(elapsed))activeMessage=null
    followChat()
  }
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
  paintPhone()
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
  else if(e.isTrusted && e.target.closest('button,input'))takeOver()
},true)
model.addEventListener('keydown',e=>{
  if(e.target!==model || !['ArrowLeft','ArrowRight'].includes(e.key))return
  takeOver()
  direction=e.key==='ArrowRight'?1:-1
  angle+=direction*15
  paintPhone()
  e.preventDefault()
})
app.addEventListener('wheel',takeOver,{passive:true})
app.addEventListener('touchmove',()=>{if(!ignoreClick && !drag)takeOver()},{passive:true})
app.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))takeOver()})
reducedMotion.addEventListener('change',startClock)

const conversation=$('.conversation')
let follow=true
function followChat(){
  if(follow)conversation.scrollTop=conversation.scrollHeight
}
conversation.addEventListener('scroll',()=>{
  conversation.classList.toggle('scrolled',conversation.scrollTop>0)
  follow=conversation.scrollHeight-conversation.clientHeight-conversation.scrollTop<12
})
window.addEventListener('resize',followChat)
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
  document.querySelectorAll('#routes button').forEach(button=>{
    const trail=trails[button.dataset.trail]
    button.querySelector('small').textContent=distance(parseFloat(trail[2]))+' · ↑ '+height(parseFloat(trail[3]))
  })
  sample()
}
function setPosition(percent){
  $('#scrub').value=percent
  sample()
}
function sample(){
  const f=$('#scrub').value/100
  // The slider measures distance along the x-axis, not the length of the SVG line.
  const profile=points[index]
  const x=f*(profile.length-1)
  const left=Math.min(Math.floor(x),profile.length-2)
  const y=profile[left]+(profile[left+1]-profile[left])*(x-left)
  let marker=$('.route circle')
  if(!marker){
    marker=document.createElementNS('http://www.w3.org/2000/svg','circle')
    marker.setAttribute('r',4)
    marker.setAttribute('fill','#124837')
    $('.route svg').append(marker)
  }
  marker.setAttribute('cx',f*250)
  marker.setAttribute('cy',y)
  const totalClimb=profile.reduce((sum,v,i)=>sum+(i?Math.max(0,profile[i-1]-v):0),0)
  const elevation=[1450,2360,960][index]+(profile[0]-y)*parseFloat(trails[index][3])/totalClimb
  $('#sample').textContent=distance(f*parseFloat(trails[index][2]))+' · '+height(elevation)
  const stop=stops[index][f*2]
  $('#scrub').setAttribute('aria-valuetext',(stop?stop+', ':'')+$('#sample').textContent)
  document.querySelectorAll('.more li').forEach((row,i)=>row.classList.toggle('selected',i===f*2))
}
$('#scrub').oninput=sample
$('#units').onclick=()=>{
  imperial=!imperial
  updateUnits()
  feedback(imperial?'Miles and feet':'Kilometers and meters')
}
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
let activeMessage
function message(user,text){
  if(typeof text==='function')text=text()
  const row=document.createElement('div')
  const role=document.createElement('small')
  role.textContent=user?'You':'✳ Claude'
  row.append(role,document.createTextNode(''))
  conversation.append(row)
  row.className=user?'user visible':'claude visible'
  const start=elapsed
  const type=writer(row.lastChild,text,user)
  activeMessage=now=>type(now-start)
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
    setPosition(f*100)
    if(f<1)requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
const ask=text=>()=>message(true,text)
const say=text=>()=>message(false,text)
const press=selector=>()=>tap(selector)
const down=()=>scrollToY(app.scrollHeight)
const trailKm=i=>parseFloat(trails[i][2])
const climb=i=>parseFloat(trails[i][3])
const shortest=ids=>ids.reduce((a,b)=>trailKm(a)<trailKm(b)?a:b)
const openTrail=i=>tap('[data-trail="'+i+'"]')
const story=[
 [7,ask('Can I save Alta Via for later?')],
 [9,say('Tap the heart to save it.')],
 [10,press('#save')],
 [12,ask('Show me a shorter hike.')],
 [13.5,down],
 [14,say('Let’s open the shortest trail on the list.')],
 [16,()=>openTrail(shortest(trails.map((_,i)=>i)))],
 [18,ask('How much climbing is there?')],
 [20,say(()=>trails[index][0]+' gains '+$('#rise').textContent+'. Drag along the profile to see the elevation.')],
 [22.5,scrub],
 [25.3,ask('Save it too. Show both in miles.')],
 [27,press('#save')],
 [27.8,down],
 [28.3,say('Switch to miles, then open Saved.')],
 [30,press('#units')],
 [32,press('#bookmarks')],
 [35,say(()=>Array.from(saved,i=>trails[i][0]+' is '+distance(trailKm(i))).join('. ')+'.')],
 [38,press('#bookmarks')],
 [40,ask('Which trail has the biggest climb?')],
 [42.25,()=>openTrail(trails.map((_,i)=>i).reduce((a,b)=>climb(a)>climb(b)?a:b))],
 [43,say(()=>trails[index][0]+'. You’ll climb '+$('#rise').textContent+' over '+$('#distance').textContent+'.')],
 [47,scrub],
 [50,ask('What’s halfway along the trail?')],
 [51.5,down],
 [52.5,press('.more li:nth-child(2) button')],
 [53,say(()=>stops[index][1]+' is halfway, '+distance(trailKm(index)/2)+' from the start.')],
 [56,ask('Switch back to kilometers.')],
 [57.5,down],
 [58,press('#units')],
 [60,say(()=>stops[index][1]+' is '+distance(trailKm(index)/2)+' in. The full route is '+$('#distance').textContent+'.')],
 [63,ask('Find the shorter hike in Saved.')],
 [65,press('#bookmarks')],
 [66.5,say(()=>trails[shortest([...saved])][0]+' is the shorter of your two saved hikes.')],
 [69,()=>openTrail(shortest([...saved]))],
 [71,scrub],
 [75,ask('Where does it end?')],
 [76.5,down],
 [77.5,press('.more li:last-child button')],
 [78,say(()=>stops[index][2]+' is the last stop, '+$('#distance').textContent+' from the start.')],
 [81,()=>scrollToY(0)]
]
