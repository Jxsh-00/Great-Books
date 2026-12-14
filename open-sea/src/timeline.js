// Camera markers are normalized by the actual viewport, not by device identity.
// Distance, pitch, azimuth, subject x/y, focal height, focal z, vertical FOV.
const wide = [
  [3.48,19,0, .581,.405,.729,1.14,39],
  [8.35,19,2,.58,.515,.55,.42,39],
  [14.6,17,26,.659,.57,.39,.16,40],
  [39,34,32,.664,.566,.27,0,41],
  [102,89.6,0,.50,.485,.16,0,40]
]
const tall = [
  [3.43,20,0,.50,.647,.818,1.18,48],
  [6.85,20,1,.51,.635,.53,.45,51],
  [12.6,22,27,.571,.64,.41,.12,53],
  [30,36,31,.59,.62,.28,0,52],
  [73,89.6,0,.5,.57,.19,0,52]
]
export const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v))
export function smooth(a,b,v){const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
// Smooth interpolation with zero slope at extrema. Do not overshoot framing marks.
function interpolate(path,p,k){
  const i=Math.min(3,Math.floor(4*p)),t=p*4-i
  const [a,b,c,d]=[-1,0,1,2].map(j=>path[clamp(i+j,0,4)][k])
  const slope=(x,y)=>x*y<=0?0:2*x*y/(x+y)
  return b+(c-b)*t*t*(3-2*t)+t*(1-t)*((1-t)*slope(b-a,c-b)-t*slope(c-b,d-c))
}
export function timeline(progress,aspect){
  const p=clamp(progress),portrait=1-smooth(.49,1.46,aspect)
  const [distance,degrees,bearing,x,y,height,z,fov]=wide[0].map((_,k)=>
    (1-portrait)*interpolate(wide,p,k)+portrait*interpolate(tall,p,k))
  // A near-square side panel leaves less room for the left-hand caption.
  const inset=.112*smooth(.82,1,aspect)*(1-smooth(1,1.48,aspect))*(1-smooth(0,.31,p))
  const noon=smooth(0,1,p),rad=Math.PI/180
  return {distance:distance*(1+inset*.82)*Math.max(1,Math.min(1.28,aspect/1.71)),pitch:degrees*rad,az:bearing*rad,
    x:x+inset,y,height,z,fov,noon, sunAngle:.62-bearing*rad-.28*noon,sunHeight:.32+.5*noon,
    haze:.62-.36*noon,index:Math.round(4*p),fade:smooth(0,.21,Math.abs((p*4)%1-.5))}
}

