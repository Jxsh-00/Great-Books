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
    document.querySelector('.return').lastChild.data=names[study]
  }
  if(['high','lean','static'].includes(quality))params.set('quality',quality)
  if(q.get('audio')==='on')params.set('audio','on')
  const link=document.querySelector('.return')
  if(chapter)link.lastChild.data=chapter.name
  if(study==='sea')params.set('study','sea')
  link.href='index.html'+(params.size?'?'+params:'')+(chapter?'#'+chapter.id+'/'+p:'')
}