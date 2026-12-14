import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {chapters} from '../src/journey.js'

test('pre-module route and return metadata agree with all ten live chapters',()=>{
  const code=readFileSync(new URL('../src/entry.js',import.meta.url),'utf8')
  for(const c of chapters){
    let click
    const document={body:{classList:{contains:()=>false}},addEventListener(key,fn){if(key==='click')click=fn}}
    const location={search:'?quality=lean&audio=on',hash:'#'+c.id}
    const name={},link={closest:()=>link,matches:()=>false,setAttribute(){},querySelector:()=>name}
    runInNewContext(code,{URLSearchParams,document,location})
    click({target:link})
    const next=new URL(link.href,'https://example.org')
    assert.equal(next.hash,'#t'+c.topic)
    assert.equal(+next.searchParams.get('from'),c.landing)
    link.matches=k=>k==='.return'
    runInNewContext(code,{URLSearchParams,document,location:next})
    click({target:link})
    assert.equal(link.href,'index.html?quality=lean&audio=on#'+c.id+'/'+c.landing)
    assert.equal(name.textContent,c.name)
  }
})
