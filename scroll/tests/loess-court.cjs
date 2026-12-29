// ASTRA_URL=http://127.0.0.1:8763/ node tests/loess-court.cjs
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,phone){
 const b=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1180,height:748},hasTouch:true,reducedMotion:'reduce'})
   const errors=[]
   p.setDefaultTimeout(13000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,160))})
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.saved=s}}))
   const next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const tap=async key=>{await p.locator('[data-shan="'+key+'"]:visible').first().tap();await next()}
   const view=()=>p.evaluate(()=>snapshot().state.views[0])
   await p.goto(base+'#shan/terraceLook')
   await p.waitForSelector('.mountains');await next()
   await tap('spot:canyonYard')
   await tap('spot:caveSill')
   await tap('sound')
   await tap('spot:roofPath')
   assert.equal((await view()).chosen,'roofPath')
   const cycle=await p.evaluate(()=>{
     const W=ShanLoess.walk
     let last=W(0),count=0
     for(let i=1;i<=3600;i++){
       const a=W(i/120)
       if(Math.abs(a.x-last.x)>.008||a.step<last.step||a.step>last.step+1)throw Error('discontinuous roof walk')
       if(a.step!==last.step)count++
       last=a
     }
     return count
   })
   assert.ok(cycle>=40)
   await tap('spot:caveSill')
   await tap('spot:canyonYard')
   await tap('spot:millStone')
   await tap('mill')
   await tap('spot:millRing')
   const before=await view()
   assert.ok(Math.abs(before.millAngle-Math.PI/2)<.001)
   assert.ok(before.at.pitch<-1.18)
   const [x,y]=await p.evaluate(()=>[innerWidth/2,innerHeight*(innerWidth<600?.412:.5)])
   await p.mouse.move(x+24,y);await p.mouse.down()
   await p.mouse.move(x-41,y-24,{steps:7});await p.mouse.up();await next()
   const after=await view()
   assert.notEqual(after.millAngle,before.millAngle)
   assert.equal(after.at.yaw,before.at.yaw)
   await tap('tools');await tap('link')
   const url=await p.evaluate(()=>window.saved)
   assert.match(url,/mill=/)
   await p.goto('about:blank');await p.goto(url);await p.waitForSelector('.mountains');await next()
   const saved=await view()
   assert.equal(saved.chosen,'millRing')
   assert.ok(Math.abs(saved.millAngle-after.millAngle%(2*Math.PI))<.00001)
   await tap('work:loessCourt')
   assert.equal((await view()).reading,'loessCourt')
   await tap('witness:caveSill')
   assert.equal((await view()).chosen,'caveSill')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'terraces, roof steps, mill, drag, share and four textbook links')
 }finally{await b.close()}
}
;(async()=>{await run(chromium,false); await run(webkit,true)})().catch(e=>{console.error(e);process.exitCode=1})
