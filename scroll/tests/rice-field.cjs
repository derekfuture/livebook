// ASTRA_URL=http://127.0.0.1:8763/ node tests/rice-field.cjs
// ASTRA_BOOKS may point to 教材库/课本. The first visit always has no books.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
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
   const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const loc=s=>p.locator(s+':visible').first()
   const hit=async s=>{await loc(s)[phone?'tap':'click']();await frame()}
   const tap=k=>hit('[data-shan="'+k+'"]')
   const views=()=>p.evaluate(()=>snapshot().state.views.map(v=>v.chosen))
   async function at(site,reading=''){
     await p.waitForSelector('.mountains')
     const view=await p.evaluate(()=>snapshot().state.views[0])
     assert.deepEqual([view.chosen,view.reading],[site,reading])
   }
   const plate=id=>'.shan-facsimile[data-shan="entry:'+id+'"]'
   async function page(printed,pdf,loaded=false){
     if(loaded)await loc('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
     else{
       await loc('.folio-load').waitFor()
       assert.equal(await p.locator('.folio-print img[src]').count(),0)
     }
     assert.match(await loc('.folio-source').textContent(),new RegExp('教材第 '+printed+' 页.*PDF '+pdf+'\\b'))
   }
   await p.goto(base+'#shan/all')
   await p.waitForSelector('.mountains')
   await hit('button:has-text("寻访")')
   await loc('input[aria-label="查找"]').fill('喜看稻菽千重浪')
   await hit('[data-do="site:ricePath"]')
   await at('ricePath')
   await tap('spot:riceEar');await at('riceEar')
   await tap('spot:riceValley');await at('riceValley')
   await tap('spot:ricePath');await at('ricePath')
   await tap('work:riceField')
   for(const id of ['riceEar','riceValley','ricePath']){
     await tap('witness:'+id);await at(id,'riceField')
   }
   const entries=await p.evaluate(()=>BOOKS.riceField.map(r=>r.file))
   const visits=[[32,39,'ricePath'],[33,40,'riceEar'],[39,44,'riceValley'],[147,152,'riceValley'],[35,42,'ricePath']]
   assert.equal(entries.length,visits.length)
   for(const [i,[printed,pdf,site]] of visits.entries()){
     const file=entries[i],id='riceField.'+i
     await hit(plate(id))
     if(!books.has(file)){
       await page(printed,pdf)
       if(process.env.LOCAL_BOOKS!=='0'&&await importBook(p,file,{opener:'.folio-load'}))books.add(file)
     }
     const loaded=books.has(file)
     await page(printed,pdf,loaded)
     await hit('.folio-go .solid');await at(site)
     await tap('back');await page(printed,pdf,loaded)
     await hit('#bar [data-do="back"]');await at('ricePath','riceField')
     if(loaded)await loc(plate(id)+' img[src^="blob:"]').evaluate(img=>img.decode())
   }
   await tap('closeText');await tap('fold')
   assert.deepEqual(await views(),['ricePath','riceEar'])
   await tap('fold');await at('riceEar')
   await tap('wide')
   assert(await p.evaluate(()=>snapshot().state.views[0].entire))
   await tap('wide');await at('riceEar')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'早稻田 · 寻访、三处取景、五处原页、并看与返回通过，本机导入',books.size,'册')
 }finally{await b.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
