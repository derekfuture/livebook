// 东汉牛耕画像石拓片（统编历史七上 74 页）取双牛并行关系。
// 体形、毛色、轭高及动作均为拟作。现代牛步态参考 PMID 25626619、PMC4598709。
// One skin for the pair. The caller translates the team by distance along +X.
window.ShanDraftOxen=(()=>{
 'use strict'
 const {abs,sin,cos,sqrt,atan2,hypot,PI,max,min,floor}=Math,tau=2*PI
 const stride=1.50
 function make(T,parent){
   const group=new T.Group(),V=(x,y,z)=>new T.Vector3(x,y,z)
   group.name='并肩牵行 · 两头黄牛'
   parent.add(group)
   const bones=[],xyz=[],rgb=[],indices=[],weights=[],ids=[],tint=new T.Color()
   const motion=[],sides=[-1,1]
   function joint(name,base){
     const b=new T.Bone()
     b.name=name;b.userData.index=bones.length;bones.push(b)
     if(base)base.add(b)
     return b
   }
   function pivot(b,x,y,z){
     const p=V(x,y,z)
     return (a,d,r)=>{
       b.rotation.set(a,d,r)
       b.position.copy(p).applyQuaternion(b.quaternion).negate().add(p)
     }
   }
   // Section ellipses along +X (body), -Y (legs), or a parallel-transported
   // frame (ears, horns, tail). The weights blend across the joints.
   function loft(points,n,ink,base,axis){
     let u,v
     if(axis==='body'){u=V(0,1,0);v=V(0,0,1)}
     if(axis==='down'){u=V(1,0,0);v=V(0,0,1)}
     for(let i=0;i<points.length;i++){
       const [x,y,z,h,w=h,col=ink,a=base,b=a,t=0]=points[i]
       if(!axis){
         const l=points[max(0,i-1)],r=points[min(i+1,points.length-1)]
         const d=V(r[0]-l[0],r[1]-l[1],r[2]-l[2]).normalize()
         if(!u)u=abs(d.y)<.93?V(0,1,0):V(1,0,0)
         v=d.clone().cross(u).normalize()
         u=v.clone().cross(d).normalize()
       }
       const first=xyz.length/3
       tint.set(col)
       for(let j=0;j<n;j++){
         const c=cos(tau*j/n),s=sin(tau*j/n),dy=u.y*c+v.y*s
         xyz.push(x+h*c*u.x+w*s*v.x,y+h*c*u.y+w*s*v.y,z+h*c*u.z+w*s*v.z)
         const k=.97+.17*dy+.03*sin(3.8*j+i)
         rgb.push(tint.r*k,tint.g*k,tint.b*k)
         ids.push(a.userData.index,b.userData.index,0,0)
         weights.push(1-t,t,0,0)
         if(i){
           const p=first+j,q=first+(j+1)%n
           indices.push(p-n,q-n,p,p,q-n,q)
         }
       }
     }
   }
   function oval(b,x,y,z,l,h,w,color,n=8){
     const rows=[]
     for(let j=0;j<=6;j++){
       const a=j*PI/6
       rows.push([x-l*cos(a),y,z,h*sin(a),w*sin(a)])
     }
     loft(rows,n,color,b,'body')
   }
   function ox(side){
     const pale=side<0,phase=pale?.105:.334,offset=pale?1.8:4.1
     const coat=pale?0xab6841:0x895137,flank=pale?0xc37c4b:0xa55d35
     const neck=pale?0x945333:0x713c2a,face=pale?0xac6236:0x854428
     const shade=pale?0x75402c:0x582e21,sock=pale?0x74432f:0x573526
     const nose=0x422b26,dark=0x302322,jet=0x160f11,horn=0xdfc290
     const root=joint(pale?'浅褐牛':'栗褐牛'),hip=joint('臀',root),ribs=joint('胸腹',root)
     const shoulder=joint('肩',root),head=joint('垂首',root)
     root.position.z=side*.72
     const look=pivot(head,.33,.98,0)
     const width=pale?.97:1.02
     loft([
       [-1.565,1.064,0,0,0,shade,hip],
       [-1.537,1.016,0,.173,.176,neck,hip],
       [-1.452,.994,0,.307,.286,coat,hip],
       [-1.299,.998,0,.359,.343*width,coat,hip],
       [-1.146,.965,0,.365,.334*width,coat,hip,ribs,.25],
       [-.961,.932,0,.374,.348*width,flank,hip,ribs,.73],
       [-.757,.913,0,.404,.375*width,flank,ribs],
       [-.554,.920,0,.413,.366*width,coat,ribs,shoulder,.3],
       [-.388,.958,0,.401,.334*width,coat,ribs,shoulder,.75],
       [-.24,.984,0,.393,.309,neck,shoulder],
       [-.144,.997,0,.343,.271,neck,shoulder,root,.57],
       // These three rings are fixed in the yoke frame, including their
       // uppermost vertices at (0,1.28,±.72). The rib cage breathes behind.
       [-.056,.988,0,.292,.238,neck,root],
       [0,.992,0,.288,.225,neck,root],
       [.056,.995,0,.285,.219,neck,root],
       [.155,.978,0,.252,.204,neck,root,head,.23],
       [.286,.944,0,.217,.181,neck,root,head,.56],
       [.436,.941,0,.166,.152,face,head],
       [.49,.934,0,.093,.108,face,head]
     ],16,coat,root,'body')
     // Narrow dewlap below the throat, separate from the broad chest.
     loft([[-.31,.706,0,.113,.098,shade,shoulder],[-.16,.648,0,.145,.076,shade,shoulder],
       [.002,.626,0,.14,.048,neck,root],[.153,.674,0,.117,.043,shade,root,head,.2],
       [.317,.760,0,.088,.034,neck,head],[.43,.849,0,.044,.018,neck,head]],9,shade,root,'body')
     loft([[.325,1.01,0,.064,.111],[.405,.999,0,.181,.171],
       [.515,.954,0,.219,.193],[.621,.887,0,.187,.169],
       [.704,.801,0,.147,.139],[.792,.708,0,.112,.123,pale?0xd3a275:0xb97a4d],
       [.831,.669,0,.106,.128,pale?0xd5aa7c:0xc48450],[.875,.627,0,.048,.077]],
       14,face,head)
     oval(head,.742,.655,0,.144,.089,.123,shade,10)
     oval(head,.832,.608,0,.112,.062,.12,nose,10)
     oval(head,.853,.656,0,.103,.083,.139,nose,12)
     loft([[.842,.596,-.118,.007],[.919,.594,-.074,.009],[.943,.591,0,.009],
       [.919,.594,.074,.009],[.842,.596,.118,.007]],5,jet,head)
     const ears=[]
     for(const s of sides){
       const tip=pale?.439:.467
       loft([[.464,1.088,s*.115,.066],[.466,1.13,s*.207,.063,.063,0xb08a61],
         [.474,1.14,s*.291,.050],[.509,1.152,s*.365,.039],
         [.582,1.184,s*.421,.026,.026,0xc9a370],[.624,1.238,s*tip,.016,.016,0x6c4e39],
         [.645,pale?1.338:1.306,s*(tip-.009),.001,.001,dark]],9,horn,head)
       const ear=joint('耳',head)
       ears.push([s,pivot(ear,.415,1.004,s*.128)])
       loft([[.446,1.026,s*.111,.036,.044],[.384,1.003,s*.223,.047,.049],
         [.346,1.012,s*.304,.065,.044],[.319,1.042,s*.377,.04,.024],
         [.305,1.073,s*.424,0]],9,neck,ear)
       loft([[.425,1.018,s*.221,.016,.012],[.385,1.018,s*.298,.038,.013],
         [.337,1.043,s*.378,.006,.004]],6,pale?0xb1744c:0x9a5c43,ear)
       oval(head,.639,.979,s*.151,.056,.034,.038,shade)
       oval(head,.657,.960,s*.165,.036,.027,.023,dark)
       oval(head,.667,.961,s*.18,.024,.02,.014,jet)
       oval(head,.676,.970,s*.191,.006,.006,.005,0xffedd1,5)
       oval(head,.926,.676,s*.083,.022,.019,.024,jet,7)
     }
     const tail=joint('尾根',hip),tuft=joint('尾梢',tail)
     const sweep=pivot(tail,-1.483,1.219,0),flick=pivot(tuft,-1.699,.76,0)
     loft([[-1.454,1.222,0,.043],[-1.562,1.173,0,.036],[-1.626,1.077,0,.029],
       [-1.699,.755,0,.021,.021,shade,tail,tuft,.4],[-1.719,.538,0,.018,.018,nose,tuft],
       [-1.741,.441,0,.046,.039,dark,tuft],[-1.763,.346,0,.049,.041,dark,tuft],
       [-1.79,.238,0,0,0,jet,tuft]],8,neck,tail)
     const legs=[]
     function leg(front,s){
       const label=(s>0?'右':'左')+(front?'前':'后')
       const upper=joint(label+'肢',root),elbow=joint(label+(front?'肘':'膝'),root)
       const knee=joint(label+(front?'腕':'跗'),root)
       const fetlock=joint(label+'球节',root),hoof=joint(label+'蹄',root)
       const fill=front?neck:coat,pad=front?.166:.207
       loft([
         [-.042,.167,-s*.069,.054,.051,fill,upper],
         [-.038,.084,-s*.029,pad*.84,.110,fill,upper],
         [-.036,.012,-s*.006,pad,.144,fill,upper,elbow,.34],
         [-.04,0,0,pad*.95,.149,fill,upper,elbow,.70],
         [-.022,0,0,pad*.81,.117,fill,elbow],
         [-.009,0,0,.106,.097,coat,elbow,knee,.29],
         [0,0,0,.072,.071,sock,elbow,knee,.75],
         [front?.01:-.018,.004,0,.075,.071,sock,knee],
         [0,0,0,.057,.057,sock,knee,fetlock,.28],
         [0,0,0,.045,.049,sock,knee,fetlock,.74],
         [-.006,.003,0,.058,.054,shade,fetlock],
         [0,0,0,.051,.054,sock,fetlock,hoof,.34],
         [0,.066,0,.06,.059,shade,hoof]
       ],10,fill,upper,'down')
       for(const half of sides){
         const z=half*.032
         loft([[-.009,.09,z,.051,.026,sock],[-.006,.072,z,.063,.031,dark],
           [.011,.017,z,.081,.031,0x372724],[.012,0,z,.08,.030,jet],[.012,0,z,0]],8,dark,hoof,'down')
       }
       // Right hind, right fore, left hind, left fore. During stance the
       // hoof's local x loses exactly the distance that the parent gains.
       const stance=front?.67:.64,delay=(s<0?.5:0)+(front?.25:0)
       const origin=front?-.17:-1.28,Z=(front?.199:.211)*s
       const A=front?.303:.375,B=front?.365:.409,C=front?.275:.303
       legs.push((cycle,walking,sway)=>{
         const f=cycle-delay-floor(cycle-delay),u=max(0,(f-stance)/(1-stance))
         const reach=stride*(stance/2-f+u*u*(3-2*u)),lift=sin(PI*u)**2*walking
         const x=origin+reach+(front?.027:-.032),y=(front?.122:.113)*lift
         const angle=-.42*lift*cos(PI*u)
         const xa=x-.035*cos(angle)-.145*sin(angle),ya=y-.035*sin(angle)+.145*cos(angle)
         const X=origin+reach*(front?.23:.085)
         const Y=(front?.958:1.066)-.016*cos(2*tau*f-.5)+s*.006*sway
         // Aim the cannon first, then solve the upper two segments. Elbow
         // and stifle bend in opposite directions. Each length is constant.
         const a=.85*atan2(xa-X,Y-ya)+(front?-.035-.78*lift:.155+.37*lift)
         const xk=xa-C*sin(a),yk=ya+C*cos(a)
         const dx=xk-X,dy=yk-Y,d=hypot(dx,dy)
         const l=(d*d+A*A-B*B)/(2*d),r=(front?-1:1)*sqrt(max(0,A*A-l*l))
         const z=Z+.016*sway
         upper.position.set(X,Y,z)
         elbow.position.set(X+(dx*l-dy*r)/d,Y+(dy*l+dx*r)/d,z)
         knee.position.set(xk,yk,Z+.007*sway)
         knee.rotation.z=.5*(a+atan2(xk-elbow.position.x,elbow.position.y-yk))
         fetlock.position.set(xa,ya,Z)
         fetlock.rotation.z=.5*(a+angle+.237)
         hoof.position.set(x,y,Z);hoof.rotation.z=angle
       })
     }
     for(const s of sides){leg(true,s);leg(false,s)}
     motion.push((distance,time,walking)=>{
       const cycle=distance/stride+phase,u=tau*cycle,t=time+offset
       const sway=sin(u-.43),breath=sin(2.64*t)
       hip.position.set(.006*cos(u),-.016*cos(2*u-.5),.022*sway)
       shoulder.position.set(.004*sin(2*u),.013*cos(2*u-.5),-.012*sway)
       ribs.position.set(0,.004*breath,.006*sway)
       ribs.scale.z=1+.015*breath
       look(.017*sin(t*1.83),.023*sin(u)+.014*sin(t*.94),-.016+.027*cos(2*u-.64)+.010*breath)
       for(const [s,move] of ears){
         const twitch=max(0,sin(t*2.82+s*1.65))**12
         move(-s*(.064*sin(t*4+s)+.27*twitch),s*.11*twitch,0)
       }
       const whip=max(0,sin(t*1.4))**4
       sweep(.11*sin(u)+.24*sin(t*3.1)*whip,0,.027*sin(t*2.1))
       flick(.21*sin(t*2.1)+.47*whip*sin(t*3.1-.75),0,.067*sin(t*2.7))
       for(const step of legs)step(cycle,walking,sway)
     })
     return root
   }
   const pair=sides.map(ox)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
   g.setIndex(indices);g.computeVertexNormals()
   const mesh=new T.SkinnedMesh(g,new T.MeshLambertMaterial({vertexColors:true}))
   mesh.name='双牛';mesh.add(...pair)
   mesh.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
   mesh.boundingSphere=new T.Sphere(V(-.44,.68,0),2.10)
   mesh.castShadow=mesh.receiveShadow=true
   group.add(mesh)
   let lastDistance,lastTime,walking=0
   function show(distance=0,time=0){
     if(time===lastTime&&distance===lastDistance)return
     if(lastTime!=null){
       const dt=min(.25,max(0,time-lastTime))
       const speed=dt?abs(distance-lastDistance)/dt:0
       const target=min(1,speed/.23)
       // At a stop the last swinging hoof settles in at most .25 s,
       // independent of frame rate. Keep its longitudinal position.
       walking=dt?walking+max(-4*dt,min(8*dt,target-walking)):distance===lastDistance?walking:1
     }else walking=distance?1:0
     for(const pose of motion)pose(distance,time,walking)
     lastTime=time;lastDistance=distance
   }
   show()
   return {group,show}
 }
 return {make}
})()
