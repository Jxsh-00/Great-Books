// Run against the local Node server with an existing Playwright browser.
export async function checkReader(browser,base='http://127.0.0.1:8744/'){
  const guide=base+'reader.html'
  const assert=(ok,label)=>{if(!ok)throw Error(label)}
  const summary={topics:0,layouts:0,links:0,chapters:0}
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const jump=async id=>{
    await p.goto(guide+'#'+id)
    await p.locator('#'+id).waitFor({state:'visible'})
  }
  try{
    await jump('t0')
    const ids=await p.locator('nav a').evaluateAll(a=>a.map(x=>x.hash.slice(1)))
    assert(ids.length===15,'topic count')
    for(const [width,height] of [[1440,900],[390,844],[320,568],[768,1024],[844,390]]){
      await p.setViewportSize({width,height})
      for(const zoom of [100,200]){
        await p.evaluate(scale=>document.documentElement.style.fontSize=scale+'%',zoom)
        for(const id of ids){
          if(await p.locator('.mobiletoc').isVisible())await p.locator('.mobiletoc').click()
          await p.locator('nav a[href="#'+id+'"]').click()
          await p.locator('#'+id).waitFor()
          const issues=await p.evaluate(async()=>{
            await document.fonts.ready
            const nodes=[...document.querySelectorAll('header a, article, .diagram, .copy, .ref, .switch button, .folio, .inference div, .plot li, dd, h1, h2, .following')]
            const bad=nodes.filter(n=>n.offsetWidth && n.scrollWidth>n.clientWidth+2).map(n=>n.tagName+' '+n.textContent.slice(0,18))
            if(document.documentElement.scrollWidth>innerWidth)bad.push('viewport')
            const bar=document.querySelector('header').getBoundingClientRect()
            const items=[...document.querySelector('header').children].filter(n=>n.offsetWidth).map(n=>n.getBoundingClientRect())
            if(items.some((r,i)=>r.top<0||r.bottom>bar.bottom||r.left<0||r.right>innerWidth||i>0&&items[i-1].right>r.left))bad.push('header')
            if(document.querySelectorAll('article').length!==15 || nodes.filter(x=>x.matches('article')&&x.offsetWidth).length!==1)bad.push('visibility')
            if(document.querySelector('article:target').getBoundingClientRect().top<document.querySelector('header').offsetHeight-1)bad.push('obscured')
            return bad
          })
          assert(!issues.length,[width,id,zoom,issues].join(' '))
          summary.layouts++
        }
      }
    }
    await p.evaluate(()=>document.documentElement.style.fontSize='')
    await p.setViewportSize({width:390,height:844})
    await p.emulateMedia({reducedMotion:'reduce'})
    for(const id of ids){
      await jump(id)
      summary.topics++
      const links=p.locator('#'+id+' a[href^="#source"]')
      for(let i=0;i<await links.count();i++){
        const link=links.nth(i)
        const target=await link.getAttribute('href')
        await link.click()
        await p.locator(target+':target').waitFor()
        const shown=await p.locator(target).evaluate(e=>{const y=e.getBoundingClientRect().top;return y>=document.querySelector('header').offsetHeight-1&&y<innerHeight})
        assert(shown,'hidden reference '+target)
        await p.goBack()
        await p.locator('#'+id).waitFor()
        summary.links++
      }
    }
    await jump('t13')
    await p.locator('.switch button').first().focus()
    for(const word of ['marlin','skeleton']){
      await p.keyboard.press('Tab')
      await p.keyboard.press('Enter')
      assert((await p.locator('.inference').innerText()).includes(word),'iceberg '+word)
    }
    await jump('t4')
    for(const link of await p.locator('.motifs a').all()){
      const target=await link.getAttribute('href')
      await link.focus()
      await p.keyboard.press('Enter')
      await p.locator(target+':target').waitFor()
      assert(await p.evaluate(()=>document.activeElement===document.querySelector('h2:target')),'motif focus')
    }
    await p.goBack()
    await p.locator('#gear:target').waitFor()
    await p.goForward()
    await p.reload()
    await p.locator('#dreams:target').waitFor()
    await p.locator('.mobiletoc').focus()
    await p.keyboard.press('Enter')
    await p.keyboard.press('Tab')
    await p.keyboard.press('Enter')
    await p.locator('#t0:target').waitFor()
    await p.emulateMedia({reducedMotion:'no-preference'})
    await p.setViewportSize({width:1440,height:900})
    const map={prologue:'t0',cuba:'t10',days:'t1',departure:'t2','open-sea':'t4',encounter:'t3',struggle:'t4',loss:'t5',return:'t5',reflection:'t7'}
    for(const [chapter,id] of Object.entries(map)){
      const hash='#'+chapter+'/0.56273'
      await p.goto(base+'?quality=lean'+hash)
      await p.waitForSelector('body.live')
      await p.waitForFunction(hash=>location.hash===hash && document.querySelector('.prize').href.includes('from=0.5627300'),hash)
      await p.evaluate(()=>document.fonts.ready)
      await p.locator(chapter==='prologue'?'.prize':'.deep').click()
      await p.waitForSelector('#'+id+':target')
      await p.waitForLoadState('load')
      assert((await p.locator('.return').getAttribute('href')).endsWith(hash),'reader link '+chapter+' '+p.url())
      await p.locator('.return').click()
      await p.waitForSelector('body.live')
      assert(new URL(p.url()).hash===hash && await p.locator('select').inputValue()==='lean','return '+chapter+' '+p.url())
      summary.chapters++
    }
    await p.locator('.finish [href*="#about"]').click()
    await p.locator('#about').waitFor()
    await p.locator('.return').click()
    await p.waitForSelector('body.live')
    assert(p.url().endsWith('#reflection/0.56273'),'credits return')
    await p.route('**/three.module.min.js',r=>r.abort())
    await p.goto(base+'?review#struggle/0.55')
    await p.waitForSelector('[data-scene=struggle]')
    await p.waitForFunction(()=>window.seaReview.state.fault)
    await p.locator('.deep').click()
    await p.waitForSelector('#t4')
    assert(!errors.length,errors.join(','))
    const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}})
    try{
      plain.setDefaultTimeout(3500)
      await plain.goto(guide)
      for(const id of ids){
        await plain.locator('.mobiletoc').click()
        await plain.locator('nav a[href="#'+id+'"]').click()
        await plain.locator('#'+id+' h1').waitFor()
        assert((await plain.locator('#'+id).innerText()).length>340,'short text '+id)
      }
      await plain.goto(guide+'#t3')
      await plain.locator('#t3 .citation').click()
      await plain.locator('#source8').waitFor()
      await plain.goto(guide+'#t4')
      await plain.locator('[href="#hands"]').click()
      await plain.locator('#hands').waitFor()
    }finally{await plain.close()}
    return summary
  }finally{await p.close()}
}
