import * as T from 'three'

import {marlin} from './dive.js'

// A single indexed mesh for the backbone, ribs, forked tail and lashings.
export function install(root,u){
  const pos=[],index=[]
  function arc(points,r){
    const tube=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),10,r,5)
    const base=pos.length/3
    pos.push(...tube.attributes.position.array)
    for(const n of tube.index.array)index.push(n+base)
    tube.dispose()
  }
  arc([[1,.18,-2.8],[1.13,.25,-1.5],[1.18,.21,.6],[1.04,.18,2.37]],.051)
  for(let j=0;j<24;j++){
    const z=j*.15-1.62,w=.31*Math.sin(Math.PI*(j+2)/28)**.62
    for(const s of [-1,1])arc([[1.14,.23,z],[1.14+w*s,.14,z+.07],[1.14+w*.86*s,-.08,z+.11]],.018)
  }
  for(const s of [-1,1]){
    arc([[1.04,.18,2.33],[1.15+s*.34,.27,2.56],[1.15+s*.65,.36,2.94]],.044)
    arc([[1,.18,-2.8],[1+s*.18,.17,-1.98],[1.14,.21,-1.6]],.047)
  }
  for(const z of [-1.22,1.38])arc([[.54,.42,z],[.96,.37,z],[1.36,.29,z],[1.37,-.06,z]],.021)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
  const frame=new T.Mesh(g,new T.MeshStandardMaterial({color:0xe7d6b6,roughness:.84}))
  const catchFish=marlin({...u,clock:{value:1.8}})
  catchFish.rotation.set(0,-Math.PI/2,-.04)
  catchFish.position.set(1.12,.225,0)
  root.add(frame,catchFish)
  return (shot,time,lean,boat)=>{
    const scale=shot.catchScale??1
    frame.visible=shot.bones>.018
    catchFish.visible=shot.bones<.98&&scale>0
    if(catchFish.visible){
      // A quiet dissolve from the secured fish to the ribs.
      catchFish.material.transparent=true
      catchFish.material.uniforms.opacity.value=1-shot.bones
      catchFish.scale.set(.96,scale*(1-shot.bones*.82),scale*(1-shot.bones*.82))
    }
    root.position.copy(boat.position)
    root.rotation.copy(boat.rotation)
  }
}
