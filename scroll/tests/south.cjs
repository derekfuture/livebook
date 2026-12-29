// Compare the two crossings and two sources. A new source must leave the camera alone.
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
   const wait=k=>see('[data-south-leaf="'+k+'"][aria-pressed=true]').waitFor()
   await p.goto(url+'#shan/field?eye=-398,17,7.2,0.6,-0.05,0&read=south')
   await wait('harvest')
   const leaf=see('.south-reading')
   assert.equal(await leaf.locator('blockquote').count(),2)
   const start=await state()
   for(const [k,term] of [['river','祖逖'],['court','门阀政治'],['peach','靡王税']]){
     await tap('[data-south-leaf="'+k+'"]')
     await wait(k)
     assert((await leaf.innerText()).includes(term))
     const current=await state()
     assert.equal(current.chosen,'field')
     assert.equal(current.reading,'south')
     for(const key of ['x','z','span','yaw','pitch'])assert(Math.abs(current.at[key]-start.at[key])<.001)
     assert(await leaf.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
   }
   const link=await p.evaluate(()=>ShanWaymark.encode(snapshot().state))
   await p.goto('about:blank');await p.goto(url+link);await wait('peach')
   await act('entry:tao.2')
   await see('.folio-load').waitFor()
   assert.deepEqual(await p.evaluate(()=>[snapshot().id,snapshot().entry]),['tao',2])
   const chinese=await importBook(p,'初中/语文/统编版/八年级下册.pdf',{opener:'.folio-load'})
   const decode=()=>see('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
   if(chinese)await decode()
   await p.keyboard.press('Escape');await wait('peach')
   await act('witness:spring')
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='spring')
   assert.equal((await state()).reading,'south')
   await act('back');await wait('peach')
   assert.equal((await state()).chosen,'field')
   let imported=false
   for(const [index,sub] of ['harvest','court','river','court','harvest','harvest','fishPot','paint','repeat'].entries()){
     const id=index<6?'south':'fishBasin',i=index%6
     await p.goto(url+'#book/'+id+'/'+i)
     await see('.folio-reader').waitFor()
     if(i===0){
       await see('.folio-load').waitFor()
       imported=await importBook(p,await p.evaluate(id=>BOOKS[id][0].file,id),{opener:'.folio-load'})
     }
     if(imported)await decode()
     assert.deepEqual(await p.evaluate(()=>[snapshot().id,snapshot().entry]),[id,i])
     await tap('.folio-go .solid')
     if(id==='south')await wait(sub)
     else if(i===0)await see('[data-shan=fish]').waitFor()
     else await see('[data-pottery='+sub+']').waitFor()
     const v=await state()
     assert.equal(v.chosen,id==='south'?'field':'fishPot')
     if(id==='south')assert.equal(v.reading,'south')
   }
   assert.deepEqual(errors,[])
   console.log(engine.name(),'two crossings, court and two source comparisons, return to field, 10 references. Local books',chinese,imported)
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
