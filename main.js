const $ = selector => document.querySelector(selector)
const phone = $('#phone'), app = $('#app'), seek = $('#seek'), pause = $('#pause')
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
const logs = ['$ Build a trail explorer','› Compose   Explore.kt','› Render    landscape + stats','› Connect   trail actions','✓ Ready     Try Next trail →']
let progress = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0
let playing = progress < 1, last = 0, frame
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
  $('#log').textContent = logs.slice(0,p===1?5:2+Math.floor(p*3)).slice(-4).join('\n')
  seek.value = p*1000
  pause.textContent = playing?'Ⅱ':'▶'
  pause.setAttribute('aria-label',playing?'Pause demo':'Play demo')
}
function tick(now){
  if(last) progress = Math.min(1,progress+(now-last)/9000)
  last = now
  playing = progress<1
  draw()
  if(playing) frame=requestAnimationFrame(tick)
}
function run(play){
  cancelAnimationFrame(frame)
  playing=play
  last=0
  if(play && progress===1) progress=0
  draw()
  if(play) frame=requestAnimationFrame(tick)
}
pause.onclick=()=>run(!playing)
$('#replay').onclick=()=>{progress=0;run(true)}
seek.oninput=()=>{progress=seek.value/1000;run(false)}
run(playing)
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
let timer
document.querySelectorAll('[data-copy]').forEach(button=>button.onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('#prompt').textContent)
    $('#status').textContent='Prompt copied'
  }catch{
    $('#prompt').scrollIntoView({block:'center'})
    getSelection().selectAllChildren($('#prompt'))
    $('#status').textContent='Prompt selected. Use Copy.'
  }
  clearTimeout(timer)
  timer=setTimeout(()=>$('#status').textContent='',2400)
})
