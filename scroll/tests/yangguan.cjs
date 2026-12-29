// Read from the actual grade-five entry, with and without a locally selected book.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 const errors=[]
 try{
   const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:780},hasTouch:phone,reducedMotion:'reduce'})
   p.setDefaultTimeout(15000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   const button=k=>p.locator('[data-shan="'+k+'"]:visible').first()
   const press=b=>phone?b.tap():b.click()
   const choose=k=>press(button(k))
   await p.goto(base+'#shan/innRain?eye=12.8,-82,13,-0.305,0.228,0&cue=west.0&read=west')
   await button('phrase:1').waitFor()
   assert.equal(await p.evaluate(()=>Listening.isPlaying()),false)
   const index=phone?4:3
   const file=await p.evaluate(i=>BOOKS.west[i].file,index)
   // Old shared links pointed at the full, unnumbered page of the same edition.
   const aliases=await p.evaluate(file=>{
     const key=PrivateBooks.byFile(file).key
     return ['west','sun'].map(id=>TextbookNotes.page(id,'lesson-'+key+'-7')?.file)
   },file)
   assert.deepEqual(aliases,[file,file])
   await choose('phrase:2')
   await p.waitForFunction(()=>Listening.pulse()?.playing&&Listening.pulse().seconds>21.3)
   await choose('phrase:2')
   await p.waitForFunction(()=>!Listening.isPlaying())
   await choose('phrase:1')
   await p.waitForFunction(()=>Listening.pulse()?.playing&&Listening.pulse().seconds>9.4&&Listening.pulse().seconds<12)
   await press(p.locator('.shan-fragments :is(button,[role=button]):visible').filter({hasText:'劝君更尽'}).first())
   await p.waitForFunction(()=>snapshot().state.views[0].chosen==='farewell')
   assert.equal(await p.evaluate(()=>Listening.pulse()?.playing),true)
   await p.waitForFunction(()=>!Listening.isPlaying(),null,{timeout:18000})
   const end=await p.evaluate(()=>Listening.pulse().seconds)
   assert(end>=20.65&&end<21.3,'unexpected stop at '+end)
   await choose('end')
   await choose('thread:willow')
   await button('entry:sun.2').waitFor()
   assert.match(await button('entry:sun.2').innerText(),/PDF 7/)
   await choose('closeLeaf')
   const imported=await importBook(p,file)
   if(imported){
     await choose('thread:willow')
     for(const [work,i] of [['west',index],['sun',index-1]]){
       const item=button('entry:'+work+'.'+i)
       await item.locator('img:visible').waitFor()
       assert.match(await item.innerText(),/PDF 7/)
       if(work==='west'){
         const fits=await item.evaluate(el=>{
           const image=el.querySelector('span').getBoundingClientRect()
           const body=el.closest('.shan-evidence').getBoundingClientRect()
           return image.height>100&&image.top>=body.top&&image.bottom<=body.bottom
         })
         assert(fits,'the first view must include both people beneath the willow')
       }
       await press(item)
       await p.locator('.folio-print img:visible').first().evaluate(img=>img.decode())
       assert.equal(new URL(p.url()).hash,'#book/'+work+'/'+i)
       await press(p.locator('#bar [data-do="back"]:visible').first())
       await button('closeLeaf').waitFor()
     }
     await choose('closeLeaf')
     await button('phrase:1').waitFor()
   }
   assert.deepEqual(errors,[])
   console.log(engine.name(),file,imported?'original page and return':'no local PDF',end)
 }catch(e){console.error(engine.name(),errors);throw e}
 finally{await browser.close()}
}
;(async()=>{await run(chromium,false);await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
