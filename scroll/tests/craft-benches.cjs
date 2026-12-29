// ASTRA_URL=http://127.0.0.1:8763/ node tests/craft-benches.cjs
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,phone){
 const browser=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const width=phone?390:1140,height=phone?844:720
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(12000)
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.copied=v}}}))
   const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const view=()=>p.evaluate(()=>snapshot().state.views[0])
   const tap=async code=>{
     const action=p.locator('[data-shan="'+code+'"]:visible').first()
     const more=p.locator('[data-shan="unroll"]:visible').first()
     if(!await action.count()&&await more.count())await more.tap()
     await action.tap();await frame()
   }
   const open=async id=>{await p.goto(base+'#shan/'+id);await p.waitForSelector('.mountains');await frame()}
   for(const [key,outer,name,other,steps] of [
     ['hanTile','tileYard','tileLip','tileFace',1],
     ['moonMold','cakeShop','cakeBench','cakeTop',2],
     ['tenon','timberHouse','squarePin','pinTop',1]
   ]){
     await open(outer)
     await tap('spot:'+name)
     assert.equal((await view()).chosen,name)
     const current=async()=>((await view()).crafts?.[key]||0)
     assert.equal(await current(),0)
     for(let i=1;i<=steps;i++){
       await tap('craft:turn')
       assert.equal(await current(),i)
     }
     if(steps===2){
       await tap('craft:back');assert.equal(await current(),1)
       if(await p.locator('.shan-works.expanded:visible').count())await tap('unroll')
       await tap('craft:turn')
     }
     await tap('spot:'+other)
     assert.equal(await current(),steps)
     await tap('craft:turn')
     assert.equal(await current(),0)
     await tap('back')
     assert.equal((await view()).chosen,name)
     assert.equal(await current(),steps)
     await tap('spot:'+other)
     await tap('tools');await tap('link')
     const url=await p.evaluate(()=>window.copied)
     assert.ok(url.includes(key+'='+steps),url)
     await p.goto('about:blank');await p.goto(url);await p.waitForSelector('.mountains');await frame()
     assert.equal(await current(),steps)
     assert.equal((await view()).chosen,other)
     await tap('craft:turn')
     // A real pointer on the geometry must not start an unrelated pan.
     const [u,v]=key==='hanTile'?[.51,phone?.45:.66]:
       key==='moonMold'?[phone?.3:.4,phone?.33:.43]:[phone?.34:.38,phone?.38:.48]
     await p.mouse.move(width*u,height*v)
     await p.mouse.down()
     await p.mouse.move(width*u+(steps===2?.22*Math.min(width,height):0),height*v-(steps===1?.22*Math.min(width,height):0),{steps:9})
     await p.mouse.up();await frame()
     assert.equal(await current(),1,'drag '+key+' '+JSON.stringify(errors))
     await tap('work:'+key)
     assert.equal((await view()).reading,key)
     await tap('witness:'+name)
     assert.equal((await view()).chosen,name)
     console.log(engine.name(),key,'approach, cycle, return, share, drag, text')
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
