// ASTRA_URL=http://127.0.0.1:8763/ node tests/yuan-water.cjs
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
   const route=loc('.shan-evidence figure svg[aria-label*="直沽"]')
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
   await loc('input[aria-label="查找"]').fill('南粮北运')
   await hit('[data-do="site:grainPort"]')
   await at('grainPort')
   // The exposed planks beyond the bow are a scene target, separate from the menu.
   if(phone)await p.touchscreen.tap(292,268)
   else await p.mouse.click(909,334)
   await frame();await at('wharf')
   await tap('back');await at('grainPort')
   await tap('spot:wharf');await at('wharf')
   await tap('spot:grainPort');await at('grainPort')
   await tap('spot:carryGrain');await at('carryGrain')
   await tap('back');await at('grainPort')
   await tap('work:yuanWater')
   for(const id of ['carryGrain','grainPort']){
     await tap('witness:'+id);await at(id,'yuanWater')
   }
   await route.scrollIntoViewIfNeeded()
   assert.deepEqual(await route.locator('text').allTextContents(),['杭州','运河','刘家港','海路','直沽','通州','通惠河','大都 · 积水潭'])
   assert.equal(await route.locator('path[stroke-dasharray]').count(),1)
   assert.equal(await p.locator('.shan-facsimile img[src]').count(),0)
   await hit(plate('yuanWater.0'));await page(65,70)
   await hit('.folio-other');await page(5,10)
   await hit('#bar [data-do="back"]');await at('grainPort','yuanWater')
   // One local selection serves both Yuan maps and the Sui comparison.
   const entries=await p.evaluate(()=>BOOKS.yuanWater.map(r=>r.file))
   for(const [i,[printed,pdf,site]] of [[65,70,'grainPort'],[59,64,'carryGrain'],[70,75,'grainPort'],[76,81,'grainPort']].entries()){
     const file=entries[i],id='yuanWater.'+i
     await hit(plate(id))
     if(!books.has(file)){
       await page(printed,pdf)
       if(process.env.LOCAL_BOOKS!=='0'&&await importBook(p,file,{opener:'.folio-load'}))books.add(file)
     }
     const loaded=books.has(file)
     await page(printed,pdf,loaded)
     await hit('.folio-go .solid');await at(site)
     await tap('back');await page(printed,pdf,loaded)
     await hit('#bar [data-do="back"]');await at('grainPort','yuanWater')
     if(loaded)await loc(plate(id)+' img[src^="blob:"]').evaluate(img=>img.decode())
   }
   await hit(plate('canal.0'));await page(5,10,books.has(entries[0]))
   await hit('#bar [data-do="back"]');await at('grainPort','yuanWater')
   await tap('closeText');await tap('fold')
   assert.deepEqual(await views(),['grainPort','carryGrain'])
   await tap('fold');await at('carryGrain')
   await tap('fold');assert.deepEqual(await views(),['grainPort','carryGrain'])
   await tap('fold');await tap('wide')
   assert(await p.evaluate(()=>snapshot().state.views[0].entire))
   await tap('wide');await at('carryGrain')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'元代漕运 · 货埠、两路转运、隋元对读、四处教材、折卷与返回通过，本机导入',books.size,'册')
 }finally{await b.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
