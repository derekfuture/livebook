// The two painted basins share the mat and camera gestures, never the water or the ink.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,mobile){
 const browser=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const w=mobile?390:1200,h=mobile?844:760
   const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:mobile,reducedMotion:'reduce'})
   p.setDefaultTimeout(12000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/i.test(m.text()))errors.push(m.text().slice(0,200))})
   const see=q=>p.locator(q+':visible').first()
   const act=k=>see('[data-shan="'+k+'"]').tap()
   const at=(site,key)=>p.waitForFunction(([site,key])=>{
     const pane=snapshot().state?.views?.[0]
     return pane?.chosen===site&&(key==null||Math.abs(pane.at.piece?.fish-key)<.001)
   },[site,key])
   await p.goto(url+'#shan/pots')
   await see('[data-shan="spot:fishPot"]').waitFor()
   await p.locator('.shan-loading:visible').waitFor({state:'hidden'})
   await act('spot:fishPot')
   await at('fishPot',0)
   assert.equal(await see('[data-shan=water]').count(),0)
   await p.touchscreen.tap(w/2,h/2)
   await at('fishPot',1)
   await p.mouse.move(w*.44,h*.52);await p.mouse.down()
   await p.mouse.move(w*.59,h*.57,{steps:7});await p.mouse.up()
   await p.waitForFunction(()=>Math.abs(snapshot().state.views[0].at.piece.spin)>.4)
   const state=()=>p.evaluate(()=>snapshot().state.views[0].at.piece)
   const spin=(await state()).spin
   const link=await p.evaluate(()=>ShanWaymark.encode(snapshot().state))
   await p.goto('about:blank');await p.goto(url+link)
   await at('fishPot',1)
   assert(Math.abs((await state()).spin-spin)<.01)
   await act('fish');await at('fishPot',0)
   await act('work:fishBasin')
   const paper=see('.shan-evidence')
   await paper.waitFor()
   assert.equal(await paper.locator('img[src]').count(),0)
   for(const layer of ['white','both','ink']){
     await see('[data-layer="'+layer+'"]').tap()
     assert.equal(await see('[data-pottery=paint]').getAttribute('data-view'),layer)
     assert.equal(await see('.pottery-ink').count(),Number(layer!=='white'))
     assert.equal(await see('.pottery-white').count(),Number(layer!=='ink'))
   }
   assert(await paper.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   const sheet=await see('[data-pottery=note] a[download]').getAttribute('href')
   assert(sheet.startsWith('data:image/svg+xml'))
   for(const label of ['名称','外形','造型特点','用途联想','纹样特点','感受'])assert.equal(decodeURIComponent(sheet).split(label).length,3)
   if(!mobile){
     await p.evaluate(()=>{window.print=()=>{window.printed=document.querySelector('#shan-pottery-print svg').outerHTML}})
     await see('[data-pottery=note] button').click()
     assert(await p.evaluate(()=>window.printed.includes('陶器欣赏笺')))
     await p.evaluate(()=>dispatchEvent(new Event('afterprint')))
   }
   await act('entry:fishBasin.1')
   await see('.folio-load').waitFor()
   const loaded=await importBook(p,'小学/艺术·美术/人教版/三年级下册.pdf',{opener:'.folio-load'})
   if(loaded)await see('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
   await p.keyboard.press('Escape')
   await paper.waitFor()
   assert.equal(await see('[data-pottery=paint]').getAttribute('data-view'),'ink')
   if(loaded)await paper.locator('[data-shan="entry:fishBasin.1"] img[src^="blob:"]').evaluate(img=>img.decode())
   await act('witness:bowl');await at('bowl')
   await act('water')
   await p.waitForFunction(()=>snapshot().state.views[0].at.piece.water>.99)
   assert.equal((await state()).fish,undefined)
   await act('back');await at('fishPot',0)
   await paper.waitFor()
   await act('entry:banpo.0');await see('.folio-load').waitFor()
   assert.equal(await p.evaluate(()=>snapshot().entry),0)
   assert.deepEqual(errors,[])
   console.log(engine.name(),'fish relief, gesture, link, paint, observation sheet, book, dance reflection, return, historical evidence; local PDF',loaded)
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
