// Runs before the links are parsed. A slow module graph must not lose a deep
// link, even if the user opens the reader and immediately comes back.
;(()=>{
  // id: [default fraction, reading topic, return label]. Checked against journey.js.
  const routes={
    prologue:[0,0,'Prologue'], cuba:[.4,10,'Hemingway’s Cuba'],
    days:[.48,1,'Eighty-four days'], departure:[.21,2,'Departure'],
    'open-sea':[.5,4,'Open sea'], encounter:[.83,3,'The encounter'],
    struggle:[.52,4,'The struggle'], loss:[.58,5,'Loss to the sharks'],
    return:[.66,5,'Return'], reflection:[.82,7,'Reflection']
  }
  const q=new URLSearchParams(location.search)
  const prefs=()=>{
    const result=new URLSearchParams()
    const quality=q.get('quality')
    if(['high','lean','static'].includes(quality))result.set('quality',quality)
    if(q.get('audio')==='on')result.set('audio','on')
    return result
  }
  function prepare(link){
    if(!link)return
    if(link.matches('.return')){
      const chapter=q.get('chapter'),study=q.get('study')
      const p=Number(q.get('from'))
      if(!q.has('from')||!(p>=0&&p<=1))return
      const params=prefs()
      let hash='',name
      if(Object.hasOwn(routes,chapter)){
        name=routes[chapter][2]
        hash='#'+chapter+'/'+p
      }else{
        const names={sea:'Open sea',harbor:'Hemingway’s Cuba',return:'Return',dive:'The encounter',light:'The struggle'}
        if(!Object.hasOwn(names,study))return
        params.set('study',study)
        params.set('at',p)
        name=names[study]
      }
      link.querySelector('.destination').textContent=name
      link.setAttribute('aria-label','Back to the voyage · '+name)
      link.href='index.html'+(params.size?'?'+params:'')+hash
    }else if(!document.body.classList.contains('story')&&!q.has('study')){
      const [key,t]=location.hash.slice(1).split('/')
      const chapter=Object.hasOwn(routes,key)?key:'prologue'
      const [landing,topic]=routes[chapter]
      const params=prefs()
      params.set('chapter',chapter)
      params.set('from',Number.isFinite(+t)?Math.max(0,Math.min(chapter==='reflection'?1:.9999999,+t)):landing)
      link.href='reader.html?'+params+'#t'+(link.matches('.prize')?0:topic)
    }
  }
  const selector='.return,.read,.prize'
  for(const event of ['click','auxclick','contextmenu'])
    document.addEventListener(event,e=>prepare(e.target.closest(selector)),true)
  document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll(selector).forEach(prepare))
})()
