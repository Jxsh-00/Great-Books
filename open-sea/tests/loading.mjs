// Hold requests open until real anchor navigation has committed. No timing sleeps.
import assert from 'node:assert/strict'
export async function checkLoading(browser,base='http://127.0.0.1:8744/'){
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  p.setDefaultTimeout(12000)
  const c=await p.context().newCDPSession(p)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const slow=async file=>{
    const pattern='**/src/'+file+'.js'
    let release,seen
    const gate=new Promise(r=>release=r),pending=new Promise(r=>seen=r)
    await p.route(pattern,async route=>{
      seen()
      await gate
      await route.continue().catch(()=>{})
    })
    return {pending,async done(){release();await p.unroute(pattern)}}
  }
  async function click(selector,path){
    await Promise.all([
      p.waitForURL(u=>u.pathname.endsWith(path),{waitUntil:'commit'}),
      p.locator(selector).click({noWaitAfter:true})
    ])
  }
  try{
    await c.send('Emulation.setCPUThrottlingRate',{rate:4})
    await c.send('Network.enable')
    await c.send('Network.emulateNetworkConditions',{offline:false,latency:110,downloadThroughput:450000,uploadThroughput:125000})
    for(const [hash,button,topic] of [['prologue/0.56273','.prize','#t0'],['encounter/0.76342','.read','#t3']]){
      const app=await slow('app'),reader=await slow('reader')
      await p.goto(base+'?quality=lean#'+hash,{waitUntil:'commit'})
      await app.pending
      await click(button,'reader.html')
      await reader.pending
      assert.equal(new URL(p.url()).hash,topic)
      await app.done()
      const stage=await slow('stage')
      await click('.return','index.html')
      await reader.done()
      await stage.pending
      assert.equal(new URL(p.url()).hash,'#'+hash)
      assert.equal(await p.locator('select').inputValue(),'lean')
      await p.reload({waitUntil:'domcontentloaded'})
      await p.waitForSelector('[data-scene="'+hash.split('/')[0]+'"]')
      assert.equal(new URL(p.url()).hash,'#'+hash)
      await p.locator('.chap').click()
      await p.locator('dialog nav [href="#loss"]').click()
      await p.locator('.still').click()
      await p.locator('.still').click()
      // Same task, before another animation frame can update stale anchors.
      await Promise.all([p.waitForURL('**/reader.html*',{waitUntil:'commit'}),p.evaluate(()=>{
        for(const id of ['days','cuba','open-sea','struggle'])
          document.querySelector('dialog nav [href="#'+id+'"]').click()
        document.querySelector('.read').click()
      })])
      const q=new URL(p.url())
      assert.equal(q.searchParams.get('chapter'),'struggle')
      assert.equal(Number(q.searchParams.get('from')),.52)
      assert.equal(q.hash,'#t4')
      await click('.return','index.html')
      await p.waitForSelector('[data-scene=struggle]')
      await stage.done()
      await p.waitForSelector('body.live')
      assert.equal(new URL(p.url()).hash,'#struggle/0.52')
    }
    // Click while fonts and the title animation can still affect layout.
    await c.send('Emulation.setCPUThrottlingRate',{rate:1})
    await c.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1})
    for(let i=0;i<6;i++){
      let release
      const fonts=new Promise(resolve=>release=resolve)
      if(i%2===0)await p.route('**/*.woff2',async route=>{
        await fonts
        await route.continue().catch(()=>{})
      })
      await p.goto(base+'?quality=lean#prologue/0.56273',{waitUntil:'domcontentloaded'})
      await p.waitForSelector('body.live')
      release()
      await click('.prize','reader.html')
      assert.equal(Number(new URL(p.url()).searchParams.get('from')),.56273)
      await p.unroute('**/*.woff2')
    }
    // The final scroll pixel belongs to Reflection, including its endpoint.
    await p.goto(base+'?quality=static#reflection/1')
    await click('.finish [href*="#about"]','reader.html')
    assert.equal(+new URL(p.url()).searchParams.get('from'),1)
    await click('.return','index.html')
    await p.waitForSelector('[data-scene=reflection]')
    assert.equal(new URL(p.url()).hash,'#reflection/1')
    assert.deepEqual(errors,[])
    return 'Throttled immediate entry, early return, reload, pending scene, jumps and static/live switches passed'
  }finally{await p.close()}
}
