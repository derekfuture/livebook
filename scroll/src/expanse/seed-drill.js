// 三脚耧。取中国农业博物馆藏品的外形和总长、宽、高。斗内和三路管腔
// 按输种关系剖开示意。图中不可量得的断面、转折和种粒大小为演绎。
window.ShanSeedDrill=function(T,parent){
 'use strict'
 const {PI,sin,cos,abs,hypot,min,max}=Math
 const rig=new T.Group()
 rig.name='三脚耧'
 parent.add(rig)
 const {batch,material}=ShanRail.meshKit(T,rig)
 const frame=batch(),coat=batch(),cut=batch(),uv=new Map([[frame,[]],[coat,[]],[cut,[]]])
 const rows=[-1,0,1],pair=[-1,1],heart=0x73462d,oak=0x99643e,wear=0xbb8156,end=0x764529
 let seed=3141
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const mix=(a,b,t)=>a+(b-a)*t
 const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])

 // One small tile for all the timber. The long grain follows the bend of
 // each shaft. Unmapped faces (end grain, iron and seeds) use the pale edge.
 function grain(){
   const w=256,h=128,data=new Uint8Array(w*h*4)
   const stripe=Array.from({length:h},rand)
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const a=2*PI*x/w,k=sin(a*2+.08*y)+sin(a*4+.11*y)*.35
     const r=hypot(21*(cos(a)+.47),y-64)
     const v=y+.92*k+4*sin(a)*Math.exp(-r*.17)
     const n=stripe[Math.floor(v+h)%h]
     const ring=.5+.5*sin(2.6*r+.35*k)
     const l=235+21*sin(v*.37+a)+21*rand()-56*n*n-93*ring*Math.exp(-r*.17)
     const i=(x+y*w)*4
     data[i]=data[i+1]=data[i+2]=y<2||y>h-3?255:min(255,l)
     data[i+3]=255
   }
   const map=new T.DataTexture(data,w,h)
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
   map.generateMipmaps=map.needsUpdate=true
   return map
 }
 material.map=grain()
 function plank(b,p,q,r,s,c,gain=1,u=rand(),v=rand()){
   const a=uv.get(b),i=2*b.count()
   const t=u+dist(p,q)*1.7,h=v+dist(p,s)*5.4
   a[i]=u;a[i+1]=v;a[i+2]=t;a[i+3]=v
   a[i+4]=t;a[i+5]=h;a[i+6]=u;a[i+7]=h
   b.panel(p,q,r,s,c,gain)
 }
 function finish(b,name){
   const m=b.build(name),coords=new Float32Array(2*b.count())
   uv.get(b).forEach((n,i)=>coords[i]=n)
   m.geometry.setAttribute('uv',new T.BufferAttribute(coords,2))
   return m
 }
 // Sweep chamfered, slightly tapering timber along the side elevation.
 // Each station gives x,y,z and the two half-widths.
 function beam(b,stops,c,across=false){
   let last,u=rand()
   const faces=[1.28,.98,1.26,1,1.33,.93,1.23,.91]
   const grain=faces.map(rand)
   stops.forEach(([x,y,z,w,h=w],i)=>{
     const a=stops[max(0,i-1)],d=stops[min(i+1,stops.length-1)]
     const angle=across?0:Math.atan2(d[1]-a[1],d[0]-a[0])-PI/2
     const k=.72
     const loop=[[-1,-k],[-k,-1],[k,-1],[1,-k],[1,k],[k,1],[-k,1],[-1,k]].map(([s,t])=>
       across?[x+s*w,y+t*h,z]:[x+s*w*cos(angle),y+s*w*sin(angle),z+t*h])
     if(last){
       for(let j=0;j<8;j++){
         const n=(j+1)%8
         plank(b,last[j],loop[j],loop[n],last[n],c,faces[j],u,grain[j])
       }
       u+=dist(stops[i-1],stops[i])*1.7
     }
     if(!i||i===stops.length-1){
       for(let j=1;j<7;j+=2)b.panel(loop[0],loop[j],loop[j+1],loop[j+2],end,.89+.17*rand())
     }
     last=loop
   })
 }
 function rail(b,x,y,l,w,h,c){
   beam(b,[-l,l].map(z=>[x,y,z,w,h]),c,true)
 }

 // The three uprights continue into the knees, behind the hollow feet.
 for(const z of rows){
   beam(frame,[[-.406,.802,.31*z,.019],[-.31,.555,.31*z,.021],
     [-.216,.34,.31*z,.024],[-.18,.236,.31*z,.026],[-.154,.143,.31*z,.027,.027]],z?oak:heart)
 }
 beam(frame,[-.465,-.456,-.408,-.342,-.323,.323,.342,.408,.456,.465].map(z=>{
   const r=abs(z)<.34?.022:abs(z)>.46?.013:.017
   return [-.406,.808,z,r,r]
 }),oak,true)
 rail(frame,-.308,.554,.338,.014,.014,oak)
 rail(frame,-.229,.334,.396,.023,.019,heart)
 rail(frame,-.201,.246,.414,.019,.018,oak)
 for(const s of pair){
   const z=s*.365
   // Section the entire near shaft and the transverse rail in front of the bores.
   beam(s>0?coat:frame,[[-.227,.245,z,.021,.022],[-.162,.25,z,.027,.024],
     [.242,.267,z,.026,.023],[.78,.293,s*.385,.024,.022],[1.35,.339,s*.42,.022,.019],
     [1.82,.4,s*.435,.024,.021],[1.904,.411,s*.433,.024,.022],[1.912,.411,s*.433,.019,.017]],oak)
   beam(s>0?coat:frame,[[-.222,.335,s*.221,.02,.016],[-.019,.32,s*.221,.023,.019],
     [.143,.294,s*.221,.019,.016]],heart)
 }
 rail(coat,.132,.284,.395,.021,.018,oak)

 // The rear and front of the hopper splay from a narrow throat.
 function wall(b,x,y,t,top,c){
   const a=[x,.34],d=[y,.54],f=[x+t,.34],g=[y+t,.54]
   for(const [p,q,gain] of [[a,d,1],[f,g,.77],[a,f,.68],[d,g,1.4]]){
     plank(b,[...p,-.198],[...p,.198],[...q,.198],[...q,-.198],c,gain)
   }
   rail(b,top,.539,.217,.012,.009,wear)
 }
 wall(frame,-.095,-.137,.015,-.131,oak)
 wall(coat,.024,.196,-.015,.188,oak)
 for(const s of pair){
   const b=s>0?coat:frame
   const rim=[[-.095,.337],[.024,.337],[.197,.54]]
   for(let i=1;i<=18;i++)rim.push([.03+.167*cos(PI*i/18),.54+.086*sin(PI*i/18)])
   const inside=s*.197,outside=s*.214
   // A low seam divides the round crown from the end board on the photograph.
   for(const z of [inside,outside]){
     const g=z===inside?.76:1.13
     plank(b,[...rim[0],z],[-.137,.537,z],[.197,.537,z],[...rim[1],z],
       oak,[.64*g,1.04*g,.92*g,.78*g])
     b.panel([-.137,.537,z],[.197,.537,z],[.197,.54,z],[-.137,.54,z],heart,.64)
     for(let i=0;i<9;i++){
       const a=uv.get(b),points=[rim[2+i],rim[3+i],rim[19-i],rim[20-i]]
       a.length=b.count()*2
       for(const [x,y] of points)a.push(1.7*x-.58*y,x*.42+5*y)
       b.panel(...points.map(p=>[...p,z]),oak,g*(1+i*.028))
     }
   }
   rim.forEach((p,i)=>{
     const q=rim[(i+1)%rim.length]
     plank(b,[...p,inside],[...p,outside],[...q,outside],[...q,inside],wear,1.12)
   })
 }
 // The section keeps the far half of the seed bed in place.
 for(const s of pair){
   const b=s>0?coat:frame
   const x=s>0?.095:-.102,a=s>0?.003:-.079,f=-.064
   const p=[f,.442,-.196],q=[f,.442,.196]
   b.panel(p,q,[x,.442,.196],[x,.442,-.196],0xbd7530)
   b.panel([a,.36,-.196],[a,.36,.196],[x,.442,.196],[x,.442,-.196],0xb86624)
   const n=s>0?8:2
   for(let i=0;i<n;i++)for(let j=0;j<18;j++){
     const u=(i+.22+.55*rand())/n,v=(j+.21+.57*rand())/18
     b.oval(mix(f,x,u),.444+.012*sin(v*PI)+.009*rand(),mix(-.19,.19,v),
       .009+.004*rand(),.009,.013,[0xe7a540,0xffcc6c,0xd89537,0xffdf84][(rand()*4)|0],5)
   }
 }
 cut.panel([-.064,.357,-.196],[-.064,.357,.196],[-.064,.442,.196],[-.064,.442,-.196],0xbd7428,[.4,.53,.8,.86])
 for(let i=0;i<4;i++)for(let j=0;j<18;j++){
   const y=.367+.022*i+.012*rand(),z=(j-8.9+(i%2)*.43)*.021+.009*rand()
   cut.oval(-.071+.01*rand(),y,z,.011,.01+.005*rand(),.011+.004*rand(),
     [0xe2993e,0xc17828,0xe1a857,0xc9883e][(rand()*4)|0],5)
 }

 // Centres [x,y,half-spread], then the two outer radii. The same
 // stations define the walls, the open bore and the path of a seed.
 const path=[[-.035,.43,.132],[-.035,.357,.132,.05,.066],
   [-.039,.334,.139,.037,.037],[-.045,.316,.153,.037,.036],
   [-.092,.186,.288,.036,.036],[-.1,.168,.304,.04,.038],
   [-.102,.151,.31,.043,.038],[-.064,.092,.31,.041,.037],
   [-.019,.036,.31,.037,.034],[0,.012,.31,.033,.031],[0,0,.31]]
 function duct(row){
   const n=16
   function at(i,j,bore){
     const [x,y,z,w,h]=path[i],ang=(j-3)*PI*2/n
     const a=cos(ang),b=sin(ang),k=i===1?1/max(abs(a),abs(b)):1
     const r=i===1?.029:.027
     return [x+(bore?r:w*k)*a,y,row*z+(bore?r:h*k)*b]
   }
   for(let i=1;i<path.length-2;i++){
     const c=i<=3?wear:i===4||i===7?heart:oak
     for(let j=0;j<n;j++){
       const b=j<8?coat:frame
       for(const bore of [true,false]){
         const p=at(i,j,bore),q=at(i+1,j,bore),r=at(i+1,j+1,bore),s=at(i,j+1,bore)
         if(bore)b.panel(p,q,r,s,0x482a20,.91)
         else plank(b,p,q,r,s,c,.85+.3*rand())
       }
     }
     for(const j of [0,8])cut.panel(at(i,j,false),at(i+1,j,false),
       at(i+1,j,true),at(i,j,true),0xe0a45f,[1.16,1.15,.85,.84])
   }
   for(const k of [1,path.length-2])for(let j=0;j<n;j++){
     const b=j<8?coat:frame
     b.panel(at(k,j,true),at(k,j,false),at(k,j+1,false),at(k,j+1,true),end)
   }
 }
 // The forged shoe wraps the toe of the foot. Two dark cheeks flank a
 // raised ridge, then taper to a worn cutting edge ahead of the seed.
 function share(z){
   const stations=[[-.047,.084,.035,.032],[-.029,.061,.046,.043],
     [.003,.017,.053,.039],[.041,-.012,.036,.027],[.09,-.04,.001,.001]]
   for(const s of pair){
     let last
     for(let i=0;i<stations.length;i++){
       const [x,y,w,d]=stations[i]
       const layer=[[x,y,z+s*w*.76],[x+.27*d,y,z+s*w],[x+.46*d,y,z+s*w*.97],
         [x+.89*d,y,z+s*w*.29],[x+d,y,z],[x+.71*d,y,z]]
       if(i){
         const b=i<3?coat:frame
         for(let j=0;j<4;j++){
           const k=j<2?frame:b
           k.panel(last[j],layer[j],layer[j+1],last[j+1],[0x484342,0xadaea1,0x626061,0x9b9e97][j],
             [i===1?.65:1,1.24,1.03,.89])
         }
         if(i>=3)frame.panel(last[0],layer[0],layer[5],last[5],0x3e3935)
         if(i===2)frame.panel(layer[0],layer[3],layer[4],layer[5],0x5b5249)
       }
       last=layer
     }
   }
 }
 for(const row of rows){duct(row);share(row*.31)}
 finish(frame,'腰把、双辕与铁铧')
 const whole=finish(coat,'耧斗、输种管与中空耧脚'),section=finish(cut,'耧斗与三路纵剖')

 // The three rows reach the soil together at 1/6, 1/2 and 5/6.
 const grainShape=new T.SphereGeometry(1,10,7)
 grainShape.scale(.014,.017,.015)
 const light=new T.MeshLambertMaterial({color:0xffcf52,emissive:0x78430d})
 const kernels=new T.InstancedMesh(grainShape,light,9),m=new T.Matrix4()
 kernels.name='管中落种'
 kernels.boundingSphere=new T.Sphere(new T.Vector3(-.05,.215,0),.43)
 rig.add(kernels)
 function show(open,phase=0){
   whole.visible=!open
   section.visible=kernels.visible=open
   if(!open)return
   for(let j=0;j<3;j++){
     // Reconstructing a saved position can put a release one ulp past 1.
     const p=phase+(j+.5)/3,t=p>1+1e-12?p-1:Math.min(1,p)
     const y=.43*(1-t*(.82+.18*t))
     let i=1
     while(i<path.length-1&&path[i][1]>y)i++
     const a=path[i-1],b=path[i],u=(y-a[1])/(b[1]-a[1])
     const x=mix(a[0],b[0],u),z=mix(a[2],b[2],u)
     for(const row of rows){
       m.makeRotationZ(t*10+row).setPosition(x,y,row*z)
       kernels.setMatrixAt(3*j+row+1,m)
     }
   }
   kernels.instanceMatrix.needsUpdate=true
 }
 show(false)
 return {rig,show}
}
