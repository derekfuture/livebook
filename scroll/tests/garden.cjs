// ASTRA_URL=http://127.0.0.1:8763/ node tests/garden.cjs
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
   // Sample the same lens the renderer uses, including positions between
   // the saved viewpoints. A constant eye height alone can hide a zoom.
   await p.addInitScript(()=>{
     let factory
     Object.defineProperty(window,'ShanFraming',{get:()=>factory,set:fn=>{
       factory=(...args)=>window.gardenLens=fn(...args)
     }})
   })
   await p.goto(base+'#shan/all')
   await p.waitForSelector('.mountains')
   await hit('button:has-text("寻访")')
   await loc('input[aria-label="查找"]').fill('苏州园林')
   await hit('[data-do="site:garden"]');await at('garden')
   const samples=await p.evaluate(()=>{
     const {lookup}=ShanPlaces,view=snapshot().state.views[0].at
     const left=lookup.gardenWest.view[0],right=lookup.gardenEast.view[0]
     return Array.from({length:25},(_,i)=>{
       const x=left+(right-left)*i/24
       const {zoom,dx,dy}=gardenLens({...view,x},innerWidth,innerHeight)
       return [zoom,dx,dy].map(n=>n.toFixed(5))
     })
   })
   for(const sample of samples)assert.deepEqual(sample,samples[0],'沿墙走时取景跳动')
   for(const site of ['gardenWest','garden','gardenEast','garden']){
     await tap('spot:'+site);await at(site)
   }
   await tap('work:garden');await at('garden','garden')
   for(const site of ['gardenView','gardenHall','gardenBridge','gardenBoat','gardenPool','garden']){
     await tap('witness:'+site);await at(site,'garden')
   }
   const entries=await p.evaluate(()=>BOOKS.garden.map(({page,pdf,file})=>({page,pdf,file})))
   assert.equal(entries.length,6)
   assert.equal(await p.locator('.shan-facsimile img[src]').count(),0)
   for(const local of [false,true]){
     if(local&&process.env.LOCAL_BOOKS==='0')break
     for(const [i,{page,pdf,file}] of entries.entries()){
       if(local&&!available(file))continue
       const plate='.shan-facsimile[data-shan="entry:garden.'+i+'"]'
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
       await hit('#bar [data-do="back"]');await at('garden','garden')
       if(local)await loc(plate+' img[src^="blob:"]').evaluate(img=>img.decode())
     }
   }
   await tap('closeText');await at('garden')
   for(const site of ['gardenGate','gardenHall','gardenIslet','gardenBridge','gardenBoat','gardenWestBank','gardenPool','gardenGate','garden']){
     await tap('spot:'+site);await at(site)
   }
   await tap('spot:gusu');await at('gusu')
   await tap('spot:garden');await at('garden')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'苏州园林 · 东西移步、廊桥往返、读中换景、六处原页、姑苏桥市往返通过，本机导入',books.size,'册')
 }finally{await b.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
