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
const compact=matchMedia('(max-width: 900px), (pointer: coarse)')
const glass=$('.glass'), back=$('.back'), edge=$('.edge')
const build=$('#build'), statusText=$('#build small'), buildBar=$('#build i')

function configurePhone(){
  edge.replaceChildren()
  phone.style.transform=''
  for(const face of [glass,back,edge])face.style.transform=''
  phone.classList.remove('rear')
  if(!compact.matches){
    for(let i=18;i>0;i--){
      const layer=document.createElement('div')
      layer.className='layer'
      layer.style.transform='translateZ(-'+i+'px)'
      edge.append(layer)
    }
  }
  paintPhone()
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
  let count=0, initialized=false
  return age=>{
    const previous=count
    while(count<stops.length && age>=duration*stops[count]/time) count++
    if(!initialized || count!==previous){
      node.textContent=chunks.slice(0,count).join('')
      initialized=true
    }
    node.parentElement.classList.toggle('typing',age>=0 && count<stops.length)
    return count===stops.length
  }
}
const typePrompt=writer(promptText,fullPrompt,true,1.95)
const typeQuestion=writer(intro[0].lastChild,intro[0].lastChild.textContent,false,.95)
const typeIdea=writer(intro[1].lastChild,intro[1].lastChild.textContent,true,1.98)
const typeReady=writer($('#reply'),'Your planner is ready.',false,.68)
function draw(){
  const seconds=progress*6
  if(!getSelection().containsNode(promptText,true))typePrompt(seconds-.13)
  typeQuestion(seconds-2.27)
  typeIdea(seconds-3.46)
  const p=progress
  const label=p<.18?'Preparing build…':p<.48?'Building app…':p<.7?'Installing…':'Ready'
  if(statusText.textContent!==label)statusText.textContent=label
  if(p<.78)buildBar.style.transform='scaleX('+Math.min(1,p/.76)+')'
  // Slide one opaque cover away. The app always paints as a single solid screen.
  const reveal=Math.min(1,Math.max(0,(p-.79)/.2))
  if(reveal || !p)build.style.transform='translateY('+100*reveal+'%)'
  if(p===1)app.inert=false
  phone.classList.toggle('revealed',reveal>.05)

  intro.forEach((el,i)=>el.classList.toggle('visible',seconds>=[2.27,3.46,5.55][i]))
  typeReady(seconds-5.55)
  phone.classList.toggle('done',p===1)
}
let progress=0, elapsed=0, cursor=0, frame
window.addEventListener('load',async()=>{
  await document.fonts.ready
  configurePhone()
  if(!reducedMotion.matches)draw()
  document.documentElement.classList.remove('loading')
  renderPlan()
  renderGear()
  openTab('overview')
  startClock()
})
// The scripted tour uses the same controls and session data as a visitor.
const sheet=$('#sheet')
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const plan=[
  {name:'Brisk walk',minutes:30},
  {name:'Leg strength',minutes:20},
  {name:'Rest',minutes:0},
  {name:'Uphill walk',minutes:35},
  {name:'Core strength',minutes:15},
  {name:'Local hike',minutes:60},
  {name:'Rest',minutes:0}
]
const kit=[
  ['Clothing','Hiking boots','Gloves','Warm layers','Rain shell','Sun hat'],
  ['Navigation & safety','Map and compass','Headlamp','Spare batteries','First aid kit','Emergency shelter'],
  ['Food & water','Water bottles','Trail snacks','Extra food']
]
const packed=new Set()
const gearTotal=kit.flat().length-kit.length
let selected=0,remaining=false
const minutes=n=>n<60?n+' min':Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':'')
const tabs=[...document.querySelectorAll('[data-tab]')]
function openTab(tab){
  for(const button of tabs){
    const active=tab===button.dataset.tab
    button.setAttribute('aria-pressed',active)
    $('#'+button.dataset.tab).hidden=!active
  }
  sheet.scrollTop=0
}
for(const button of tabs)button.onclick=()=>openTab(button.dataset.tab)
$('#openPlan').onclick=()=>openTab('training')

function renderStats(){
  const sessions=plan.filter(day=>day.minutes)
  const done=sessions.filter(day=>day.done)
  const sum=entries=>entries.reduce((n,day)=>n+day.minutes,0)
  $('#duration').textContent=minutes(sum(sessions))
  $('#count').textContent=done.length+' / '+sessions.length
  $('#packed').textContent=packed.size+' / '+gearTotal
  $('#trained').max=sum(sessions)
  $('#trained').value=sum(done)
  $('#trainingStatus').textContent=minutes(sum(done))+' logged of '+minutes(sum(sessions))
  $('#gearStatus').textContent=packed.size+' of '+gearTotal+' packed'
  $('#packProgress').max=gearTotal
  $('#packProgress').value=packed.size
  $('#pending').textContent='Still to pack ('+(gearTotal-packed.size)+')'
}
function selectDay(i){
  selected=i
  $('#sample').textContent=days[i]+' · '+(plan[i].minutes?minutes(plan[i].minutes):'Rest')
  for(const button of $('#chart').children)button.setAttribute('aria-pressed',Number(button.dataset.day)===i)
}
function renderPlan(){
  plan.forEach((session,i)=>{
    const info=days[i]+' · '+session.name+(session.minutes?' · '+minutes(session.minutes):'')
    let bar=$('#chart').children[i]
    if(!bar){
      bar=document.createElement('button')
      bar.dataset.day=i
      bar.innerHTML='<i></i>'+days[i][0]
      bar.onclick=()=>selectDay(i)
      $('#chart').append(bar)
    }
    bar.setAttribute('aria-label',info+(session.done?', logged':''))
    bar.title=info
    bar.firstChild.style.height=Math.max(4,session.minutes)+'px'
    bar.classList.toggle('logged',!!session.done)
    let row=$('#days').children[i]
    if(!row){
      row=document.createElement('button')
      row.innerHTML='<small>'+days[i]+'</small><span></span><i></i>'
      row.onclick=()=>{
        const day=plan[i]
        day.done=!day.done
        selected=i
        renderPlan()
        feedback(day.done?minutes(day.minutes)+' logged':'Session unmarked')
      }
      $('#days').append(row)
    }
    row.disabled=!session.minutes
    row.setAttribute('aria-pressed',!!session.done)
    row.querySelector('span').textContent=session.name+(session.minutes?' · '+session.minutes+'m':'')
  })
  $('#move').textContent='Move hike to '+(plan[5].minutes?'Sunday':'Saturday')
  selectDay(selected)
  renderStats()
}
const move=document.createElement('button')
move.id='move'
move.className='primary'
$('#days').after(move)
move.onclick=()=>{
  const saturday=plan[5]
  plan[5]=plan[6]
  plan[6]=saturday
  selected=plan[5].minutes?5:6
  renderPlan()
  feedback('Hike moved to '+(selected===5?'Saturday':'Sunday'))
}

function renderGear(){
  $('#pending').setAttribute('aria-pressed',remaining)
  $('#all').setAttribute('aria-pressed',!remaining)
  $('#items').replaceChildren()
  kit.forEach(([category,...items])=>{
    const visible=items.filter(name=>!remaining || !packed.has(name))
    if(!visible.length)return
    const heading=document.createElement('strong')
    heading.textContent=category
    $('#items').append(heading)
    visible.forEach(name=>{
      const button=document.createElement('button')
      button.dataset.item=name
      button.textContent=name
      button.append(document.createElement('i'))
      button.setAttribute('aria-pressed',packed.has(name))
      button.onclick=()=>{
        if(packed.has(name))packed.delete(name)
        else packed.add(name)
        button.setAttribute('aria-pressed',packed.has(name))
        renderStats()
        if(remaining){
          const focused=button.matches(':focus-visible')
          const pos=sheet.scrollTop
          const next=button.nextElementSibling?.dataset.item
          renderGear()
          sheet.scrollTop=pos
          if(focused){
            const focus=next?itemButton(next):$('#items button')||$('#all')
            focus.focus()
          }
        }
      }
      $('#items').append(button)
    })
  })
  if(!$('#items').childElementCount)$('#items').textContent='All listed items packed.'
}
function itemButton(name){return $('[data-item="'+name+'"]')}
for(const id of ['all','pending'])$('#'+id).onclick=()=>{
  remaining=id==='pending'
  renderGear()
  sheet.scrollTop=0
}
function scrollToY(top){
  sheet.scrollTo({top,behavior:reducedMotion.matches?'instant':'smooth'})
}
let feedbackTimer
function feedback(text){
  clearTimeout(feedbackTimer)
  $('#feedback').textContent=text
  feedbackTimer=setTimeout(()=>$('#feedback').textContent='',1350)
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const model=$('.model')
let angle=-16, direction=1, lastTime=0, drag=null, manual=false, ignoreClick=false
let turnSpeed=0
function paintPhone(){
  if(!compact.matches){
    phone.style.transform='rotateX(3deg) rotateY('+angle+'deg) rotateZ(4deg)'
    return
  }
  // Project a 292px wide, 18px thick handset onto two flat surfaces. No
  // interleaved depth planes or mirrored text on mobile GPUs.
  const yaw=angle*Math.PI/180
  const c=Math.cos(yaw), s=Math.sin(yaw)
  const rear=c<0
  phone.classList.toggle('rear',rear)
  const face=rear?back:glass
  const depth=9*s*(rear?-1:1)
  face.style.transform='translateX('+depth+'px) scaleX('+Math.abs(c)+')'
  edge.style.transform='scaleX('+(Math.abs(c)+18*Math.abs(s)/292)+')'
}
compact.addEventListener('change',configurePhone)
function startClock(){
  cancelAnimationFrame(frame)
  lastTime=performance.now()
  if(reducedMotion.matches){
    angle=-9
    progress=1
    elapsed=Math.max(elapsed,6.3)
    draw()
    typeReady(Infinity)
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
    const target=-16*Math.cos(elapsed*Math.PI/14)
    const delta=(target-angle%360+540)%360-180
    // Ease back from any manual spin without jumping across the 360° boundary.
    angle+=delta*(1-Math.exp(-dt*2))
    if(Math.abs(delta)>30){
      paintPhone()
      return
    }
  }else if(now>resumeAfter && !model.matches(':focus-visible,:has(:focus-visible)')){
    turnSpeed+=(8-turnSpeed)*(1-Math.exp(-dt*.65))
    angle+=direction*dt*turnSpeed
  }
  paintPhone()
  elapsed+=dt
  if(progress<1){
    progress=Math.min(1,elapsed/6)
    draw()
  }
  if(progress===1 && elapsed<6.45)typeReady(elapsed-5.55)
  if(presenting && elapsed>=story[cursor][0])story[cursor++][1]()
  if(activeMessage){
    if(activeMessage(elapsed))activeMessage=null
  }
}
model.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return
  ignoreClick=false
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX}
})
model.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!ignoreClick){
    const x=Math.abs(e.clientX-drag.x), y=Math.abs(e.clientY-drag.y)
    if(Math.max(x,y)<5)return
    if(y>x){drag=null;return}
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
// Follow only when a line wraps or a message appears, not on every frame.
const chatSize=new ResizeObserver(followChat)
chatSize.observe(conversation)
for(const row of conversation.children)chatSize.observe(row)
let resumeAfter=0
function takeOver(){
  resumeAfter=performance.now()+6000
  if(manual)return
  manual=true
  sheet.scrollTo({top:sheet.scrollTop,behavior:'instant'})
}
let activeMessage
function message(user,text){
  if(typeof text==='function')text=text()
  const row=document.createElement('div')
  const role=document.createElement('small')
  role.textContent=user?'You':'✳ Claude'
  row.append(role,document.createTextNode(''))
  conversation.append(row)
  chatSize.observe(row)
  row.className=user?'user visible':'claude visible'
  const start=elapsed
  if(activeMessage)activeMessage(Infinity)
  const type=writer(row.lastChild,text,user)
  activeMessage=now=>type(now-start)
}
function tap(target){
  if(!target)return
  const ripple=$('#tap')
  let x=0,y=0
  for(let el=target;el && el!==$('.screen');el=el.offsetParent){
    x+=el.offsetLeft
    y+=el.offsetTop-el.scrollTop
  }
  ripple.style.left=x+target.offsetWidth/2-14+'px'
  ripple.style.top=y+target.offsetHeight/2-14+'px'
  ripple.animate([{opacity:1,transform:'scale(.6)'},{opacity:0,transform:'scale(1.7)'}],{duration:570})
  target.click()
}
const ask=text=>()=>message(true,text)
const say=text=>()=>message(false,text)
const press=selector=>()=>tap($(selector))
const pack=name=>()=>tap(itemButton(name))
const story=[
  [6.3,ask('Can you plan my workouts for the week?')],
  [8.6,press('#openPlan')],
  [8.7,say('Here’s a sample week. Two walks, two strength sessions and a Saturday hike.')],
  [11.6,ask('I did Monday’s walk. Can we hike Sunday instead?')],
  [14.2,press('#days button')],
  [14.4,say('Logged your 30 minutes. I’ll move the hike to Sunday.')],
  [15.8,press('#move')],
  [17.2,press('[data-tab="overview"]')],
  [17.7,ask('What gear should I pack?')],
  [19.25,press('[data-tab="gear"]')],
  [19.4,say('Here’s a starter list. Check it with your local guide.')],
  [20.1,()=>scrollToY(sheet.scrollHeight)],
  [21.6,()=>scrollToY(0)],
  [21.8,ask('My boots, gloves and headlamp are packed.')],
  [24.1,pack('Hiking boots')],
  [24.8,pack('Gloves')],
  [25.1,()=>scrollToY(245)],
  [25.95,pack('Headlamp')],
  [26.3,say(()=>packed.size+' packed. Here are the '+(gearTotal-packed.size)+' items left to check.')],
  [26.9,()=>scrollToY(0)],
  [27.65,press('#pending')],
  [29.9,press('[data-tab="overview"]')]
]
