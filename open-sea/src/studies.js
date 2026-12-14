import {timeline,clamp,smooth} from './timeline.js'

// Review routes share the same five stops and guide anchors as the sea.
export const studies={
  harbor:['02','Hemingway’s Cuba',10,'The author and Cuba','Hemingway knew<br><em>these waters.</em>',
    'Quayside|Moorings|Past the pier|Leaving shore|Both oars','A fishing village with palms, wooden boats and a pier. An imagined Cuban waterfront.'],
  return:['09','Return',5,'What remains','What comes<br><em>home?</em>',
    'Both oars|First lights|Near shore|Moorings|Quayside','The skiff nearing an imagined waterfront at dusk.'],
  dive:['06','The encounter',3,'Santiago and the marlin','Can you admire<br>what you <em>hunt?</em>',
    'Open sea|At the surface|Below the waves|Following the line|The marlin','A blue marlin below a sunlit surface, with a fine line rising from its jaw.'],
  light:['07','The struggle',6,'An ordinary hero','How long can<br>he <em>hold on?</em>',
    'Daylight|Afternoon|Sunset|Twilight|Moonlight','The skiff on open water as daylight fades.']
}

function blend(a,b,k){
  const out={...a}
  for(const key of Object.keys(b))out[key]=a[key]+(b[key]-a[key])*k
  return out
}
export function frameAt(id,progress,aspect){
  const p=clamp(progress),portrait=1-smooth(.48,1.38,aspect)
  const {index,fade}=timeline(p,aspect)
  const sea=t=>({...timeline(t,aspect),dusk:0,night:0,shore:0,depth:0,veil:0})
  if(id==='harbor'||id==='return'){
    const returning=id==='return',t=returning?1-p:p
    const leave=smooth(0,.96,t),shore=1-smooth(.58,.89,t)
    const shot=blend(sea(.25),{distance:10.8+portrait*2,pitch:.105,az:.23,
      x:.50,y:.665+.055*portrait,height:.48,z:.2,fov:43+10*portrait,
      sunHeight:.21,sunAngle:-.31+.048*portrait,noon:0,haze:.91},1-leave)
    return {...shot,index,fade,shore,travel:115*t*t*t,dusk:(returning?.94:.32)*(1-leave),night:returning?.28*(1-leave):0}
  }
  if(id==='light'){
    const dusk=smooth(0,.5,p),night=smooth(.5,1,p)
    return {...sea(.4),index,fade,x:.62-.12*portrait,y:.655+.045*portrait,
      az:.95,pitch:.094,distance:10.8+portrait*2.4,sunAngle:-.68-.15*portrait-(.65-.41*portrait)*night,
      sunHeight:.065+.52*(1-dusk)+.156*night,noon:1-dusk,dusk,night}
  }
  if(id==='dive'){
    const down=smooth(0,.43,p),deep=smooth(.43,1,p)
    const shot=blend(sea(.5),{pitch:.006,height:.41,az:0,distance:6.8,z:0,x:.54,y:.54},down)
    if(p>.43)Object.assign(shot,{height:-.1-3.3*smooth(.43,.516,p)-1.6*deep,pitch:-.03-.125*deep,
      distance:(7.8-2.05*deep+portrait*1.05)*Math.max(1,Math.min(1+.33*(1-portrait),1.42/aspect)),az:.17*(1-deep),x:.511+portrait*.357,
      y:.54+.053*deep+.075*portrait,depth:deep})
    return {...shot,index,fade,veil:smooth(.34,.43,p)*(1-smooth(.43,.54,p))}
  }
  return sea(p)
}
