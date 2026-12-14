// Shared rows: direction in radians, wavelength in m, amplitude in m, phase.
// Work in a frame travelling with a coasting skiff, with water streaming astern.
export const speed=.64
export const waves=[
  [.87,17.6,.145,2.7],[-.25,10.8,.103,.2],[2.27,6.55,.063,5.6],
  [1.2,4.25,.045,4.3],[.58,2.78,.028,3.15],[-1.76,2.09,.021,.7],
  [2.71,1.47,.014,1.89],[.95,1.03,.012,5.54],[-.61,.78,.008,3.1],
  [1.91,.53,.0059,4.8],[.29,.364,.0038,2.19],[-2.2,.257,.0028,4.68]
].map(([angle,length,a,phase])=>{
  const k=2*Math.PI/length,kz=Math.sin(angle)*k
  return {kx:Math.cos(angle)*k,kz,a,phase,omega:Math.sqrt(9.81*k)+speed*kz}
})
export function water(x,z,t){
  let h=0
  for(const w of waves)h+=w.a*Math.sin(w.kx*x+w.kz*z+w.phase-w.omega*t)
  return h
}
export function pose(time){
  const h=(x,z)=>water(x,z,time)
  const front=h(0,-1.52),back=h(0,1.52),left=h(-.63,0),right=h(.63,0)
  const bound=(v,max)=>Math.min(max,Math.max(-max,v))
  return {y:(front+back+left+right+2*h(0,0))/6,
    pitch:bound(Math.atan2(front-back,3.04),.138),roll:bound(Math.atan2(right-left,1.26),.16)}
}
export function follow(previous,time,dt){
  const next=pose(time)
  if(!previous)return next
  for(const key of ['y','pitch','roll']){
    const limit=key==='y'?.045:.038
    const lag=(previous[key]-next[key])*Math.exp(-dt/(key==='y'?.105:.255))
    next[key]+=Math.max(-limit,Math.min(limit,lag))
  }
  return next
}
