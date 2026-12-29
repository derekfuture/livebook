'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,mobile){
 const b=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1260,height:738},isMobile:mobile,hasTouch:true,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(11000)
   const see=q=>p.locator(q+':visible').first()
   const click=q=>see(q)[mobile?'tap':'click']()
   const paper=see('.shan-colors'),chips='.dye-swatches button'
   const closed=()=>paper.waitFor({state:'hidden'})
   const group=see('.dye-flower g')
   const at=()=>p.evaluate(()=>snapshot().state.art)
   const read=()=>p.locator(chips+' i').evaluateAll(list=>list.map(k=>k.style.background))
   const widths=i=>p.locator('.dye-tools i').nth(i).locator('span').evaluateAll(list=>list.map(k=>parseFloat(k.style.width)))
   await p.goto(base+'#shan/qianli')
   await see('.silk-colors').waitFor()
   const origin=await at()
   await click('.silk-colors')
   await paper.waitFor()
   assert(await paper.evaluate(d=>d.scrollWidth<=d.clientWidth+1))
   const first=await read()
   assert.equal(first.length,5)
   assert.equal(new Set(first).size,first.length)
   const total=values=>values.reduce((a,b)=>a+b,0)
   assert(Math.abs(total(await widths(0))-100)<.01)
   assert.equal(total(await widths(1)),0)
   await click('.shan-colors canvas')
   const selected=await p.locator(chips).evaluateAll(els=>els.findIndex(el=>el.ariaPressed==='true'))
   assert.ok(selected>=0)
   const next=(selected+1)%first.length
   await click(chips+':nth-child('+(next+1)+')')
   await click('.dye-flower path')
   assert.equal(await group.evaluate(g=>g.style.fill),first[next])
   assert.ok((await widths(1))[next]>0)
   await click('.dye-tools button')
   assert.equal(total(await widths(1)),0)
   for(const g of await p.locator('.dye-flower g').all())await g.press('Enter')
   assert(Math.abs((await widths(1))[next]-100)<.01)
   await click('.shan-colors summary')
   assert((await paper.innerText()).includes('青金石'))
   await p.keyboard.press('Escape')
   await closed()
   assert.deepEqual(await at(),origin)
   await click('.silk-colors')
   assert(Math.abs((await widths(1))[next]-100)<.01)
   await click('.shan-colors header button')
   await click('[data-shan="seek:3"]')
   await p.waitForFunction(()=>snapshot().state.art.x>.70)
   await click('.silk-colors')
   assert.notDeepEqual(await read(),first)
   assert.equal(total(await widths(1)),0)
   await click('.shan-colors header button')
   await click('[data-shan=wholeArt]')
   assert.equal((await at()).full,true)
   await click('[data-shan=leave]')
   await p.waitForFunction(()=>!snapshot().state.art)
   assert.equal(await p.locator('.shan-colors').count(),0)
   let loaded=false
   for(const n of [3,4,5,1]){
     await p.goto(base+'#book/qianli/'+n)
     await p.waitForFunction(n=>snapshot().id==='qianli'&&snapshot().entry===n,n)
     if(n===3){
       await see('.folio-load').waitFor()
       loaded=await importBook(p,'初中/艺术·美术/人教版/八年级上册.pdf',{opener:'.folio-load'})
     }
     if(loaded)await see('.folio-print img[src^="blob:"]').evaluate(i=>i.decode())
     await click('.folio-go .solid')
     if(n===1){
       await see('.silk-colors').waitFor()
       assert.equal(await paper.count(),0)
       break
     }
     await paper.waitFor()
     await click('.shan-colors header button')
     await click('.silk-head [data-shan=leave]')
     await p.waitForFunction(n=>snapshot().id==='qianli'&&snapshot().entry===n,n)
   }
   assert.deepEqual(errors,[])
   console.log(engine.name(),'two crops, seven groups, undo, source, return, local PDF',loaded)
 }finally{await b.close()}
}
;(async()=>{await run(chromium,false);await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
