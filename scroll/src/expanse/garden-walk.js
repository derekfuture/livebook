// Local coordinates shared by the paving, walking surface and camera.
window.ShanGardenWalk=(()=>{
 'use strict'
 // The bend at [7] connects to the islet. [9] and [10] are the two
 // abutments of Little Flying Rainbow, [13] is inside the water pavilion.
 const path=[
   [9.53,-14.2],[9.53,-19.8],[6.2,-23.6],[1.1,-30.2],[.38,-41.75],[-7.8,-41.25],
   [-15.17,-42.22],[-22.95,-43.05],[-23.95,-33.64],[-24.45,-26.16],[-32.85,-22.7],
   [-35.05,-22.1],[-35.05,-13.53],[-29.12,-13.53],[-23.57,-13.53],
   [-20.26,-17.9],[-16.9,-17.9],[-15.1,-14.2],[3,-14.2]
 ]
 const {min,max,hypot,atan2,sin,cos,abs}=Math
 const X=1312.5,Z=-46.875
 const clamp=(v,a,b)=>min(b,max(a,v)),wrap=r=>atan2(sin(r),cos(r))
 function ease(v){
   const u=clamp(v,0,1)
   return u*u*(3-2*u)
 }
 function measure(points){
   let length=0
   const parts=[]
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[u,v]=points[i],size=hypot(u-x,v-z)
     if(size<.00001)continue
     parts.push({x,z,size,s:length,ux:(u-x)/size,uz:(v-z)/size,angle:atan2(x-u,z-v)})
     length+=size
   }
   return {parts,length}
 }
 // The loop has two branches, one from the windows and one out to the
 // island. A partial walk should also be able to reverse at any bend.
 const crossing=[path[7],[-23.46,-46.1],[-25.42,-48.12],[-25.83,-51.5],[-26.32,-51.81]]
 const road=measure([[-3.6,9.3],[9.53,9.3],...path,path[0]])
 const spur=measure([...crossing,[-28.08,-52.83]])
 const gate=road.parts[2].s,junction=road.parts[2+7].s
 function locate({eyeX,eyeZ}){
   const x=eyeX-X,z=eyeZ-Z
   let distance=Infinity,s,track
   for(const line of [road,spur])for(const p of line.parts){
     const u=clamp((x-p.x)*p.ux+(z-p.z)*p.uz,0,p.size)
     const d=hypot(x-p.x-p.ux*u,z-p.z-p.uz*u)
     if(d<distance){distance=d;s=p.s+u;track=line}
   }
   return {point:[x,z],s,distance,track}
 }
 function route(a,b){
   if(a.track===b.track)return legPoints(a,b)
   const [outer,inner]=a.track===road?[a,b]:[b,a]
   const first=legPoints(outer,{point:crossing[0],track:road,s:junction})
   const second=legPoints({point:crossing[0],track:spur,s:0},inner)
   const points=first.concat(second.slice(1))
   return outer===a?points:points.reverse()
 }
 function legPoints(a,b){
   // A saved return pose or an interrupted walk may lie between stops.
   // Use the actual endpoints and insert only the bends between them.
   const [first,last]=a.s<=b.s?[a,b]:[b,a]
   const points=[first.point]
   function leg(from,to){
     const inside=a.track.parts.filter(p=>p.s>min(from,to)+.02&&p.s<max(from,to)-.02)
     for(const p of from<to?inside:inside.reverse())points.push([p.x,p.z])
   }
   if(a.track===road&&last.s-max(gate,first.s)>(road.length-gate)/2){
     leg(first.s,gate)
     if(abs(first.s-gate)>.02)points.push(path[0])
     leg(road.length,last.s)
   }else leg(first.s,last.s)
   points.push(last.point)
   return a===first?points:points.reverse()
 }
 function transit(world,f,a,b){
   if(max(a.span,b.span)>6.5)return
   const left=locate(world.frame(a)),right=locate(world.frame(b))
   if(max(left.distance,right.distance)>3)return
   const {parts,length}=measure(route(left,right))
   const start=a.yaw,end=b.yaw
   // Cruise between two short ramps. A long crossing need not spend
   // half its time accelerating. Keep the top speed below Shift + walk.
   const speed=clamp(2.55+.052*length,2.72,5.65)
   const ramp=min(1.46,length/speed),seconds=length/speed+ramp
   const lead=speed*.84
   function heading(s){
     let yaw=parts[0]?.angle??start
     for(let i=1;i<parts.length;i++){
       const p=parts[i]
       yaw+=wrap(p.angle-parts[i-1].angle)*ease((s-p.s+lead)/(2*lead))
     }
     return yaw
   }
   // Pick a turn direction once. Recomputing the shorter arc every
   // frame can reverse a half turn as the path curves underneath it.
   const enter=wrap(start-heading(0)),leave=wrap(end-heading(length))
   f.alley=true
   f.peak=max(a.span,b.span)
   f.duration=1000*max(seconds,.68+.43*abs(wrap(end-start)))
   f.gardenWalk=(v,progress)=>{
     const time=progress*seconds,remaining=seconds-time
     const s=time<ramp?speed*time*time/(2*ramp):remaining<ramp?
       length-speed*remaining*remaining/(2*ramp):speed*(time-ramp/2)
     const p=parts.find(q=>q.s+q.size>=s)||parts.at(-1)
     let [x,z]=left.point
     if(p){x=p.x+p.ux*(s-p.s);z=p.z+p.uz*(s-p.s)}
     // Round a corner over less than a metre on either side. The gaze
     // turns over a wider interval so the next stretch is already visible.
     for(let i=1;i<parts.length;i++){
       const before=parts[i-1],after=parts[i],d=s-after.s
       const radius=min(.86,before.size/2,after.size/2)
       if(abs(d)<radius){
         const offset=(radius-abs(d))**2/(4*radius)
         x+=(after.ux-before.ux)*offset
         z+=(after.uz-before.uz)*offset
       }
     }
     if(length>4){
       const turn=min(seconds/2,1.85)
       v.yaw=heading(s)+enter*(1-ease(time/turn))+leave*(1-ease(remaining/turn))
     }
     // The engine stores an aim point. Move the eye, taking height from
     // the same floor as a manual step, then recover that aim point.
     v.lift=0
     const {reach}=world.frame(v)
     v.x=X+x-reach*sin(v.yaw)
     v.z=Z+z-reach*cos(v.yaw)
   }
 }
 return {path,crossing,transit}
})()
