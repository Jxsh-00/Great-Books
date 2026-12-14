import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {studies,frameAt} from '../src/studies.js'
import {install as harbor} from '../src/harbor.js'
import {install as dive} from '../src/dive.js'
import {readFileSync} from 'node:fs'

test('each study retraces its camera, light, visibility and marker states',()=>{
  for(const aspect of [1.6,390/844,1.01,844/390])for(const id of Object.keys(studies)){
    const sample=p=>frameAt(id,p,aspect)
    const track=Array.from({length:501},(_,i)=>sample(i/500))
    for(let i=500;i>=0;i--){
      const s=sample(i/500)
      assert.deepEqual(s,track[i])
      assert.ok(Object.values(s).every(Number.isFinite))
      assert.equal(s.index,Math.round(4*i/500))
      for(const field of ['dusk','night','shore','depth','veil'])assert.ok(s[field]>=0&&s[field]<=1)
      if(!i)continue
      for(const field of ['night','dusk','shore','veil','depth'])assert.ok(Math.abs(s[field]-track[i-1][field])<.04)
      if(id==='dive'&&s.depth&&!track[i-1].depth)assert.equal(track[i-1].veil,1)
    }
  }
})

test('both harbor directions and the dive begin or end at an exact sea pose',()=>{
  for(const aspect of [.45,1,1.6,2.2])for(const [id,t,anchor] of [['harbor',1,.25],['return',0,.25],['dive',0,.5]]){
    const a=frameAt(id,t,aspect),b=frameAt('sea',anchor,aspect)
    for(const k of Object.keys(b))if(!['index','fade'].includes(k))assert.equal(a[k],b[k],k)
  }
})

test('environment geometry is finite, bounded and reused on reverse travel',()=>{
  for(const [id,build] of [['harbor',harbor],['dive',dive]]){
    const scene=new T.Scene(),camera=new T.PerspectiveCamera()
    const update=build(scene,{},camera)
    const group=scene.children[0],count=group.children.length
    for(const p of [0,.25,.5,.75,1,.75,.5,.25,0]){
      const s=frameAt(id,p,1.6)
      update(s,1.6,true)
      assert.equal(group.visible,id==='harbor'?s.shore>0:s.depth>0)
      assert.equal(group.children.length,count)
    }
    group.traverse(o=>{
      if(!o.geometry)return
      const g=o.geometry
      for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
      if(g.index)assert.ok(g.index.array.every(k=>k<g.attributes.position.count))
      g.computeBoundingSphere()
      assert.ok(g.boundingSphere.radius<500)
    })
  }
})

test('study links, reading topics and prize records remain independently addressable',()=>{
  const html=readFileSync(new URL('../reader.html',import.meta.url),'utf8')
  for(let i=0;i<10;i++)assert.ok(html.includes('id="t'+i+'"'))
  for(const study of Object.values(studies))assert.ok(html.includes('id="t'+study[2]+'"'))
  for(const phrase of ['1953','Pulitzer Prize for Fiction','1954','Nobel Prize in Literature','English Studies','10.1080/0013838X.2024.2408082'])assert.ok(html.includes(phrase))
})
