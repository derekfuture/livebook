// 《木兰诗》· 双综双蹑。取单动踏板机的开口原理，形制、尺度及配色为想象。
// 经从 -Z 来，织口在 +Z。抽稀经根并略放大线径，使两组经、综眼和筘齿能逐根对上。
window.ShanLoom=function(T,parent){
 'use strict'
 const {batch,group,rand,mix}=window.ShanBrush(T,parent,2837)
 const {PI,cos,sin,min,max,sqrt,asin,atan2,tan}=Math,tau=2*PI,both=[-1,1]
 const body=group(parent,'木机 · 双综双蹑')
 const ash=0xb67943,oak=0x905431,nut=0x69391f,tar=0x42241c,pale=0xe0af6c,
   iron=0x4c4036,reed=0xd3a865,line=0xe4c896,red=0x933822,gold=0xe9b961
 const H=.89,F=.54,W=.78,N=100,step=W/N,park=.637,race=.196
 const xAt=i=>-W/2+(i+.5)*step
 const selvage=[0xedd9ad,0x9f3f29,0xa64030,0xefd9b2,0x203d50,0xe2c394,0xecd6ad,0x1b3646,0x923b2a,0xe9ce96,0x1d3949]
 function dye(i){
   const k=min(i,N-i-1)
   return selvage[k]??(k===14?0x84a5a3:[0x2f6075,0x2d596b,0x396879,0x355e70][i%4])
 }
 function surface(bytes,w,h){
   const t=new T.DataTexture(bytes,w,h)
   t.wrapT=t.wrapS=T.RepeatWrapping;t.generateMipmaps=true
   t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true
   return new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:t})
 }
 function mapped(b,name,mat,uv,node=body){
   const m=b.finish(name,node,mat)
   m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   m.castShadow=m.receiveShadow=true
   return m
 }

 // Timber follows the long axis of each member, including the diagonal braces.
 const fibres=new Uint8Array(256*128*4)
 const streak=Array.from({length:128},()=>rand(.64,1))
 for(let i=0;i<256;i++)for(let j=0;j<128;j++){
   const a=i*tau/256,v=128+j+2.7*sin(a+j*.07)+1.2*cos(2*a-j*.11)+.34*sin(9*a+j*.17)
   const b=mix(streak[v&127],streak[(v+1)&127],v%1)+.055*sin(v*.49)+rand(-.048,.06)
   const k=4*(j*256+i)
   fibres[k]=fibres[k+1]=fibres[k+2]=min(255,255*b);fibres[k+3]=255
 }
 const wood=surface(fibres,256,128)
 function timbers(){
   const b=batch(),uv=[]
   // Long edges are planed back to narrow facets that catch the light.
   function beam(a,d,w,h,c){
     const dx=d[0]-a[0],dy=d[1]-a[1],dz=d[2]-a[2],len=Math.hypot(dx,dy,dz)
     const m=w/2,n=h/2,r=min(.007,m*.26,n*.26),u=rand(),v=rand()
     const profile=[[-m,-n+r],[-m+r,-n],[m-r,-n],[m,-n+r],[m,n-r],[m-r,n],[-m+r,n],[-m,n-r]]
     const cut=p=>profile.map(([x,y])=>dx?[p[0],p[1]+x,p[2]+y]:[p[0]+x,p[1]+y*dz/len,p[2]-y*dy/len])
     const start=cut(a),end=cut(d)
     let t=v
     for(let i=0;i<8;i++){
       const j=(i+1)%8,l=t+Math.hypot(profile[i][0]-profile[j][0],profile[i][1]-profile[j][1])*4.6
       b.plane(start[i],start[j],end[j],end[i],c, i%2?.98:1.31)
       uv.push(u,t,u,l,u+len*.64,l+.04,u+len*.64,t+.04)
       t=l
     }
     for(const side of [start,end])for(const face of [[0,1,2,3],[0,3,4,7],[7,4,5,6]]){
       b.plane(...face.map(k=>side[k]),c,.79)
       for(const k of face)uv.push(profile[k][0]*3,profile[k][1]*3)
     }
   }
   return {beam,finish:(name,node)=>mapped(b,name,wood,uv,node)}
 }
 // Turn profiles around the width axis. Profiles include end grain and collars.
 function turned(b,y,z,profile,c,n=14){
   b.cloth(n,profile.length-1,(u,v,i,j)=>{
     const [x,r,d=r]=profile[j]
     return [x,y+r*cos(tau*u),z+d*sin(tau*u)]
   },c,(u,v,i,j)=>profile[j][3]??1)
 }
 function axle(b,y,z,x,w,r,c,n=12){
   turned(b,y,z,[[x-w/2,r],[x+w/2,r]],c,n)
   for(const side of both){
     const pt=k=>[x+side*w/2,y+r*cos(tau*k/n),z+r*sin(tau*k/n)]
     for(let k=1;k<n-1;k+=2)b.plane(pt(0),pt(k),pt(k+1),pt(k+2),c,.9)
   }
 }
 function peg(x,y,z,s){
   axle(fittings,y,z,x+s*.004,.011,.014,tar,8)
   axle(fittings,y,z,x+s*.011,.006,.010,ash,8)
 }
 const frame=timbers(),fittings=batch()
 for(const s of both){
   const x=s*.645
   const timber=(y,z,Y,Z,w,h,c)=>frame.beam([x,y,z],[x,Y,Z],w,h,c)
   timber(.061,-1.15,.061,1.148,.12,.122,nut)
   timber(.659,-1.11,.659,1.116,.093,.091,oak)
   timber(.12,-.194,1.802,-.194,.104,.122,oak)
   timber(1.731,-.456,1.731,.466,.102,.099,ash)
   timber(.71,-.915,1.408,-.22,.074,.079,ash)
   timber(.135,.101,.619,.79,.073,.071,oak)
   timber(1.32,-.154,1.698,.265,.066,.068,oak)
   for(const z of [-1,1.005]){
     timber(.10,z,.926,z,.108,.129,oak)
     fittings.box(x,.924,z,.077,.023,.069,nut)
     for(const y of [.155,.641,.894])peg(s*.699,y,z,s)
   }
   for(const [y,z] of [[1.723,-.194],[1.395,-.194],[.66,-.194],[.171,-.194]])peg(s*.697,y,z,s)
   for(const z of [-.991,-.194,.866]){
     fittings.box(s*.716,.061,z,.056,.059,.075,ash)
     fittings.box(s*.716,.062,z,.014,.089,.022,tar,0,.06*s)
   }
   // A shuttle is caught entirely outside the moving reed.
   timber(.69,.196,.854,.196,.067,.067,nut)
   frame.beam([s*.471,.874,race],[s*.804,.874,race],.035,.129,ash)
   for(const z of [.15,.24])fittings.box(s*.637,.892,z,.31,.002,.007,nut)
   fittings.box(s*.799,.899,race,.014,.024,.114,nut)
 }
 for(const z of [-.991,-.194,.866])frame.beam([-.654,.064,z],[.654,.064,z],.092,.083,nut)
 for(const z of [-.26,-.12])frame.beam([-.742,1.72,z],[.742,1.72,z],.064,.075,oak)

 // Feed beam, cloth beam, thrust washers and a small wooden handwheel.
 for(const [y,z,r] of [[.805,-1,.085],[.78,1.005,.11]]){
   axle(fittings,y,z,0,1.583,.042,nut)
   axle(fittings,y,z,0,1.114,.063,ash,20)
   for(const s of both){
     axle(fittings,y,z,.39*s,.009,r*.988,0x3c5760,24)
     axle(fittings,y,z,.408*s,.029,r+.008,oak,24)
     axle(fittings,y,z,.428*s,.011,r-.002,nut,22)
     axle(fittings,y,z,.575*s,.021,.064,nut,10)
     axle(fittings,y,z,.712*s,.019,.058,iron,10)
     axle(fittings,y,z,.761*s,.058,.047,oak,10)
     axle(fittings,y,z,.794*s,.008,.024,pale,10)
   }
   const s=z<0?-1:1
   for(let k=0;k<6;k++){
     const f=k*tau/6+.25,dy=cos(f),dz=sin(f)
     fittings.branch([s*.756,y+.036*dy,z+.036*dz],[s*.756,y+.126*dy,z+.126*dz],.014,ash,.011,7)
     fittings.oval(s*.756,y+.126*dy,z+.126*dz,.012,.012,.012,nut,6)
   }
   if(z>0)axle(fittings,y+.11*cos(.25),z+.11*sin(.25),.804,.114,.018,oak,10)
 }
 frame.finish('榫接机身 · 斜撑与承梭板')

 // One two-pick repeat. The closer yarn at each crossing reverses on the next pick.
 // The other half of the map carries parallel warp only, for the back beam.
 const pixels=new Uint8Array(N*16*16*4)
 for(let i=0;i<N;i++){
   const c=dye(i),gain=rand(.86,1.06)
   for(let j=0;j<16;j++)for(let u=0;u<8;u++){
     const h=sin((u+.5)*PI/8),v=sin((j%8+.5)*PI/8),warp=(i+(j>>3))%2
     const k=(j*N*16+i*8+u)*4,back=k+N*8*4
     const f=warp?.6+.38*h:.49+.33*v+.07*h
     for(let l=0;l<3;l++){
       const tone=(c>>(16-l*8))&255
       pixels[k+l]=min(255,f*gain*(warp?tone:mix(tone,[146,179,175][l],.42)))
       pixels[back+l]=min(255,gain*(.55+.48*h)*tone)
     }
     pixels[k+3]=pixels[back+3]=255
   }
 }
 const fabric=surface(pixels,N*16,16);fabric.map.colorSpace=T.SRGBColorSpace
 const rolls=batch(),uv=[]
 function wrap(n,fn,back=false){
   rolls.cloth(1,n,(u,v)=>{
     const [y,z,length]=fn(v)
     uv.push((back?.5:0)+.5*u,length/(2*step))
     return [W*(u-.5),y,z]
   },0xffffff)
 }
 wrap(1,v=>[H,mix(F,1.005,v),v*(1.005-F)])
 wrap(36,v=>[.78+.11*cos(v*tau),1.005+.11*sin(v*tau),1.005-F+.11*v*tau])
 wrap(32,v=>[.805+.085*cos(v*tau),-1+.085*sin(v*tau),.085*v*tau],true)
 mapped(rolls,'靛青平纹 · 米白与绛色布边',fabric,uv)

 // A treadle draws down its own outside cord. Two sheaves take it to the
 // centre of the matching shaft. The other shaft stays down under its weight.
 const shafts=[],lift=.153,pivot=.866,heel=.14
 axle(fittings,heel,pivot,0,1.292,.032,nut)
 function sheave(x,z){
   const cy=1.565,r=.036
   for(const s of both){
     fittings.box(x,1.625,z+s*.024,.036,.159,.012,nut)
     fittings.oval(x,cy,z+s*.032,.011,.011,.007,pale,8)
   }
   fittings.branch([x,cy,z-.017],[x,cy,z+.017],r,ash,r,16)
   for(const s of both){
     fittings.branch([x,cy,z+s*.017],[x,cy,z+s*.019],r,oak,.001,16)
   }
 }
 for(const s of both){
   const z=s<0?-.26:-.12,x=.14*s,length=pivot-z
   const pedal=group(body,'蹑 · '+(s<0?'左':'右'),0,heel,pivot)
   const board=timbers(),tie=batch()
   board.beam([x,0,-length-.044],[x,0,.044],.079,.043,oak)
   board.beam([x,.029,-.568],[x,.029,-.16],.117,.029,ash)
   board.beam([x,0,-length],[s*.567,0,-length],.036,.054,nut)
   for(let i=0;i<5;i++)tie.box(x,.044,-.263-i*.057,.092,.003,.008,nut)
   for(const u of [.14,.532])for(let j=-1;j<=1;j++){
     tie.box(s*(u+j*.009),0,-length,.007,.051,.064,reed)
   }
   board.finish('踏板',pedal);tie.finish('踏面与绳结',pedal)

   const sheaves=[s*.496,s*.036]
   for(const q of sheaves)sheave(q,z)
   const path=[[s*.532,1.565,z]]
   for(const q of sheaves)for(let j=0;j<=5;j++){
     const angle=((q===sheaves[0]?0:1)+j/5)*PI/2
     path.push([q+s*.036*cos(angle),1.565+.036*sin(angle),z])
   }
   fittings.cord(path,.0043,line)
   const cord=batch()
   cord.branch([0,0,0],[0,1,0],.0043,line,.0043,6)
   const outside=cord.finish('踏绳',body),inside=outside.clone()
   inside.name='提综绳';body.add(inside)
   inside.position.set(0,1.565,z);inside.rotation.x=PI

   const shaft=group(body,s<0?'奇数经 · 后综':'偶数经 · 前综',0,H,z),bars=batch(),eyes=batch()
   for(const y of [-.215,.216]){
     bars.box(0,y,0,.909,.027,.031,nut)
     bars.box(0,y+.01,0,.853,.009,.034,ash)
     for(const a of both)for(let n=0;n<3;n++)bars.box(a*(.41+n*.008),y,0,.006,.033,.038,reed)
   }
   for(const a of both){
     bars.box(a*.421,0,0,.017,.463,.019,oak)
     bars.branch([a*.358,.226,0],[0,.365,0],.0043,line)
     bars.oval(a*.358,.229,0,.008,.011,.009,reed,6)
   }
   bars.oval(0,.365,0,.009,.012,.009,reed,8)
   bars.finish('综杆与吊绳',shaft)
   for(let i=(s+1)/2;i<N;i+=2){
     const q=xAt(i)
     const strand=(x1,y1,x2,y2)=>{
       const w=.00089
       eyes.plane([x1-w,y1,0],[x1+w,y1,0],[x2+w,y2,0],[x2-w,y2,0],line)
     }
     for(const a of both){
       strand(q,.212*a,q,.017*a)
       for(const d of both)strand(q,.017*a,q+.0032*d,0)
     }
   }
   eyes.finish('综丝与综眼',shaft).castShadow=false
   shafts.push({shaft,pedal,length,outside,inside,z,s})
 }
 fittings.box(0,H+.00065,F+.001,.783,.0026,.003,gold)
 fittings.finish('机轴 · 轮辐与木销',body)
 function raise(j,h){
   const {shaft,pedal,length,outside,inside,z,s}=shafts[j]
   shaft.position.y=H+h
   inside.scale.y=1.565-(H+h+.365)
   const y=lift-h
   pedal.rotation.x=asin(y/length)
   const drift=length-sqrt(length*length-y*y),dy=1.565-heel-y
   outside.position.set(s*.532,heel+y,z+drift)
   outside.rotation.x=atan2(-drift,dy)
   outside.scale.y=Math.hypot(dy,drift)
 }

 // Crossed strips remain visible from the side and from above. Only the
 // centre row changes height. Keep the geometry and its conservative bounds.
 const ends=batch()
 for(let i=0;i<N;i++){
   const c=dye(i),q=xAt(i)
   for(let k=0;k<2;k++)ends.cloth(1,2,(u,v,a,j)=>[
     q+(k?0:(u-.5)*.00455),H+(k?(u-.5)*.0026:0),j===0?-1:j===1?shafts[i%2].z:F
   ],c,rand(1.07,1.38))
 }
 const warp=ends.finish('经线 · 分穿两综',body)
 warp.castShadow=false
 warp.geometry.boundingSphere.radius+=lift
 const attr=warp.geometry.attributes.position
 attr.setUsage(T.DynamicDrawUsage)
 function shed(a,b){
   raise(0,a);raise(1,b)
   for(let i=0;i<N;i++){
     const k=i*12+2,y=H+(i%2?b:a)
     attr.setY(k,y);attr.setY(k+1,y);attr.setY(k+6,y-.0013);attr.setY(k+7,y+.0013)
   }
   attr.needsUpdate=true
 }

 // Pivot the beater around a real pin. Each tooth travels in the space
 // between two ends, leaving the outermost gaps open for the weft.
 const top=1.729,pin=.296,bat=group(body,'悬筘',0,top,pin),slats=batch(),rack=batch()
 axle(rack,0,0,0,1.432,.029,nut)
 for(const s of both){
   axle(rack,0,0,s*.709,.036,.041,oak)
   rack.box(s*.426,-.334,0,.036,.689,.044,oak)
   axle(rack,0,0,s*.426,.057,.052,oak)
   for(let i=0;i<4;i++)rack.box(s*.426,-.587-i*.011,0,.041,.008,.049,reed)
 }
 for(const y of [-.651,-.949]){
   rack.box(0,y,0,.928,.043,.036,ash)
   rack.box(0,y-.014,0,.931,.015,.041,nut)
   for(const s of both)for(let i=0;i<3;i++)rack.box(s*(.424+i*.009),y,0,.007,.049,.047,line)
 }
 for(let i=1;i<N;i++){
   const q=xAt(i)-step/2,w=.00094
   slats.plane([q-w,-.94,0],[q+w,-.94,0],[q+w,-.654,0],[q-w,-.654,0],reed,rand(.73,1.06))
 }
 rack.finish('筘框与吊臂',bat);slats.finish('筘齿',bat).castShadow=false

 // Boat shuttle, hollow down to the pirn. The eye is on the cloth side.
 const tool=batch()
 const rows=[[-.146,.001,.009],[-.118,.017,.015],[-.086,.031,.020],[.086,.031,.020],[.118,.017,.015],[.146,.001,.009]]
 for(const s of both){
   tool.cloth(6,rows.length-1,(u,v,i,j)=>{
     const [x,w,h]=rows[j],a=PI*2*u
     return [x,(j===0||j===5?.003:0)+h*cos(a),s*(w*.75+w*.25*sin(a))]
   },oak,(u,v,i)=>i===0||i===6?1.68:1)
   turned(tool,.001,0,[[s*.084,.019,.027],[s*.112,.016,.019],[s*.146,.002,.002]],ash,10)
   tool.oval(s*.103,.017,0,.005,.0015,.005,red,8)
 }
 tool.box(0,-.016,0,.174,.008,.049,nut)
 axle(tool,.002,0,0,.195,.005,pale,8)
 turned(tool,.002,0,[[-.078,.005],[-.069,.014],[.037,.014],[.073,.005]],line,14)
 for(let j=0;j<12;j++)tool.branch([-.064+.0087*j,.002,0],[-.061+.0087*j,.002,0],.01435,gold,.01435,10)
 tool.branch([0,.015,0],[0,.013,.03],.0018,gold)
 tool.oval(0,.01,.029,.006,.006,.004,iron,8)
 const shuttle=tool.finish('木梭与纬管',body)
 shuttle.position.set(-park,.912,race)

 // The live pick first follows the eye, then the reed takes it to the fell.
 // The short tail stays attached at both integer poses, even when paused.
 const yarn=batch()
 for(let i=0;i<2;i++)yarn.cloth(1,3,()=>[0,0,0],gold)
 const pick=yarn.finish('纬线',body),g=pick.geometry,p=g.attributes.position
 pick.castShadow=false
 g.boundingSphere.center.set(0,H,.35);g.boundingSphere.radius=.8
 p.setUsage(T.DynamicDrawUsage)
 function tie(i,x,y,z){
   const r=.0019
   p.setXYZ(i*2,x,y-r,z);p.setXYZ(i*2+1,x,y+r,z)
   p.setXYZ(i*2+8,x-r*.7,y,z-r);p.setXYZ(i*2+9,x+r*.7,y,z+r)
 }
 function smooth(a,b,t){
   const k=min(1,max(0,(t-a)/(b-a)))
   return k*k*(3-2*k)
 }
 let last=-1
 function pose(t){
   if(t===last)return
   last=t
   const j=Math.floor(t)%2,s=j?1:-1,f=t%1
   const h=(.24+.76*smooth(0,.17,f))*(1-smooth(.78,.91,f))*lift
   const next=.24*lift*smooth(.91,1,f)
   shed(j?next:h,j?h:next)
   const run=smooth(.18,.55,f),x=s*park*(1-2*run)
   shuttle.position.x=x
   const beat=smooth(.59,.765,f)*(1-smooth(.765,.97,f))
   const angle=mix(atan2(pin-.068,top-H),atan2(pin-F+.002,top-H),beat)
   bat.rotation.x=angle
   const tip=race+.033,edge=W/2+.004
   const z=f>=.765?F:max(tip,pin-(top-H)*tan(angle)+.002)
   const fold=mix(F,z,smooth(0,park-edge,2*run*park))
   const y=H+.008*(F-fold)/(F-tip)+.001
   tie(0,s*edge,H+.001,F)
   tie(1,s*edge,y,fold)
   tie(2,min(edge,max(-edge,x)),y,fold)
   tie(3,x,.922,tip)
   p.needsUpdate=true
   g.computeVertexNormals()
   fabric.map.offset.y=-.5*(j+smooth(.765,.95,f))
 }
 pose(0)
 return {pose}
}
