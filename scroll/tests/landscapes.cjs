// The source sheet stays put while the two crops can move independently.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
const offline=base.startsWith('file:')
async function run(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1240,height:760},hasTouch:true,isMobile:phone,reducedMotion:'reduce'})
   p.setDefaultTimeout(11500)
   const errors=[],requests=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
   const see=s=>p.locator(s+':visible').first(),tap=s=>see(s)[phone?'tap':'click']()
   const modal=see('.shan-landscapes'),top=modal.locator('section').first(),bottom=modal.locator('section').last()
   const switchTo=async mode=>{
     await tap('.shan-landscapes [data-pick='+mode+']')
     await bottom.locator('.land-view').waitFor()
   }
   const current=()=>p.evaluate(()=>snapshot().state.art)
   const status=row=>row.locator('.land-strip').getAttribute('aria-valuetext')
   const crop=row=>row.locator('.land-strip i').evaluate(i=>[i.style.left,i.style.width])
   const flush=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   await p.goto(base+'#shan/all')
   await tap('button[data-do=find]')
   const search=see('input[aria-label="查找"]')
   await search.fill('象外之境');await search.press('Enter')
   await modal.waitFor()
   const origin=await current()
   assert.equal(origin.id,'fuchun')
   assert.equal(await modal.getAttribute('data-mode'),'same')
   assert.equal(requests.filter(u=>u.endsWith('/art/qianli.jpg')).length,0)
   assert.notDeepEqual(await crop(top),await crop(bottom))
   const first=await status(top),second=await status(bottom)
   const view=top.locator('.land-view'),r=await view.boundingBox()
   await p.mouse.move(r.x+r.width*.75,r.y+r.height*.52)
   await p.mouse.down();await p.mouse.move(r.x+r.width*.23,r.y+r.height*.52,{steps:6});await p.mouse.up()
   await flush()
   assert.notEqual(await status(top),first)
   assert.equal(await status(bottom),second)
   await view.press('+');await flush()
   const zoom=await crop(top)
   const strip=bottom.locator('.land-strip')
   await strip.tap();await flush()
   assert.notEqual(await status(bottom),second)
   const water=await status(bottom)
   await switchTo('pair')
   assert.equal(await bottom.getAttribute('data-work'),'qianli')
   await strip.press('End');await flush()
   const edge=await crop(bottom)
   assert(Math.abs(parseFloat(edge[0])+parseFloat(edge[1])-100)<.01)
   await switchTo('same')
   assert.equal(await status(bottom),water)
   await switchTo('pair')
   assert.deepEqual(await crop(bottom),edge)
   assert.deepEqual(await crop(top),zoom)
   await tap('.shan-landscapes [data-read]')
   assert.match(await modal.locator('.land-note').innerText(),/蔡京/)
   await tap('.shan-landscapes [data-return]')
   assert.deepEqual(await current(),origin)
   await tap('.silk-study')
   await modal.waitFor()
   await p.keyboard.press('Escape')
   await modal.waitFor({state:'hidden'})
   assert.deepEqual(await current(),origin)
   await p.goto(base+'#shan/qianli?compare=pair')
   await modal.locator('section[data-work=qianli]:first-child .land-view').waitFor()
   await bottom.locator('.land-view').waitFor()
   for(const [width,height] of [[320,650],[810,375],[1360,820]]){
     await p.setViewportSize({width,height});await flush()
     assert(await modal.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+2),'sheet overflow '+width)
     for(const row of [top,bottom]){
       assert(await row.locator('.land-view canvas').evaluate(c=>{
         const ctx=c.getContext('2d')
         const line=ctx.getImageData(0,Math.floor(c.height/2),c.width,1).data
         return line.every((n,i)=>i%4!==3||n===255)&&new Set(line).size>15
       }),'missing scan '+width)
     }
   }
   await tap('.shan-landscapes [data-return]')
   await see('.silk-colors').waitFor()
   if(offline)assert.deepEqual(requests,[])
   else{
     await p.goto(base+'#map/fuchun')
     await tap('[data-catalog]')
     const guide=see('#book-guide')
     await guide.getByRole('searchbox').fill('象外之境')
     const a=guide.locator('.g-row.done a[data-lesson-entry]')
     assert.match(await a.getAttribute('href'),/#shan\/fuchun\?compare=same$/)
     await a.click();await modal.waitFor()
     assert.equal(await modal.getAttribute('data-mode'),'same')
   }
   assert.deepEqual(errors,[])
   console.log(engine.name(),'independent crops, second image on demand, positions, zoom, search, return, 3 sizes',offline?'offline':'catalogue')
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
