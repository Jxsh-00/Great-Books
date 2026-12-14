import {clamp,timeline,smooth} from './timeline.js'
const $=s=>document.querySelector(s)
const shot=$('.shot'),canvas=$('canvas'),menu=$('dialog'),select=$('select')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const marks=[...document.querySelectorAll('.local a')]
const lines=[...$('#lines').content.children]
const params=new URLSearchParams(location.search)
const debug=params.has('review'),fixed=debug&&params.has('time')
let lastQuality='auto'
let width,height,range,progress=0,active=-1,raf=0,stage,loading=false,fault=false
let visible=true,previous=0,clock=fixed?Number(params.get('time')):1.6,low=false,dirty=true,sound
const samples=[],durations=[]
if(['high','lean','static'].includes(params.get('quality')))select.value=params.get('quality')
const isStill=()=>fault||select.value==='static'||motion.matches
const awake=()=>visible&&!document.hidden&&!menu.open
function status(message){$('output').textContent=message}
function request(){if(!raf && awake())raf=requestAnimationFrame(frame)}
function go(p){scrollTo({top:clamp(p)*range,behavior:'instant'});dirty=true;request()}
function measure(){
  width=shot.clientWidth;height=shot.clientHeight
  range=Math.max(1,document.documentElement.scrollHeight-innerHeight)
}
function resize(){
  const saved=progress
  measure();stage?.resize(width,height,low)
  go(saved)
}
function renderUI(beat){
  const i=beat.index
  const k=smooth(0,.25,progress)
  shot.style.setProperty('--top',(66-18*k)+'%')
  shot.style.setProperty('--left',(7+2*k)+'%')
  shot.style.setProperty('--size',(4.4+1.15*k)+'vw')
  shot.style.setProperty('--p',100*progress+'%')
  $('h1').style.opacity=isStill()?1:beat.fade
  for(const a of document.querySelectorAll('.read,.readlink')){
    a.href='reader.html?from='+progress.toFixed(6)+'&quality='+select.value+a.hash
  }
  // An arrow always goes to the next marker in its own direction, even
  // between markers, where the nearest caption may already have changed.
  const stop=progress*4
  for(const [a,index] of [[$('.arrows a'),Math.ceil(stop-.001)-1],[$('.arrows a:last-child'),Math.floor(stop+.001)+1]]){
    const disabled=index<0||index>4
    a.href=marks[clamp(index,0,4)].hash
    a.setAttribute('aria-disabled',String(disabled))
    a.tabIndex=disabled?-1:0
  }
  if(i===active)return
  active=i
  $('h1').innerHTML=lines[i].innerHTML
  marks.forEach((a,j)=>j===i?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'))
  if(!stage||isStill()){
    $('source').srcset='stills/phone-'+i*25+'.webp'
    $('picture img').src='stills/wide-'+i*25+'.webp'
  }
}
function syncStillControl(){
  const still=isStill(),locked=fault||motion.matches
  $('.still span').textContent=still?'Still':'Stills'
  $('.still').setAttribute('aria-pressed',String(still))
  $('.still').setAttribute('aria-label',locked?'Still view. Open display options':still?'Resume the moving ocean':'Switch to still images')
}
function fail(reason){
  fault=true
  syncStillControl()
  console.warn('Static open sea:',reason)
  document.body.classList.remove('live')
  status('Still view · 3D unavailable')
  active=-1;dirty=true
  request()
}
function frame(now){
  raf=0
  if(!awake())return
  const ms=previous?now-previous:0,dt=Math.min(ms/1000,.06)
  previous=now
  progress=clamp(scrollY/range)
  const beat=timeline(progress,width/height)
  if(dirty){renderUI(beat);dirty=false}
  if(!stage||isStill())return
  try{
    if(!fixed)clock+=dt
    stage.draw(beat,clock,dt,fixed)
    if(fault)return
    document.body.classList.add('live')
    if(ms>0 && !fixed){
      if(debug){samples.push(ms);if(samples.length>1200)samples.shift()}
      if(select.value==='auto'&&!low){
        durations.push(ms)
        if(durations.length>=90){
          const median=durations.sort((a,b)=>a-b)[45]
          durations.length=0
          if(median>24){low=true;stage.resize(width,height,true)}
        }
      }
    }
    if(!fixed)request()
  }catch(error){fail(error.message)}
}
async function configure(){
  const still=isStill()
  document.body.classList.toggle('live',!!stage&&!still)
  syncStillControl()
  if(select.value!=='static')lastQuality=select.value
  if(!fault)status(motion.matches?'Reduced motion · Still view':'')
  active=-1;previous=0;dirty=true;durations.length=0
  low=select.value==='lean'
  request()
  if(still||loading)return
  try{
    if(!stage){
      loading=true
      const {createStage}=await import('./stage.js')
      if(!isStill())stage=createStage(canvas,fail)
    }
    stage?.resize(width,height,low)
    dirty=true;request()
  }catch(e){fail(e.message)}finally{loading=false}
}
function suspension(){
  previous=0
  if(awake()){if(sound && $('.sound').getAttribute('aria-pressed')==='true')sound.resume();request()}
  else{sound?.suspend();cancelAnimationFrame(raf);raf=0}
}
document.addEventListener('visibilitychange',suspension)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;suspension()}).observe(shot)
addEventListener('pagehide',e=>{
  cancelAnimationFrame(raf);raf=0
  if(!e.persisted){stage?.dispose();sound?.close()}
  else sound?.suspend()
})
addEventListener('pageshow',suspension)
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('Context lost')})
canvas.addEventListener('webglcontextrestored',()=>{stage?.dispose();stage=null;fault=false;configure()})
motion.addEventListener('change',configure)
select.onchange=configure
$('.still').onclick=()=>{
  if(motion.matches||fault){menu.showModal();suspension();return}
  select.value=isStill()?lastQuality:'static';configure()
}
for(const btn of document.querySelectorAll('.chap,.chapter')){
  btn.onclick=()=>{menu.showModal();suspension()}
}
menu.onclose=suspension
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#sea-"]')
  if(!link||event.ctrlKey||event.metaKey||event.shiftKey)return
  event.preventDefault()
  if(link.getAttribute('aria-disabled')==='true')return
  if(menu.open)menu.close()
  go(Number(link.hash.split('-')[1])/100)
})
addEventListener('scroll',()=>{dirty=true;request()},{passive:true})
addEventListener('resize',resize)
$('.sound').onclick=async()=>{
  try{
    if(!sound){
      sound=new AudioContext()
      const buffer=sound.createBuffer(1,sound.sampleRate*8,sound.sampleRate),data=buffer.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(.085+.037*Math.cos(i*4*Math.PI/data.length))
      const source=sound.createBufferSource(),filter=sound.createBiquadFilter()
      filter.type='lowpass';filter.frequency.value=780
      source.buffer=buffer;source.loop=true;source.connect(filter).connect(sound.destination);source.start()
    }
    const on=$('.sound').getAttribute('aria-pressed')==='false'
    if(on)await sound.resume();else await sound.suspend()
    $('.sound').setAttribute('aria-pressed',String(on));$('#soundState').textContent=on?'On':'Off'
  }catch{status('Audio unavailable')}
}
measure()
const target=location.hash.match(/^#sea-(\d+)$/)
if(target||params.has('at'))go(target?Number(target[1])/100:Number(params.get('at'))||0)
configure()
if(debug)window.seaReview={
  get state(){return {progress,clock,active,low,fault,stats:stage?.stats(),shot:timeline(progress,width/height)}},
  get samples(){return samples.slice()},reset(){samples.length=0},
  still(){if(!stage||isStill())return;stage.draw(timeline(progress,width/height),clock,0,true);return canvas.toDataURL('image/webp',.86)}
}
