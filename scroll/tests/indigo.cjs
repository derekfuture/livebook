// ASTRA_URL=http://127.0.0.1:8763/ node tests/indigo.cjs
// ASTRA_BOOKS points to 教材库/课本. LOCAL_BOOKS=0 skips the second pass.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {available,importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,phone){
 const b=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const viewport=phone?{width:390,height:844}:{width:1180,height:748}
   const p=await b.newPage({viewport,isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
   const errors=[],books=new Set()
   p.setDefaultTimeout(20000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,160))})
   const loc=s=>p.locator(s+':visible').first()
   const hit=async s=>{
     await loc(s)[phone?'tap':'click']()
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   }
   const tap=async k=>{
     const selector='[data-shan="'+k+'"]'
     if(k.startsWith('spot:')&&!await loc(selector).isVisible())await hit('[data-shan="unroll"]')
     await hit(selector)
   }
   async function at(site,reading=''){
     await p.waitForSelector('.mountains')
     const view=await p.evaluate(()=>snapshot().state.views[0])
     assert.deepEqual([view.chosen,view.reading],[site,reading])
     if(reading)await loc('.shan-evidence').waitFor()
   }
   await p.goto(base+'#shan/all')
   await p.waitForSelector('.mountains')
   await hit('button:has-text("寻访")')
   await loc('input[aria-label="查找"]').fill('蓝白雅韵')
   await hit('[data-do="site:dyeYard"]');await at('dyeYard')
   await tap('spot:dyeBoard');await at('dyeBoard')
   await tap('stencil')
   const study=loc('.shan-indigo')
   const state=async (ties,mode='cloth')=>{
     assert.equal(await study.getAttribute('data-ties'),String(ties))
     assert.equal(await study.getAttribute('data-mode'),mode)
   }
   const paper='[data-paper]'
   const centre=()=>loc(paper+' canvas:first-child').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3])
   await state(4)
   assert(await centre()>240)
   await hit(paper);await state(2)
   await hit('button[data-mode="paste"]');await state(2,'paste')
   await hit('[data-sample]');await state(2)
   await hit('button[data-ties="0"]');await state(0)
   assert.equal(await centre(),0,'刻通时，内芯应整个掉下')
   await hit('.shan-study [data-back]');await at('dyeBoard')
   await tap('spot:dyeCloth');await at('dyeCloth')
   await tap('work:indigo');await at('dyeCloth','indigo')
   assert.match(await loc('.shan-evidence').textContent(),/白圆/)
   await tap('closeText')
   await tap('spot:dyeBoard')
   const point=[viewport.width*.5,viewport.height*(phone?.373:.47)]
   if(phone)await p.touchscreen.tap(...point)
   else await p.mouse.click(...point)
   await state(0)
   await hit('button[data-ties="4"]');await state(4)
   await hit('.shan-study [data-back]');await at('dyeBoard')
   await tap('spot:dyeYard')
   await tap('work:indigo');await at('dyeYard','indigo')
   for(const site of ['dyeCloth','dyeBoard','dyeYard']){
     await tap('witness:'+site);await at(site,'indigo')
   }
   assert.match(await loc('.shan-evidence').textContent(),/蓝色的缺口/)
   const entries=await p.evaluate(()=>BOOKS.indigo.flatMap(({page,pdf,file},i)=>
     document.querySelector('.shan-facsimile[data-shan="entry:indigo.'+i+'"]')?[{page,pdf,file,i}]:[]))
   assert.equal(entries.length,4)
   assert.equal(await p.locator('.shan-facsimile img[src]').count(),0)
   for(const local of [false,true]){
     if(local&&process.env.LOCAL_BOOKS==='0')break
     for(const {page,pdf,file,i} of entries){
       if(local&&!available(file))continue
       const plate='.shan-facsimile[data-shan="entry:indigo.'+i+'"]'
       await hit(plate)
       if(local){
         if(!books.has(file)){
           assert(await importBook(p,file,{opener:'.folio-load'}))
           books.add(file)
         }
         await loc('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
       }else{
         await loc('.folio-load').waitFor()
         assert.equal(await p.locator('.folio-print img[src]').count(),0)
       }
       assert.match(await loc('.folio-source').textContent(),new RegExp('教材第 '+page+' 页.*PDF '+pdf+'\\b'))
       await hit('#bar [data-do="back"]');await at('dyeYard','indigo')
       if(local)await loc(plate+' img[src^="blob:"]').evaluate(img=>img.decode())
     }
   }
   await tap('closeText');await at('dyeYard')
   await tap('spot:dyeBoard');await tap('stencil');await state(4)
   await hit('.shan-study [data-back]')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'蓝印花布 · 试刻、刮浆、成布、换景、原页、退回重进通过，本机导入',books.size,'册')
 }finally{await b.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
