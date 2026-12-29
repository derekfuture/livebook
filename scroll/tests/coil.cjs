// The side view and overhead view must show the same, supported coil.
'use strict'
const {chromium,webkit}=require('playwright')
const path=require('node:path')

async function check(engine){
 const b=await engine.launch()
 try{
   const p=await b.newPage()
   for(const file of ['vendor/lake-three','expanse/places','expanse/spacetime','expanse/weather','pass/pass-audio','expanse/soundscape','expanse/sound','expanse/coil']){
     await p.addScriptTag({path:path.resolve(__dirname,'../src',file+'.js')})
   }
   const report=await p.evaluate(async()=>{
     function verify(ok,what){if(!ok)throw Error(what)}
     const T=THREE,group=new T.Group(),camera=new T.PerspectiveCamera(55,1,.01,60)
     const work=ShanPlaces.coil,{x,y,z,step,limit}=work
     group.position.set(-1455,2.1,12)
     const study=ShanCoil(T,group,work,null)
     const [pot,tip]=study.group.children
     const geo=pot.geometry
     study.update(0)
     const foot=geo.drawRange.count
     verify(foot>0&&!tip.visible,'base')
     study.update(limit)
     const vertices=geo.attributes.position
     const stride=(geo.drawRange.count-foot)/limit
     verify(stride>0&&geo.drawRange.count===geo.index.count,'end')
     const courses=[]
     let separation=0
     for(let i=0;i<=limit;i++){
       study.update(i)
       verify(geo.drawRange.count===foot+i*stride&&geo.attributes.position===vertices,'rebuilt mesh')
       const pos=tip.position.clone(),size=tip.scale
       courses.push({pos,dx:size.z,dy:size.y})
       if(i<step)continue
       const below=courses[i-step],dy=pos.y-below.pos.y
       const dr=Math.hypot(pos.x-below.pos.x,pos.z-below.pos.z)
       verify(dy>0,'course inversion')
       separation=Math.max(separation,Math.hypot(dy/(size.y+below.dy),dr/(size.z+below.dx)))
     }
     verify(separation<1,'gap between turns '+separation)
     const radius=i=>Math.hypot(courses[i].pos.x,courses[i].pos.z)
     verify(radius(6*step)>radius(0)+.05&&radius(6*step)>radius(limit)+.05,'shoulder')
     for(let i=0;i<vertices.count;i++){
       const h=vertices.getY(i)
       verify(h>=0&&h<.4,'mat contact '+i)
     }
     // On the right, only the foot is visible. Tap the left half above it.
     group.scale.setScalar(2);group.visible=false
     study.update(0)
     camera.position.set(x,y+.23,z+1)
     camera.lookAt(x,y+.23,z);camera.updateMatrixWorld()
     verify(!study.pick(camera,.5,.5,0)&&study.pick(camera,.5,.5,limit),'wrong pane')
     verify(geo.drawRange.count===foot&&!tip.visible,'mutated other pane')
     async function peak(enabled,n){
       const ac=new OfflineAudioContext(1,12000,24000),ear=ShanEar(undefined,ac)
       ear.enable(enabled)
       for(let i=0;i<n;i++)ear.pressClay()
       const signal=(await ac.startRendering()).getChannelData(0)
       return signal.reduce((v,d)=>Math.max(v,Math.abs(d)),0)
     }
     const level=await peak(true,1),burst=await peak(true,80)
     verify(level>.001&&level<.6&&burst>.001&&burst<.6&&await peak(false,1)===0,'clay sound')
     return {turns:limit/step,separation,level,burst}
   })
   console.log(engine.name(),report)
 }finally{await b.close()}
}
;(async()=>{await check(chromium);await check(webkit)})().catch(e=>{console.error(e);process.exitCode=1})
