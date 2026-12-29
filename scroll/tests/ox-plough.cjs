// ASTRA_URL=http://127.0.0.1:8763/ node tests/ox-plough.cjs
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
   await p.goto(base+'#shan/ploughBank')
   await p.waitForSelector('.mountains');await next()
   assert.equal((await view()).tillage.d,0)
   await tap('sound')
   await tap('till')
   await p.waitForFunction(()=>snapshot().state.views[0].tillage?.d>.23)
   await tap('till')
   const stopped=(await view()).tillage
   await tap('spot:ploughTeam')
   assert.deepEqual((await view()).tillage,stopped)
   await tap('spot:ploughHand')
   assert.equal((await view()).chosen,'ploughHand')
   await tap('tools');await tap('link')
   const url=await p.evaluate(()=>window.saved)
   assert.match(url,/till=/)
   await p.goto('about:blank');await p.goto(url);await p.waitForSelector('.mountains');await next()
   const saved=await view()
   assert.ok(saved.tillage.paused&&Math.abs(stopped.d-saved.tillage.d)<.00001)
   assert.equal(saved.chosen,'ploughHand')
   await tap('work:oxPlough')
   assert.equal((await view()).reading,'oxPlough')
   await tap('witness:ploughBank')
   assert.equal((await view()).chosen,'ploughBank')
   const result=await p.evaluate(()=>{
     const group=new THREE.Group(),model=ShanOxPlough.make(THREE,group,{ground:()=>0})
     const meshCount=()=>{let n=0;group.traverse(o=>n+=Number(!!o.isMesh));return n}
     model.update(0,0,false,null,null,null,{span:600})
     if(meshCount())throw Error('field built on whole scroll')
     let handError=0,cut=-1
     const palm=new THREE.Vector3(),grip=new THREE.Vector3()
     let meshes
     for(let i=0;i<=320;i++){
       const d=9.6*i/320
       model.update(i*.05,.05,true,null,0,null,{span:5,tillage:d})
       group.updateMatrixWorld(true)
       const team=group.getObjectByName('二牛一人一犁')
       const farmer=team.children.find(c=>c.children.some(o=>o.isSkinnedMesh&&o.name!=='双牛'))
       const bones=farmer.children.find(c=>c.isSkinnedMesh).skeleton.bones
       const wrist=bones[14]
       wrist.localToWorld(palm.set(0,-.071,.008))
       team.localToWorld(grip.set(-3.21,1.016,0))
       handError=Math.max(handError,palm.distanceTo(grip))
       const soil=group.getObjectByName('犁铧走过才翻开的土').geometry
       if(soil.drawRange.count<cut||soil.drawRange.count>soil.index.count)throw Error('furrow')
       cut=soil.drawRange.count
       const end=soil.attributes.position.getX(cut/30*6)
       if(Math.abs(end-(team.position.x-2.34))>.075)throw Error('soil ahead of blade')
       if(!i)meshes=meshCount()
     }
     return {handError,cut,meshes}
   })
   console.log(engine.name(),result)
   assert.ok(result.handError<.024)
   assert.equal(result.cut,5760)
   assert.deepEqual(errors,[])
 }finally{await b.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
