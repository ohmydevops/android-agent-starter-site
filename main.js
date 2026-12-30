const promptText = document.querySelector('#prompt')
const label = document.querySelector('#copy b')
let timer
document.querySelector('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(promptText.textContent)
    label.textContent = 'Copied!'
    startDemo()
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
const source = `package trails.ui

import androidx.compose.*

@Composable
fun Explore(trail: Trail) {
  Column {
    Header("Explore")
    Landscape(trail.image)
    Text(trail.name)
    Row {
      Distance(trail.km)
      Ascent(trail.rise)
      Duration(trail.time)
    }
    Profile(trail.points)
    Button(onClick = next) {
      Text("Next trail")
    }
  }
}`
function draw(){
  const p = progress, reveal = Math.min(1,Math.max(0,(p-.32)/.64))
  const t = Math.cos(p*Math.PI)*.5+.5
  phone.style.transform = 'rotateX('+(3+9*t)+'deg) rotateY('+(-9-23*t)+'deg) rotateZ('+(4+5*t)+'deg)'
  $('#code').innerHTML = source.slice(0,Math.floor(source.length*Math.min(1,.16+p*2))).replace(/(@Composable|fun|import|package)/g,'<b>$1</b>').replace(/("[^"]*")/g,'<i>$1</i>')+'▍'
  app.style.clipPath = 'inset(0 0 '+(100-reveal*100)+'%)'
  app.inert = p<1
  $('#beam').style.top = reveal*100+'%'
  $('#beam').hidden = !reveal || reveal===1
  $('.mobile-top').style.color = reveal>.04 ? '#142f29' : 'white'
  $('.chin').style.color = reveal>.98 ? '#142f29' : 'white'

  document.querySelectorAll('.conversation div').forEach((el,i)=>el.classList.toggle('visible',p>=[.03,.15,.25][i]))
  $('#reply').textContent=p===1?'✓ App ready. Try Next trail.':p>.64?'› Rendering trail profiles…':'› Building the app in Kotlin…'
  phone.classList.toggle('done',p===1)
}
let progress=0, frame
function startDemo(){
  cancelAnimationFrame(frame)
  const start=performance.now()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function tick(now){
    progress=reduced?1:Math.min(1,(now-start)/10500)
    draw()
    if(progress<1) frame=requestAnimationFrame(tick)
  }
  tick(start)
}
window.addEventListener('load',async()=>{
  await document.fonts.ready
  document.documentElement.classList.remove('loading')
  startDemo()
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
  $('.route svg').style.transform=['none','scaleX(-1) scaleY(.65)','scaleY(1.15)'][index]
  $('#save').textContent=saved.has(index)?'♥':'♡'
  $('#save').setAttribute('aria-pressed',saved.has(index))
}
$('#next').onclick=()=>{index=(index+1)%trails.length;renderTrail()}
$('#save').onclick=()=>{saved.has(index)?saved.delete(index):saved.add(index);renderTrail()}
