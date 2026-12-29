// ASTRA_URL=http://127.0.0.1:8763/ node tests/hanjia.cjs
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
   async function at(site,reading=''){
     await p.waitForSelector('.mountains')
     const view=await p.evaluate(()=>snapshot().state.views[0])
     assert.deepEqual([view.chosen,view.reading],[site,reading])
   }
   const plate=id=>'.shan-facsimile[data-shan="entry:'+id+'"]'
   const route=loc('.shan-evidence figure svg[aria-label*="永济渠"]')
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
   await loc('input[aria-label="查找"]').fill('含嘉仓')
   await hit('[data-do="site:hanjia"]')
   await at('hanjia')
   await tap('spot:pitLining');await at('pitLining')
   await tap('spot:hanjia');await at('hanjia')
   await tap('work:canal');await at('hanjia','canal')
   const split=loc('[data-shan="witness:pitLining"]')
   assert(await split.evaluate(btn=>{
     const box=btn.closest('.shan-evidence').getBoundingClientRect(),r=btn.getBoundingClientRect()
     return r.top>=box.top&&r.bottom<=box.bottom
   }),'Keep the action above the map on first opening')
   await route.scrollIntoViewIfNeeded()
   const names=await route.locator('text').allTextContents()
   for(const name of ['永济渠','通济渠','邗沟','江南河','江都','洛阳'])assert(names.includes(name))
   assert.equal(await p.locator('.shan-facsimile img[src]').count(),0)
   for(const site of ['pitLining','hanjia']){
     await tap('witness:'+site);await at(site,'canal')
     if(site==='pitLining')await p.getByText('为方便观察，模型拉开了原本紧贴的各层').first().waitFor()
   }
   for(const [id,printed,pdf,site] of [['canal.0',5,10,'ferry'],['canal.1',8,13,'hanjia'],['canal.2',7,12,'hanjia'],['yuanWater.3',76,81,'grainPort']]){
     const file=await p.evaluate(id=>{
       const [key,i]=id.split('.')
       return BOOKS[key][i].file
     },id)
     await hit(plate(id))
     if(!books.has(file)){
       await page(printed,pdf)
       if(process.env.LOCAL_BOOKS!=='0'&&await importBook(p,file,{opener:'.folio-load'}))books.add(file)
     }
     const loaded=books.has(file)
     await page(printed,pdf,loaded)
     await hit('.folio-go .solid');await at(site,id==='canal.0'?'canal':'')
     await tap('back');await page(printed,pdf,loaded)
     await hit('#bar [data-do="back"]');await at('hanjia','canal')
     if(loaded)await loc(plate(id)+' img[src^="blob:"]').evaluate(img=>img.decode())
   }
   await tap('witness:grainPort');await at('grainPort')
   await tap('back');await at('hanjia','canal')
   await tap('closeText')
   await tap('spot:ferry');await at('ferry')
   await tap('spot:hanjia');await at('hanjia')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'含嘉仓 · 分层合起、读图、四处原页、跨代与返回通过，本机导入',books.size,'册')
 }finally{await b.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
