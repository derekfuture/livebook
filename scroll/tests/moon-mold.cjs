// node tests/moon-mold.cjs
'use strict'
const {chromium,webkit}=require('playwright')
const path=require('node:path')
async function check(engine){
 const browser=await engine.launch()
 try{
   const page=await browser.newPage()
   const errors=[]
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.on('pageerror',e=>errors.push(e.message))
   for(const file of ['vendor/lake-three','expanse/moon-mold'])
     await page.addScriptTag({path:path.resolve(__dirname,'../src',file+'.js')})
   const report=await page.evaluate(()=>{
     const T=THREE,site={x:1530.54,y:5.38,z:-48.24}
     const scene=new T.Scene(),root=new T.Group()
     root.position.set(1522,4.5,-56)
     scene.add(root)
     const {group,show,pick}=ShanMoonMold.make(T,root,site)
     const mold=group.getObjectByName('木模'),cake=group.getObjectByName('饼胚')
     const check=(ok,label)=>{if(!ok)throw Error(label)}
     const v=new T.Vector3(),w=new T.Vector3(),p=new T.Vector3(),cross=new T.Vector3()
     const origin=new T.Vector3(site.x,site.y,site.z)
     check(group.parent===root&&group.getWorldPosition(v).distanceTo(origin)<1e-8,'site origin')
     // Closed solids with consistently oriented faces, including the inner wall.
     for(const obj of [mold,cake]){
       const indices=obj.geometry.index.array,edges=new Set()
       for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){
         const a=indices[i+k],b=indices[i+(k+1)%3]
         check(a!==b&&!edges.has(a+'-'+b),'duplicate edge')
         if(!edges.delete(b+'-'+a))edges.add(a+'-'+b)
       }
       check(!edges.size,'open seam in '+obj.name)
     }
     const bounds=obj=>new T.Box3().setFromObject(obj,true)
     function at(t){
       show(t);group.updateWorldMatrix(true,true)
     }
     const signature=()=>[...mold.matrix.elements,...cake.matrix.elements,...cake.morphTargetInfluences].join()
     const frames=[]
     let high=0
     for(let n=0;n<=200;n++){
       at(n/100);frames.push(signature())
       const a=bounds(mold),b=bounds(cake)
       high=Math.max(high,a.max.y-site.y,b.max.y-site.y)
       for(const box of [a,b]){
         check(box.min.y>=site.y-1e-6,'through worktop '+n)
         check(box.max.x<=site.x+.185&&box.min.x>=site.x-.185,'off side '+n)
         check(box.max.z<=site.z+.145&&box.min.z>=site.z-.145,'off end '+n)
       }
       if(n===0||n===140||n===200)
         for(const box of [a,b])check(Math.abs(box.min.y-site.y)<1e-6,'contact '+n)
       if(n>=155)check(!a.intersectsBox(b),'release clearance '+n)
     }
     check(high<.19,'height '+high)
     for(let n=200;n>=0;n--){at(n/100);check(frames[n]===signature(),'reverse '+n)}
     // Track actual enclosed volume as the ball spreads and fills the recesses.
     const volumes=[]
     for(let n=50;n<=100;n+=2){
       at(n/100)
       const ix=cake.geometry.index.array
       let volume=0
       for(let i=0;i<ix.length;i+=3){
         cake.getVertexPosition(ix[i],v)
         cake.getVertexPosition(ix[i+1],w)
         cake.getVertexPosition(ix[i+2],p)
         volume+=v.dot(cross.crossVectors(w,p))
       }
       volumes.push(volume*cake.scale.y*1e6/6)
     }
     const lo=Math.min(...volumes),hi=Math.max(...volumes)
     check(lo>220&&hi/lo<1.04,'dough volume '+lo+'–'+hi)
     // The same cut points must mate exactly, then appear on opposite
     // sides after the roll. Verify actual world positions, not a decal.
     at(1)
     let deep=0
     const pairs=[]
     for(let i=0;i<mold.geometry.attributes.position.count;i++){
       mold.getVertexPosition(i,v)
       if(v.y>=-.0051||Math.hypot(v.x,v.z)>.049)continue
       cake.getVertexPosition(i,w)
       check(v.applyMatrix4(mold.matrix).distanceTo(w.applyMatrix4(cake.matrix))<1e-6,'negative fit')
       pairs.push(i)
       if(v.y<.012)deep++
     }
     check(deep>200,'shallow carving')
     at(2)
     for(const i of pairs){
       mold.getVertexPosition(i,v).applyMatrix4(mold.matrix)
       cake.getVertexPosition(i,w).applyMatrix4(cake.matrix)
       check(Math.abs(v.x+w.x)+Math.abs(v.z-w.z)+Math.abs(v.y+w.y-.04)<1e-6,'mirror')
     }
     const camera=new T.PerspectiveCamera(46,1,.01,5)
     camera.position.copy(origin).add(new T.Vector3(0,.37,.13))
     camera.lookAt(origin);camera.updateMatrixWorld()
     function hit(obj){
       obj.getWorldPosition(v).project(camera)
       return pick(camera,.5+v.x*.5,.5-v.y*.5)
     }
     for(const t of [0,.5,1,1.2,1.4,1.72,2]){
       at(t)
       check(hit(mold)&&hit(cake)&&!pick(camera,0,0),'pick '+t)
     }
     const renderer=new T.WebGLRenderer()
     renderer.setSize(320,320)
     scene.add(new T.HemisphereLight(0xfff6e7,0x94a4ad,1.58))
     for(const t of [0,.75,1,1.4,2]){
       at(t);renderer.render(scene,camera)
     }
     const {calls,triangles}=renderer.info.render
     check(calls<=4&&triangles<20000,'draw budget')
     renderer.dispose()
     return {calls,triangles,heightMM:Math.round(high*1000),relief:pairs.length,cm3:[Math.round(lo),Math.round(hi)]}
   })
   if(errors.length)throw Error(errors.join('\n'))
   console.log(engine.name(),report)
 }finally{await browser.close()}
}
;(async()=>{await check(chromium);await check(webkit)})().catch(e=>{console.error(e);process.exitCode=1})
