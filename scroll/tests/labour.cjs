// Same field, different evidence. A wheel is a way of reading the source.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,mobile){
 const browser=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1200,height:760},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
   p.setDefaultTimeout(12000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const see=q=>p.locator(q+':visible').first()
   const tap=q=>see(q)[mobile?'tap':'click']()
   const act=k=>tap('[data-shan="'+k+'"]')
   const state=()=>p.evaluate(()=>snapshot().state.views[0])
   const wait=k=>see('[data-labour-leaf="'+k+'"][aria-pressed=true]').waitFor()
   await p.goto(url+'#shan/all')
   await tap('button[data-do=find]')
   const input=see('input[aria-label="查找"]')
   await input.fill('古代的生产工具与劳作');await input.press('Enter')
   await wait('farm')
   await p.goto(url+'#shan/ploughBank')
   await act('unroll');await act('work:labour');await wait('farm')
   const leaf=see('.labour-reading'),start=await state()
   const sources=new Set()
   for(const k of ['farm','iron','craft','work','water']){
     await tap('[data-labour-leaf='+k+']');await wait(k)
     const v=await state()
     assert.equal(v.chosen,'ploughBank')
     for(const key of ['x','z','span','yaw','pitch'])assert(Math.abs(v.at[key]-start.at[key])<.001)
     assert(await leaf.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
     for(const a of await leaf.locator('[data-shan^="entry:labour."]').evaluateAll(bs=>bs.map(b=>b.dataset.shan)))sources.add(a)
   }
   for(let i=0;i<14;i++)assert(sources.has('entry:labour.'+i),'missing return to page '+i)
   const dial=see('.shan-water-drive [role=slider]')
   const angle=()=>dial.getAttribute('aria-valuenow')
   const before=+(await angle())
   await tap('.shan-water-drive [role=slider]')
   assert.equal(+(await angle()),before+15)
   await tap('button[data-mode=bellows]')
   await dial.press('ArrowRight')
   assert.equal(+(await angle()),before+25)
   const link=await p.evaluate(()=>ShanWaymark.encode(snapshot().state))
   assert.match(link,/drive=1,/)
   await p.goto('about:blank');await p.goto(url+link);await wait('water')
   assert.equal(await see('button[data-mode=bellows]').getAttribute('aria-pressed'),'true')
   await act('entry:labour.8');await see('.folio-load').waitFor()
   await p.keyboard.press('Escape');await wait('water')
   assert.equal(+(await angle()),before+25)
   await act('witness:noriaLip')
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='noriaLip')
   await act('back');await wait('water')
   assert.equal((await state()).chosen,'ploughBank')
   assert.equal(+(await angle()),before+25)
   let imported=false
   for(const [i,sub] of ['farm','farm','farm','farm','water','craft','craft','iron','water','work','work','work','iron','farm'].entries()){
     await p.goto(url+'#book/labour/'+i)
     await see('.folio-reader').waitFor()
     if(i===0){
       await see('.folio-load').waitFor()
       imported=await importBook(p,await p.evaluate(()=>BOOKS.labour[0].file),{opener:'.folio-load'})
     }
     if(imported)await see('.folio-print img[src^="blob:"]').evaluate(e=>e.decode())
     assert.deepEqual(await p.evaluate(()=>[snapshot().id,snapshot().entry]),['labour',i])
     await tap('.folio-go .solid');await wait(sub)
     if(i===13)await leaf.locator('details[open]').waitFor()
   }
   const result='5 sources, wheel, return to field, 14 page links. Local book '+imported
   assert.deepEqual(errors,[])
   console.log(engine.name(),result)
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
