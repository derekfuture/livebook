// 村居 · 执线与追鸢。局部朝向为 -Z。两个孩子各用一身、一头两批。
// 衫摆与发带随风，握线的指腹、线拐和出线点保持不动。
window.ShanKiteChildren=function(T,parent){
 'use strict'
 const {sin,cos,atan2,hypot,PI,min,max}=Math,tau=2*PI
 const {batch,group,mix,tween}=window.ShanBrush(T,parent,1239)
 const V=p=>new T.Vector3(...p)
 const skin=0xe4a075,flush=0xc37957,hair=0x282125,ink=0x191924,red=0xc33928
 const cream=0xeee0be,sides=[-1,1],wind=[]
 const kite=new T.Vector3(-5.5,7.9,-6)
 let hand

 // A transported frame carries one continuous seam around bent elbows,
 // wrist bindings and the plait. Vary both radius and dye along each fold.
 function sleeve(b,rows,n=18,fold=.0039){
   const points=rows.map(p=>V(p.slice(0,3)))
   const normal=new T.Vector3(1,0,0)
   const frames=points.map((p,i)=>{
     const d=points[min(i+1,rows.length-1)].clone().sub(points[max(i-1,0)]).normalize()
     normal.addScaledVector(d,-normal.dot(d)).normalize()
     return [normal.clone(),d.cross(normal)]
   })
   const foldAt=(a,v)=>cos(5*a+4*v)+.55*cos(3*a-7*v)
   b.cloth(n,rows.length-1,(u,v,i,j)=>{
     const [a,d]=frames[j],r=rows[j][3]+fold*foldAt(tau*u,v)
     return points[j].clone().addScaledVector(a,r*cos(tau*u)).addScaledVector(d,r*sin(tau*u)).toArray()
   },(u,v,i,j)=>rows[j][4],(u,v)=>.94+.126*foldAt(tau*u,v))
 }

 // Bottom-to-top cuts through cloth. The dark hem, lining and sloping
 // shoulder sit on the same rippled surface, without floating trim.
 function cloth(b,rows,n,fold,colour){
   const wave=(a,v)=>cos(6*a+2*v)+.57*sin(4*a-3*v)+.35*cos(9*a+8*v)
   function surface(u,v,i,j){
     const [x,y,z,w,d,,tilt=0]=rows[j]
     const a=u*tau,f=fold*wave(a,v)
     return [x+(w+f)*cos(a),y+tilt*cos(a)+fold*sin(3*a+6*v),z+(d+f)*sin(a)]
   }
   b.cloth(n,rows.length-1,surface,(u,v,i,j)=>rows[j][5]??colour,
     (u,v)=>.96+.13*wave(u*tau,v),true)
   return (i,j)=>surface(i/n,j/(rows.length-1),i,j)
 }

 function child(small,x,z,size,yaw){
   const actor=group(parent,small?'追鸢':'执线',x,0,z)
   actor.scale.setScalar(size)
   actor.rotation.y=yaw
   const b=batch(),head=batch()
   const ties=[]
   const jacket=small?0xb34831:0x416f83,dark=small?0x712932:0x1c394c
   const trim=small?0xf0b469:0x99b4ad,pants=small?0x414051:0x313a49
   const offset=small?-.047:0,back=small?-.051:.053
   const top=V([offset,1.106,back])
   const face=group(actor,'仰望沙燕',...top.toArray())
   const dir=kite.clone().sub(actor.position).applyAxisAngle(new T.Vector3(0,1,0),-yaw)
     .divideScalar(size).sub(top)
   face.rotation.set(atan2(dir.y,hypot(dir.x,dir.z)),atan2(-dir.x,-dir.z),0,'YXZ')

   // Loose right-fastening jacket, woven edging and a pale inner collar.
   const lean=small?-.025:.025
   const rows=[
     [.013,.445,.007,.184,.145,dark,lean],[.013,.456,.007,.185,.145,dark,lean],
     [.013,.46,.007,.185,.145,trim,lean],[.013,.465,.007,.185,.145,dark,lean],
     [.012,.478,.006,.183,.142,dark,lean],[.011,.484,.006,.182,.14,jacket,lean*.94],
     [.004,.51,.003,.178,.138,jacket,lean*.8],[0,.582,.01,.165,.125],[0,.632,0,.155,.117],
     [offset*.18,.699,back*.15,.134,.103],[offset*.29,.723,back*.25,.138,.106],
     [offset*.39,.738,back*.3,.133,.101],[offset*.51,.791,back*.44,.134,.105],
     [offset*.64,.877,back*.65,.144,.111],[offset*.78,.925,back*.81,.154,.101,jacket,-.018],
     [offset*.82,.963,back*.91,.134,.082,jacket,-.023],[offset*.86,.994,back,.078,.068,dark],
     [offset*.86,1.006,back,.072,.065,dark],[offset*.86,1.011,back,.067,.061,trim],
     [offset*.86,1.018,back,.06,.058,cream],[offset*.86,1.026,back,.055,.054,cream]
   ]
   const panels=28,seam=cloth(b,rows,panels,.0053,jacket)
   b.cord([[21,18],[21,16],[22,15],[24,14],[25,13],[26,12],[26,11],[26,10],
     [26,9],[26,8]].map(([i,j])=>seam(i,j)),.004,dark,.003,5)
   for(const [i,j] of [[21,16],[24,14],[26,12],[26,9]]){
     b.branch(seam(i-.68,j),seam(i+.68,j),.004,dark)
     b.oval(...seam(i,j),.006,.006,.005,trim,6)
   }
   b.rings([[offset,.989,back,.05],[offset,1.081,back-.014,.051]],skin)

   // Cloth shoes with layered soles. One heel is already leaving the ground.
   for(const s of sides){
     const trailing=small&&s===1
     const x=s*(small?.121:.154),z=s*(small?.175:.097),h=trailing?.068:0
     const shoeRows=[
       [0,.045,.104,0x5d503f],[.007,.046,.105,cream],[.015,.046,.105,cream],
       [.019,.046,.105,ink],[.041,.045,.1,ink],[.057,.041,.085,0x2b2830],
       [.081,.036,.049,ink],[.084,.033,.042,ink]
     ]
     b.cloth(14,shoeRows.length-1,(u,v,i,j)=>{
       const [y,w,d]=shoeRows[j],a=u*tau,q=d*sin(a)-.042*(1-v*v*v)
       return [x+w*cos(a)-s*q*.18,y+h*(q+.15)/.15,z+q]
     },(u,v,i,j)=>shoeRows[j][3],1,true)
     const knee=z*.6-(small?.075:.028),k=s*(small?.098:.119)
     const leg=(t,y,w,c)=>[mix(x,k,t),y+h*(1-.55*t),mix(z,knee,t),w,w*1.04,c]
     cloth(b,[leg(0,.04,.034,cream),leg(.1,.1,.036,cream),
       leg(.17,.131,.04,cream),leg(.2,.135,.048,dark),leg(.235,.145,.051,dark),
       leg(.29,.154,.056),leg(.31,.166,.064),leg(.38,.182,.059),
       leg(.55,.222,.059),leg(.77,.255,.066),leg(.84,.27,.063),leg(1,.306,.072),
       [k,.342,knee,.069,.066],[k*.94,.36,knee*.78,.071,.071],
       [k*.82,.403,knee*.53,.067,.068],[k*.59,.45,knee*.25,.064,.066],
       [s*.063,.566,0,.068,.071]],16,.0034,pants)
   }

   function arm(s,elbow,wrist){
     const shoulder=[offset*.82+s*.115,.936-.018*s,back*.91]
     const upper=(t,r,c=jacket)=>[...tween(shoulder,elbow,t),r,c]
     const lower=(t,r,c=jacket)=>[...tween(elbow,wrist,t),r,c]
     sleeve(b,[
       upper(-.11,.032),upper(.03,.061),upper(.18,.073),upper(.46,.067),upper(.64,.062),
       upper(.77,.067),upper(.88,.064),upper(.97,.068),
       lower(.13,.069),lower(.25,.061),lower(.32,.066),lower(.43,.06),
       lower(.6,.057),lower(.7,.056),lower(.73,.057,dark),lower(.8,.057,dark),
       lower(.82,.057,trim),lower(.84,.057,dark),lower(.9,.054,dark),
       lower(.91,.045,cream),lower(.975,.045,cream),lower(1,.025,cream)
     ])
     b.branch(tween(elbow,wrist,.88),wrist,.025,skin,.023,9)
   }
   const digit=(p,r=.008)=>{
     b.cord(p,r,skin,r*.82,7)
     b.oval(...p[p.length-1],r*.86,r*.86,r*.86,skin,6)
   }
   if(!small){
     arm(-1,[-.244,1.004,-.104],[-.26,1.165,-.225])
     b.oval(-.264,1.185,-.244,.029,.041,.025,skin,12,.08)
     // Thumb against the bent forefinger, with the line between their pads.
     const pinch=[-.258,1.222,-.279]
     digit([[-.28,1.201,-.245],[-.282,1.23,-.259],[-.265,1.225,-.278]],.01)
     digit([[-.242,1.179,-.248],[-.24,1.207,-.265],[-.251,1.219,-.279]],.011)
     for(let i=0;i<3;i++){
       const y=1.204-.013*i
       digit([[-.284,y,-.246],[-.286,y+.006,-.27],[-.267,y,-.275],[-.257,y,-.264]])
     }
     hand=V(pinch).multiplyScalar(size).applyQuaternion(actor.quaternion).add(actor.position)

     // Wooden H winder. The thread leaves its upper horn and crosses
     // in front of the chest. The grip below the winding stays bare.
     const reel=(x,y,z)=>[.48+x,.834+y,.062+z]
     arm(1,[.26,.785,.087],reel(-.054,-.018,.013))
     b.oval(...reel(-.024,-.006,.01),.038,.034,.024,skin,10,.25)
     const wood=0x92512b,edge=0xd69b57
     b.branch(reel(0,-.063,0),reel(0,.17,0),.012,wood,.009,9)
     const peg=(y,d)=>reel(d,y,d*.21)
     for(const y of [.049,.161]){
       b.branch(peg(y,-.086),peg(y,.086),.009,wood,.009,9)
       for(const d of [-.084,.084])b.oval(...peg(y,d),.01,.012,.01,edge,6)
     }
     for(let i=0;i<4;i++){
       const y=.022-.015*i
       digit([reel(-.009,y,.019),reel(.011,y,.014),reel(.017,y,-.004),reel(.003,y,-.016)])
     }
     digit([reel(-.033,.003,-.003),reel(-.019,.024,-.013),reel(0,.023,-.019)],.01)
     for(let i=-4;i<=4;i++){
       const d=.0031*i
       b.cord([peg(.049,-.057+d),peg(.171,-.057+d),peg(.171,.057+d),
         peg(.046,.057+d),peg(.046,-.057+d)],.0026,i%2?cream:0xc69e67,.0026,4)
     }
     // The paid-out length hangs loose before the fingers pinch it taut.
     const horn=peg(.171,-.068)
     const loop=Array.from({length:17},(_,i)=>{
       const u=i/16,p=tween(horn,pinch,u),sag=4*u*(1-u)
       p[1]-=.146*sag
       p[2]-=.061*sag
       return p
     })
     b.cord(loop,.0017,0x75472f,.0017,5)
   }else{
     arm(-1,[-.209,1.066,-.196],[-.225,1.16,-.341])
     b.oval(-.227,1.179,-.358,.029,.035,.029,skin,12,.13)
     digit([[-.238,1.198,-.367],[-.249,1.218,-.397],[-.257,1.236,-.423]],.009)
     digit([[-.206,1.169,-.356],[-.203,1.195,-.369],[-.208,1.197,-.387]],.01)
     for(let i=0;i<3;i++){
       const y=1.191-.013*i
       digit([[-.246,y,-.369],[-.243,y+.003,-.389],[-.219,y,-.391],[-.218,y,-.38]])
     }
     arm(1,[.228,.794,.036],[.323,.718,.172])
     b.oval(.335,.708,.186,.03,.024,.033,skin,10,-.6)
     for(let i=0;i<4;i++){
       const x=.321+.012*i
       digit([[x,.698,.195],[x+.008,.684,.223],[x+.014,.684,.239-.003*i]],.007)
     }
     digit([[.351,.71,.185],[.368,.703,.194],[.377,.694,.202]],.009)
   }

   // The children look up from their necks. Keep the near cheek,
   // the ear and the small upturned nose distinct even in silhouette.
   head.rings([
     [0,-.106,-.061,.014,.023],[0,-.099,-.052,.038,.042],
     [0,-.081,-.028,.062,.071],[0,-.062,-.012,.079,.091],
     [0,-.041,-.005,.086,.1],[0,-.024,-.003,.087,.101],
     [0,-.009,0,.085,.101],[0,.01,0,.087,.103],
     [0,.037,0,.087,.102],[0,.066,.006,.073,.086],
     [0,.091,.006,.05,.061],[0,.105,.006,.016,.019]
   ],skin,20)
   head.rings([[0,-.055,-.099,.006,.005],[0,-.049,-.104,.013,.012],
     [0,-.043,-.107,.011,.013],[0,-.023,-.1,.006,.006]],skin,10)
   head.cord([[-.017,-.065,-.099],[0,-.069,-.104],[.017,-.065,-.099]],.002,0x99473d)
   for(const s of sides){
     head.oval(s*.085,-.03,.003,.014,.026,.017,skin,10,-s*.12)
     head.oval(s*.094,-.03,.005,.006,.015,.01,flush,8)
     head.cord([[s*.017,.005,-.103],[s*.036,.009,-.096],[s*.055,.006,-.081]],.003,hair,.0021,5)
     head.cord([[s*.019,-.019,-.102],[s*.034,-.015,-.097],[s*.049,-.016,-.086]],.0028,hair,.0021,5)
     head.oval(s*.032,-.017,-.097,.005,.005,.004,ink,6)
   }
   const at=p=>V(p).applyQuaternion(face.quaternion).add(top).toArray()
   const silk=0xe04c32
   if(small){
     // Paired knots, tied at their roots with two narrow red tapes.
     head.cloth(24,10,(u,v)=>{
       const a=u*tau,h=sin(a),end=-.32+1.51*(1+h)/2+.04*cos(6*a)
       const r=sin((1-v)*(PI*.5+end))
       return [.097*r*cos(a),.122*cos((1-v)*(PI*.5+end)),.004+.118*r*h]
     },hair,(u,v)=>.95+.13*sin(tau*8*u+v*4),true)
     for(const s of sides){
       head.oval(.083*s,.018,-.036,.013,.052,.02,hair,10,-s*.08)
       head.oval(.091*s,.064,.014,.042,.037,.042,red,12)
       head.oval(.107*s,.089,.017,.042,.046,.046,hair,14,-s*.33)
       head.oval(.118*s,.052,.042,.014,.012,.012,silk,8)
       const p=at([.118*s,.052,.042])
       for(const d of sides){
         b.cloth(3,8,(u,v)=>{
           ties.push([v,d])
           const k=(u-.5)*.013
           return [p[0]+.016*s*v+.071*v*v+k+.014*d*v,
             p[1]-(.126+.023*d)*v+k*.42,p[2]+.05*v+.012*d*sin(5*v)+k*cos(8*v)]
         },d===1?silk:red,(u,v)=>.86+.12*sin(v*7+u*2))
       }
     }
   }else{
     // Six-panel round cap with a small knotted button.
     head.oval(0,.005,.044,.086,.09,.07,hair,16)
     const cap=0x30313c
     const bands=[[.01,.093,.109,ink],[.016,.096,.114,ink],[.033,.096,.114,0x25202a],
       [.036,.095,.113,0x79533c],[.039,.095,.113,cap],[.058,.088,.105,cap],
       [.085,.069,.082,cap],[.102,.045,.054,cap],[.111,.021,.025,cap],[.113,0,0,ink]]
     cloth(head,bands.map(([y,w,d,c])=>[0,y,.004,w,d,c]),24,.0008,cap)
     for(let i=0;i<6;i++){
       const a=i*tau/6+PI/2
       head.cord(bands.slice(4).map(([y,w,d])=>[w*cos(a),y,.004+d*sin(a)]),.00145,ink,.001,4)
     }
     head.oval(0,.118,.004,.015,.013,.015,red,10)
     // Gravity bends the queue off the tilted head and onto the jacket.
     const p=at([0,.009,.103])
     const plait=[]
     for(let i=0;i<=32;i++){
       const v=i/32,r=.018-.009*v
       plait.push([p[0]+.019*sin(6*v)+.016*v+.002*cos(i*PI),
         p[1]-.39*v,p[2]+.046*(1-Math.exp(-16*v))-.032*v*v,
         r*(i%2?.79:1),i===27||i===28?red:i%2?ink:hair])
     }
     sleeve(b,plait,8,0)
     b.oval(...plait[32].slice(0,3),.009,.015,.009,hair,8)
   }
   head.finish(small?'双髻':'小帽',face)
   const mesh=b.finish(small?'茜色小袄':'青布衫',actor)
   const pos=mesh.geometry.attributes.position
   // The first nine rows are the hem, below the last fastening.
   const loose=[]
   pos.setUsage(T.DynamicDrawUsage)
   for(let i=0;i<9*(panels+1);i++){
     const y=pos.getY(i),z=pos.getZ(i)
     loose.push([i,pos.getX(i),y,z,((.642-y)/.2)**2])
   }
   // The two pairs of hair ribbons close the smaller child’s body batch.
   const start=pos.count-ties.length
   for(let i=0;i<ties.length;i++){
     ties[i].push(pos.getX(start+i),pos.getY(start+i),pos.getZ(start+i))
   }
   wind.push(t=>{
     const f=sin(2.33*t+x)+.36*sin(4.03*t+x)
     for(const [i,px,py,pz,w] of loose){
       const k=w*(f+.57*cos(t*2.64+px*26+pz*17))
       pos.setXYZ(i,px+.007*k,py+.003*k,pz+.004*k)
     }
     pos.clearUpdateRanges()
     pos.addUpdateRange(0,3*loose.length)
     if(ties.length){
       for(let i=0;i<ties.length;i++){
         const [v,d,px,py,pz]=ties[i]
         const k=v*v*sin(5*t+d-4*v)
         pos.setXYZ(start+i,px+.012*k,py+.008*k,pz+.021*k)
       }
       pos.addUpdateRange(3*start,3*ties.length)
     }
     pos.needsUpdate=true
   })
 }
 child(false,1.15,.7,1,.245)
 child(true,2.58,1.46,.915,.325)
 return {hand,update(t){for(const move of wind)move(t)}}
}
