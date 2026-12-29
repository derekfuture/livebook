// node tests/draft-oxen.cjs
'use strict'
const path=require('node:path')
const {chromium,webkit}=require('playwright')
async function run(engine){
 const browser=await engine.launch()
 try{
   const page=await browser.newPage(),errors=[]
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.on('pageerror',e=>errors.push(e.message))
   for(const f of ['vendor/lake-three','expanse/draft-oxen'])
     await page.addScriptTag({path:path.resolve(__dirname,'../src',f+'.js')})
   const result=await page.evaluate(()=>{
     const T=THREE,scene=new T.Scene(),parent=new T.Group(),p=new T.Vector3()
     scene.add(parent)
     parent.position.set(1530,4.5,-50)
     const {group,show}=ShanDraftOxen.make(T,parent)
     const check=(ok,msg)=>{if(!ok)throw Error(msg)}
     const mesh=group.getObjectByName('双牛'),g=mesh.geometry
     const {bones}=mesh.skeleton,{position,skinIndex,skinWeight}=g.attributes
     const [a,b]=mesh.children,teams=[a,b].map(root=>{
       const feet=['右后','右前','左后','左前'].map((label,index)=>{
         const front=label[1]==='前'
         const joints=['肢',front?'肘':'膝',front?'腕':'跗','球节','蹄'].map(name=>root.getObjectByName(label+name))
         return {index,label,front,joints,vertices:[],count:0,last:null,peak:0}
       })
       return {root,feet,touch:[],strikes:[]}
     })
     function frame(distance,time){
       parent.position.x=1530+distance
       show(distance,time);scene.updateMatrixWorld(true)
       check(mesh.geometry===g&&position===g.attributes.position,'rebuilt skin')
     }
     frame(0,0)
     for(let i=0;i<position.count;i++){
       const bone=bones[skinIndex.getX(i)]
       check(Math.abs(skinWeight.getX(i)+skinWeight.getY(i)-1)<1e-6,'weights')
       for(const team of teams){
         if(bone===team.root&&Math.abs(position.getX(i))<=.0561&&Math.abs(position.getY(i)-1.28)<1e-6)
           team.touch.push(i)
         for(const foot of team.feet)
           if(foot.joints[4]===bone&&skinWeight.getX(i)===1)foot.vertices.push(i)
       }
     }
     let slip=0,gap=1,worstLength=0
     const frames=240,step=1.5/frames,delta=step/.75
     for(let n=1;n<=frames*2;n++){
       frame(n*step,n*delta)
       for(const team of teams){
         check(team.touch.length===3,'missing support')
         for(const i of team.touch){
           mesh.getVertexPosition(i,p)
           check(Math.abs(p.x-position.getX(i))<1e-6&&Math.abs(p.y-1.28)<1e-6&&Math.abs(p.z-team.root.position.z)<1e-6,'moving yoke')
         }
         let grounded=0
         for(const foot of team.feet){
           let low=2,minX=3,maxX=-3
           for(const i of foot.vertices){
             mesh.getVertexPosition(i,p)
             low=Math.min(low,p.y);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x)
           }
           foot.minX=minX;foot.maxX=maxX
           check(low>=-1e-6&&low<.17,'hoof height '+foot.label+' '+low)
           foot.peak=Math.max(foot.peak,low)
           const lengths=foot.front?[.303,.365,.275]:[.375,.409,.303]
           for(let k=0;k<3;k++){
             const actual=foot.joints[k].position.distanceTo(foot.joints[k+1].position)
             worstLength=Math.max(worstLength,Math.abs(actual-lengths[k]))
           }
           if(low<1e-7){
             grounded++
             const wx=minX+parent.position.x
             if(n>frames){
               foot.count++
               if(foot.last==null)team.strikes.push(foot.index)
               else slip=Math.max(slip,Math.abs(wx-foot.last))
             }
             foot.last=wx
           }else foot.last=null
         }
         const feet=team.feet
         gap=Math.min(gap,feet[1].minX-feet[0].maxX,feet[3].minX-feet[2].maxX)
         if(n>frames)check(grounded===2||grounded===3,'support count '+grounded)
       }
     }
     for(const {feet,strikes} of teams){
       check(strikes.length===4&&strikes.every((k,i)=>k===(strikes[0]+i)%4),'footfall order '+strikes)
       for(const f of feet){
         check(Math.abs(f.count/frames-(f.front?.67:.64))<.01,'stance duration')
         check(f.peak>.10&&f.peak<.14,'swing height')
       }
     }
     check(gap>.008,'same-side collision '+gap)
     check(slip<1e-6,'stance drift '+slip)
     check(worstLength<.0002,'articulation '+worstLength)
     // A pause at an arbitrary phase lowers the lifted feet. Breathing,
     // tail and ears can continue without dragging any of the eight soles.
     for(let n=1;n<=16;n++)frame(3,4+n/60)
     const resting=teams.map(({root})=>root.getObjectByName('垂首').quaternion.clone())
     for(const {feet} of teams){
       for(const f of feet)check(Math.abs(Math.min(...f.vertices.map(j=>mesh.getVertexPosition(j,p).y)))<1e-6,'pause foot')
     }
     frame(3,5.1)
     for(const [i,{root}] of teams.entries())
       check(root.getObjectByName('垂首').quaternion.angleTo(resting[i])>.001,'frozen')
     const renderer=new T.WebGLRenderer(),camera=new T.PerspectiveCamera(42,1,.03,12)
     renderer.setSize(252,252)
     scene.add(new T.HemisphereLight(0xfff6e7,0x94a4ad,1.58))
     for(const d of [3.1,3.25,3.4]){
       frame(d,5.1+(d-3)/.75)
       camera.position.copy(parent.position).add(new T.Vector3(2.6,1.41,3.4))
       camera.lookAt(parent.position.x-.4,parent.position.y+.6,parent.position.z)
       renderer.render(scene,camera)
     }
     const {calls,triangles}=renderer.info.render
     check(calls===1&&triangles<9000,'draw budget')
     renderer.dispose()
     return {calls,triangles,stance:teams.map(t=>t.feet.map(f=>f.count)),minimumGapMM:+(gap*1000).toFixed(1),
       maxSlipMM:+(slip*1000).toFixed(4),maxLengthErrorMM:+(worstLength*1000).toFixed(2)}
   })
   if(errors.length)throw Error(errors.join('\n'))
   console.log(engine.name(),result)
 }finally{await browser.close()}
}
;(async()=>{await run(chromium);await run(webkit)})().catch(error=>{console.error(error);process.exitCode=1})
