import {chapters,length,position} from './journey.js'
import {smooth} from './timeline.js'
const $=s=>document.querySelector(s)
const pad=n=>String(n).padStart(2,'0')
const byId=id=>chapters.find(c=>c.id===id)
export function controls(go){
  const nav=$('dialog nav'),shot=$('.shot'),title=$('.thought h1'),menu=$('dialog')
  document.body.classList.add('story')
  document.title='The Old Man and the Sea · Ernest Hemingway'
  $('main').style.height=(1+length)*100+'svh'
  $('main').setAttribute('aria-label','The Old Man and the Sea')
  title.tabIndex=-1
  shot.removeAttribute('data-scene')
  $('.pins').remove()
  $('.studies')?.remove()
  $('dialog .readlink').insertAdjacentHTML('afterend','<a class="readlink credits" href="reader.html#about">About the Project</a>')
  $('.chapter').insertAdjacentHTML('afterend','<div class="finish" hidden><a class="readlink" href="reader.html#t8">Conclusion</a><a class="readlink" href="reader.html#t9">Works Cited</a><a class="readlink" href="reader.html#about">Credits</a><a href="#prologue">Replay ↺</a></div>')
  $('.brand').href='#'+chapters[0].id
  $('.brand').setAttribute('aria-label','Great Books, beginning')
  $('#title').innerHTML='Chapters'
  $('dialog p').remove()
  nav.setAttribute('aria-label','Chapters')
  nav.innerHTML=chapters.map(c=>'<a href="#'+c.id+'"><small>'+pad(c.number)+'</small>'+c.name+'</a>').join('')
  const arrows=[...document.querySelectorAll('.arrows a')]
  const url=(c,p)=>'#'+c.id+(p==null?'':'/'+p)
  let previous='',focus=document.referrer.includes('/reader.html'),save=0
  function target(){
    const [key,t]=location.hash.slice(1).split('/')
    const c=byId(key)
    return c?position(c,Number.isFinite(+t)?Math.min(c===chapters.at(-1)?1:.9999999,+t):c.landing):0
  }
  history.scrollRestoration='manual'
  function jump(){
    if(menu.open)menu.close()
    focus=true
    go(target())
  }
  addEventListener('popstate',()=>{clearTimeout(save);jump()})
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]')
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.getAttribute('aria-disabled')==='true')return
    e.preventDefault()
    clearTimeout(save)
    history.pushState(null,'',a.hash)
    jump()
  })
  function render(beat,still,quality){
    const {c,p}=beat
    const i=chapters.indexOf(c)
    const n=c.number
    const source=url(c,+p.toFixed(7))
    clearTimeout(save)
    const persist=()=>{if(location.hash!==source)history.replaceState(null,'',source)}
    if(focus||shot.dataset.scene!==c.id)persist()
    else save=setTimeout(persist,110)
    shot.style.setProperty('--p',100*p+'%')
    const fade=still?1:(i?smooth(0,.105,p):1)*(i<chapters.length-1?1-smooth(.9,1,p):1)
    shot.style.setProperty('--fade',fade)
    shot.style.setProperty('--rise',8*(1-fade)+'px')
    const key=n===7&&p>.7?'moon':n===8&&p<.4?'secured':n===5?[0,25,50,75,'above'][Math.round(p*4)]:c.poster
    if(still&&previous!==String(key)){
      $('source').srcset='stills/phone-'+key+'.webp'
      $('picture img').src='stills/wide-'+key+'.webp'
      previous=String(key)
    }
    if(!still)previous=''
    const label=n===3&&p>.58?'Manolin still<br><em>brings him food.</em>':n===7?(p<.39?'He holds<br><em>the line.</em>':p<.7?'The light<br><em>fades.</em>':'Still, <em>he holds.</em>'):
      n===8&&p<.4?'The marlin lies<br><em>alongside.</em>':
      n===9&&p>.73?'They will fish<br><em>together again.</em>':
      n===10&&p<.45?'He dreams<br><em>of lions.</em>':n===6&&p<.41&&!still?'Follow<br><em>the line.</em>':c.copy
    if(still)$('picture img').alt=key==='secured'?'The marlin tied alongside the boat before the sharks arrive.':c.description
    if(title.innerHTML!==label)title.innerHTML=label
    if(shot.dataset.scene!==c.id){
      shot.dataset.scene=c.id
      if(!still)$('picture img').alt=c.description
      $('.chapter span').firstChild.data=pad(n)+' '
      $('.chapter').lastChild.data=c.name
      $('.deep').childNodes[1].data=c.link
      $('.read').hash=$('.deep').hash='t'+c.topic
      for(const [j,el] of [...$('.track').children].entries())el.className=j===n-1?'now':j<n-1?'lit':''
      for(const [j,a] of [...nav.children].entries())j===i?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current')
      $('.finish').hidden=n!==10
      $('.arrows').hidden=n===10
      $('.local').hidden=n!==5
      for(const [j,a] of [...$('.local').children].entries())a.href=url(c,j/4)
      arrows.forEach((a,j)=>{
        const dest=chapters[i+(j?1:-1)]
        a.setAttribute('aria-label',j?'Next chapter':'Previous chapter')
        a.setAttribute('aria-disabled',String(!dest))
        a.tabIndex=dest?0:-1
        a.href=url(dest??c)
      })
    }
    if(n===5)for(const [j,a] of [...$('.local').children].entries())
      j===Math.round(p*4)?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current')
    for(const a of document.querySelectorAll('.read,.readlink')){
      a.href='reader.html?chapter='+c.id+'&from='+p.toFixed(7)+'&quality='+quality+a.hash
    }
    if(focus){(n===1?$('.title h1'):title).focus({preventScroll:true});focus=false}
  }
  return {render,target}
}