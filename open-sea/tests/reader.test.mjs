import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chapters} from '../src/journey.js'

const read = path => readFileSync(new URL(path,import.meta.url),'utf8')
const html = read('../reader.html')
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1])
const fragments = [...html.matchAll(/href="#([^"]+)"/g)].map(x=>x[1])
const articles = [...html.matchAll(/<article id="([^"]+)"/g)].map(x=>x[1])

test('all fragments resolve uniquely and every source is cited',()=>{
  assert.equal(ids.length,new Set(ids).size)
  for(const hash of fragments)assert.ok(ids.includes(hash),hash)
  const sources=ids.filter(x=>x.startsWith('source'))
  assert.equal(sources.length,23)
  for(const id of sources)assert.ok(fragments.includes(id),id)
  assert.equal((html.match(/href="https:\/\//g)||[]).length,22)
  assert.doesNotMatch(html,/\.pdf["?].*classroom|<iframe|three\.module|<canvas/i)
})

test('contents, no-script shots and live guide links agree',()=>{
  const toc = html.match(/<nav [\s\S]+?<\/nav>/)[0]
  assert.deepEqual([...toc.matchAll(/href="#(\w+)"/g)].map(a=>a[1]), articles)
  assert.equal(articles.length,15)
  const index=read('../index.html')
  for(const c of chapters){
    assert.ok(articles.includes('t'+c.topic))
    if(c.number>1){
      const section=index.split('<section id="'+c.id+'">')[1].split('</section>')[0]
      assert.ok(section.includes('reader.html#t'+c.topic+'"'),c.id)
    }
  }
  assert.match(read('../src/controls.js'),/finish.+reader\.html#about/)
})

test('key teaching components are present as ordinary text',()=>{
  for(const [name,count] of [['plot',10],['names',5],['works',23]]){
    const list=html.split('class="'+name+'">')[1].split(/<\/[ou]l>/)[0]
    assert.equal((list.match(/<li\b/g)||[]).length,count)
  }
  for(const label of ['Unity of time','Unity of action','Unity of place','Noble birth','Tragic flaw','Free will','Hands','Marlin','Bones'])
    assert.ok(html.includes('<dt>'+label+'</dt>'),label)
  for(const name of ['Nash Mapula','Keiron Mirandilla','Francis Josh Rosales','Michael Riggs Nuyda','Mark Bryan Castillo'])
    assert.ok(html.includes('<li>'+name+'</li>'),name)
  assert.equal((html.match(/<h2 id="/g)||[]).length,5)
})
