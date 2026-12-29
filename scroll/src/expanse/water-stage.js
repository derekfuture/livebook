// 鲁迅《社戏》里从船上看见的无名戏台。长髯、四旗、长枪及台上的
// 红绿身影取自原文，身段为演绎，不指定剧目和剧种。
// 面阔一间、进深两间、六柱、歇山、屏风两旁开门借鉴绍兴东安水台。场地、朝向、
// 尺度、装饰及灯列按画卷的临水视角重排，不指认小说原址。
// https://zjsx.wenming.cn/whsx/202410/t20241022_8699172.html
window.ShanWaterStage=function(T,root){
 'use strict'
 const {batch,rand,light}=ShanBrush(T,root,71163)
 const {PI,min,max,abs,cos,sin,sqrt,exp}=Math,tau=PI*2,sides=[-1,1]
 const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 const V=(...p)=>new T.Vector3(...p)
 const ink=0x24252c,oak=0x542e26,lac=0x883821,red=0xab402b,brass=0xc28a45
 const indigo=0x24414a,stone=0x918779,umber=0x361e1c
 const cold=batch(),wood=batch(),fire=batch(),bloom=batch()
 const back=-5.1,centre=back/2,screen=-3.39

 // Stone footings leave strips of water visible through the lower frame.
 for(const s of sides){
   const x=s*3.09
   for(const z of [-.41,screen,-4.74]){
     cold.box(x,.06,z,.67,.63,.72,0x686560)
     for(let j=0;j<4;j++){
       const w=.584-j*.021
       cold.box(x,.527+j*.29,z,w,.284,w*1.09,j%2?stone:0x837d71)
     }
     cold.box(x,1.476,z,.619,.19,.65,stone)
     wood.box(x,1.665,z,.401,.209,.56,oak)
     for(const d of sides)wood.branch([x,1.52,z],[x-d*.59,1.808,z],.077,oak,.064)
     wood.rings([[x,2,z,.18],[x,2.11,z,.18],[x,2.16,z,.125]],0x9d7354,8)
     wood.rings([[x,2.14,z,.133],[x,3.59,z,.12],[x,5.25,z,.115]],lac,12)
     for(const y of [2.18,4.67,4.85,5.1])wood.branch([x,y,z],[x,y+.045,z],.135,brass,.14,10)
     wood.box(x,5.125,z,.4,.29,.39,oak)
     wood.box(x,5.25,z,.59,.14,.56,lac)
     // Pierced corbel under the beam, picked out on its lower edge.
     const arch=t=>[x-s*(.078+.696*t),4.53+.53*sqrt(t),z]
     wood.cord(points(6,arch),.061,lac,.04)
     wood.cord(points(6,t=>{const [a,v]=arch(t);return [a,v-.025,z+.048]}),.018,brass)
     for(const t of [.16,.36,.57]){
       const a=arch(t)
       wood.branch(a,[a[0],5.13,z],.025,t<.3?brass:lac,.034)
     }
     if(s===1)wood.box(0,1.72,z,6.64,.163,.251,oak)
   }
   wood.box(x,1.818,centre,.271,.23,5.17,oak)
   wood.box(x,5.166,centre,.246,.235,5.14,oak)
   wood.box(x,5.309,centre,.38,.099,5.22,red)
   for(let j=0;j<10;j++){
     const z=screen-.14*j
     wood.box(x,3.54,z,.114,3.08,.135,j%3?oak:umber)
   }
   // Low rails end just short of the front posts. No rail across the stage.
   for(const y of [2.145,2.6])wood.box(x,y,-1.874,.084,.071,2.97,lac)
   for(let j=0;j<9;j++)wood.box(x,2.35,-.6-j*.322,.05,.475,.042,oak)
 }
 cold.box(0,1.891,centre,6.96,.158,-back-.15,ink)
 for(let j=0;j<24;j++){
   const z=back*j/24
   wood.cloth(18,1,(u,v)=>[7.04*(u-.5),2,z+v*(back/24+.006)],j%3?0xb66e3f:0xa96236,
     (u,v)=>.54+.51*exp(-8*(u-.5)**2-j*.056)+.046*v+rand(-.032,.035))
 }
 wood.box(0,1.84,-.077,7.135,.291,.172,lac)
 wood.box(0,1.971,-.061,7.184,.053,.158,brass)
 wood.box(0,1.713,-.082,7.204,.065,.19,oak)
 for(let j=-8;j<=8;j++)wood.box(j*.391,1.834,.022,.103,.103,.024,j%2?0x774027:brass,0,PI/4)

 // Dark backstage and two entrances with gathered red cloth.
 wood.box(0,3.574,-4.789,6.23,3.148,.111,0x211921)
 for(let j=-12;j<=12;j++)wood.box(j*.248,3.49,-4.86,.243,2.95,.071,oak)
 wood.box(0,3.581,screen,3.476,3.162,.135,oak)
 wood.cloth(24,13,(u,v)=>[(u-.5)*3.23,2.18+2.75*v,screen+.076],0xde9a58,
   (u,v)=>.39+.756*exp(-5*(u-.5)**2-6*(v-.595)**2))
 for(let j=-3;j<=3;j++)wood.box(.455*j,3.555,screen+.083,.016,2.74,.016,0xa56538)
 for(const s of sides){
   for(const x of [1.68,2.94]){
     wood.box(x*s,3.54,screen,.123,3.08,.17,lac)
     wood.box(x*s,3.54,screen+.096,.028,3.08,.018,brass)
   }
   for(const k of sides){
     wood.cloth(24,10,(u,v)=>{
       const width=.598-.391*sin(PI*(.354+.646*v))
       return [s*(2.311+k*(.571-u*width)),2.038+v*2.745-.062*sin(PI*u),screen+.047+.042*cos(tau*u*4.5)]
     },red,(u,v)=>.62+.34*cos(tau*u*4.5)+.07*v)
     wood.box(s*(2.311+k*.474),2.763,screen+.094,.227,.077,.10,brass)
   }
   wood.box(s*2.329,4.842,screen,1.35,.354,.22,oak)
   wood.box(s*2.329,4.69,screen,1.36,.053,.246,brass)
   wood.box(s*3.058,3.24,-4.01,.158,.121,1.69,lac)
 }
 for(const z of [-.409,screen,-4.74]){
   wood.box(0,5.135,z,6.77,.296,.239,lac)
   for(const y of [5.002,5.266])wood.box(0,y,z,6.875,.047,.278,brass)
 }
 // The ceiling rings recede above the boards.
 wood.box(0,5.39,-3.982,6.5,.105,2.098,oak)
 wood.box(0,5.39,-.566,6.5,.105,.835,oak)
 for(const s of sides)wood.box(s*2.151,5.39,-1.95,2.24,.105,2.052,oak)
 for(let j=0;j<6;j++){
   const r=1.498-.211*j
   wood.cloth(24,1,(u,v)=>{
     const a=tau*u+.129*j+.11*v
     return [(r-.218*v)*cos(a),5.336+.086*(j+v),-1.95+(r-.218*v)*sin(a)]
   },j%2?0x602c1f:0x8c522a,(u,v,i)=>.55+.43*v+.11*(i%2))
 }
 wood.oval(0,5.809,-1.95,.273,.076,.272,brass)
 for(let j=-6;j<=6;j++){
   const x=j*.451
   wood.box(x,5.154,-.286,.264,.134,.021,indigo)
   wood.box(x,5.154,-.262,.101,.101,.044,brass,0,PI/4)
 }
 // Single-eaved hip-and-gable roof. The ends break into two gables
 // above a short slope, sharing the turned corners with the long faces.
 const A=4.074,B=3.278,C=1.881,G=A-B+C
 const pitch=z=>5.538+1.584*(1-z/B)**1.55
 const pewter=0x7a8b90,slate=0x52616b,grey=0x384553
 for(const s of sides){
   for(const end of [false,true]){
     const P=(u,y,v)=>end?[s*v,y,centre+u]:[u,y,centre+s*v]
     const slope=(u,t)=>{
       const z=C+t*(B-C),x=G+t*(A-G),lift=t*t*abs(u)**5
       return P(u*((end?z:x)+.19*lift),pitch(z)+.492*lift,(end?x:z)+.19*lift)
     }
     const rim=u=>slope(2*u-1,1)
     const shade=(u,t,i)=>i%2?.642:1.07
     cold.cloth(end?66:84,4,(u,t)=>slope(2*u-1,t),slate,shade)
     if(!end){
       const main=(u,t)=>P((2*u-1)*G,pitch(C*t),C*t)
       cold.cloth(56,5,main,slate,shade)
       for(const k of sides){
         const edge=t=>main(k===1?1:0,t)
         const tie=t=>[k*G,pitch(C)-.031,centre+s*C*t]
         cold.cloth(5,1,(t,v)=>v?edge(t):tie(t),grey)
         cold.cord(points(5,edge),.079,pewter,.06,6)
       }
     }
     cold.cloth(24,1,(u,t)=>{const [x,y,z]=rim(u);return [x,y-.114*t,z]},grey)
     const soffit=(u,t)=>{
       const [x,y,z]=rim(u)
       return [x*(1-.331*t),(y-.119)*(1-t)+5.323*t,centre+(z-centre)*(1-.346*t)]
     }
     wood.cloth(24,1,soffit,oak)
     for(let j=0;j<24;j++){
       const u=(j+.5)/24
       wood.branch(soffit(u,.059),soffit(u,.997),.028,j%3?0x723327:0x8b462a,.036,5)
     }
     wood.cord(points(24,u=>{const [x,y,z]=rim(u);return [x,y-.125,z]}),.036,lac,.036,4)
     const hip=t=>slope(end?-s:s,t)
     cold.cord(points(5,hip),.094,pewter,.07)
     wood.cord(points(5,t=>{const p=hip(t);p[1]+=.066;return p}),.029,0x495870,.019,4)
     const p=hip(1)
     cold.cord([p,[p[0]*1.021,p[1]+.121,p[2]+(p[2]-centre)*.021],
       [p[0]*1.024,p[1]+.279,p[2]+(p[2]-centre)*.024]],.065,slate,.012)
   }
   cold.cord([[s*(G-.283),7.22,centre],[s*(G+.08),7.321,centre],
     [s*(G+.16),7.573,centre],[s*(G-.024),7.55,centre]],.121,pewter,.039,7)
 }
 cold.box(0,7.169,centre,2*G+.17,.218,.197,grey)
 cold.box(0,7.281,centre,2*G+.31,.066,.231,pewter)
 wood.box(0,7.315,centre,2*G+.312,.026,.238,0x4a5c71)
 cold.rings([[0,7.251,centre,.175],[0,7.333,centre,.142],[0,7.45,centre,.084],
   [0,7.539,centre,.121],[0,7.709,centre,.004]],0xa89c76,10)

 // Use the same baked lamp pools for the stage and the carved woodwork.
 // The ambient light of the scroll still reaches stone and roof.
 cold.finish('临河石脚与青瓦')
 const frame=wood.finish('台板、屏风与梁架',root,light)
 const {color,position,normal}=frame.geometry.attributes
 for(let i=0;i<color.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
   const pool=.58+.33*exp(-.52*(y-4.3)**2-.24*(z+.67)**2)
     +.16*exp(-.22*x*x-.6*(y-3)**2)
   const k=pool*(.93+.159*normal.getZ(i)+.13*normal.getY(i)-.042*normal.getX(i))
   color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k)
 }
 const fixtures=batch()
 function lamp(x,y,z,r,side){
   const top=y+r*1.27,base=y-r*1.27
   fixtures.branch([x,top,z],[x,5.344,z],.012,oak,.014,4)
   fixtures.branch([x,5.325,z],abs(x)>3?[Math.sign(x)*3.06,5.31,z]:[x,5.33,z-.452],.027,oak,.031,5)
   for(const h of [top,base]){
     fixtures.rings([[x,h-.032,z,r*.616],[x,h+.031,z,r*.638]],0x8c4a25,10)
   }
   const paper=(u,v)=>{
     const d=r*(.564+.436*sin(PI*v))
     return [x+d*cos(tau*u),base+v*(top-base),z+d*sin(tau*u)]
   }
   fire.cloth(16,8,paper,side?0xff9941:0xffdc8b,(u,v,i)=>(.47+.883*sin(PI*v))*(i%2?.78:1))
   for(let j=0;j<8;j++)fixtures.cord(points(5,t=>paper(j/8,t)),.005,0xb85e2c,.005,3)
   fixtures.branch([x,base,z],[x,base-.157,z],.012,red,.035,5)
   bloom.cloth(20,7,(u,v)=>[x+r*4.31*v*cos(tau*u),y+r*4.31*v*sin(tau*u),z+r*1.03],
     side?0xff6a24:0xffb553,(u,v)=>(1-v)**3)
 }
 for(let i=-4;i<=4;i++)lamp(i*.642,4.687+.096*(i/4)**2,-.006,i%2?.136:.158,false)
 for(const s of sides){
   lamp(s*3.462,4.463,-.247,.222,true)
   lamp(s*3.329,4.672,-2.678,.171,false)
 }
 fixtures.finish('灯笼骨架与流苏',root,light)
 fire.finish('台灯',root,light)
 const mist=light.clone()
 mist.transparent=true;mist.depthWrite=false;mist.blending=T.AdditiveBlending;mist.opacity=.353
 bloom.finish('灯晕',root,mist)

 // One skinned mesh per performer. The pieces share a bind origin and
 // a drawn-in rim light. The torso carries the sleeves, props and head.
 const up=V(0,1,0)
 function player(side){
   const elder=!side,shirt=elder?0xae2c22:side<0?0x1a8076:0x255479
   const trim=elder?0xf3be5e:0xe55332,skin=elder?0xf2b879:0xd3814b
   const bones=[],pos=[],rgb=[],ids=[],weights=[],faces=[],scrap=new T.Group()
   function part(parent,make){
     const bone=new T.Bone(),id=bones.push(bone)-1
     if(parent)parent.add(bone)
     if(!make)return bone
     const b=batch();make(b)
     const mesh=b.finish('',scrap,light),g=mesh.geometry
     const {position:p,color:c,normal:n}=g.attributes,offset=pos.length/3
     for(let j=0;j<p.count;j++){
       const shade=.821+.249*n.getZ(j)+.182*n.getY(j)+.085*n.getX(j)
       pos.push(p.getX(j),p.getY(j),p.getZ(j))
       rgb.push(c.getX(j)*shade,c.getY(j)*shade,c.getZ(j)*shade)
       ids.push(id,0,0,0);weights.push(1,0,0,0)
     }
     for(const i of g.index.array)faces.push(offset+i)
     scrap.remove(mesh);g.dispose()
     return bone
   }
   const hips=part(null)
   const body=part(hips,b=>{
     b.rings([[0,-.037,0,.168,.127],[0,.143,0,.143,.107],[0,.354,0,.211,.131],
       [0,.456,0,.219,.126],[0,.503,0,.145,.108],[0,.527,0,.067,.071]],elder?shirt:skin,12)
     b.branch([0,.461,0],[0,.613,0],.078,skin,.067,8)
     b.rings([[0,-.059,0,.192,.146],[0,.064,0,.176,.134]],elder?ink:trim,12)
     b.box(0,.011,.139,.142,.101,.039,brass)
     if(elder){
       b.oval(0,.309,.117,.124,.122,.041,brass,10)
       b.oval(0,.309,.152,.089,.087,.017,ink,10)
       for(const s of sides){
         b.branch([s*.148,.447,.085],[s*.053,.112,.118],.023,trim,.017,5)
         b.oval(s*.193,.461,0,.121,.097,.124,shirt,8)
         // Four pennants, each cut into a shallow waving surface.
         for(let j=0;j<2;j++){
           const point=(t,v)=>[s*((.096+.06*j)+t*(.207+.363*j)+v*.348*t),
             .127+t*(1.17-j*.242)-v*t*.228,-.165-.215*t-.047*sin(v*5+.8*j)]
           b.branch(point(0,0),point(1,0),.018,ink,.012,5)
           b.cloth(5,3,(u,v)=>point(.651+.349*u,v*u),j?shirt:0xcc3b24)
           b.cord(points(5,v=>point(1,v)),.018,trim,.012,4)
         }
       }
     }else{
       b.cord([[-.172,.457,.077],[-.049,.294,.134],[.133,.057,.082]],.027,shirt,.029,5)
       for(const s of sides)b.oval(s*.182,.407,.006,.079,.081,.107,skin,8)
     }
   })
   const head=part(body,b=>{
     b.oval(0,.088,.012,.119,.143,.119,skin,12)
     b.oval(0,.17,-.028,.124,.101,.12,ink,10)
     b.branch([0,.136,0],[0,.193,0],.132,elder?ink:trim,.126,10)
     if(elder){
       b.rings([[0,.178,0,.147],[0,.266,0,.109],[0,.339,0,.054]],indigo,10)
       b.oval(0,.252,.096,.076,.056,.035,trim,8)
       for(const s of sides){
         b.branch([s*.106,.197,0],[s*.211,.277,0],.013,brass)
         b.oval(s*.222,.276,0,.054,.048,.051,red,7)
       }
     }else b.oval(0,.277,-.048,.063,.061,.069,ink,8)
   })
   const beard=elder&&part(head,b=>{
     for(let j=-1;j<=1;j++)b.cord([[j*.072,.077,.083],[j*.065,-.068,.143],
       [j*.049,-.219,.199],[j*.055,-.324+.056*abs(j),.213]],.054,0x1b1920,.014,6)
   })
   const staff=elder&&part(body,b=>{
     b.branch([-1.17,0,0],[1.114,0,0],.023,0xc99855,.019,7)
     b.branch([1.111,0,0],[1.29,0,0],.042,0xf5e1ad,.003,5)
     for(const k of sides)b.branch([1.109,0,0],[.868,.061*k,.03*k],.019,0xe44323,.059,6)
   })
   const arms=[],legs=[],tails=[]
   for(const s of sides){
     const arm=part(body,b=>{
       b.branch([0,-.03,0],[0,.188,0],elder?.097:.068,elder?shirt:skin,elder?.118:.075,8)
       b.branch([0,.186,0],[0,.317,0],elder?.12:.075,elder?shirt:skin,elder?.09:.049,8)
       b.branch([0,.217,0],[0,.261,0],elder?.119:.071,elder?trim:shirt,elder?.109:.069,8)
     })
     const forearm=part(body,b=>{
       b.branch([0,-.034,0],[0,.183,0],elder?.091:.055,elder?shirt:skin,elder?.082:.049,8)
       b.branch([0,.164,0],[0,.243,0],elder?.079:.054,ink,.057,8)
       b.oval(0,.286,0,.054,.076,.061,skin,8)
     })
     arms.push({s,arm,forearm})
     const thigh=part(hips,b=>{
       b.branch([0,-.054,0],[0,.179,0],.113,shirt,.139,9)
       b.branch([0,.169,0],[0,.443,0],.141,shirt,.098,9)
     })
     const shin=part(hips,b=>{
       b.branch([0,-.042,0],[0,.142,0],.109,shirt,.088,9)
       b.branch([0,.111,0],[0,.417,0],.085,ink,.058,8)
       for(let j=0;j<2;j++)b.branch([0,.13+.081*j,0],[0,.158+.081*j,0],.087,0xe0c499,.084,8)
     })
     const shoe=part(hips,b=>{
       b.oval(0,-.021,.039,.077,.066,.144,ink,10)
       b.rings([[0,-.087,.045,.074,.145],[0,-.06,.045,.076,.147]],0xcbb597,10)
     })
     legs.push({s,thigh,shin,shoe})
     tails.push(part(body,b=>{
       const W=elder?.133:.049,H=elder?.446:.293
       const cloth=(u,v)=>[s*((2*u-1)*W*(.57+.51*v)+.096*v),-v*H,
         .031*cos(u*tau*2)+.062*v+.088*v*v]
       b.cloth(8,4,cloth,elder?shirt:trim,(u,v)=>.72+.187*cos(u*tau*2)+.15*v)
       if(elder)b.cord(points(8,u=>cloth(u,1)),.013,brass,.012,4)
     }))
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
   g.setIndex(faces)
   const mesh=new T.SkinnedMesh(g,light)
   mesh.name=elder?'四旗长髯':'台上武人'
   mesh.add(hips)
   mesh.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
   mesh.boundingSphere=new T.Sphere(V(0,1.06,0),1.92)
   mesh.position.set(side*1.913,2,elder?-1.891:-1.11)
   mesh.rotation.y=-side*.847
   root.add(mesh)
   // A two-link chain, bent in the direction of the indicated knee or
   // elbow. The shoes land on the boards independently of torso movement.
   const delta=V(),normal=V(),hinge=V(),axis=V()
   function bend(a,b,pole,upper,lower,L,R){
     delta.subVectors(b,a)
     const d=max(.001,delta.length())
     delta.divideScalar(d)
     const length=(L*L-R*R+d*d)/(2*d)
     normal.copy(pole).addScaledVector(delta,-delta.dot(pole)).normalize()
     hinge.copy(a).addScaledVector(delta,length).addScaledVector(normal,sqrt(max(0,L*L-length*length)))
     upper.position.copy(a);lower.position.copy(hinge)
     upper.quaternion.setFromUnitVectors(up,axis.subVectors(hinge,a).normalize())
     lower.quaternion.setFromUnitVectors(up,axis.subVectors(b,hinge).normalize())
   }
   const step=(t,start)=>{
     const u=max(0,min(1,(t-start)/.104))
     return u*u*(3-2*u)
   }
   const angle=mesh.rotation.y
   const take=V(-side*cos(angle),0,-side*sin(angle))
   const foot=V(),socket=V(),hand=V(),pole=V()
   function mark(t,s){
     const offset=s===(elder?1:-side)?0:.118
     const go=step(t,(elder?.001:.054)+offset),back=step(t,(elder?.619:.445)-offset)
     return [go-back,4*(go*(1-go)+back*(1-back))]
   }
   return function act(t){
     const beat=t*tau/6.8,phase=(t/6.8+(side<0?.5:0))%1
     let x=0,z=0,travel=0
     for(const {s,shoe} of legs){
       const [advance,lift]=mark(phase,s)
       const stride=elder?.302*(advance-.5):.528*advance
       foot.set(s*.169+stride*(elder?1:take.x),.087+(elder?.083:.133)*lift,
         -s*(elder?.107:.102*side)+stride*take.z)
       shoe.position.copy(foot);shoe.rotation.y=s*.166
       x+=foot.x*.5;z+=foot.z*.5;travel+=advance*.5
     }
     const thrust=elder?sin(beat):travel
     hips.position.set(x,.866-.091*(elder?thrust*thrust:travel),z)
     for(const {s,thigh,shin,shoe} of legs){
       shoe.position.sub(hips.position)
       bend(socket.set(s*.094,0,0),shoe.position,pole.set(.314*s,0,1),thigh,shin,.416,.417)
     }
     body.rotation.set(.045+.09*abs(thrust),elder?.451*thrust:-side*.214*travel,
       elder?-.086*thrust:side*.11*travel)
     head.position.set(0,.556,0)
     head.rotation.set(-.049+.073*sin(2*beat),elder?.671*thrust:-side*.12,.061*cos(beat))
     if(elder){
       beard.rotation.set(-.043+.094*cos(2*beat),0,.167*cos(beat))
       staff.position.set(.067*thrust,.361+.069*cos(2*beat),.361)
       staff.rotation.z=.856*cos(beat-.46)
     }
     for(const {s,arm,forearm} of arms){
       if(elder)hand.set(s*.291,0,0).applyQuaternion(staff.quaternion).add(staff.position)
       else{
         const reach=max(0,sin(tau*(phase-.036)))**2
         if(s===-side)hand.set(s*(.169+.277*reach),.298+.503*reach,.326+.026*travel)
         else hand.set(s*(.436+.153*reach),.591-.346*reach+.095*sin(beat*2),.191+.101*(1-reach))
       }
       bend(socket.set(.197*s,.42,0),hand,pole.set(.64*s,-1,-.266),arm,forearm,.302,.286)
     }
     tails.forEach((tail,j)=>{
       tail.position.set(sides[j]*.126,-.004,.103)
       tail.rotation.set(-.183+.161*cos(2*beat+j),0,sides[j]*.18+.31*cos(beat+.393*j))
     })
   }
 }
 const cast=[player(-1),player(0),player(1)]
 let last
 function update(t,near=true){
   const time=near?t:Math.floor(8*t)/8
   if(time===last)return
   last=time
   for(const move of cast)move(time)
 }
 update(0)
 return {update}
}
