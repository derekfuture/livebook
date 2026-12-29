// Three local plates and two different actions on the last page of the lesson.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const file='高中/美术/人教版/必修美术鉴赏.pdf'
const entries={
  4:['30|fuchun|4','青卞隐居图',[64.6,4.9,28.9,67.9]],
  5:['31|fuchun|5','溪山行旅图',[6.5,43.8,34.6,47.3]],
  6:['32|fuchun|6','六君子图',[48.5,4.8,45.3,57.9]],
  7:['34|fuchun|7','拓展学习',[11.2,19.2,53.7,10.4]],
  qianli:['34|qianli|0','千里江山图',[12,31,81,29]]
}
async function run(engine,mobile){
  const browser=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
  try{
    const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1260,height:738},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(12000)
    const see=q=>p.locator(q+':visible').first()
    const tap=q=>see(q)[mobile?'tap':'click']()
    const choice=see('#folio-chapters'),action=see('.folio-go .solid')
    const open=async n=>{
      await p.goto(base+'#book/fuchun/'+n)
      await p.waitForFunction(n=>typeof snapshot==='function'&&snapshot().id==='fuchun'&&snapshot().entry===n,n)
    }
    await open(4)
    await see('.folio-load').waitFor()
    const loaded=await importBook(p,file,{opener:'.folio-load'})
    if(process.env.ASTRA_BOOKS)assert(loaded,'Missing local PDF '+file)
    async function check(n){
      const [token,title,area]=entries[n]
      await see('.folio-heading h1').filter({hasText:title}).waitFor()
      assert.equal(await choice.inputValue(),token)
      if(!loaded)return
      await see('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
      const box=see('.folio-area')
      assert.deepEqual(await box.evaluate(el=>['left','top','width','height'].map(k=>parseFloat(el.style[k]))),area)
      assert.equal(await box.getAttribute('aria-label'),(await action.innerText()).trim())
    }
    if(loaded){
      for(const n of [4,5,6]){
        if(n!==4)await open(n)
        await check(n)
        const picture=see('.folio-print')
        const before=await picture.boundingBox()
        await tap(n===5?'.folio-area':'.folio-go .solid')
        await see('.folio-reader .sheet.zoomed').waitFor()
        const after=await picture.boundingBox(),sheet=await see('.folio-reader .sheet').boundingBox()
        assert(after.width>before.width*1.1,'Enlarge '+n)
        const [x,y,w,h]=entries[n][2]
        const cx=after.x+after.width*(x+w/2)/100,cy=after.y+after.height*(y+h/2)/100
        assert(cx>sheet.x&&cx<sheet.x+sheet.width&&cy>sheet.y&&cy<sheet.y+sheet.height,'Plate in view '+n)
        await tap('.folio-fit')
        await see('.folio-area').waitFor()
        if(n===4){
          await tap('.folio-other')
          await check(6)
          await tap('.folio-other')
          await check(4)
        }
      }
    }
    await open(7)
    await check(7)
    assert.equal((await action.innerText()).trim(),'并看两卷')
    await tap('.folio-go .solid')
    const pair='dialog.shan-landscapes[open][data-mode=pair]'
    await see(pair).waitFor()
    await tap(pair+' [data-return]')
    await p.locator(pair).waitFor({state:'hidden'})
    await tap('.silk-head [data-shan=leave]')
    await check(7)
    await choice.selectOption(entries.qianli[0])
    await check('qianli')
    assert.equal((await action.innerText()).trim(),'展看全卷')
    await choice.selectOption(entries[7][0])
    await check(7)
    assert.equal((await action.innerText()).trim(),'并看两卷')
    assert.deepEqual(errors,[])
    console.log(engine.name(),loaded?'3 plates, two-way comparison':'local plates skipped (no PDF)','two scrolls, return and page 27 selector')
  }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
