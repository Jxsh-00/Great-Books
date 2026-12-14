const q=new URLSearchParams(location.search)
const p=Number(q.get('from'))
const quality=q.get('quality')
if(p>=0 && p<=1){
  const params=new URLSearchParams({at:p})
  const study=q.get('study')
  const names={harbor:'Hemingway’s Cuba',return:'Return',dive:'The encounter',light:'The struggle'}
  if(Object.hasOwn(names,study)){
    params.set('study',study)
    document.querySelector('.return').lastChild.data=names[study]
  }
  if(['high','lean','static'].includes(quality))params.set('quality',quality)
  document.querySelector('.return').href='index.html?'+params
}