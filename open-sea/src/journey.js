import {frameAt} from './studies.js'
import {smooth,clamp} from './timeline.js'

// Lengths in viewport heights. The landing fraction is the editorial hero shot.
function chapter(number,id,name,length,landing,topic,link,copy,poster,description){
  return {number,id,name,length,landing,topic,link,copy,poster,description}
}
export const chapters=[
  chapter(1,'prologue','Prologue',1.05,0,0,'The Pulitzer Prize','The Old Man<br><em>and the Sea</em>','dawn','A lone fisherman rows towards the first light of dawn.'),
  chapter(2,'cuba','Hemingway’s Cuba',1.4,.4,0,'The author and Cuba','Hemingway knew<br><em>these waters.</em>','harbor','Palms, shutters and boats along an imagined Cuban waterfront.'),
  chapter(3,'days','Eighty-four days',1.18,.48,1,'Santiago and Manolin','Eighty-four days<br><em>without a catch.</em>','gear','Coiled fishing line and cork floats in the worn stern.'),
  chapter(4,'departure','Departure',1.45,.21,2,'The story so far','Today, he rows<br><em>farther out.</em>','leave','Santiago rows away from the pier.'),
  chapter(5,'open-sea','Open sea',2.6,.5,4,'Isolation at sea','How small<br><em>a skiff can be.</em>',50,'The skiff and its thin wake surrounded by open water.'),
  chapter(6,'encounter','The encounter',2.2,.83,3,'Santiago and the marlin','Can you admire<br>what you <em>hunt?</em>','dive','A line descends through sunlit water to a blue marlin.'),
  chapter(9,'return','Return',1.6,.66,5,'The return home','Manolin sees<br><em>what it cost.</em>','home','Santiago slumps in the returning boat, the skeleton lashed alongside.')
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
  const quay=harbor(0)
  const gear={...quay,distance:2.09+.82*portrait,pitch:.88,az:.48,x:.655-.15*portrait,y:.59+.067*portrait,
    height:.33,z:1.89,fov:39+portrait*9,sunAngle:.51,sunHeight:.55}
  const departure={...harbor(.19),x:harbor(.19).x+.145*(1-portrait)}
  const dawn={...sea(.18),distance:14.6+portrait*3.8,pitch:.058,az:0,x:aspect>1.86?.72:.5,
    y:.756-.027*portrait,height:.47,z:0,fov:43+portrait*10,noon:0,sunAngle:-.068,
    sunHeight:.044,haze:.48,dusk:1,night:.095}
  let shot
  switch(c.number){
    case 1:{
      const k=smooth(.42,1,p)
      shot=blend(dawn,quay,k)
      shot.travel=48*(1-k)
      break
    }
    case 2:shot=blend(quay,gear,smooth(.68,1,p));break
    case 3:shot=blend(gear,departure,smooth(.61,1,p));break
    case 9:{
      const h=frameAt('return',.42+.58*smooth(0,.65,p),aspect)
      shot={...h,az:.66,x:.58-.11*portrait,y:.646,distance:8.6+portrait*5,pitch:.205,night:.41,dusk:.86,
        rest:1,bones:1}
      break
    }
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
