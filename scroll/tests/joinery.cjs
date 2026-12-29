// node tests/joinery.cjs — full contact, legal travel, independent folds, muted sound.
'use strict'
const {chromium,webkit}=require('playwright')
const path=require('node:path')
async function check(engine){
 const browser=await engine.launch()
 try{
   const p=await browser.newPage()
   for(const file of ['vendor/lake-three','expanse/places','expanse/spacetime','expanse/weather','pass/pass-audio','expanse/soundscape','expanse/sound','expanse/rail','expanse/joinery']){
     await p.addScriptTag({path:path.resolve(__dirname,'../src',file+'.js')})
   }
   const report=await p.evaluate(async()=>{
     const verify=(ok,why)=>{if(!ok)throw Error(why)}
     const T=THREE,site=ShanPlaces.joint,{cells,offset,make}=ShanJoinery
     const blocks=Array.from({length:6},(_,n)=>cells(n))
     const occupied=new Set(blocks.flat().map(v=>v.join(',')))
     verify(occupied.size===200&&blocks.flat().length===200,'volume or overlap')
     verify(blocks.flat().filter(v=>v.every(j=>Math.abs(j)<4)).length===56,'crossing')
     // A 1 cm axial translation is possible only for the uncut sixth bar.
     const moving=[]
     for(const [i,a] of blocks.entries()){
       const others=new Set(blocks.filter(b=>b!==a).flat().map(v=>v.join(',')))
       for(let axis=0;axis<3;axis++)for(const dir of [2,-2]){
         if(a.every(c=>!others.has(c.map((v,j)=>v+(axis===j?dir:0)).join(','))))moving.push([i,axis,dir])
       }
     }
     verify(JSON.stringify(moving)==='[[5,0,2],[5,0,-2]]','free bar')
     // Check a continuous swept volume for each straight segment. Touching
     // faces are legal, a positive overlapping volume is not.
     function free(i,a,b,key,lift){
       for(const [j,part] of blocks.entries()){
         if(j===i)continue
         const d=offset(j,key,lift)
         for(const c of blocks[i])for(const other of part){
           if([0,1,2].every(k=>{
             const gap=(other[k]-c[k])*5+d[k]*1000
             return gap<Math.max(a[k],b[k])*1000+9.99999&&gap>Math.min(a[k],b[k])*1000-9.99999
           }))return false
         }
       }
       return true
     }
     const {travel,clear,x,y,z}=site
     for(const lift of [0,1])verify(free(5,offset(5,0,lift),offset(5,travel,lift),0,lift),'horizontal travel')
     for(let key=0;key<=travel;key++){
       const path=[0,.30,.60,1].map(t=>offset(3,key,t))
       verify(path.slice(1).every((b,i)=>free(3,path[i],b,key,0))===(key>=clear),'clearance '+key)
     }
     const scene=new T.Group(),camera=new T.PerspectiveCamera(48,1,.01,20)
     scene.position.set(1522,4.5,-56)
     const lock=make(T,scene,site)
     const mesh=n=>lock.group.getObjectByName('木条 '+n)
     function hit(key,lift){
       camera.position.set(x+.036,y+.3,z);camera.lookAt(x+.036,y,z)
       camera.updateMatrixWorld()
       return lock.pick(camera,.5,.5,key,lift)
     }
     verify(hit(0,0)===6&&hit(travel,1)===3&&hit(0,0)===6,'pane ray')
     lock.show(travel,1)
     scene.updateMatrixWorld(true)
     const bounds=obj=>new T.Box3().setFromObject(obj)
     const support=bounds(lock.group.getObjectByName('托木'))
     verify(Math.abs(bounds(mesh(6)).min.y-support.max.y)<1e-6,'trestle')
     for(const n of [1,4,5])verify(Math.abs(bounds(mesh(n)).min.y-y+.05)<1e-6,'desk '+n)
     async function peak(enabled,contact,n){
       const ac=new OfflineAudioContext(1,12000,24000),ear=ShanEar(undefined,ac)
       ear.enable(enabled)
       for(let i=0;i<n;i++)ear.woodSlide(contact)
       const signal=(await ac.startRendering()).getChannelData(0)
       return signal.reduce((v,d)=>Math.max(v,Math.abs(d)),0)
     }
     const peaks=[]
     for(const contact of ['rub','stop','rest']){
       const burst=await peak(true,contact,80)
       verify(burst>.001&&burst<.4&&await peak(false,contact,1)===0,'sound '+contact)
       peaks.push(+burst.toFixed(4))
     }
     return {clear,travel,peaks}
   })
   console.log(engine.name(),report)
 }finally{await browser.close()}
}
;(async()=>{await check(chromium);await check(webkit)})().catch(e=>{console.error(e);process.exitCode=1})
