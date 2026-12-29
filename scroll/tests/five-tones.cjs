// The five notes on the page and on the strings have different tonics.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {importBook}=require('./book-fixture.cjs')
const url=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,mobile){
 const browser=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1200,height:760},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
   p.setDefaultTimeout(12000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const see=q=>p.locator(q+':visible').first()
   const tap=q=>see(q)[mobile?'tap':'click']()
   const act=k=>tap('[data-shan="'+k+'"]')
   const state=()=>p.evaluate(()=>snapshot().state.views[0])
  await p.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start
    window.tones=[]
    AudioBufferSourceNode.prototype.start=function(...args){
     const a=this.buffer
     if(a&&a.numberOfChannels===1&&!this.loop&&a.duration>1.41&&a.duration<6){
       let rms=0
       for(const x of a.getChannelData(0).subarray(0,9300))rms+=x*x
       if(rms>1)tones.push(rms)
     }
     return start.apply(this,args)
    }
  })
   const menu=part=>see('.five-tones[data-part="'+part+'"]').waitFor()
   const check=async (a,b,re)=>{
     const before=await p.evaluate(()=>tones.length)
     await act('pitch:'+a);await act('pitch:'+b)
     assert.match(await see('.five-tones output').innerText(),re)
     await p.waitForFunction(n=>tones.length>=n+2,before)
     assert(await see('.five-tones').evaluate(el=>[...el.querySelectorAll('button')].every(b=>{
       const r=b.getBoundingClientRect()
       return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
     })))
   }
   await p.goto(url+'#shan/all')
   await tap('button[data-do=find]')
   const input=see('input[aria-label="查找"]')
   await input.fill('中国五声调式');await input.press('Enter')
   await menu('book')
   await act('five:off')
   await p.goto(url+'#shan/playQin')
   await act('five:qin');await menu('qin')
   await check(2,3,/徵.*C3.*3 个半音/)
   await act('five:try');await check(4,5,/F4.*1 个半音/)
   const link=await p.evaluate(()=>ShanWaymark.encode(snapshot().state))
   assert.match(link,/five=try/)
   await p.goto('about:blank');await p.goto(url+link);await menu('try')
   await act('five:off')
   await see('[data-shan="five:qin"]').waitFor()
   let imported=0
   for(const i of [2,3]){
     await p.goto(url+'#book/qin/'+i)
     await see('.folio-load').waitFor()
     if(await importBook(p,await p.evaluate(i=>BOOKS.qin[i].file,i),{opener:'.folio-load'})){
       await see('.folio-print img[src^="blob:"]').evaluate(e=>e.decode())
       imported++
     }
     await tap('.folio-go .solid');await menu('book')
     await check(2,3,/徵.*G4.*3 个半音/)
     assert.equal((await state()).chosen,'playQin')
   }
   const result='C and F tonics, independent semitone, bookmark and both editions. Local books '+imported
   assert.deepEqual(errors,[])
   console.log(engine.name(),result)
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
