import {chapters} from './journey.js'
const q=new URLSearchParams(location.search)
const chapter=chapters.find(c=>c.id===q.get('chapter'))
const p=Number(q.get('from'))
const quality=q.get('quality')
if(p>=0 && p<=1){
  const params=new URLSearchParams(chapter?{}:{at:p})
  const study=q.get('study')
  const names={harbor:'Hemingway’s Cuba',return:'Return',dive:'The encounter',light:'The struggle'}
  if(Object.hasOwn(names,study)){
    params.set('study',study)
    document.querySelector('.destination').textContent=names[study]
  }
  if(['high','lean','static'].includes(quality))params.set('quality',quality)
  if(q.get('audio')==='on')params.set('audio','on')
  const link=document.querySelector('.return')
  const name=link.querySelector('.destination')
  if(chapter)name.textContent=chapter.name
  link.setAttribute('aria-label','Back to the voyage · '+name.textContent)
  if(study==='sea')params.set('study','sea')
  link.href='index.html'+(params.size?'?'+params:'')+(chapter?'#'+chapter.id+'/'+p:'')
}