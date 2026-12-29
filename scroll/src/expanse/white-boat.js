// 鲁迅《社戏》· 八下第 4–6 页。白篷航船、两支橹各两人、近台的乌篷船群。
// 尺度、衣着、船式和摇橹节奏为演绎。局部 +Z 船头，水线 y=0，行程由外层掌管。
window.ShanOperaBoat=function(T,root,white=true,seed=108){
 const {abs,min,max,sin,cos,sqrt,hypot,PI}=Math,tau=2*PI,sides=[-1,1]
 const empty=!white&&seed?.empty
 const {group,batch,mix,tween,any,rand,paint}=ShanBrush(T,root,(seed?.seed??seed)||108)
 const V=(...p)=>new T.Vector3(...p),points=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const timber=0x845234,oak=0xad7748,pine=0xc29961,rope=0xdcaf70,tar=0x392a26,
       hair=0x272026,shoe=0x342929,flax=0xe4cca2,hem=0x322e31
 const dyes=[0x346071,0x9b6746,0x495578,0x578273,0xb8a47e,0x546979,0x745565]
 const skin=()=>any([0xce8754,0xe1a16f,0xd59766,0xe2b181])
 let dye=Math.floor(rand(0,dyes.length))
 function shirt(){
   dye=(dye+2)%dyes.length
   return dyes[dye]
 }
 const f=batch(),L=white?4.2:rand(3.06,3.62),W=white?1.156:rand(.86,1.005)
 const deck=z=>.24+(z<0?.061:.242)*(z/L)**6
 const beam=u=>W*(1-.11*u*u-(u<0?.34:.706)*u**4)
 const contour=(u,s,v,inset=0)=>{
   const z=u*L
   return [s*(beam(u)*(.564+.436*sin(v*1.62))-inset),mix(-.33+.149*u*u,deck(z)+.19,v),z]
 }
 function hull(){
   const n=white?32:14
   const boards=white?[tar,0x67402d,0x815139,0x9b6741,0x78452e,oak]:[tar,0x593c2f,0x765039]
   for(const s of sides){
     for(let i=0;i<boards.length;i++)
       f.cloth(n,1,(u,v)=>contour(2*u-1,s,(i+v)/boards.length),boards[i],(u,v)=>.86+.14*v)
     f.cloth(n,1,(u,v)=>contour(2*u-1,s,1,v*.096),white?oak:timber)
     f.cloth(n,1,(u,v)=>contour(2*u-1,s,.68+.32*v,.084),timber)
     if(white){
       for(const [v,r,c] of [[.663,.027,tar],[.709,.013,rope],[.887,.018,0x88422e],[1,.041,tar]])
         f.cord(points(n,u=>contour(2*u-1,s,v)),r,c,r,5)
     }else f.cloth(n,1,(u,v)=>contour(2*u-1,s,.9+.057*v,-.004),0x97704f)
     f.cloth(2,4,(u,v)=>contour(s,2*u-1,v),timber)
     if(white)f.branch(contour(s,1,1),contour(s,-1,1),.044,tar)
   }
   f.cloth(n,1,(u,v)=>contour(2*u-1,2*v-1,0),tar)
   const floor=(u,v)=>[v*(beam(u)-.066),deck(u*L),u*L]
   for(let i=0;i<n;i++){
     const a=2*i/n-1,b=2*(i+1)/n-1
     f.plane(floor(a,-1),floor(a,1),floor(b,1),floor(b,-1),any([timber,0x966642,0x996844]))
     if(white){
       f.branch(floor(a,-1),floor(a,1),.006,tar,.006,4)
       if(i%4===0)for(const s of sides)
         f.branch(floor(a,s*.964),contour(a,s,1,.072),.034,oak,.031,5)
     }
   }
   if(!white)return
   // Two long poles lying against the gunwales, a coil of line on the foredeck.
   for(const s of sides){
     f.branch([s*.893,.382,-2.52],[s*.893,.396,2.57],.03,pine,.02,7)
     for(const z of [-1.53,.93])f.branch([s*.881,.42,z],[s*1.137,.42,z],.032,rope)
   }
   for(const z of [3.48,-3.72]){
     const h=deck(z)
     f.box(0,h+.07,z,beam(z/L)*1.94,.14,.164,tar)
     f.box(0,h+.148,z,beam(z/L)*1.91,.023,.143,oak)
   }
   const winding=points(67,u=>{
     const r=.12+.127*u,a=8*PI*u,z=3.084+.72*r*sin(a)
     return [-.225+r*cos(a),deck(z)+.024+.012*sin(3*a),z]
   })
   f.cord(winding,.014,rope,.014,5)
   f.cord([winding[0],[-.23,.306,3.36],[-.07,.488,3.48],[-.03,.49,3.54],[.16,.413,3.811]],.014,rope)
 }
 function canopy(){
   const b=white?batch():f,start=white?-1.72:-.73*L,end=white?.968:rand(.13,.29)*L
   const sections=white?4:3,width=W*.858,height=white?1.38:rand(1.03,1.27)
   const arch=(z,u,dr=0)=>{
     const a=(u-.5)*PI
     return [(width+dr)*sin(a),.546+(height+dr)*cos(a),z]
   }
   const n=white?26:10
   for(let i=0;i<sections;i++){
     const a=mix(start,end,i/sections),c=mix(start,end,(i+1)/sections)
     const shade=white?1:rand(.74,1.03)
     b.cloth(n,white?8:2,(u,v)=>arch(mix(a,c,v),u,-.025*sin(PI*v)),
       white?0xeee2c7:0x303137,(u,v,j,k)=>shade*(.858+.109*sin(PI*u)+.045*cos(j*2.27)-.047*(k%2)))
     for(const s of sides)b.plane([s*width,.41,a],[s*width,.41,c],[s*width,.546,c],[s*width,.546,a],white?flax:hem)
     if(white)for(const q of [.23,.53,.79])
       b.cloth(n,1,(u,v)=>arch(mix(a,c,q)+.012*v,u,-.022*sin(PI*q)+.004),0xd0bd9a)
   }
   for(let j=0;j<=sections;j++){
     const z=mix(start,end,j/sections)
     b.cloth(n,white?3:1,(u,v)=>arch(z+(v-.5)*.072,u,.015+.014*sin(PI*v)),white?0x94653e:0x604532)
     if(!white)continue
     b.cord(points(n,u=>arch(z,u,.026)),.012,pine,.012,5)
     b.cord(points(n,u=>arch(z,u,-.029)),.028,timber,.028,5)
     for(const s of sides){
       b.box(s*width,.478,z,.051,.21,.058,timber)
       for(let i=0;i<3;i++)b.branch([s*(width-.052),.505+i*.027,z],[s*(width+.055),.505+i*.027,z],.014,rope)
     }
   }
   if(!white)return
   for(const s of sides)b.box(s*width,.441,(start+end)*.5,.089,.083,end-start+.14,tar)
   for(const z of [start,end]){
     b.cloth(n,1,(u,v)=>arch(z+(z<0?-.038:.038),u,.017-.083*v),timber)
     b.branch([-.774,1.426,z],[.774,1.426,z],.048,oak,.048,9)
     for(const s of sides)b.branch([s*.323,1.426,z],[s*.374,1.426,z],.054,rope,.054,8)
   }
   // The pale canvas catches a little of the night sky, also at the sides.
   const linen=paint.clone()
   linen.emissive.setHex(0x24242b)
   b.finish('白篷与竹骨',root,linen)
 }
 // Figures share a local +Z gaze. Cloth hangs below the hip and narrows
 // at the bound waist. The crown and fringe follow each tilted face.
 function figure(b,x,y,z,k,color,skinTone,look){
   const p=(u,h,d)=>[x+u*k,y+h*k,z+d*k]
   const belt=any([0x52372e,0x704332,0x3b4344])
   const layers=stations=>stations.map(([h,r,d,t=0])=>[...p(0,h,t),k*r,k*d])
   b.rings(layers([[-.066,.171,.116],[.107,.138,.106],[.312,.165,.108,.034],
     [.403,.176,.092,.044],[.451,.065,.07,.046]]),color,white?10:6)
   b.rings(layers([[.044,.154,.115],[.091,.149,.115]]),belt,white?10:5)
   b.branch(p(0,.424,.042),p(0,.534,.065),.061*k,skinTone,.064*k,white?8:5)
   if(white){
     b.rings(layers([[.424,.099,.084,.044],[.462,.071,.069,.048]]),flax,9)
     b.cord([p(-.045,.44,.12),p(.033,.371,.155),p(.115,.332,.109),p(.133,.102,.04)],.008*k,hem,.007*k,4)
     for(let i=0;i<3;i++)b.branch(p(.038,.361-i*.078,.147-.013*i),p(.096,.361-i*.078,.127-.013*i),.008*k,flax,.008*k,4)
   }
   const lift=rand(.035,.222),fringe=rand(.267,.566),part=rand(-3,3)
   const face=(u,v,w)=>{
     const d=w*cos(lift)-v*sin(lift)
     return p(u*cos(look)+d*sin(look),.594+v*cos(lift)+w*sin(lift),.087+d*cos(look)-u*sin(look))
   }
   b.oval(...face(0,0,0),.118*k,.143*k,.124*k,skinTone,white?10:6)
   b.cloth(white?12:7,white?6:3,(u,v)=>{
     const a=tau*u,r=v*(1.657-fringe*cos(a)+.143*sin(a*3+part))
     return face(.128*sin(a)*sin(r),.156*cos(r)+.013,.137*cos(a)*sin(r)-.008)
   },hair)
   if(!white)return
   for(const s of sides){
     b.oval(...face(s*.115,-.014,-.007),.024*k,.038*k,.018*k,skinTone,6)
     b.oval(...face(s*.046,-.008,.116),.014*k,.009*k,.008*k,hair,5)
     b.branch(face(s*.021,.021,.12),face(s*.072,.024,.105),.007*k,hair,.005*k,5)
   }
   b.oval(...face(0,-.034,.12),.017*k,.022*k,.021*k,skinTone,6)
   b.branch(face(-.021,-.073,.107),face(.021,-.073,.107),.005*k,0x86422f,.005*k,5)
 }
 function bench(z,places){
   const level=deck(z)+.185
   f.box(0,level-.04,z,2*beam(z/L)-.154,.08,.266,timber)
   for(const x of places){
     const k=rand(.817,1.025),y=level+.069*k,p=(u,h,d)=>[x+u*k,y+h*k,z+d*k]
     const jacket=shirt(),skinTone=skin(),pants=any([0x3c444f,0x494148,0x433931])
     figure(f,x,y,z,k,jacket,skinTone,-.36*x+rand(-.17,.17))
     for(const s of sides){
       const h=(u,v,d)=>p(s*u,v,d),knee=h(.127,.061,.268)
       const reach=rand(.32,.438)*k
       const heel=[x+k*s*.147,deck(z+reach)+.065,z+reach]
       // Some rest a chin in one hand. The rest hold a knee or lean on the bench.
       const chin=s*x>0&&(x>0&&z>2||x<0&&z>1&&z<2)
       const brace=!chin&&s*x>0&&abs(x)>.45
       const elbow=chin?h(.155,.161,.247):brace?h(.239,.213,.005):h(.194,.183,.195)
       const hand=chin?h(.077,.453,.152):brace?h(.257,-.021,.084):h(.105,.155,.328)
       const bar=(a,b,r,c,t)=>f.branch(a,b,r*k,c,t*k,white?7:5)
       bar(h(.087,0,0),knee,.103,pants,.079)
       bar(knee,heel,.081,pants,.054)
       f.oval(heel[0],heel[1]-.013,heel[2]+.06*k,.062*k,.055,.109*k,shoe,white?8:5)
       bar(h(.137,.376,.037),elbow,.081,jacket,.071)
       bar(elbow,hand,.056,skinTone,.039)
       if(white){
         f.oval(...knee,.086*k,.079*k,.087*k,pants,7)
         f.oval(...elbow,.074*k,.074*k,.073*k,jacket,6)
         f.oval(...hand,.048*k,.045*k,.059*k,skinTone,6)
         bar(tween(elbow,hand,.02),tween(elbow,hand,.133),.068,flax,.066)
       }
     }
   }
 }
 hull()
 canopy()
 if(!white){
   if(!empty){
     bench(L*.397,[-W*.42,W*.42])
     bench(L*.664,rand()<.44?[0]:[-W*.33,W*.33])
   }
   f.finish(empty?'空船':'乌篷下的看客')
   return {update(){}}
 }
 bench(-.684,[-.56,0,.56])
 bench(.53,[-.37,.37])
 bench(1.504,[-.583,.567])
 bench(2.323,[-.555,.569])
 // A short, bent handle lies above the pivot. The wider blade feathers
 // about its own sloping shaft as it sweeps first one way, then the other.
 const sweeps=[],crew=[],pinZ=-3.738,pinY=1.026
 const grip=d=>[0,d*.173,d],bladeAxis=V(0,-.612,-1).normalize()
 for(const s of sides){
   const pivot=group(root,s<0?'左橹':'右橹',s*.726,pinY,pinZ)
   const handle=batch(),blade=batch()
   f.branch([s*.726,deck(pinZ),pinZ],pivot.position.toArray(),.074,timber,.062,9)
   for(const y of [.52,.562,.875,.913,.951])f.branch([s*.726,y,pinZ],[s*.726,y+.032,pinZ],.077,rope,.077,8)
   handle.branch(grip(0),grip(1.82),.055,oak,.033,10)
   handle.oval(...grip(1.816),.037,.038,.04,timber,7)
   handle.oval(0,0,0,.075,.077,.079,tar,8)
   blade.branch([0,0,0],[0,-1.03,-1.683],.051,timber,.063,9)
   blade.cloth(10,10,(u,v)=>{
     const d=1.375+1.096*v,w=.052+.119*sin(v*PI*.84),h=.032*cos(u*tau)
     return [w*sin(u*tau),-.612*d+h,-d-.612*h]
   },timber,(u,v)=>.93+.106*cos(3*tau*u)-.19*v)
   const leaf=blade.finish('橹叶',pivot)
   sweeps.push({s,pivot,leaf})
   for(const d of [.54,1.399]){
     const k=d<1?.98:1.019,torso=batch()
     const jacket=shirt(),tone=skin(),pants=any([0x433a3e,0x363744,0x354749])
     figure(torso,0,0,0,k,jacket,tone,-s*rand(.3,.51))
     const trunk=torso.finish('扶橹的伙伴')
     const limbs=[]
     for(const q of sides){
       const hand=grip(d-s*q*.154)
       handle.oval(...hand,.055,.053,.067,tone,8)
       handle.oval(-s*.032,hand[1]+.03,hand[2]+s*q*.023,.038,.023,.047,tone,6)
       const z=pinZ+d-s*q*.222,x=s*(.336+q*.096),y=deck(z)
       const ankle=V(x,y+.079,z)
       f.oval(x+.046*s,y+.046,z,.112,.047,.059,shoe,8)
       f.oval(x+.046*s,y+.018,z,.115,.019,.061,0xb38960,7)
       limbs.push({q,hand:V(...hand),ankle})
     }
     crew.push({s,d,k,jacket,tone,pants,pivot,trunk,limbs})
   }
   handle.finish('橹柄与握橹的手',pivot)
 }
 f.finish('白篷航船 · 舱板与同伴')
 // All sixteen bending limbs share one dynamic surface. Each ring is
 // measured along one of the two bones. Solve a knee from the planted
 // ankle or an elbow from the moving grip, never from an independent loop.
 const rig=batch(),segments=8,stride=segments+1
 const sleeve=[[0,.085],[.28,.093],[.78,.079],[.85,.087],[.935,.088],[1,.061],[1.1,.057],[1.56,.047],[2,.038]]
 const leg=[[0,.093],[.22,.098],[.84,.079],[1,.081],[1.23,.083],[1.62,.072],[1.68,.081],[1.76,.076],[1.81,.055],[2,.046]]
 let offset=0
 function band(rows,pigments){
   const first=offset
   rig.cloth(segments,rows.length-1,()=>[0,0,0],(u,v,i,j)=>pigments[j])
   offset+=stride*rows.length
   return first
 }
 for(const {limbs,jacket:j,pants:p,tone:c} of crew)for(const l of limbs){
   l.arm=band(sleeve,[j,j,j,flax,flax,c,c,c,c])
   l.leg=band(leg,[p,p,p,p,p,p,hem,hem,c,c])
 }
 const cloth=rig.finish('摇橹 · 臂与腿').geometry
 const attr=cloth.attributes.position.setUsage(T.DynamicDrawUsage)
 cloth.attributes.normal.setUsage(T.DynamicDrawUsage)
 cloth.boundingSphere=new T.Sphere(V(0,1,-2.76),1.98)
 const u=V(),mid=V(),joint=V(),a=V(),c=V(),p=V()
 const ring=points(segments,w=>[sin(tau*w),cos(tau*w)])
 function flex(start,rows,A,B,L,R,dx,dy,dz){
   u.subVectors(B,A)
   const distance=u.length(),advance=(distance*distance+L*L-R*R)/(2*distance)
   u.multiplyScalar(1/distance)
   mid.copy(A).addScaledVector(u,advance)
   joint.set(dx,dy,dz)
   joint.addScaledVector(u,-u.dot(joint)).setLength(sqrt(max(0,L*L-advance*advance))).add(mid)
   for(let j=0;j<rows.length;j++){
     const [v,r]=rows[j]
     if(v<1)p.lerpVectors(A,joint,v)
     else p.lerpVectors(joint,B,v-1)
     if(v===1)u.subVectors(B,A)
     else if(v<1)u.subVectors(joint,A)
     else u.subVectors(B,joint)
     u.normalize()
     const l=hypot(u.x,u.y)||1,X=u.y/l,Y=-u.x/l
     for(let i=0;i<stride;i++){
       const [sn,cs]=ring[i],t=sn*r,h=cs*r
       attr.setXYZ(start+j*stride+i,p.x+X*h-u.z*Y*t,p.y+Y*h+u.z*X*t,p.z-l*t)
     }
   }
 }
 let resting=false
 function update(t,speed=0,near=true){
   const move=max(0,min(1,speed))
   if(!near&&!move&&resting)return
   resting=!near&&!move
   for(const {s,pivot,leaf} of sweeps){
     const phase=3.12*t+s*.176
     pivot.rotation.set(.019*move*cos(2*phase),s*(.03+.183*move*sin(phase)),0,'YXZ')
     leaf.quaternion.setFromAxisAngle(bladeAxis,s*(.62*move*cos(phase)+.27*(1-move)))
   }
   for(const {s,k,d,pivot,trunk,limbs} of crew){
     const lean=move*sin(3.12*t+s*.176-.29),reach=d*.083*lean
     const settle=.019*move*(1+cos(6.24*t+s*.352))
     trunk.position.set(s*(.335+reach),.962-settle,pinZ+d)
     trunk.rotation.set(.165+.098*lean+(near?.012*sin(1.41*t+d):0),s*(1.136+.396*move),-.044*lean,'YXZ')
     for(const l of limbs){
       const local=(x,y,z)=>a.set(k*x,k*y,k*z).applyQuaternion(trunk.quaternion).add(trunk.position)
       local(.14*l.q,.374,.041)
       c.copy(l.hand).applyQuaternion(pivot.quaternion).add(pivot.position)
       flex(l.arm,sleeve,a,c,.291*k,.298*k,0,-1,-s*l.q*.61)
       local(.093*l.q,0,0)
       flex(l.leg,leg,a,l.ankle,.366*k,.346*k,s,-.09,-s*l.q*.4)
     }
   }
   attr.needsUpdate=true
   cloth.computeVertexNormals()
 }
 update(0)
 return {update}
}
