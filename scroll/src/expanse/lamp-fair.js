// Contemporary festival table on the east side of the shadow-play yard.
// Coordinates in the stall are in metres, with its open side facing west.
window.ShanLampFair=function(T,root){
 'use strict'
 const {batch,group,light}=ShanBrush(T,root,294)
 const {min,max,sin,cos,PI,hypot}=Math
 const stall=group(root,'灯摊')
 stall.rotation.y=-PI/2
 stall.visible=false
 const ray=new T.Raycaster()
 function shine(x,y,z,color,power,reach){
   const bulb=new T.PointLight(color,power,reach,1.7)
   bulb.position.set(x,y,z);stall.add(bulb)
   return bulb
 }
 const centre=shine(.045,1.012,.07,0xff8930,.12,.6)
 shine(-.75,1.72,-.13,0xffbc78,1.49,3.4)
 shine(.72,1.88,-.18,0xff9842,1.03,2.5)
 const fold={phase:0},split={phase:0},lit={phase:1}
 const changes={lampLeaf:fold,lampStar:split,lit}
 let tools,fish,cloth
 function prepare(){
   ShanLampStall(T,stall)
   const hook=group(stall,'鲤鱼灯',.72,2.38,-.34)
   fish=ShanLampCarp(T,hook)
   cloth=group(stall,'纱灯',-.75,2.38,-.34)
   const shell=batch(),binding=batch()
   const point=(a,y,r)=>[r*sin(a),y,r*cos(a)]
   for(let k=0;k<8;k++){
     const side=(u,y,r)=>point((k+u)*PI/4,y,r)
     for(const [y1,y2,r1,r2] of [[-.17,-.218,.105,.161],[-.218,-.599,.161,.161],[-.599,-.647,.161,.105]]){
       for(let i=0;i<12;i++){
         const y=t=>y1+(y2-y1)*t/12,r=t=>r1+(r2-r1)*t/12
         shell.plane(side(0,y(i),r(i)),side(1,y(i),r(i)),side(1,y(i+1),r(i+1)),side(0,y(i+1),r(i+1)),r1===r2?0xffb861:0xbd3822,.47+.44*sin(PI*(i+.5)/12))
       }
       binding.branch(side(0,y1,r1),side(0,y2,r2),.006,0x794025)
       binding.branch(side(0,y2,r2),side(1,y2,r2),.007,0x8b351c)
     }
     for(const y of [-.24,-.574])shell.branch(side(0,y,.162),side(1,y,.162),.004,0xac3425)
     const p=side(0,-.61,.144)
     binding.branch(p,side(0,-.71,.144),.002,0x993520)
     shell.oval(...side(0,-.704,.144),.01,.014,.01,0xc67823,6)
     shell.branch(side(0,-.723,.144),side(0,-.81,.144),.009,0x992a22,.015)
   }
   binding.branch([0,0,0],[0,-.17,0],.004,0x9e4026)
   binding.branch([0,-.16,0],[0,-.18,0],.106,0x722812,.106,8)
   shell.finish('灯纱',cloth,light)
   binding.finish('灯架',cloth)
   tools=ShanLampPaper(T,stall,centre)
 }
 function run(v,t){
   if(v.start==null)return
   const k=min(1,max(0,(t-v.start)/v.duration))
   v.phase=v.from+(v.to-v.from)*k*k*(3-2*k)
   if(k===1)v.start=null
 }
 function toggle(id,t,reduced=false){
   const v=changes[id]
   if(!v)return
   run(v,t)
   v.to=(v.start==null?v.phase:v.to)<.5?1:0
   v.from=v.phase;v.start=t;v.duration=id==='lit'?.28:1.04
   if(reduced){v.phase=v.to;v.start=null}
 }
 function update(t,dt,local,camera,hush,ride,view){
   stall.visible=local&&view.span<59&&hypot(view.x-root.position.x,view.z-root.position.z)<40
   if(!stall.visible)return
   if(!tools)prepare()
   fish.update(t)
   cloth.rotation.z=.021*sin(t*1.44)+.009*sin(t*2.9)
   cloth.rotation.y=.08*sin(t*.72)
   for(const v of [fold,split,lit])run(v,t)
   tools.pose(fold.phase,split.phase,lit.phase)
 }
 function pick(camera,u,v){
   if(!stall.visible||!tools)return
   ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
   for(const [id,body] of [['lampLeaf',tools.paper],['lampStar',tools.lamp],['lampFish',stall.getObjectByName('鲤鱼灯')]]){
     if(ray.intersectObject(body,true).length)return id
   }
 }
 function hold(id,e,height,time,reduced){
   const state=changes[id],initial=state.phase,y=e.clientY
   const travel=min(160,max(68,height*.21))
   let moved=false
   return {
     drag(ev){
       const dy=y-ev.clientY
       if(!moved&&Math.abs(dy)<4)return
       moved=true
       state.start=null
       state.phase=max(0,min(1,initial+dy/travel))
     },
     release(click){if(click&&!moved)toggle(id,time(),reduced)}
   }
 }
 function state(id){
   const v=changes[id]
   return (v.start==null?v.phase:v.to)>=.5
 }
 return {update,pick,hold,toggle,state,spread:()=>split.phase,blocks:[[-.44,.44,-1.29,1.29]]}
}
