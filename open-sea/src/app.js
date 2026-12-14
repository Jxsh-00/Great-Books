import {journey} from './journey.js'
import {controls} from './controls.js'
import {studies,frameAt} from './studies.js'
import {clamp,smooth} from './timeline.js'
const $=s=>document.querySelector(s)
const shot=$('.shot'),canvas=$('canvas'),menu=$('dialog'),select=$('select')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const marks=[...document.querySelectorAll('.local a')]
const lines=[...$('#lines').content.children]
const params=new URLSearchParams(location.search)
const debug=params.has('review'),fixed=debug&&params.has('time')
const id=Object.hasOwn(studies,params.get('study'))?params.get('study'):'sea'
const posters={
  sea:[0,25,50,75,100],harbor:['harbor','harbor','harbor',25,25],
  return:[25,25,'return','return','return'],light:[25,25,'light','night','night'],
  dive:[50,50,'dive','dive','dive']
}
const seaDescription=$('picture img').alt
const story=!params.has('study')
if(!story){
  $('.title').remove();$('.begin').remove()
  shot.removeAttribute('data-scene')
  $('.read').hash='t4'
}
const timeline=(p,aspect)=>story?journey(p,aspect):frameAt(id,p,aspect)
const ui=story?controls(go):null
if(id!=='sea'){
  const [number,name,topic,link,caption,labels,description]=studies[id]
  document.title=name+' · Asset study'
  document.body.dataset.study=id
  $('main').setAttribute('aria-label',document.title)
  $('.brand').setAttribute('aria-label','Great Books, '+name)
  $('.local').setAttribute('aria-label',name+' viewpoints')
  $('.chapter span').firstChild.data=number+' '
  $('.chapter').lastChild.data=name
  const seg=[...$('.track').children]
  seg.forEach((el,i)=>el.className=i===Number(number)-1?'now':i<Number(number)-1?'lit':'')
  $('#title').textContent=name
  $('dialog p').textContent=['harbor','return'].includes(id)?'Blockout · Imagined Cuban waterfront':'Technical study'
  $('picture img').alt=description
  $('.deep').childNodes[1].data=link
  $('.deep').hash=$('.read').hash='t'+topic
  labels.split('|').forEach((label,i)=>{
    marks[i].setAttribute('aria-label',i*25+'% · '+label)
    menu.querySelectorAll('nav a')[i].childNodes[1].data=label
    lines[i].innerHTML=caption
  })
}
let commanded
let lastQuality='auto'
let width,height,range,progress=0,active=-1,raf=0,stage,loading=false,fault=false
let visible=true,previous=0,clock=fixed?Number(params.get('time')):1.6,low=false,dirty=true,sound
const samples=[],durations=[]
if(['high','lean','static'].includes(params.get('quality')))select.value=params.get('quality')
const isStill=()=>fault||select.value==='static'||motion.matches
let leaving=false
const awake=()=>!leaving&&visible&&!document.hidden&&!menu.open
function status(message){$('output').textContent=message}
function request(){if(!raf && awake())raf=requestAnimationFrame(frame)}
function go(p){
  const value=clamp(p)
  scrollTo({top:value*range,behavior:'instant'})
  commanded={y:scrollY,value}
  // Publish the route now. Resize and guide clicks can precede the next frame.
  progress=value
  if(story)renderUI(timeline(value,width/height))
  dirty=true;request()
}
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
  if(story)return ui.render(beat,isStill()||!stage,select.value)
  const i=beat.index
  const k=smooth(0,.25,progress)
  if(id==='harbor'||id==='return'){
    const atSea=beat.shore<.65
    shot.classList.toggle('offshore',atSea)
    shot.style.setProperty('--coast',isStill()?1:smooth(0,.19,Math.abs(beat.shore-.65)))
  }
  shot.style.setProperty('--top',(66-18*k)+'%')
  shot.style.setProperty('--left',(7+2*k)+'%')
  shot.style.setProperty('--size',(4.4+1.15*k)+'vw')
  shot.style.setProperty('--p',100*progress+'%')
  $('h1').style.opacity=isStill()||id!=='sea'?1:beat.fade
  for(const a of document.querySelectorAll('.read,.readlink')){
    a.href='reader.html?from='+progress.toFixed(6)+'&quality='+select.value+'&study='+id+a.hash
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
    const key=posters[id][i]
    $('picture img').alt=typeof key==='number'?seaDescription:studies[id][6]
    $('source').srcset='stills/phone-'+key+'.webp'
    $('picture img').src='stills/wide-'+key+'.webp'
  }
}
function syncStillControl(){
  const still=isStill(),locked=fault||motion.matches
  $('.still span').textContent=still?'Still':'Stills'
  $('.still').setAttribute('aria-pressed',String(still))
  $('.still').setAttribute('aria-label',locked?'Still view. Open display options':still?'Still · Resume the moving ocean':'Stills · Switch to still images')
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
let mixKey='',filter,gain
function ambience(beat){
  if(!sound||!filter)return
  const key=beat.depth?'deep':beat.night>.45?'night':beat.shore>.5?'quay':'sea'
  if(key===mixKey)return
  mixKey=key
  const [cutoff,volume]={deep:[235,.44],quay:[580,.62],night:[390,.53],sea:[970,.92]}[key]
  filter.frequency.setTargetAtTime(cutoff,sound.currentTime,.42)
  gain.gain.setTargetAtTime(volume,sound.currentTime,.53)
}
const modules={catch:()=>import('./catch.js'),harbor:()=>import('./harbor.js'),dive:()=>import('./dive.js')}
const pending=new Set(),loaded=new Set()
let wanted=[]
function prepare(beat){
  const n=beat.c.number
  if(n===1&&beat.p===0&&!stage.stats().frame)return true
  wanted=Object.keys(modules).filter(k=>k==='harbor'?n<=4||n>=9||n===8&&beat.p>.6:k==='catch'?n>=8||n===7&&beat.p>.65:n===6||n===7&&beat.p<.52)
  if(n===5&&beat.p<.42)wanted.push('harbor')
  if(n===5&&beat.p>.53)wanted.push('dive')
  if(n===10&&beat.p>.68)wanted=[]
  // Three bounded slots. Reusing them avoids rebuilding the waterfront
  // during fast reversals. Still mode and page teardown release them.
  for(const key of wanted)if(!pending.has(key)&&!loaded.has(key)){
    pending.add(key)
    modules[key]().then(module=>{
      if(stage&&!isStill()&&wanted.includes(key)){
        stage.mount(key,module);loaded.add(key)
      }
    }).catch(e=>{if(wanted.includes(key))fail(e.message)}).finally(()=>{
      pending.delete(key);dirty=true;request()
    })
  }
  return (!beat.environment||loaded.has(beat.environment))&&(beat.bones==null||!wanted.includes('catch')||loaded.has('catch'))
}
function frame(now){
  raf=0
  if(!awake())return
  const ms=previous?now-previous:0,dt=Math.min(ms/1000,.06)
  previous=now
  if(scrollY!==commanded?.y)commanded=null
  progress=commanded?.value??clamp(scrollY/range)
  const beat=timeline(progress,width/height)
  ambience(beat)
  if(dirty){renderUI(beat);dirty=false}
  if(!stage||isStill())return
  try{
    if(story&&!prepare(beat)){
      document.body.classList.remove('live')
      ui.render(beat,true,select.value)
      return
    }
    if(!fixed)clock+=dt
    stage.draw(beat,clock,dt,fixed)
    if(fault)return
    if(story&&!document.body.classList.contains('live'))ui.render(beat,false,select.value)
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
  if(still){
    for(const key of loaded)stage?.release(key)
    loaded.clear();wanted=[]
    return
  }
  if(loading)return
  try{
    if(!stage){
      loading=true
      const waiting=setTimeout(()=>{if(loading&&!isStill())status('Loading scene · Guide available')},1400)
      const {createStage}=await import('./stage.js').finally(()=>clearTimeout(waiting))
      if(!isStill())status('')
      const pack=id==='dive'?await import('./dive.js'):
        ['harbor','return'].includes(id)?await import('./harbor.js'):null
      if(!isStill())stage=createStage(canvas,fail,pack)
    }
    stage?.resize(width,height,low)
    dirty=true;request()
  }catch(e){fail(e.message)}finally{loading=false}
}
function changeAudio(action){
  const context=sound
  if(!context||context.state==='closed')return
  context[action]().catch(()=>{
    if(!leaving&&context===sound)status(action==='resume'?'Tap Sound to resume':'Audio unavailable')
  })
}
function suspension(){
  previous=0
  if(awake()){if(sound && $('.sound').getAttribute('aria-pressed')==='true')changeAudio('resume');request()}
  else{changeAudio('suspend');cancelAnimationFrame(raf);raf=0}
}
document.addEventListener('visibilitychange',suspension)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;suspension()}).observe(shot)
addEventListener('pagehide',e=>{
  leaving=true
  cancelAnimationFrame(raf);raf=0
  if(!e.persisted){
    wanted=[];stage?.dispose()
    const context=sound
    sound=null
    context?.close().catch(()=>{}) // The document may already be gone.
  }else changeAudio('suspend')
})
addEventListener('pageshow',()=>{leaving=false;suspension()})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('Context lost')})
canvas.addEventListener('webglcontextrestored',()=>{stage?.dispose();stage=null;loaded.clear();fault=false;configure()})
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
  if(story)return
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
      const source=sound.createBufferSource()
      filter=sound.createBiquadFilter();gain=sound.createGain()
      filter.type='lowpass';filter.frequency.value=780
      source.buffer=buffer;source.loop=true;source.connect(filter).connect(gain).connect(sound.destination);source.start()
      ambience(timeline(progress,width/height))
    }
    const on=$('.sound').getAttribute('aria-pressed')==='false'
    if(on){sound.resume().catch(()=>status('Tap Sound to resume'))}else await sound.suspend()
    $('.sound').setAttribute('aria-pressed',String(on));$('#soundState').textContent=on?'On':'Off'
    $('.sound').setAttribute('aria-label',on?'Sound On':'Sound Off')
  }catch{status('Audio unavailable')}
}
// Keep opt-in on a guide round trip. Resume on a trusted gesture if the
// browser blocks autoplay on the returning document.
document.addEventListener('click',event=>{
  const guide=event.target.closest('a[href*="reader.html"]')
  if(!guide)return
  if(story){
    // A scroll or a quality change can be newer than the last painted shot.
    const at=scrollY===commanded?.y?commanded.value:clamp(scrollY/range)
    renderUI(timeline(at,width/height))
  }
  const url=new URL(guide.href)
  if($('.sound').getAttribute('aria-pressed')==='true')url.searchParams.set('audio','on')
  else url.searchParams.delete('audio')
  guide.href=url
},true)
measure()
const target=location.hash.match(/^#sea-(\d+)$/)
if(story)go(ui.target())
else if(target||params.has('at'))go(target?Number(target[1])/100:Number(params.get('at'))||0)
configure()
if(params.get('audio')==='on'){
  $('.sound').click()
  const unlock=()=>{if($('.sound').getAttribute('aria-pressed')==='true'&&awake())changeAudio('resume')}
  addEventListener('pointerdown',unlock,{once:true})
  addEventListener('keydown',unlock,{once:true})
}
if(debug)window.seaReview={
  get state(){return {scheduled:!!raf,progress,clock,active:story?timeline(progress,width/height).index:active,low,fault,stats:stage?.stats(),shot:timeline(progress,width/height)}},
  get geometryBytes(){return stage?.geometryBytes()},
  get samples(){return samples.slice()},reset(){samples.length=0},
  still(){if(!stage||isStill())return;stage.draw(timeline(progress,width/height),clock,0,true);return canvas.toDataURL('image/webp',.86)}
}
