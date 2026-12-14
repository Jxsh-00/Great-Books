// Pass a fresh Playwright Page connected to the local server. No runtime dependency.
export async function checkJourney(page,base='http://127.0.0.1:8744/'){
  page.setDefaultTimeout(4800)
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  const origin=base+'?review&quality=lean'
  const live=()=>page.waitForSelector('body.live')
  const state=()=>page.evaluate(()=>window.seaReview.state)
  await page.goto(origin+'#departure')
  await live()
  const token=await page.evaluate(()=>{
    window.firstCanvas=document.querySelector('canvas')
    return performance.timeOrigin
  })
  const links=await page.locator('dialog nav a').evaluateAll(links=>links.map(a=>a.hash))
  assert(links.length===10,'chapter count')
  const goto=async hash=>{
    await page.locator('.chap').click()
    await page.locator('dialog nav a[href="'+hash+'"]').click()
    await page.waitForFunction(h=>window.seaReview.state.shot.c.id===h.slice(1)&&document.body.classList.contains('live'),hash)
  }
  for(const hash of links)await goto(hash)
  await page.goBack()
  await page.waitForFunction(()=>window.seaReview.state.active===9)
  await page.goForward()
  await page.waitForFunction(()=>window.seaReview.state.active===10)
  await page.locator('.finish a').last().click()
  await page.waitForFunction(()=>window.seaReview.state.active===1)
  await page.evaluate(()=>{for(let i=0;i<40;i++)document.querySelectorAll('dialog nav a')[(i*7)%10].click()})
  await page.waitForFunction(()=>window.seaReview.state.active===4)
  assert(await page.evaluate(t=>performance.timeOrigin===t&&firstCanvas===document.querySelector('canvas')&&document.querySelectorAll('canvas').length===1,token),'document or canvas replaced')
  await page.goto(origin+'#encounter/0.76342')
  await live()
  await page.reload()
  await live()
  const exact=async()=>{
    const s=await state()
    assert(s.active===6&&Math.abs(s.shot.p-.76342)<.00001,'lost exact progress '+s.shot.p)
  }
  await exact()
  await page.locator('.sound').click()
  await page.locator('.deep').click()
  await page.waitForSelector('#t3')
  await page.locator('#t3 .citation').click()
  await page.waitForSelector('#source8')
  await page.locator('.return').click()
  await live()
  assert(await page.locator('.sound').getAttribute('aria-pressed')==='true','audio opt-in')
  await page.locator('.sound').click()
  // Review mode is deliberately absent on a normal guide return.
  assert(new URL(page.url()).hash==='#encounter/0.76342','guide return '+page.url())
  assert(await page.locator('select').inputValue()==='lean','quality return')
  await page.goto(origin+'#encounter/0.76342')
  await live()
  for(const [width,height] of [[390,844],[844,390],[1440,900]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(165)
    await exact()
  }
  await page.locator('.chap').click()
  await page.selectOption('select','high')
  await page.keyboard.press('Escape')
  await live()
  assert(!(await state()).low,'quality change')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForSelector('body:not(.live)')
  assert((await state()).stats.groups.length===0,'static failed to release groups')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await live()
  await page.evaluate(()=>{window.loss=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context');loss.loseContext()})
  await page.waitForFunction(()=>window.seaReview.state.fault)
  await page.waitForTimeout(160)
  await page.evaluate(()=>window.loss.restoreContext())
  await live()
  await exact()
  await page.locator('.still').click()
  for(const hash of links){
    await page.locator('.chap').click()
    await page.locator('dialog nav a[href="'+hash+'"]').click()
    await page.waitForFunction(h=>document.querySelector('.shot').dataset.scene===h.slice(1)&&document.querySelector('picture img').naturalWidth>0,hash)
  }
  return 'All ten live and static chapters, rapid jumps, replay, history, deep links, guide return, sound, rotation, quality, reduced motion and context recovery passed.'
}
