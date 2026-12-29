// A study reopens with the learner's work. A book visit returns to the same selection.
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
   const tap=s=>see(s)[phone?'tap':'click']()
   const dialog=see('dialog.shan-study')
   const open=async(button,work)=>{
     await tap(button)
     await see('dialog.shan-study '+work).waitFor()
     for(const el of [dialog,see(work)])assert(await el.evaluate(d=>d.scrollWidth<=d.clientWidth),work+' overflow')
   }
   const close=async(esc=false)=>{
     if(esc)await p.keyboard.press('Escape')
     else await tap('dialog.shan-study [data-back]')
     await dialog.waitFor({state:'hidden'})
   }
   const tone=canvas=>canvas.evaluate(c=>{
     const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let value=0
     for(let i=1;i<pixels.length;i+=4)value+=pixels[i]
     return value
   })
   const jacket=()=>open('[data-shan=jacket]','.shan-jacket')
   const title=see('.shan-jacket input[data-title]'),pad=see('.shan-jacket canvas[data-print]')
   const strokes=()=>see('.shan-jacket').evaluate(d=>+d.dataset.strokes)
   await p.goto(url+'#shan/press')
   await jacket()
   await title.fill('寒江雪')
   await tap('.shan-jacket [data-ink="1"]')
   const before=await tone(pad)
   const box=await pad.boundingBox()
   for(const n of [1,2]){
     const x=box.x+box.width*.22,y=box.y+box.height*(n===1 ? .5 : .6)
     if(phone)await p.touchscreen.tap(x,y)
     else{
       await p.mouse.move(x,y);await p.mouse.down()
       await p.mouse.move(x+box.width*.12,y-box.height*.1,{steps:8})
       await p.mouse.up()
     }
     assert.equal(await strokes(),n)
   }
   await tap('.shan-jacket [data-undo]')
   assert.equal(await strokes(),1)
   assert.notEqual(await tone(pad),before)
   for(const view of ['front','back','spread']){
     await tap('.shan-jacket [data-view="'+view+'"]')
     assert.equal(await see('.shan-jacket').getAttribute('data-view'),view)
   }
   await tap('.shan-jacket [data-block]')
   const plate=await tone(pad)
   await tap('.shan-jacket [data-plate="1"]')
   assert.notEqual(await tone(pad),plate)
   await tap('.shan-jacket [data-block]')
   assert.equal(await see('.shan-jacket').getAttribute('data-plate'),'')
   await close();await jacket()
   assert.equal(await title.inputValue(),'寒江雪')
   assert.equal(await strokes(),1)
   await close(true)

   const loom=()=>open('[data-shan=weftStudy]','.shan-weft')
   const rows=n=>see('.shan-weft[data-rows="'+n+'"]').waitFor()
   const frame=see('.shan-weft canvas[data-frame]')
   await p.goto(url+'#shan/loom')
   await loom()
   await tap('.shan-weft [data-empty]');await rows(0)
   const empty=await tone(frame)
   for(const i of [0,1,2,3]){
     const swatch='.shan-weft [data-yarn="'+i+'"]'
     await tap(swatch)
     assert.equal(await see(swatch).getAttribute('aria-pressed'),'true')
     await tap(i?'.shan-weft [data-picks="4"]':'.shan-weft [data-picks="1"]')
     await rows(1+i*4)
   }
   await tap('.shan-weft [data-undo]');await rows(12)
   const woven=await tone(frame)
   assert.notEqual(woven,empty)
   await tap('.shan-weft [data-finish]')
   await see('.shan-weft[data-finished=true]').waitFor()
   assert.notEqual(await tone(frame),woven)
   await tap('.shan-weft [data-edit]')
   await see('.shan-weft[data-finished=false]').waitFor()
   await tap('.shan-weft canvas[data-frame]');await rows(13)
   await close();await loom();await rows(13)
   await close(true)

   for(const [name,kind] of [['书籍印刷与设计','jacket'],['纺织工艺','weft']]){
     await p.goto(url+'#shan/all')
     await tap('button[data-do=find]')
     const field=see('input[aria-label="查找"]')
     await field.fill(name);await field.press('Enter')
     await see('dialog.shan-study .shan-'+kind).waitFor()
     await close()
   }
   for(const [id,i,work] of [['huoban',8,'.shan-jacket'],['weave',6,'.shan-weft']]){
     await p.goto(url+'#book/'+id+'/'+i)
     await see('.folio-load').waitFor()
     const {file,pdf}=await p.evaluate(([id,i])=>BOOKS[id][i],[id,i])
     const loaded=await importBook(p,file,{opener:'.folio-load'})
     if(process.env.ASTRA_BOOKS)assert(loaded,file)
     const selection=async()=>{
       if(loaded)await see('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
       else await see('.folio-load').waitFor()
       assert.equal(await see('#folio-chapters').inputValue(),[pdf,id,i].join('|'))
     }
     await selection()
     await open('.folio-go .solid',work)
     await close();await tap('[data-shan=back]')
     await selection()
     console.log(engine.name(),id,i,work,'round trip',loaded?'with local PDF':'(PDF not imported)')
   }
   assert.deepEqual(errors,[])
 }finally{await b.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
