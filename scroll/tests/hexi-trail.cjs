// A stationary observer must not stop the whole procession, or the other leaf.
'use strict'
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,mobile){
 const browser=await engine.launch(mobile?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1216,height:748},
     isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(16000)
   const see=q=>p.locator(q+':visible').first()
   const tap=q=>see(q)[mobile?'tap':'click']()
   const act=key=>tap('[data-shan="'+key+'"]')
   const state=()=>p.evaluate(()=>snapshot().state.views[0])
   const travel=async()=>{
     await p.waitForFunction(()=>snapshot().state.views?.[0]?.ride?.id==='hexiTrail')
     await see('[data-shan="boat"]').waitFor()
     const v=await state()
     if(v.ride.still)await act('boat')
     await p.waitForFunction(()=>document.querySelector('[data-shan="boat"]')?.textContent==='驻足')
     await p.waitForFunction(x=>{const v=snapshot().state.views[0]
       return v.ride&&!v.ride.still&&v.ride.m>x+.3&&v.at.onDeck===1
     },v.ride.m)
   }
   const find=async name=>{
     await p.goto('about:blank')
     await p.goto(base+'#shan/all')
     await tap('button[data-do=find]')
     const input=see('input[aria-label="查找"]')
     await input.fill(name);await input.press('Enter')
     await see('.shan-evidence').waitFor()
   }
   // Check the actual compiled terrain. No test handles on the public page.
   await p.addInitScript(()=>{
     let world
     Object.defineProperty(window,'ShanWorld',{
       configurable:true,get:()=>world,set:create=>{
         world=new Proxy(create,{apply(target,receiver,args){
           return window.realm=Reflect.apply(target,receiver,args)
         }})
       }
     })
   })
   await find('丝绸之路的开通与经营西域')
   assert.equal((await state()).reading,'silk')
   await act('witness:hexiTrail')
   await travel()
   assert.equal((await state()).reading,'')
   await p.waitForFunction(()=>window.realm?.hexi.model)
   const route=await p.evaluate(()=>{
     const trail=ShanMotion.rides.hexiTrail,model=realm.hexi.model
     const view={span:4.6,pitch:.051,yaw:1.003},ride={m:0,still:true}
     let low=Infinity,high=-Infinity,blocked=0,turn=0
     for(let i=0;i<=2064;i++){
       const prev=view.yaw
       ride.m=i*trail.end/2064
       trail.attach(ride,view,ride.m)
       const {eyeX,eyeZ,eyeY}=realm.frame(view)
       const x=eyeX-realm.hexi.x,z=eyeZ-realm.hexi.z
       const height=eyeY-realm.hexi.y-model.floor(x,z)
       low=Math.min(height,low);high=Math.max(height,high)
       if(model.blocks.some(([l,r,f,b])=>x>l-.18&&x<r+.18&&z>f-.18&&z<b+.18))blocked++
       const yaw=view.yaw-prev
       turn=Math.max(turn,Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw))))
     }
     return {low,high,blocked,turn}
   })
   assert.equal(route.blocked,0)
   assert(route.low>1.55&&route.high<1.7&&route.turn<.02,JSON.stringify(route))
   await act('boat')
   await p.waitForFunction(()=>document.querySelector('[data-shan="boat"]')?.textContent==='跟上驼队')
   const paused=await state()
   assert.equal(paused.ride.still,true)
   await p.waitForTimeout(680)
   const waiting=await state()
   assert.equal(waiting.ride.m,paused.ride.m)
   assert.equal(waiting.at.x,paused.at.x)
   const anchor=await p.evaluate(()=>ShanWaymark.encode(snapshot().state))
   assert.match(anchor,/hexiTrail.*boat=/)
   await travel()
   assert((await state()).ride.m>paused.ride.m+.44)
   await act('back')
   await see('.shan-evidence').waitFor()
   assert.equal((await state()).reading,'silk')
   await p.goto('about:blank')
   await p.goto(base+anchor)
   await see('[data-shan="boat"]').waitFor()
   const restored=await state()
   assert(restored.ride.still)
   assert(Math.abs(restored.ride.m-paused.ride.m)<.01)
   assert(Math.abs(restored.at.yaw-paused.at.yaw)<.01)
   await find('辽宋夏金元时期经济的繁荣')
   assert.equal((await state()).reading,'songTrade')
   await act('beside:lane')
   await p.waitForFunction(()=>snapshot().state.views?.[1]?.chosen==='lane')
   assert.equal((await state()).chosen,'grainPort')
   assert.deepEqual(errors,[])
   console.log('PASS',engine.name(),'two lesson searches without PDF, follow, stop, rejoin, return, saved view and two eras')
 }finally{await browser.close()}
}
;(async()=>{await run(chromium,false);if(process.env.WEBKIT_PATH)await run(webkit,true)})()
 .catch(e=>{console.error(e);process.exitCode=1})
