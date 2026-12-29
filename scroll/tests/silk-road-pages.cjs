// The two excerpts on each of pages 79–81 must remain distinct after going
// to the same place and back. Use --pages-only to check the book in isolation.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook,available}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const file='初中/历史/统编版/七年级上册.pdf'
const pagesOnly=process.argv.includes('--pages-only')
const pages=[
  [78,'missions','desert',[[0,'张骞通西域',[6,55,40,28.3]]]],
  [79,'missions','desert',[[4,'第一次出使西域路线图',[12,52,80,26]],[5,'凿空',[56,26.8,38,22]]]],
  [80,'exchange','caravan',[[1,'丝绸之路',[7.8,56.4,80,22.1]],[6,'铜马与东汉锦袜',[7.6,27.8,82,27]]]],
  [81,'exchange','caravan',[[7,'技术和物产的往来',[11,7.1,66,14.7]],[8,'汉朝海上航路图',[10.5,42.5,66,33.5]]]],
  [82,'govern','desert',[[9,'汉朝对西域的管理',[7,6.3,83,47.8]]]],
  [83,'govern','desert',[[10,'张骞通西域的影响',[10,6.8,83,22.7]]]]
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
    const tap=q=>see(q)[mobile?'tap':'click']()
    const shot=()=>p.evaluate(()=>snapshot())
    const choice=see('#folio-chapters')
    for(const [printed,passage,site,entries] of pages){
      const pdf=printed+5,token=n=>pdf+'|silk|'+n
      const first=entries[0][0]
      await p.goto(base+'#book/silk/'+first)
      await p.waitForFunction(n=>typeof snapshot==='function'&&snapshot().id==='silk'&&snapshot().entry===n,first)
      if(first===0){
        await see('.folio-load').waitFor()
        assert(await importBook(p,file,{opener:'.folio-load'}),'Missing local PDF '+file)
      }
      async function check([n,title,area]){
        await see('.folio-heading h1').filter({hasText:title}).waitFor()
        await see('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
        const box=see('.folio-area')
        assert.deepEqual(await box.evaluate(el=>['left','top','width','height'].map(k=>parseFloat(el.style[k]))),area,'area '+n)
        assert.equal(await box.getAttribute('aria-label'),(await see('.folio-go .solid').innerText()).trim())
        assert.equal(await see('.folio-count').innerText(),'教材 '+printed+' 页')
        assert.equal(await choice.inputValue(),token(n))
        const source=await shot()
        assert.equal(source.type,'page')
        assert.equal(source.id,'silk')
        assert.equal(source.state.pdf,pdf)
        assert.equal(source.state.occurrence,token(n))
        return source
      }
      for(const entry of entries){
        const n=entry[0]
        if(n!==first)await choice.selectOption(token(n))
        const source=await check(entry)
        if(pagesOnly)continue
        await tap(n===first?'.folio-go .solid':'.folio-area')
        const pane=see('.shan-evidence')
        await pane.waitFor()
        const view=(await shot()).state.views[0]
        assert.equal(view.chosen,site,'site '+n)
        assert.equal(view.reading,'silk','reading '+n)
        await pane.locator('[data-shan="entry:silk.'+n+'"]').first().waitFor()
        const start=pane.locator('[data-passage="'+passage+'"]')
        await start.waitFor()
        assert(await start.evaluate(el=>{
          const a=el.getBoundingClientRect(),b=el.closest('.shan-evidence').getBoundingClientRect()
          return a.bottom>b.top&&a.top<b.bottom
        }),'opening paragraph out of view '+passage+' for silk.'+n)
        await tap('[data-shan="back"]')
        const restored=await check(entry)
        assert.equal(restored.entry,source.entry,'back to original route '+n)
      }
      if(entries.length>1){
        await choice.selectOption(token(first))
        await check(entries[0])
      }
    }
    assert.deepEqual(errors,[])
    console.log('PASS',engine.name(),mobile?'390×844':'1260×738','silk 78–83, nine local excerpts, three two-way selectors',
      pagesOnly?'(book only)':'and nine trips to the corresponding passages and back')
  }finally{await browser.close()}
}
;(async()=>{
  if(!available(file)&&!process.env.ASTRA_BOOKS)return console.log('SKIP missing local PDF '+file)
  await run(chromium,false)
  if(process.env.WEBKIT_PATH)await run(webkit,true)
})().catch(e=>{console.error(e);process.exitCode=1})
