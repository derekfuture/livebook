// Pages 65, 66 and 69 have more than one destination. Check the selected
// excerpt before leaving the book and after opening it from the evidence.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const file='初中/历史/统编版/七年级下册.pdf'
const entries=[
  [69,'fields',[4.2,41.8,85.8,48.4]],
  [70,'fields',[11,19.1,64.3,14.6]],
  [71,'markets',[6.8,6.8,83.1,39.7]],
  [71,'markets',[6.5,46.4,83.5,44.7]],
  [73,'markets',[5.5,34.7,84.8,55.6]],
  [74,'shift',[11.6,25.4,81,50.4]],
  [74,'shift',[11,6.5,81.9,16.7]],
  [75,'shift',[7,7.4,81.8,14.1]]
]
async function run(engine,mobile){
  const browser=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:
    {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
  try{
    const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1260,height:738},
      isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(15000)
    const see=q=>p.locator(q+':visible').first()
    const tap=el=>el[mobile?'tap':'click']()
    const chapter=see('#folio-chapters'),action=see('.folio-go .solid'),pane=see('.shan-evidence')
    const token=i=>entries[i][0]+'|songTrade|'+i
    const view=()=>p.evaluate(()=>snapshot().state.views[0])
    let loaded=false
    async function book(i){
      await p.waitForFunction(i=>typeof snapshot==='function'&&snapshot().type==='page'&&
        snapshot().id==='songTrade'&&snapshot().entry===i,i)
      await action.waitFor()
      assert.equal(await chapter.inputValue(),token(i))
      assert.equal(await p.evaluate(()=>snapshot().state.occurrence),token(i))
      if(!loaded)return
      await see('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
      const area=see('.folio-area')
      assert.deepEqual(await area.evaluate(el=>['left','top','width','height'].map(k=>parseFloat(el.style[k]))),
        entries[i][2],'songTrade.'+i+' crop')
      assert.equal(await area.getAttribute('aria-label'),(await action.innerText()).trim())
    }
    async function evidence(){
      await pane.waitFor()
      const v=await view()
      assert.equal(v.chosen,'grainPort')
      assert.equal(v.reading,'songTrade')
    }
    for(const [i,[,passage]] of entries.entries()){
      await p.goto(base+'#book/songTrade/'+i)
      if(i===0){
        await see('.folio-load').waitFor()
        loaded=await importBook(p,file,{opener:'.folio-load'})
        if(process.env.ASTRA_BOOKS)assert(loaded,'Missing local PDF '+file)
      }
      await book(i)
      if(i===1){
        await chapter.selectOption('70|yuanWater|0')
        assert.equal(await p.evaluate(()=>snapshot().state.occurrence),'70|yuanWater|0')
        await chapter.selectOption(token(i))
        await book(i)
      }
      await tap(action)
      await evidence()
      const row=pane.locator('[data-shan="entry:songTrade.'+i+'"]')
      await row.waitFor()
      if(loaded)await row.locator('img[src^="blob:"]:visible').evaluate(img=>img.decode())
      // A passage marker belongs to its first row, not a wrapping section.
      const start=await row.evaluate(el=>{
        let line=el
        while(line&&!line.dataset.passage)line=line.previousElementSibling
        if(!line)return null
        const a=line.getBoundingClientRect(),b=el.closest('.shan-evidence').getBoundingClientRect()
        return {passage:line.dataset.passage,inView:a.bottom>b.top&&a.top<b.bottom}
      })
      assert.deepEqual(start,{passage,inView:true},'opening passage for songTrade.'+i)
      await tap(row)
      await book(i)
    }
    await p.goto(base+'#shan/songTrade')
    await evidence()
    await tap(pane.locator('[data-shan="work:qingming"]'))
    await p.waitForFunction(()=>snapshot().state.art?.id==='qingming')
    await tap(see('.silk-head [data-shan="leave"]'))
    await evidence()
    await tap(pane.locator('[data-shan="witness:lane"]'))
    await p.waitForFunction(()=>snapshot().state.views?.[0]?.chosen==='lane')
    await tap(see('[data-shan="back"]'))
    await evidence()
    await tap(pane.locator('[data-shan="beside:lane"]'))
    await p.waitForFunction(()=>snapshot().state.views?.[1]?.chosen==='lane')
    assert.deepEqual(await p.evaluate(()=>snapshot().state.views.map(v=>[v.chosen,v.reading])),
      [['grainPort',''],['lane','']])
    await tap(see('[data-shan="fold"]'))
    await p.waitForFunction(()=>snapshot().state.views?.length===1)
    await tap(see('[data-shan="back"]'))
    await evidence()
    assert.deepEqual(errors,[])
    console.log('PASS',engine.name(),mobile?'390×844':'1260×738','songTrade 8 excerpts, 3 passages, page 65 selector and return from lane',
      loaded?'with local PDF':'without local PDF (images skipped)')
  }finally{await browser.close()}
}
;(async()=>{
  await run(chromium,false)
  if(process.env.WEBKIT_PATH)await run(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
