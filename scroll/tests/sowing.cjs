// ASTRA_URL=http://127.0.0.1:8763/ node tests/sowing.cjs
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
     if((k.startsWith('spot:')||k.startsWith('work:'))&&!await loc(selector).isVisible())await hit('[data-shan="unroll"]')
     await hit(selector)
   }
   async function at(site,reading=''){
     await p.waitForSelector('.mountains')
     const view=await p.evaluate(()=>snapshot().state.views[0])
     assert.deepEqual([view.chosen,view.reading],[site,reading])
     if(reading)await loc('.shan-evidence').waitFor()
   }
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.saved=t}}))
   await p.goto(base+'#shan/all')
   await p.waitForSelector('.mountains')
   await hit('button:has-text("寻访")')
   await loc('input[aria-label="查找"]').fill('耧车')
   await hit('[data-do="site:drillBank"]');await at('drillBank')
   const progress=()=>p.evaluate(()=>snapshot().state.views[0].sowing)
   await tap('spot:drillFoot');await at('drillFoot')
   await tap('section');assert.equal((await progress()).cut,true)
   await tap('sow')
   await p.waitForFunction(()=>snapshot().state.views[0].sowing.d>.25)
   await tap('sow')
   const midway=await progress()
   assert.ok(midway.d<1&&midway.d>.25)
   await tap('tools');await tap('link')
   const link=await p.evaluate(()=>window.saved)
   assert.match(link,/sow=/)
   await p.goto('about:blank');await p.goto(link)
   await at('drillFoot')
   const saved=await progress()
   assert.ok(saved.cut&&Math.abs(saved.d-midway.d)<.00001)
   await tap('spot:drillBank')
   assert.equal((await progress()).d,saved.d)
   await tap('sow')
   await p.waitForFunction(()=>snapshot().state.views[0].sowing.d===1)
   await tap('section');assert.equal((await progress()).cut,false)
   await tap('work:seedDrill');await at('drillBank','seedDrill')
   for(const site of ['drillFoot','ploughHand','drillBank']){
     await tap('witness:'+site);await at(site,'seedDrill')
   }
   const entries=await p.evaluate(()=>BOOKS.seedDrill.flatMap(({page,pdf,file},i)=>
     document.querySelector('.shan-facsimile[data-shan="entry:seedDrill.'+i+'"]')?[{page,pdf,file,i}]:[]))
   assert.equal(entries.length,3)
   assert.equal(await p.locator('.shan-facsimile img[src]').count(),0)
   for(const local of [false,true]){
     if(local&&process.env.LOCAL_BOOKS==='0')break
     for(const {page,pdf,file,i} of entries){
       if(local&&!available(file))continue
       const plate='.shan-facsimile[data-shan="entry:seedDrill.'+i+'"]'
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
       await hit('#bar [data-do="back"]');await at('drillBank','seedDrill')
       if(local)await loc(plate+' img[src^="blob:"]').evaluate(img=>img.decode())
     }
   }
   await tap('closeText');await at('drillBank')
   await tap('spot:ploughHand');await at('ploughHand')
   await tap('spot:drillBank');await at('drillBank')
   const geom=await p.evaluate(()=>{
     const group=new THREE.Group()
     group.position.set(-650,3.625,25)
     const update=ShanSowing.make(THREE,group)
     const named=name=>group.getObjectByName(name)
     const row=named('三行谷种').geometry
     const cover=named('铧后掩土').geometry
     const shaft=named('管中落种')
     const m=new THREE.Matrix4()
     let count=0
     for(let i=0;i<12;i++){
       const d=(i+.5)/12
       update({d,cut:true},true)
       if(!shaft.visible||Math.round(row.drawRange.count/row.index.count*12)!==i+1)throw Error('播种行程')
       group.updateMatrixWorld(true)
       const exits=[]
       for(let j=0;j<shaft.count;j++){
         shaft.getMatrixAt(j,m)
         if(Math.abs(m.elements[13])>.001)continue
         const pt=new THREE.Vector3().setFromMatrixPosition(m).applyMatrix4(shaft.matrixWorld)
         if(Math.abs(pt.x-ShanSowing.x-(d-.5)*ShanSowing.run)>.002)throw Error('出种口')
         exits.push(pt.z-ShanSowing.z)
       }
       if(exits.length!==3||exits.sort((a,b)=>a-b).some((v,k)=>Math.abs(v-.31*(k-1))>.002))throw Error('三行错位')
       count+=exits.length
     }
     const open=cover.drawRange.count
     update({d:1,cut:false},true)
     if(shaft.visible||row.drawRange.count!==row.index.count||cover.drawRange.count<=open)throw Error('掩土')
     update({d:0,cut:true},true)
     if(row.drawRange.count!==0)throw Error('复位')
     return count
   })
   assert.deepEqual(errors,[])
   console.log(engine.name(),'三脚耧 · 寻访、剖面、落种、暂停、重开、掩土、回到犁边、教材通过。检查落点',geom,'本机导入',books.size,'册')
 }finally{await b.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
