// The lesson starts on the actual vessel. The design surface belongs to the
// learner, and must not change the archaeological study, pose or book page.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,phone){
 const b=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 try{
   const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1250,height:740},hasTouch:true,isMobile:phone,reducedMotion:'reduce'})
   p.setDefaultTimeout(13500)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const see=s=>p.locator(s+':visible').first()
   const tap=q=>see(q)[phone?'tap':'click']()
   const pulse=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const pad=see('.band-pad canvas'),strip=see('.band-fabric canvas')
   const blank=el=>el.getContext('2d').getImageData(0,0,el.width,el.height).data.every(x=>!x)
   const shape=()=>strip.evaluate(c=>{
     const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let sum=0,edge=0
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
       sum+=pixels[i]
       if(i/4%c.width<c.width/4)edge++
     }
     return [sum,edge]
   })
   const chapter=see('#folio-chapters')
   await p.goto(url+'#shan/all')
   await tap('button[data-do=find]')
   const search=see('input[aria-label="查找"]')
   await search.fill('缤纷彩陶');await search.press('Enter')
   await see('[data-shan=band]').waitFor()
   const bowl=()=>p.evaluate(()=>snapshot().state.views[0].at.piece)
   assert.equal((await bowl()).kind,'clay')
   await tap('[data-shan=water]')
   await p.waitForFunction(()=>snapshot().state.views[0].at.piece.water===1)
   await tap('[data-shan=band]')
   await pad.waitFor()
   assert.equal(await pad.evaluate(blank),false)
   assert.equal(await see('.shan-band').evaluate(d=>d.clientWidth>=d.scrollWidth),true)
   await tap('.shan-band [data-ink="1"]')
   const box=await pad.boundingBox(),x=box.x+.2*box.width,y=box.y+.6*box.height
   if(phone)await p.touchscreen.tap(x,y)
   else{
     await p.mouse.move(x,y);await p.mouse.down()
     await p.mouse.move(x+box.width*.32,y-box.height*.4,{steps:10})
     await p.mouse.up()
   }
   await pulse()
   const own=await shape()
   assert(own[1]>0,'repeat on the left of the strip')
   assert(await pad.evaluate(c=>{
     const px=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     return !px.some((x,i)=>i%4===0&&x&&px[i+3]===255&&x<120)
   }),'the first red stroke replaces the black sketch')
   await tap('[data-space="2"]')
   assert.notDeepEqual(await shape(),own)
   await tap('[data-alt="1"]')
   assert.equal(await see('[data-alt="1"]').getAttribute('aria-pressed'),'true')
   const chosen=await shape()
   await tap('.shan-band [data-clear]')
   assert(await strip.evaluate(blank))
   await tap('.shan-band [data-undo]')
   assert.deepEqual(await shape(),chosen)
   await tap('.shan-band [data-back]')
   assert.equal((await bowl()).water,1)
   await tap('[data-shan=band]')
   // Reopening allocates a fresh canvas. GPU and software path edges can differ.
   const restored=await shape()
   assert(restored.every((n,i)=>Math.abs(n-chosen[i])<=chosen[i]*.04))
   assert.equal(await see('[data-space="2"]').getAttribute('aria-pressed'),'true')
   assert.equal(await see('[data-alt="1"]').getAttribute('aria-pressed'),'true')
   await p.keyboard.press('Escape')
   await pad.waitFor({state:'hidden'})
   assert.equal((await bowl()).water,1)
   await p.goto(url+'#book/danceBasin/2')
   await see('.folio-load').waitFor()
   const loaded=await importBook(p,'高中/艺术/人教版/必修1艺术与生活.pdf',{opener:'.folio-load'})
   if(process.env.ASTRA_BOOKS)assert(loaded)
   const visit=async n=>{
     const token=(n===1?19:n===6?20:n+13)+'|danceBasin|'+n
     if(await chapter.inputValue()!==token)await chapter.selectOption(token)
     assert.equal(await chapter.inputValue(),token)
     if(!loaded)return
     await see('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
     if([2,3,5,6].includes(n)){
       await tap('.folio-area')
       await see('.folio-reader .sheet.zoomed').waitFor()
       await tap('.folio-fit')
     }
   }
   await visit(2)
   if(loaded){await tap('.folio-other');assert.equal(await chapter.inputValue(),'16|danceBasin|3')}
   for(const n of [3,5,6,1,4])await visit(n)
   await tap('.folio-go .solid')
   await pad.waitFor()
   await tap('.shan-band [data-back]')
   await tap('[data-shan=back]')
   assert.equal(await chapter.inputValue(),'17|danceBasin|4')
   if(!url.startsWith('file:')){
     await p.goto(url+'#map/danceBasin')
     await tap('[data-catalog]')
     const guide=see('#book-guide')
     await guide.getByRole('searchbox').fill('缤纷彩陶')
     const a=guide.locator('.g-row.done a[data-lesson-entry]')
     assert.match(await a.getAttribute('href'),/#shan\/bowl$/)
     await a.click()
     await see('[data-shan=band]').waitFor()
     assert.equal(await pad.isVisible(),false)
   }
   assert.deepEqual(errors,[])
   console.log(engine.name(),'bowl, ink, repeated band, spacing, reflection, undo, return, six entries',loaded?'with local PDF':'(PDF not imported)')
 }finally{await b.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
