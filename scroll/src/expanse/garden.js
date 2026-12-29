// 依叶圣陶《苏州园林》拟入口三窗。东廊通往据美术教材另作的池园。
window.ShanGarden=function(T,root,land){
 'use strict'
 const {batch,rand,any,mix}=ShanBrush(T,root,1939)
 const {sin,cos,abs,PI,min,max,sqrt}=Math,tau=2*PI
 const wall=batch(),stone=batch(),wood=batch(),tile=batch(),fine=batch(),leaf=batch()
 const ash=0x4b5552,ink=0x333e41,slate=0x526162,chalk=0xf4e9d2
 const cedar=0x6b3625,lacquer=0x914127,ground=1.48,top=4.92,zWall=6.25
 const blocks=[[ -8.4,8.4,zWall-.16,zWall+.16 ]]
 const H=(x,z)=>land.ground(root.position.x+x,root.position.z+z)
 // A thin brick reveal, not a picture or mask. Map each rim into its
 // square wall panel. Keep front and back edges even when seen obliquely.
 function opening(x,kind){
   const mid=3.12
   function point(i,d,z,out=false){
     const t=i*tau/96,c=cos(t),s=sin(t),sq=max(abs(c),abs(s))
     const hex=max(abs(s),abs(.8660254*c+.5*s),abs(.8660254*c-.5*s))
     const r=out?1.8/sq:kind==='round'?1.166+d:kind==='six'?(1.036+d)/hex:(1.04+d)/sq
     return [x+c*r,mid+s*r,zWall+z]
   }
   for(let i=0;i<96;i++){
     const ring=(b,r,z,w,d,c,k=1,outer=false)=>{
       const a=point(i,r,z),m=point(i+1,r,z),n=point(i+1,w,d,outer),e=point(i,w,d,outer)
       if(z>0)b.plane(a,e,n,m,c,k)
       else b.plane(a,m,n,e,c,k)
     }
     for(const side of [-1,1]){
       ring(wall,.149,side*.157,0,side*.157,chalk,1,true)
       ring(stone,.15,side*.156,.15,side*.192,ash)
       ring(stone,.15,side*.192,.123,side*.204,0x879088)
       ring(stone,.123,side*.204,.105,side*.19,0x5c665e)
       ring(stone,.105,side*.19,.025,side*.19,0x57615f)
       ring(stone,.025,side*.19,0,side*.178,ink)
     }
     ring(stone,0,-.178,0,.178,ash,.87)
   }
   if(kind!=='lattice')return
   // Thin lozenges with an open centre. Every bar ends in the frame.
   const bar=(a,b,c,d,r=.027)=>stone.branch([x+a,mid+b,zWall+.026],[x+c,mid+d,zWall+.026],r,ash,r,6)
   for(const sign of [-1,1]){
     for(let i=-2;i<=2;i++){
       const u=i*.69,a=max(-1.044,u-1.044),b=min(1.044,u+1.044)
       bar(a,sign*(a-u),b,sign*(b-u))
     }
     for(const h of [-.69,0,.69]){
       bar(h-.126,sign*.344,h,sign*.47,.02)
       bar(h+.126,sign*.344,h,sign*.47,.02)
       bar(h-.126,sign*.344,h,sign*.218,.02)
       bar(h+.126,sign*.344,h,sign*.218,.02)
       bar(h,sign*.47,h,sign*.69,.022)
       bar(h,sign*.218,h,0,.022)
     }
   }
 }
 opening(-3.6,'lattice');opening(0,'round');opening(3.6,'six')
 function coping(x,y,z,l,angle=0){
   tile.box(x,y+.08,z,l,.16,.57,ink,angle)
   tile.box(x,y+.19,z,l,.10,.34,slate,angle)
   for(let i=.083;i<l;i+=.171){
     const u=i-l/2
     fine.box(x+u*cos(angle),y+.17,z-u*sin(angle),.074,.076,.61,ash,angle)
   }
 }
 for(const s of [-1,1])wall.box(6.9*s,3.12,zWall,3,3.6,.314,chalk)
 stone.box(0,1.29,zWall,16.8,1.02,.37,0x989881)
 stone.box(0,1.81,zWall,16.8,.06,.42,ash)
 coping(0,top,zWall,16.94)
 // Stone path to the street and the little covered gallery at the turn.
 stone.box(0,.44,8.2,19.9,1.92,4.44,0x958879)
 for(let j=0;j<7;j++)for(let i=-7;i<=7;i++){
   const x=1.27*i+(j%2)*.61
   stone.box(x,1.432,6.756+j*.556,1.259,.096,.545,any([0xbfb9a8,0xd1c8ac,0xb3b09c,0xbab49f]))
 }
 stone.box(0,.62,15.1,3.66,1.56,9.4,0x928d7c)
 for(let i=0;i<14;i++)stone.box(0,1.45,10.7+i*.7,3.63,.1,.685,0xb7b196)
 function edge(x1,z1,x2,z2,y){
   const angle=Math.atan2(z1-z2,x2-x1),l=Math.hypot(x2-x1,z2-z1),x=(x1+x2)/2,z=(z1+z2)/2
   wall.box(x,y/2-.25,z,l+.18,y+.5,.28,chalk,angle)
   stone.box(x,.62,z,l+.19,1.65,.35,0x8c8c7e,angle)
   coping(x,y,z,l+.27,angle)
   if(abs(x1-x2)<.1||abs(z1-z2)<.1)blocks.push([min(x1,x2)-.14,max(x1,x2)+.14,min(z1,z2)-.14,max(z1,z2)+.14])
 }
 edge(-13,-11,8.26,-11,3.91)
 edge(-13,-11,-13,7,4.27);edge(-13,7,-8.37,6.25,3.8)
 edge(11,-11,11,6.25,3.63);blocks.push([10.43,10.62,-7,6.18])
 // End the path at the back of the shop row. The threshold spans
 // the change from the low garden ground to the higher market quay.
 edge(-10.2,18.05,10.2,18.05,4.52)
 stone.box(0,1.485,17.66,3.39,.19,.77,0x827c6e)
 wood.box(0,2.86,17.79,2.96,2.68,.22,0x412c23)
 for(let j=0;j<10;j++)wood.box((j-4.5)*.245,2.8,17.64,.238,2.45,.09,0x7b432b)
 for(const s of [-1,1]){
   wood.box(s*1.34,2.94,17.61,.186,2.73,.25,cedar)
   stone.oval(s*.19,2.84,17.54,.089,.092,.058,0x957348,8)
   const hood=(u,v)=>[(u-.5)*4.56,4.33+(1-v)**1.63*.54+.21*v*abs(u*2-1)**4,18.04+s*v*1.24]
   tile.cloth(14,6,hood,ash)
   for(let j=0;j<23;j++)fine.cloth(2,5,(u,v)=>{
     const p=hood((j+.51*u)/23,v);p[1]+=.056*sin(u*PI);return p
   },slate)
 }
 wood.box(0,4.152,17.62,3.98,.31,.48,cedar)
 // A pavilion on the far bank, the roof drawn from ridge to lifted tips.
 const px=-1.24,pz=-7.35
 function pavilion(px,pz,through=false){
   const side=6,point=(i,r,y)=>[px+r*cos(tau*i/side),y,pz+r*sin(tau*i/side)]
   stone.rings([[px,-2.8,pz,2.74],[px,1.31,pz,2.74],[px,1.4,pz,2.9],[px,1.58,pz,2.9],[px,1.58,pz,.001]],0xb2a389,6)
   if(!through)blocks.push([px-2.38,px+2.38,pz-2.19,pz+2.19])
   // Set the timber posts on dressed courses, darker at water level.
   for(let j=0;j<6;j++){
     const y=.241*j-.12,r=2.78+j*.002
     const c=[0x505d58,0x737a6c,0x777c72,0x8a8977,0x929182,0xa29f8c][j]
     stone.rings([[px,y,pz,r],[px,y+.23,pz,r]],c,6)
     for(let k=0;k<4;k++){
       const x=px-.97+k*.65-(j%2)*.32
       stone.box(x,y+.107,pz+r*.8660254,.019,.20,.014,0x696a62)
     }
   }
   for(let i=0;i<side;i++){
     const beam=(r,y,w,color,j=0,k=1)=>wood.branch(point(i+j,r,y),point(i+k,r,y),w,color,w,8)
     wood.branch(point(i,2.28,1.57),point(i,2.28,4.66),.117,lacquer,.099,10)
     stone.branch(point(i,2.28,1.58),point(i,2.28,1.83),.179,0x827c6e,.146)
     beam(2.28,4.48,.167,cedar);beam(2.28,4.17,.053,cedar)
     if(through){
       const [x,,z]=point(i,2.28,1.58)
       blocks.push([x-.18,x+.18,z-.18,z+.18])
     }
     if(through?![0,3,4].includes(i):i!==5){
       beam(2.28,2.15,.067,lacquer);beam(2.28,1.8,.083,cedar)
       for(let j=1;j<9;j++){
         const a=point(i,2.28,1.8),b=point(i+1,2.28,1.8)
         const x=mix(a[0],b[0],j/9),z=mix(a[2],b[2],j/9)
         if(through)blocks.push([x-.06,x+.06,z-.06,z+.06])
         wood.box(x,1.981,z,.052,.358,.052,cedar)
       }
     }
     const surface=(u,v,dy=0)=>{
       const r=.059+3.338*v
       const y=7.015-2.37*(1-(1-v)**1.86)+.57*v**3*abs(2*u-1)**3+dy
       const a=point(i,r,y),b=point(i+1,r,y)
       return [mix(a[0],b[0],u),y,mix(a[2],b[2],u)]
     }
     tile.cloth(12,7,(u,v)=>surface(u,v),0x465350,(u,v)=>.95+v*.18)
     wood.cloth(10,5,(u,v)=>surface(u,v,-.109),0x573224)
     for(let j=0;j<12;j++)wood.plane(surface(j/12,1),surface((j+1)/12,1),surface((j+1)/12,1,-.11),surface(j/12,1,-.11),cedar)
     for(let j=0;j<22;j++){
       const line=Array.from({length:8},(_,k)=>surface(j/22,k/7,.025))
       if(j===0){
         tile.cord(line,.088,ink,.075)
         tile.branch(line[7],point(i,3.68,5.58),.085,ink,.014)
       }else fine.cloth(2,7,(u,v)=>surface((j+.29*(2*u-1))/22,v,.042*(1-abs(u*2-1))),0x667070)
     }
   }
   tile.rings([[px,6.93,pz,.25],[px,7.09,pz,.155],[px,7.22,pz,.205],[px,7.4,pz,.077],[px,7.72,pz,.009]],ink,10)
 }
 pavilion(px,pz)
 // A turn beside the water separates the openings in the wall from
 // the posts of the covered passage seen beyond the last window.
 stone.box(9.56,.46,.22,2.52,2.11,13.95,0x988d73)
 stone.box(9.56,1.49,.22,2.78,.17,13.95,0xc4baa4)
 for(const x of [8.54,10.52]){
   for(let i=-2;i<=2;i++){
     const z=i*3.18
     wood.box(x,2.87,z,.162,2.88,.162,lacquer)
     stone.box(x,1.7,z,.24,.32,.24,ash)
   }
   wood.box(x,4.17,0,.21,.35,13.69,cedar)
   wood.box(x,2.03,0,.11,.114,12.8,lacquer)
 }
 blocks.push([8.32,8.72,-6.4,6.4])
 for(const s of [-1,1]){
   const roof=(u,v)=>[9.53+s*u*1.62,4.24+.81*(1-u)**1.7+.21*u*abs(v*2-1)**9,13.55*(v-.5)]
   tile.cloth(7,20,roof,ash)
   for(let i=0;i<78;i++)fine.cloth(6,2,(u,v)=>{
     const p=roof(u,(i+v*.45)/78);p[1]+=.044*sin(v*PI);return p
   },slate)
 }
 // The pool edge follows the actual sloping ground, including its coarse
 // triangles. Root each rock below the waterline and break up the silhouette.
 const rocks=[0x77776a,0x67716b,0x959485,0x575e5d,0x827e70]
 function crag(x,z,h,r,base,lean=0){
   const angle=rand(0,tau),c=any(rocks)
   stone.cloth(7,5,(u,v,i,j)=>{
     const a=u*tau+angle+.12*j
     const w=r*[.81,1,.89,.71,.54,.01][j]*(1+.21*cos(a*3+j)+.11*sin(a*2-j))
     return [x+lean*v+cos(a)*w,base+h*(v+(.17*sin(a)+.13*cos(a*3+j))*sin(PI*v)),z+.78*w*sin(a)]
   },c,(u,v)=>.56+.58*v+.21*sin(u*tau*3),true)
 }
 const verdure=[0x5c7354,0x3d6151,0x8c9349,0x335856,0x71835b]
 const uv=[]
 function tuft(x,y,z,w,h,a,lean,hue,k=1){
   const p=(i,j)=>[x+w*i*cos(a)-j*sin(a)*lean,y+h*j,z+w*i*sin(a)+j*cos(a)*lean]
   leaf.plane(p(-1,0),p(1,0),p(1,1),p(-1,1),hue,k)
   uv.push(0,0,1,0,1,1,0,1)
 }
 function bush(x,z,h,y=H(x,z)){
   const color=any(verdure)
   for(let i=0;i<6;i++)tuft(x,y-.12,z,h*rand(.54,1.11),h*rand(.83,1.29),i*2.4,h*.59,color,rand(.83,1.35))
 }
 for(let i=0;i<73;i++){
   const a=i*tau/73,dx=9.4*cos(a),dz=5*sin(a)
   let k=.52
   while(k<1.49&&H(dx*k,dz*k-.72)<.03)k+=.04
   const x=dx*k,z=dz*k-.72
   if(x>7.92||z>5.72)continue
   crag(x,z,rand(1.16,1.96),rand(.46,1.05),-.96,rand(-.31,.29))
   if(i%3!==1)bush(x*1.14,z*1.13,rand(.49,1.4),.24)
 }
 for(const [x,z,h,w,d] of [[3.32,-5.4,3.54,.71,.27],[4.12,-5.5,3.81,.56,-.34],[4.66,-5.1,2.59,.75,.15],[-6.6,-3.4,2.1,.88,.23],[-9.3,-2,2.41,1.22,-.45]]){
   crag(x,z,h,w,-.31,d)
   crag(x-.29,z+.24,h*.62,w*.79,-.36,-d)
 }
 // A branch ends in small overlapping sprays, turned both towards the
 // viewer and up towards the sky so that the crowns also read in plan.
 function tree(x,z,h,palette=verdure,tilt=0){
   const y=H(x,z)-.4,base=[x,y,z],bark=0x463b34
   const knee=[x+tilt*.37,y+h*.27,z+rand(-.3,.3)]
   const fork=[x+tilt*.31+rand(-.38,.43),y+h*.47,z+rand(-.35,.29)]
   wood.cord([base,knee,fork],h*.034,bark,h*.016,7)
   for(let i=0;i<9;i++){
     const a=i*2.4+rand(-.3,.35),r=h*(.43-i*.034)
     const b=[fork[0]+r*.53*cos(a)+tilt*.4,y+h*(.43+i*.047),fork[2]+r*.52*sin(a)]
     const tip=[x+r*cos(a)+tilt,b[1]+h*rand(.035,.16),z+r*sin(a)]
     wood.cord([i<3?knee:fork,b,tip],h*.012,bark,h*.0028,5)
     const hue=any(palette)
     for(let j=0;j<6;j++){
       const size=h*rand(.18,.35)
       tuft(tip[0],tip[1]-.21*size,tip[2],size,size*(j%2?.42:.84),a+j*2.39,size*.82,hue,rand(.63,1.3))
     }
   }
 }
 const red=[0x94402c,0xae532a,0xb74220,0xc26424,0x913d20]
 tree(-6.74,-6.37,6.71,red,.85)
 tree(6.8,-8.1,7.4,verdure,-1.19)
 tree(-10.4,.3,6.25);tree(-8.32,3.67,4.31)
 tree(7.27,3.27,4.21,red,-.38)
 for(const [x,z] of [[-15,-4],[-11,-12],[-7,-14],[1.5,-15],[15,-14],[15,-6],[15,3],[16,6],[-14,8],[-11,10],[10,14],[-10.9,11]]){
   tree(x,z,rand(6.7,11.1))
   for(let i=0;i<6;i++)bush(x+rand(-3,3),z+rand(-2,2),rand(1.1,2.94))
 }
 for(let i=0;i<23;i++){
   const x=rand(-11,7.6)
   bush(x,rand(-10,-8.2),abs(x-px)<3?rand(.83,1.29):rand(1.26,2.74))
 }
 // A few low sprays lean out over the pool in front of the windows.
 for(const side of [-1,1])for(let i=0;i<8;i++){
   const x=side*(1.62+rand(0,.51)),z=rand(4.6,5.48),h=rand(1.98,3.04)
   const a=[x,1,z],b=[x+side*rand(-.74,.14),1+h,z-rand(.2,.71)]
   wood.branch(a,b,.027,0x4c5936,.008,5)
   for(let j=2;j<6;j++){
     const u=j/5
     tuft(mix(x,b[0],u),1+u*h,b[2],.37,.33,j*1.19,.29,any(verdure))
   }
 }
 for(const s of [-1,1]){
   for(let i=0;i<13;i++)bush(s*rand(2.34,8.73),rand(11.26,17.28),rand(.76,2.18))
   for(let i=0;i<9;i++)bush(px+s*rand(1.21,2.88),rand(-5.12,-4.22),rand(.39,.86),rand(.04,.28))
 }
 const pool=ShanGardenPark({H,blocks,stone,wood,wall,tile,fine,tree,bush,crag,rand,any,tuft,edge,pavilion})
 // Painted stipples on one small alpha-tested sheet for the entire garden.
 const paper=document.createElement('canvas')
 paper.width=paper.height=256
 const ctx=paper.getContext('2d')
 for(let i=0;i<33;i++){
   const a=rand(0,tau),r=sqrt(rand()),x=128+98*cos(a)*r,y=110+sin(a)*r*79
   ctx.beginPath();ctx.moveTo(128,256);ctx.quadraticCurveTo(x,151,x,y)
   ctx.strokeStyle='#736954';ctx.lineWidth=1.21;ctx.stroke()
   for(let j=0;j<23;j++){
     const u=rand(0,tau),s=rand(1,23),k=rand(155,255)|0
     ctx.fillStyle='rgb('+k+','+k+','+(k*.91|0)+')'
     ctx.beginPath();ctx.ellipse(x+s*cos(u),y+s*sin(u),rand(4,13),rand(2.6,6.1),u*.58,0,tau);ctx.fill()
   }
 }
 const map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace
 const canopy=leaf.finish('园林 · 枫与杂树',root,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map,alphaTest:.27}))
 canopy.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 canopy.castShadow=true
 wall.finish('园林 · 粉墙')
 stone.finish('园林 · 青石')
 wood.finish('园林 · 木作')
 tile.finish('园林 · 黛瓦')
 const detail=fine.finish('园林 · 瓦垄')
 return {blocks,
   floor(x,z){
     if(z< -6.62)return pool.floor(x,z)
     if(abs(x)<9.9&&z>6.05&&z<10.45||abs(x)<1.83&&z>=10.45&&z<20)return ground
     if(x>8.3&&x<10.82&&abs(z)<6.8)return 1.58
   },
   update(t,dt,near,camera,hush,ride,view){
     detail.visible=near&&view.span<76
   }
 }
}
