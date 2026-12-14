import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {rower,upperLength,lowerLength} from '../src/stroke.js'
import {makeSkiff} from '../src/skiff.js'
import {follow} from '../src/waves.js'

test('over three minutes each hand stays on the handle throughout drive and recovery',()=>{
  const hull=new Group(),rig=rower(hull),grip=new Vector3(),tip=new Vector3()
  let state,worst=0,wet=false,dry=false
  for(let f=0;f<10800;f++){
    const t=f/60
    state=follow(state,t,1/60)
    hull.rotation.set(state.pitch,0,state.roll,'ZXY')
    hull.position.y=state.y
    hull.updateMatrixWorld()
    rig.stroke(t)
    for(const {sign,lever,palm,upper,lower,contact} of rig.sides){
      grip.set(-sign*.39,0,0).applyQuaternion(lever.quaternion).add(lever.position)
      assert.ok(grip.distanceTo(palm.position)<1e-6)
      for(const [joint,end,length] of [[upper,lower,upperLength],[lower,palm,lowerLength]]){
        tip.set(0,-length,0).applyQuaternion(joint.quaternion).add(joint.position)
        worst=Math.max(worst,tip.distanceTo(end.position))
      }
      wet ||= contact.z>.9
      dry ||= contact.z<.01
    }
  }
  console.log('Largest simulated joint separation (metres)',worst)
  assert.ok(wet&&dry)
  assert.ok(worst<.001)
})
test('all skiff parts have finite bounding volumes and texture coordinates',()=>{
  const {boat}=makeSkiff()
  boat.traverse(node=>{
    if(!node.isMesh)return
    const g=node.geometry
    for(const attribute of Object.values(g.attributes))assert.ok(attribute.array.every(Number.isFinite))
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius))
  })
})
