import {frameAt} from './studies.js'
import {smooth,clamp} from './timeline.js'

// Lengths in viewport heights. The landing fraction is the editorial hero shot.
function chapter(number,id,name,length,landing,topic,link,copy,poster,description){
  return {number,id,name,length,landing,topic,link,copy,poster,description}
}
export const chapters=[
  chapter(4,'departure','Departure',1.45,.21,2,'The story so far','Today, he rows<br><em>farther out.</em>','harbor','Santiago rows away from the pier.'),
  chapter(5,'open-sea','Open sea',2.6,.5,4,'Isolation at sea','How small<br><em>a skiff can be.</em>',50,'The skiff and its thin wake surrounded by open water.'),
  chapter(6,'encounter','The encounter',2.2,.83,3,'Santiago and the marlin','Can you admire<br>what you <em>hunt?</em>','dive','A line descends through sunlit water to a blue marlin.')
]
export let length=0
for(const c of chapters){c.start=length;length+=c.length}
export const position=(c,p=c.landing)=>(c.start+clamp(p)*c.length)/length
export function locate(progress){
  const at=clamp(progress)*length
  const c=chapters.findLast(c=>at>=c.start-1e-9)
  return {c,p:clamp((at-c.start)/c.length)}
}
function blend(a,b,t){
  const out={...a}
  for(const k in b)if(typeof b[k]==='number')out[k]=(a[k]??0)*(1-t)+b[k]*t
  return out
}
export function journey(progress,aspect){
  const {c,p}=locate(progress)
  const sea=t=>frameAt('sea',t,aspect)
  const harbor=t=>frameAt('harbor',t,aspect)
  const dive=t=>frameAt('dive',t,aspect)
  const portrait=1-smooth(.5,1.35,aspect)
  let shot
  switch(c.number){
    case 4:{
      const h=harbor(.19+.81*smooth(.12,.87,p))
      h.x+=.145*(1-portrait)*(1-smooth(.34,.8,p))
      shot=blend(h,sea(0),smooth(.62,1,p))
      break
    }
    case 5:shot=sea(p);break
    case 6:{
      // Plunge alongside the line, from the exact overhead shot to the water.
      const deep=.43+.57*smooth(.35,.83,p)
      const near={...dive(.43),veil:0,distance:4.85,height:.18,pitch:.12}
      shot=p<=.35?blend(sea(1),near,smooth(0,.35,p)):dive(deep)
      shot.veil=smooth(.277,.35,p)*(1-smooth(.35,.43,p))
      break
    }
  }
  return {...shot,environment:shot.shore?'harbor':c.number===6?'dive':null,c,p,index:c.number,travel:shot.travel??0}
}
