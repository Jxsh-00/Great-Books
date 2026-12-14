import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chapters,position,journey} from '../src/journey.js'

test('ten distinct chapters share boundary poses and preserve narrative order',()=>{
  assert.deepEqual(chapters.map(c=>c.number),[1,2,3,4,5,6,7,8,9,10])
  for(const c of chapters){
    for(const width of [.46,.56,.75,1.6,2.16]){
      const shot=p=>journey(position(c,p),width)
      const at=shot(0),prev=journey(position(c,0)-1e-9,width)
      for(const key of ['az','pitch','distance','height','z','x','y','fov','dusk','night','noon','sunAngle','sunHeight','shore','depth']){
        assert.ok(Math.abs(at[key]-prev[key])<.0001,c.id+' '+key)
      }
      if(c.number===7)assert.equal(shot(.55).rest,1)
      if(c.number===8){
        assert.equal(shot(.34).bones,0)
        assert.equal(shot(.34).catchScale,1)
        assert.ok(shot(.57).attack>.9)
        assert.equal(shot(.94).bones,1)
      }
      if(c.number===10)assert.equal(shot(1).z,shot(.84).z)
    }
  }
})
test('every chapter has a portrait and desktop still plus an HTML reading destination',()=>{
  const html=readFileSync(new URL('../reader.html',import.meta.url),'utf8')
  for(const c of chapters){
    assert.ok(html.includes('id="t'+c.topic+'"'))
    for(const prefix of ['phone','wide']){
      const file=readFileSync(new URL('../stills/'+prefix+'-'+c.poster+'.webp',import.meta.url))
      assert.equal(file.toString('ascii',8,12),'WEBP')
    }
  }
  for(const [,hash] of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+hash+'"'),hash)
})
