// 双兔傍地走。Local +x points from the tail to the nose. Metres, seconds.
window.ShanHares=function(T,parent){
 'use strict'
 const {sin,cos,PI,atan2,hypot,sqrt,min,max}=Math,tau=2*PI,sides=[-1,1]
 const {batch,group,mix,rand}=window.ShanBrush(T,parent,496)
 function ramp(a,b,x){const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)}

 // Each mark is a gathered stance, not a sample taken at constant speed.
 // Short steps carry the weight around a bend. Different runs break for
 // a listen at different places and the outside hare closes the gap.
 const marks=[
   [.28,.38,.31],[.89,.39,.31],[1.39,.43,.30],[1.68,.34,.28],[1.83,.10,.27],
   [1.82,-.16,.26],[1.65,-.38,.29],[1.32,-.46,.30],[.86,-.44,.32],[.29,-.39,.33],
   [-.3,-.38,.32],[-.91,-.44,.32],[-1.39,-.46,.31],[-1.68,-.35,.29],[-1.83,-.09,.26],
   [-1.8,.17,.27],[-1.59,.37,.28],[-1.27,.43,.3],[-.85,.4,.32],[-.31,.35,.33]
 ]
 const stops={9:1.35,18:.72,31:1.05,40:1.86,48:.66,57:1.22}
 const M=marks.length,N=3*M
 function trail(id){
   const keys=[]
   let time=0
   for(let i=0;i<N;i++){
     const j=i%M,[x,z,dt]=marks[j]
     const a=marks[(j+M-1)%M],b=marks[(j+1)%M],dx=b[0]-a[0],dz=b[1]-a[1]
     const ang=atan2(dz,dx),h=tau*i/N
     const offset=(id?.14:-.126)+.043*sin(5*h)+.016*cos(7*h+id)
     const lag=id?.32+.073*sin(h*6+.2)+.035*sin(h*4):0
     const rest=stops[i]||0
     // A slight stagger keeps the listener visible beside the other hare.
     const near=d=>stops[(i+d)%N]||stops[(i-d+N)%N]
     const stagger=(rest?1:near(1)?.73:near(2)?.32:0)*(id?-.19:.18)*cos(ang)
     keys.push({x:x-sin(ang)*offset+.061*sin(2*h+id*.22)+stagger,z:z+cos(ang)*offset,
        at:time+lag,leave:time+lag+rest,rest})
     time+=rest+dt*(1+.1*cos(h*5-.3))
   }
   keys.forEach((p,i)=>{
     const prev=keys[(i+N-1)%N],next=keys[(i+1)%N]
     const x=(next.x-prev.x)*.5,z=(next.z-prev.z)*.5,d=hypot(x,z)
     p.a=atan2(z,x);p.dx=x/d;p.dz=z/d;p.speed=p.rest?0:d
     p.turn=atan2((p.x-prev.x)*(next.z-p.z)-(p.z-prev.z)*(next.x-p.x),
                   (p.x-prev.x)*(next.x-p.x)+(p.z-prev.z)*(next.z-p.z))
   })
   keys.push({...keys[0],at:time+keys[0].at,leave:time+keys[0].leave})
   return {keys,time}
 }

 // Cross sections perpendicular to the spine. The seam lies on the belly.
 function coat(brush,rows,n,dye,texture){
   brush.cloth(n,rows.length-1,(u,v,i,j)=>{
     const [x,y,ry,rz]=rows[j]
     return [x,y-ry*cos(u*tau),-rz*sin(u*tau)]
   },(u,v,i,j)=>dye(-cos(u*tau),j,v),texture)
 }
 const cream=0xe4d5b9,buff=0xc5af91,ink=0x292322,tip=0x39302b
 function hare(id){
   const route=trail(id),root=group(parent,id?'深褐野兔':'灰褐野兔')
   const brown=id?0x785d48:0x99836d,ash=id?0x856d58:0xad9980
   const back=id?0x57493f:0x736151,flank=id?0xad8c6d:0xc0a37f
   const grain=()=>rand(.74,1.17)
   const coatDye=c=>c<-.56?cream:c<-.22?flank:c>.72?back:c>.26?brown:ash
   const body=batch()
   const mantle=[
     [-.174,.006,.003,.006],[-.165,.009,.044,.038],[-.146,.012,.067,.057],
     [-.114,.015,.082,.071],[-.075,.014,.087,.073],[-.032,.01,.083,.069],
     [.008,.004,.074,.06],[.047,.001,.067,.058],[.078,.001,.066,.054],
     [.105,.012,.062,.046],[.125,.029,.047,.039],[.142,.04,.024,.025]
   ]
   // Broken guard hairs on the darker saddle, pale down under the flank.
   const rows=[]
   mantle.forEach((row,i)=>{
     if(i)rows.push(row.map((v,j)=>mix(mantle[i-1][j],v,.5)))
     rows.push(row)
   })
   coat(body,rows,28,c=>c>.15&&rand()<.145?ash:coatDye(c+rand(-.09,.09)),()=>rand(.78,1.19))
   coat(body,[[-.213,.018,.001,.001],[-.201,.011,.016,.016],[-.184,.002,.023,.022],
     [-.166,-.004,.021,.018],[-.153,-.01,.004,.006]],10,c=>c>.42?tip:cream,grain)
   const torso=body.finish('脊背与短尾',root)
   const skin=torso.geometry.attributes.position,rest=skin.array.slice()
   const arch=Float32Array.from({length:skin.count},(_,i)=>{
     const x=rest[i*3],y=rest[i*3+1]
     return max(0,1-((x+.024)/.139)**2)*(.65+4*y)
   })

   const face=group(root,'回望'),head=batch(),sniff=batch()
   coat(head,[
     [-.059,.002,.008,.009],[-.051,.001,.035,.032],[-.031,.002,.049,.043],
     [-.006,.001,.052,.048],[.017,-.001,.048,.045],[.033,-.005,.038,.036],
     [.051,-.013,.027,.028],[.067,-.018,.017,.019],[.073,-.019,.007,.009]
   ],14,c=>c<-.64?cream:c<-.12?flank:c>.65?brown:ash,grain)
   const ears=[]
   for(const s of sides){
     head.oval(.046,-.024,s*.012,.024,.016,.016,cream,8,-.12)
     head.oval(.012,.011,s*.042,.023,.015,.005,buff,10,.14)
     head.oval(.016,.012,s*.045,.015,.0125,.005,ink,10)
     head.oval(.017,.012,s*.047,.012,.01,.004,0x593820,8)
     head.oval(.018,.012,s*.049,.009,.009,.003,0x100f0d,8)
     head.oval(.021,.016,s*.052,.0028,.0027,.0016,0xfff4d9,6)
     head.branch([.071,-.025,0],[.059,-.032,s*.013],.0014,tip,.0007,5)
     for(let j=0;j<4;j++){
       const y=-.026+j*.003
       sniff.branch([.054,y,s*.022],[.061+.006*j,y+.005*j-.008,s*(.065+.004*j)],
         .00052,j%2?back:cream,.00009,3)
     }
     const ear=batch(),length=id?.126:.139
     const widths=[.007,.012,.017,.019,.017,.013,.009,.004,.0004]
     ear.cloth(14,8,(u,v,i,j)=>{
       const c=cos(u*tau),w=widths[j]
       return [w*(.44*c-.34*max(0,c)**4)-.012*v*v,length*v,w*sin(u*tau)]
     },(u,v,i,j)=>j>=7?tip:j===6?back:cos(u*tau)>.58&&j>0?
         (cos(u*tau)>.94?0x916357:0xb9836c):cos(u*tau)>.06?buff:brown,grain,true)
     const pinna=ear.finish('耳',face)
     pinna.position.set(-.026,.032,s*.017)
     ears.push(pinna)
   }
   head.finish('眼与颊',face)
   sniff.oval(.071,-.016,0,.006,.0055,.009,0x64423d,8)
   for(const s of sides)sniff.oval(.075,-.015,s*.004,.002,.0018,.0024,ink,6)
   const nose=sniff.finish('鼻与须',face)

   // One buffer for both pairs of legs. Each sleeve keeps its cross
   // section while the long axis follows the two joints at its ends.
   const legs=batch(),parts=[]
   let vertex=0
   function sleeve(width,dye,profile,n=8){
     const rows=profile.map(([x,w])=>[x,0,w*width,w*width*.84])
     coat(legs,rows,n,dye,grain)
     const from=vertex
     vertex+=(n+1)*rows.length
     parts.push((x,y,z,X,Y,Z)=>{
       const dx=X-x,dy=Y-y,dz=Z-z,r=1/hypot(dx,dy)
       for(let i=from*3;i<from*3+rows.length*(n+1)*3;i+=3){
         const u=bind[i],v=bind[i+1]*r
         pos[i]=x+u*dx-v*dy;pos[i+1]=y+u*dy+v*dx;pos[i+2]=z+u*dz+bind[i+2]
       }
     })
   }
   for(const rear of [false,true])for(const s of sides){
     sleeve(rear?.045:.024,c=>c<-.25?ash:brown,
       rear?[[-.51,.03],[-.3,.78],[.06,1.12],[.48,1.08],[.85,.8],[1.1,.5],[1.25,.04]]:
         [[-.22,.12],[0,1],[.5,.89],[1,.63],[1.15,.05]],rear?12:8)
     sleeve(rear?.027:.016,()=>ash,[[-.15,.05],[0,1],[.49,.78],[1,.52],[1.12,.06]])
     if(rear)sleeve(.014,()=>flank,[[-.08,.07],[0,1],[.45,.69],[1,.8],[1.08,.07]])
     sleeve(rear?.011:.009,()=>buff,[[0,.06],[.22,.82],[.55,1],[.85,.86],[1,.07]])
   }
   const limbs=legs.finish('前掌与后足',root),attr=limbs.geometry.attributes.position
   const pos=attr.array,bind=pos.slice()
   // The unposed sleeves are in unit coordinates.
   limbs.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.11,0),.44)

   let part=0
   function pose(t){
     let clock=(t+.036)%route.time
     if(clock<route.keys[0].at)clock+=route.time
     const keys=route.keys
     let i=0
     while(clock>=keys[i+1].at)i++
     const a=keys[i],b=keys[i+1],u=max(0,(clock-a.leave)/(b.at-a.leave))
     const k=u*u*(3-2*u),m=a.speed*u*(1-u)**2,n=b.speed*u*u*(1-u)
     const X=mix(a.x,b.x,k)+a.dx*m-b.dx*n,Z=mix(a.z,b.z,k)+a.dz*m-b.dz*n
     const turn=atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz)
     const yaw=a.a+turn*(.67*u+.33*k),dx=cos(yaw),dz=sin(yaw)
     root.position.set(X,0,Z);root.rotation.y=-yaw
     const stride=hypot(a.x-b.x,a.z-b.z)
     const long=ramp(.18,.62,stride),effort=.62+.38*long
     const air=max(0,1-((u-.466)/.31)**2)*effort
     const stretch=(.5-.5*cos(u*tau))*effort
     const run=(a.rest?ramp(a.leave-.22,a.leave,clock):1)*(b.rest?1-ramp(.87,1,u):1)
     const breathe=sin(5*t+id*3.4)
     const y=.115+.056*air-.009*sin(u*tau*2)*run+.002*breathe
     const pitch=.17*sin(tau*u)*effort+.006*breathe
     const sx=.95+.15*stretch
     torso.position.y=y;torso.rotation.z=pitch;torso.scale.x=sx
     const bend=.018*(1-stretch)-.004*stretch
     for(let j=0;j<skin.count;j++)skin.array[3*j+1]=rest[3*j+1]+arch[j]*bend
     skin.needsUpdate=true;torso.geometry.computeVertexNormals()
     const look=t+1.97*id
     face.position.set(.153*sx,y+.052+.112*pitch+.019*(1-run)+.003*sin(7*look),0)
     face.rotation.z=-.17+.45*pitch+.15*(1-run)+.036*sin(5*look)
     face.rotation.y=-mix(a.turn,b.turn,k)*.22*run+(.1+.35*(1-run))*sin(3.8*look+.6*sin(2*look))
     for(let j=0;j<2;j++){
       const s=sides[j],ear=ears[j],listen=look+.57*j
       ear.rotation.set(s*(.18+.13*j+.11*sin(4*listen)),s*(-.6+.29*sin(5*listen)),
         .29+.08*id+.45*run+.35*stretch+.16*sin(u*tau-.5)+.12*sin(5*listen)+.19*sin(2.5*listen))
     }
     nose.position.y=.0019*sin(31*look+1.3*sin(8*look))*(.65+.35*sin(6*look))
     nose.position.x=nose.position.y*.54

     // Pin each toe to a world-space stance until push-off, and catch
     // the next mark with the forefeet before the hind feet pass them.
     part=0
     for(const rear of [false,true])for(const s of sides){
       const phase=u+s*(rear?.014:.024)
       const reach=rear?-.011:.064,side=s*(rear?.061:.031)
       const release=rear?.16:.04,land=rear?.88:.805
       const key=phase<.42?a:b
       const rx=key.x-X+reach*key.dx-side*key.dz,rz=key.z-Z+reach*key.dz+side*key.dx
       let toe=rx*dx+rz*dz,z=rz*dx-rx*dz
       const swing=ramp(release,.40,phase)*(1-ramp(rear?.635:.627,land,phase))
       const drive=rear?ramp(.345,.805,phase):ramp(.22,.64,phase)
       const span=rear?mix(-.185-.125*long,.023,drive):mix(.028,.136+.039*long,drive)
       toe=mix(toe,span,swing);z=mix(z,side,swing)
       const lift=ramp(release,.37,phase)*(1-ramp(.51,land,phase))
       const floor=rear?.011:.009,base=floor+lift*(rear?.039:.066)*effort
       const fold=rear?(2.1+.7*long)*ramp(.05,.355,phase)*(1-ramp(.38,.795,phase)):0
       const wrist=rear?toe-.09*cos(fold):toe-.014
       const heel=rear?base+.004+.09*sin(fold):base+.003
       const shoulder=(rear?-.086:.076)*sx,sy=y+(rear?.018:.006)+shoulder*pitch,sz=s*(rear?.042:.031)
       const ax=wrist-shoulder,ay=heel-sy,d=hypot(ax,ay)||.0001
       const upper=rear?.087:.07,lower=rear?.106:.086
       const along=(d*d+upper*upper-lower*lower)/(2*d)
       const q=upper*upper-along*along
       const bow=(rear?1:-1)*sqrt(.5*(q+hypot(q,.00068)))
       const angle=atan2(ay*along+ax*bow,ax*along-ay*bow)
       const flex=rear?max(-1.28,min(-.34,angle)):angle
       const knee=shoulder+upper*cos(flex),ky=sy+upper*sin(flex),kz=(sz+z)*.5
       parts[part++](shoulder,sy,sz,knee,ky,kz)
       parts[part++](knee,ky,kz,wrist,heel,z)
       if(rear)parts[part++](wrist,heel,z,toe,base+.001,z)
       const half=rear?.026:.022,angleToe=(rear?fold:.72)*lift*lift
       const tx=half*cos(angleToe),ty=half*sin(angleToe)
       parts[part++](toe-tx,base+ty,z,toe+tx,base-ty,z)
     }
     attr.needsUpdate=true
     limbs.geometry.computeVertexNormals()
     return root.position
   }
   return pose
 }
 const first=hare(0),second=hare(1),mid={x:0,z:0}
 function pose(t){
   const a=first(t),b=second(t)
   mid.x=(a.x+b.x)*.5;mid.z=(a.z+b.z)*.5
   return mid
 }
 pose(0)
 return {pose}
}
