import {test} from 'node:test'
import assert from 'node:assert/strict'
import {timeline} from '../src/timeline.js'
import {water,follow,pose} from '../src/waves.js'

test('framing remains reversible, bounded and continuous across all viewports',()=>{
  for(const aspect of [1.6,390/844,320/568,768/1024,844/390,840/783,1.03]){
    const frames=Array.from({length:1001},(_,i)=>timeline(i/1000,aspect))
    for(let i=1000;i>=0;i--){
      const shot=timeline(i/1000,aspect)
      assert.deepEqual(shot,frames[i])
      assert.ok(shot.pitch<Math.PI/2 && shot.x>.4 && shot.x<.73)
      if(i%250===0)assert.equal(shot.index,i/250)
      if(!i)continue
      const prev=frames[i-1]
      assert.ok(shot.distance>=prev.distance && shot.distance-prev.distance<.6)
      assert.ok(Math.abs(shot.pitch-prev.pitch)<.009)
      assert.ok(Math.abs(shot.sunAngle-prev.sunAngle)<.008)
      assert.ok(Math.abs(shot.y-prev.y)<.003)
    }
  }
})

test('hull center stays immersed and gunwales clear the sampled waves',()=>{
  let state,low=1,high=-1
  for(let i=0;i<60*180;i++){
    const t=i/60
    state=follow(state,t,1/60)
    const target=pose(t)
    assert.ok(Math.abs(state.y-target.y)<=.045001)
    for(const [x,z] of [[0,0],[.64,0],[-.64,0],[0,1.52],[0,-1.52]]){
      const relative=water(x,z,t)-state.y+z*Math.sin(state.pitch)-x*Math.sin(state.roll)
      low=Math.min(low,relative);high=Math.max(high,relative)
    }
  }
  console.log('Sampled water relative to hull datum (m)',low,high)
  assert.ok(low>-.30 && high<.47)
})
