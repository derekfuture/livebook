// A single reversible view of drainage. Replaying takes a fresh screen,
// without suggesting that dry paper dissolves by running the motion back.
window.ShanPaperMill=function(T,root,land){
 'use strict'
 const court=ShanPaperCourt(T,root,land),vat=new T.Group(),ray=new T.Raycaster()
 vat.name='抄纸槽';vat.visible=false;root.add(vat)
 const duration=3.4
 let screen,phase=0,start=null,contact,last=-1,seen=0
 function move(x){
   const prior=phase
   phase=Math.min(1,Math.max(0,x))
   if(phase>prior){
     if(prior<.17&&phase>=.17)contact?.(0)
     if(prior<.53&&phase>=.53)contact?.(1)
     if(prior<.79&&phase>=.79)contact?.(2)
   }
   if(phase===1){start=null;contact=null}
 }
 function dip(t,splash){
   if(!screen)return
   if(start!==null){
     start=null;contact=null
     return
   }
   if(phase===1)phase=0
   contact=splash
   start=t-phase*duration
 }
 function hit(camera,u,v){
   if(!screen)return false
   screen.target.updateWorldMatrix(true,true)
   ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
   return !!ray.intersectObject(screen.target,true).length
 }
 function hold(y,height,time,splash){
   const wasRunning=start!==null
   start=null;contact=null
   let moving=false,base=phase,deepest=y,lift=false
   const travel=Math.max(45,Math.min(138,height*.18))
   return {
     drag(e){
       const offset=e.clientY-y
       if(!moving){
         if(Math.abs(offset)<3)return
         moving=true;contact=splash
         if(base===1)base=phase=0
       }
       // Push down through the liquid, then lift. Starting with a lift
       // also allows a single continuous stroke on a narrow screen.
       if(!lift&&base<.4&&(offset>0||deepest>y&&phase>=.285)){
         deepest=Math.max(deepest,e.clientY)
         // Once fully submerged, even a short stroke can start draining.
         if(phase>=.285&&deepest-e.clientY>3){
           lift=true;base=phase
         }else return move(Math.min(.4,base+.4*offset/travel))
       }
       if(lift)move(base+(deepest-e.clientY)/travel*(1-base))
       else move(base-offset/travel*(base<.4?1:.6))
     },
     release(click){
       if(click&&!moving&&!wasRunning)dip(time(),splash)
       else contact=null
     }
   }
 }
 function update(t,dt,local,camera,hush,ride,view){
   court.update(t,dt,local,camera,hush,ride,view)
   vat.visible=local&&view.span<42&&Math.hypot(view.x-root.position.x,view.z-root.position.z)<32
   if(!vat.visible)return
   if(t-seen>.75&&start!==null)start=contact=null
   seen=t
   screen??=ShanPaperSieve(T,vat)
   if(start!==null)move((t-start)/duration)
   // Two simultaneous leaves may show the tray. Advance by absolute
   // time and retain the same mesh and water level in both.
   // The rain of droplets must also stand still when the reader pauses.
   if(last!==phase)screen.pose(phase,phase*duration)
   last=phase
 }
 return {update,dip,hit,hold,progress:()=>phase,
    blocks:[[-.8,.8,-.54,.54],[-3.02,-2.18,-.59,.29],
      [1.84,2.98,-2.06,-1.28],[3.03,4.26,-1.92,-.92],[-4.22,-2.14,-2.04,-1.89],
      ...[-3.35,2.74].flatMap(x=>[-4.596,-2.464].map(z=>[x-.14,x+.14,z-.14,z+.14]))]}
}
