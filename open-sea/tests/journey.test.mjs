import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,position,locate,journey} from '../src/journey.js'
import {frameAt} from '../src/studies.js'

test('chapter links and local progress round-trip on forward and reverse passes',()=>{
  assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length)
  for(const c of chapters)for(const p of [0,c.landing,.999,.75,.25,0]){
    const at=locate(position(c,p))
    assert.equal(at.c.id,c.id)
    assert.ok(Math.abs(at.p-p)<1e-7)
  }
  for(const aspect of [1.6,.46,2.16,.75]){
    const track=Array.from({length:1501},(_,i)=>journey(i/1500,aspect))
    for(let i=1500;i>=0;i--){
      const shot=journey(i/1500,aspect)
      assert.deepEqual(shot,track[i])
      for(const key of ['distance','height','pitch','az','sunHeight','x','y','fov','night','dusk','veil'])assert.ok(Number.isFinite(shot[key]),key)
    }
  }
})
test('sea preserves the five poses and both boundary cameras',()=>{
  const c=chapters.find(c=>c.id==='open-sea')
  for(const aspect of [1.6,.46])for(const p of [0,.25,.5,.75,1]){
    const shot=journey(position(c,p),aspect),ref=frameAt('sea',p,aspect)
    for(const key of ['x','y','az','pitch','height','distance','fov','sunAngle','sunHeight'])assert.ok(Math.abs(ref[key]-shot[key])<1e-6)
  }
})
