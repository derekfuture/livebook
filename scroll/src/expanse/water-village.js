// The account in 《社戏》 locates the fishing lights before the bend and the
// stage beyond it. This is a compressed, imagined waterway, not a village map.
window.ShanOpera=(()=>{
 'use strict'
 const {sin,cos,hypot,atan2,min,max,abs,PI}=Math
 const end=163,stageX=1543.75,stageZ=153.125
 const points=[[1456,16.5],[1463,16.5],[1469,16.5],[1478,20.6],[1492,24],[1514,32],
   [1527,48],[1531,82],[1538,105],[1541.7,127.65]]
 const wrap=a=>atan2(sin(a),cos(a))
 let line
 function platform(m,t){
   // Avoid allocating Three objects for the route on the title page.
   if(!line){
     line=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)))
     line.arcLengthDivisions=512
   }
   const u=min(1,max(0,m/end)),p=line.getPointAt(u)
   const before=line.getPointAt(max(0,u-.024)),after=line.getPointAt(min(1,u+.024))
   return {x:p.x,z:p.z,y:.026*sin(t*1.94+m*.009),yaw:atan2(after.x-before.x,after.z-before.z)}
 }
 const speed=(m,back=false)=>back?min(1,.27+(end-m)/9,.3+(m-80)/14):min(1,.32+m/12,.22+(end-m)/22)
 // Let the eye linger on the fishing lights as the bow swings right.
 // Only the change in this bearing is applied. Turning by hand and
 // reopening a saved absolute view must both retain the reader's offset.
 function glance(m,yaw){
   if(m<=0||m>=52)return yaw
   const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
   const aim=PI/2-.107+.28*ease((m-12)/23)
   return yaw+(aim-yaw)*ease(m/9)*ease((52-m)/16)
 }
 const ride={
   start:0,end,speed:4.65,zone:'社戏',
   platform(m,t){
     const p=platform(m,t)
     p.yaw=glance(m,p.yaw)
     return p
   },
   advance(ride,dt){return min(end,ride.m+dt*this.speed*speed(ride.m))},
   attach(ride,state,t){
     const p=platform(ride.m,t),turn=p.yaw,returning=ride.id==='operaWake'
     const start=returning?platform(end,0).yaw:PI/2
     const bearing=glance(ride.m,turn)
     state.yaw=wrap(state.yaw+wrap(bearing-(state.operaYaw??start)))
     state.operaYaw=bearing
     const r=state.span*.959,s=sin(turn),c=cos(turn)
     // On the return the passengers sit facing aft, beside the two sweeps.
     const side=returning?.98:0,forward=returning?1.45:2.65
     state.x=p.x+forward*s+side*c-r*sin(state.yaw)
     state.z=p.z+forward*c-side*s-r*cos(state.yaw)
     state.onDeck=1;state.deckY=(returning?1.91:1.32)+p.y
   }
 }
 const back={...ride,start:end,end:80,speed:-5.32,
   advance(ride,dt){return max(80,ride.m+dt*this.speed*speed(ride.m,true))}
 }
 function build(T,root,land){
   const {batch,light,rand,group,any}=ShanBrush(T,root,1922)
   const far=group(root,'河湾 · 远影'),near=group(root,'看戏的船')
   const b=batch(),timber=0x593831
   b.box(0,1.8,2.65,6.9,3.6,5.3,timber)
   for(const s of [-1,1])b.cloth(1,3,(u,v)=>[(u-.5)*(6.4+2.7*v),7.6-2.8*v*(1.35-.35*v),2.65+s*3.88*v],0x434451)
   b.finish('戏台檐影',far)
   let detailed
   function assemble(){
     const stage=group(near,'临河空地')
     stage.rotation.y=-3.045
     const play=ShanWaterStage(T,stage)
     const craft=group(near,'白篷航船'),rowers=ShanOperaBoat(T,craft)
     const banks=batch(),lanterns=batch()
     const green=[0x234939,0x405438,0x294435,0x506141]
     const h=(x,z)=>land.ground(stageX+x,stageZ+z)
     const black=[]
     // These are shorter, moored spectator craft. Leave a gap down the
     // centre, with the white awning stopping behind the last dark hull.
     for(const [x,z,a,k] of [[-11,-9,.18,.96],[-8.35,-9.2,.14,.96],[-5.72,-10.4,.16,1],
          [-3.37,-10.58,.14,.95],[1.78,-11.4,-.04,1],[4.13,-11.8,-.06,1],[6.87,-12.81,-.18,.94],
          [-8.72,-18.21,.11,.96],[-6.06,-18.33,.17,.94],[4,-20.9,-.13,.95],[7.33,-21.45,-.21,.95]]){
       const g=group(near,'乌篷船',x,0,z)
       g.rotation.y=a;g.scale.setScalar(k)
       ShanOperaBoat(T,g,false,622+black.length*457)
       black.push(g)
     }
     function tree(x,z,size){
       const y=h(x,z)
       if(y<.25)return
       const tx=x+rand(-.65,.65)
       banks.branch([x,y-.3,z],[tx,y+size,z],size*.028,0x44372c,.043)
       for(let j=0;j<5;j++){
         const r=(1-j*.128)*size*.212
         banks.oval(tx+rand(-.4,.4),y+(j*.128+.495)*size,z+rand(-.4,.4),r,r*.74,r*.85,any(green),6)
       }
     }
     for(let i=0;i<21;i++)tree((i%2?-1:1)*rand(7,22),rand(3,14),rand(5,12))
     // Shade the inner bend. Seen against the water their trunks separate
     // the fishing lights from the later, much broader row of lamps.
     for(let i=0;i<26;i++)tree(rand(-48,-24),rand(-105,-82),rand(4,10))
     for(const s of [-1,1]){
       for(let i=0;i<3;i++){
         const x=s*(9+7*i),z=rand(4,11),y=h(x,z),roof=y+rand(3.18,4.19)
         banks.box(x,roof-3.3,z,6.33,6.6,5.15,0xcbb999)
         for(const a of [-1,1])banks.cloth(1,2,(u,v)=>[x+(u-.5)*7.04,roof+1.7-1.97*v*(1.24-.24*v),z+a*v*3.2],0x46464b)
         for(let j=-2;j<3;j++){
           banks.box(x+j,roof-1.18,z-2.65,.83,1.45,.09,timber)
           if(rand()>.47)lanterns.box(x+j,roof-1.18,z-2.72,.69,1.19,.04,0xbd7742)
         }
       }
       for(let i=0;i<15;i++){
         const x=s*rand(4.6,10.85),z=rand(-2.65,2.4),y=h(x,z)
         if(y<.46)continue
         const k=rand(.72,1.03)
         banks.oval(x,y+1.49*k,z,.139*k,.18*k,.154*k,0x352626,6)
         banks.branch([x,y+.53*k,z],[x,y+1.31*k,z],.23*k,any([0x475469,0x9a7965,0x58372b,0x716e5f]),.185*k,7)
         for(const u of [-.103,.103])banks.branch([x+u,y-.074,z],[x+u,y+.59*k,z],.091*k,0x2e2732)
       }
     }
     // A few broken tufts follow the foot of the bank. Ground is the
     // triangulated slope, not the height field used to generate it.
     for(const [x,count,k] of [[1464,9,.65],[1472,22,.89],[1474,7,.59],[1488,17,.86],[1508,29,1.1]]){
       for(let i=0;i<count;i++){
         const a=x+rand(-.074,.074)*count-stageX
         let z=11-stageZ
         while(z<14-stageZ&&h(a,z)>0)z+=.08
         z+=rand(-.19,.26)
         const y=h(a,z),size=k*rand(.52,1.06)
         for(let j=0;j<4;j++){
           const side=rand(-.34,.34),bend=rand(.09,.46)
           banks.cloth(1,3,(u,v)=>[a+side*v+(u-.5)*.054*(1-v*v),y-.08+size*v*(1-.4*abs(side)),z+bend*v*v],
             any([0x686636,0x495339,0x536046,0x778054]),(u,v)=>.62+.52*v)
         }
         if(i%3===0)banks.branch([a,y-.06,z],[a+.067,y+size*1.14,z+.14],.011,0x8a7654,.025,4)
       }
     }
     // Let a few warm points read through the night haze before the hulls.
     // Each pole sits on the foredeck. All positions are local to the stage.
     const fires=[],gleam=batch(),haloOffsets=[]
     for(let j=0;j<=7;j++)for(let k=0;k<=12;k++){
       const angle=k*PI/6
       haloOffsets.push(cos(angle)*j/7,sin(angle)*j/7)
     }
     function sampan(x,z,yaw,scale,seed,y,r){
       const fx=x-stageX,fz=z-stageZ,s=sin(yaw),c=cos(yaw)
       const boat=group(near,'渔舟',fx,0,fz)
       boat.rotation.y=yaw;boat.scale.setScalar(scale)
       ShanOperaBoat(T,boat,false,{seed,empty:true})
       const hull=boat.children[0]
       hull.geometry.computeBoundingBox()
       const length=hull.geometry.boundingBox.max.z*scale
       const a=fx+s*length*.8,b=fz+c*length*.8
       const lx=fx+s*length*1.02,lz=fz+c*length*1.02
       const top=y+2.45*r
       banks.branch([a,.25*scale,b],[a,top+.035,b],.026,0x755032,.018)
       banks.branch([a-.07*s,top,b-.07*c],[lx+.06*s,top,lz+.06*c],.021,0x906035,.014)
       banks.branch([lx,top,lz],[lx,y+r,lz],.009,timber)
       for(const side of [-1,1]){
         const base=y+side*1.12*r
         lanterns.rings([[lx,base-.12*r,lz,.85*r],[lx,base+.12*r,lz,.85*r]],0x7a3919,8)
         lanterns.branch([lx,base,lz],[lx,base+side*.015,lz],.85*r,0x70371e,0,8)
       }
       lanterns.cloth(8,6,(u,v)=>{
         const w=r*(.78+.22*sin(PI*v))
         return [lx+w*cos(u*2*PI),y+(v-.5)*2.12*r,lz+w*sin(u*2*PI)]
       },0xffbd55,(u,v,i)=>(.57+1.08*sin(PI*v))*(i%2?.86:1))
       // A single additive mesh for all halos and glints. Retain depth
       // testing so a gunwale occludes the light when seen from astern.
       const fire={lx,lz,y,r,hull,strokes:[]}
       fires.push(fire)
       gleam.cloth(12,7,()=>[lx,y,lz],0xff9635,(u,v)=>.77*(1-v)**4)
       for(let j=0;j<21;j++){
         const q=(j+rand(0,.9))/21
         fire.strokes.push([q,rand(-.22,.22),rand(.034,.226),rand(0,2*PI)])
         gleam.plane([lx,0,lz],[lx,0,lz],[lx,0,lz],[lx,0,lz],any([0xff9231,0xffbf58,0xffd979]),(.96-.65*q)*rand(.31,.85))
       }
     }
     sampan(1497,21.5,-1.28,.69,711,1.09,.109)
     sampan(1503.8,17.9,-1.79,.63,718,.87,.094)
     sampan(1510.9,21.4,-1.05,.71,714,1.31,.103)
     const haze=light.clone()
     haze.transparent=true;haze.forceSinglePass=true;haze.depthWrite=false;haze.fog=false
     haze.blending=T.AdditiveBlending
     const glints=gleam.finish('渔火碎影',near,haze)
     glints.layers.set(3) // Already on the water. Omit from the reflection pass.
     glints.userData.noTouch=true
     glints.geometry.boundingSphere.radius+=6
     const pos=glints.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
     function shimmer(t,eye){
       let i=0
       for(const {lx,lz,y,r,hull,strokes} of fires){
         const dx=eye.x-stageX-lx,dz=eye.z-stageZ-lz,d=max(.01,hypot(dx,dz)),sx=dx/d,sz=dz/d
         // Reflected sky on the wet dark awnings, veiling the distant rim.
         hull.material.emissive.setHex(0x23384d).multiplyScalar(min(1,max(0,(d-7)/27)))
         const halo=r*(5.2+min(10,d*.224))*(1+.035*sin(t*3+lx))
         for(let j=0;j<haloOffsets.length;j+=2){
           const w=halo*haloOffsets[j]
           pos.setXYZ(i++,lx+sz*w+sx*r,y+halo*haloOffsets[j+1],lz-sx*w+sz*r)
         }
         // Short strokes across the line of sight. Each one waxes and
         // shrinks in place, the hull hides those beyond the bow.
         for(const [q,bias,w,phase] of strokes){
           const wave=sin(t*2.73+phase),length=.17+q*(2.5+min(2.6,d*.09))+.071*wave
           const drift=bias*(.38+q)+.054*cos(t*1.67+phase)
           const x=lx+sx*length+sz*drift,z=lz+sz*length-sx*drift
           const width=w*(.81+.5*wave),depth=.033+.051*(1-q)
           pos.setXYZ(i++,x-width*sz,.036,z+width*sx)
           pos.setXYZ(i++,x+depth*sx,.036,z+depth*sz)
           pos.setXYZ(i++,x+width*sz,.036,z-width*sx)
           pos.setXYZ(i++,x-depth*sx,.036,z-depth*sz)
         }
       }
       pos.needsUpdate=true
     }
     // Planks and two mooring piles. Ribs reach below the varying bank.
     const px=1456-stageX,pz=15-stageZ
     for(let i=0;i<22;i++)banks.box(px,.39,pz-.11-.226*i,3,.195,.219,any([0x75533d,0x5d4437,0x644c37]))
     for(const a of [-1,1])for(const v of [0,1.81,3.57])
       banks.branch([px+1.34*a,-2,pz-.14-v],[px+1.34*a,.77,pz-.14-v],.11,0x493329)
     banks.finish('岸边树影与看戏人',near)
     lanterns.finish('灯下',near,light)
     return function(t,ride,view,camera){
       const returning=ride?.id==='operaWake'
       const sailing=ride?.id==='operaSail'||returning
       const boatPos=sailing?ride.m:view.z<46?0:end
       const p=platform(boatPos,t)
       craft.position.set(p.x-stageX,p.y,p.z-stageZ)
       const turn=returning?(view.turnBoat??1):0
       craft.rotation.y=p.yaw+turn*PI
       // Back into open water to give the sweeps room before heading home.
       if(turn>0&&turn<1)craft.position.z-=3.4*sin(PI*turn)
       const close=hypot(view.x-p.x,view.z-p.z)<68
       craft.visible=close||view.span>58
       if(craft.visible)rowers.update(t,sailing&&!ride.still?speed(ride.m,returning):0,close)
       const d=hypot(view.x-stageX,view.z-stageZ)
       play.update(t,d<80)
       for(let i=0;i<black.length;i++)black[i].position.y=.028*sin(t*1.93+i*1.1)
       shimmer(t,camera?.position||view)
     }
   }
   return {update(t,dt,local,camera,hush,ride,view){
     // The stage's world zone includes the whole bend. The courtyard on
     // the other bank only needs its roof, not the players and passengers.
     const dx=max(0,points[0][0]-view.x,view.x-stageX)
     const dz=max(0,points[0][1]-view.z,view.z-stageZ)
     const reach=max(52,view.span*.84)
     const show=view.span<231&&(view.opera>0||dx*dx+dz*dz<reach*reach)
     far.visible=!show;near.visible=show
     if(show)(detailed??=assemble())(t,ride,view,camera)
   }}
 }
 return {build,platform,ride,back,speed}
})()
