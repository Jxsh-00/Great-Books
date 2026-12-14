const q=new URLSearchParams(location.search)
const p=Number(q.get('from'))
const quality=q.get('quality')
if(p>=0 && p<=1){
  const params=new URLSearchParams({at:p})
  if(['high','lean','static'].includes(quality))params.set('quality',quality)
  document.querySelector('.return').href='index.html?'+params
}