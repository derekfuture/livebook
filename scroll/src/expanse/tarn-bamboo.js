// 小石潭记 · 竹径、披拂的枝叶和藤蔓。尺度、疏密和植株形态依文拟景。
// All points are relative to the still surface. Only the root samples the bank.
window.ShanTarnBamboo=function(T,root,bed){
 'use strict'
 const {cos,sin,PI,hypot,min,abs}=Math,tau=2*PI
 let seed=806
 const mix=(a,b,k)=>a+(b-a)*k
 const rand=(a=0,b=1)=>mix(a,b,(seed=seed*48271%2147483647)/2147483647)
 const any=items=>items[Math.floor(rand()*items.length)]
 const tween=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
 const pos=[],rgb=[],flex=[],index=[],paints=new Map()
 const step=([x,y,z],a,d,h)=>[x+d*cos(a),y+h,z+d*sin(a)]
 const left=([x,y,z],a,w,h)=>[x-w*sin(a),y+h,z+w*cos(a)]
 const soil=(x,z)=>[x,bed(x,z)-.125,z]
 function pen(p,c,gain,sway,tip=0){
   if(!paints.has(c))paints.set(c,new T.Color(c))
   const ink=paints.get(c)
   pos.push(...p);rgb.push(ink.r*gain,ink.g*gain,ink.b*gain);flex.push(sway,tip)
   return flex.length/2-1
 }
 // A shared ring between successive internodes, tighter and paler at the joint.
 function ring(p,r,n,c,gain,sway,prev){
   const j=pos.length/3
   for(let i=0;i<n;i++){
     const a=tau*i/n
     pen(step(p,a,r,0),c,gain*(.91+.12*cos(a+.76)),sway)
     if(prev==null)continue
     const k=(i+1)%n
     index.push(prev+i,j+i,j+k,prev+i,j+k,prev+k)
   }
   return j
 }
 // Slender stems have a triangular section. The hanging tendrils turn their
 // section on end so they still read as threads looking down from the path.
 function stem(points,r,c,f,g,upright=false){
   let last
   const a=Math.atan2(points.at(-1)[2]-points[0][2],points.at(-1)[0]-points[0][0])
   for(let i=0;i<points.length;i++){
     const t=i/(points.length-1),w=r*(1-.82*t),s=mix(f,g,t)
     if(upright){last=ring(points[i],w,3,c,1,s,last);continue}
     const j=pos.length/3
     for(let k=0;k<3;k++){
       const v=k*tau/3,b=(k+1)%3
       pen(left(points[i],a,w*cos(v),w*sin(v)),c,.96,s)
       if(i)index.push(last+k,j+k,j+b,last+k,j+b,last+b)
     }
     last=j
   }
 }
 // One stroke per blade in the canopy. On a low, backlit shoot the two
 // edges part at different heights and fold down either side of a ridge.
 function blade(p,a,l,w,h,d,c,k,s,fold=false){
   const reach=u=>step(p,a,l*u,l*u*(h-d*u)),roll=rand(-.62,.62)*w
   const j=pen(p,c,k*.61,s)
   pen(left(reach(.33),a,w,roll),c,k*.91,s,.26)
   pen(reach(1),c,k*1.36,s,1)
   pen(left(reach(.45),a,-.93*w,-roll),c,k*.74,s,.38)
   if(fold){
     pen(left(reach(.63),a,w*.09,w*.47),c,k*1.31,s,.58)
     index.push(j,j+1,j+4,j+1,j+2,j+4,j+2,j+3,j+4,j+3,j,j+4)
   }else index.push(j,j+1,j+2,j,j+2,j+3)
 }
 const greens=[0x245647,0x356340,0x57793e,0x587c4f,0x82a552,0xb3be63]
 function branch(base,a,l,h,f,near,lit){
   const mid=step(base,a,l*.42,h*.74),end=step(mid,a+rand(-.19,.24),l*.58,h*.26)
   const g=f+.13*l
   stem([base,mid,end],.008*l+.003,0x566638,f,g)
   for(let side=-1;side<=1;side++){
     const dir=a+side*rand(.61,1.23),p=side?mid:end
     const q=step(p,dir,rand(.16,.33),rand(.03,.18)),s=side?(f+g)*.5:g
     const tint=min(5,Math.floor(lit+rand(0,3.1))),c=greens[tint]
     // A narrow ribbon under the sheaf links both fans to the same branch.
     const j=pen(left(p,dir,.005,0),0x425b38,1,s)
     pen(left(p,dir,-.005,0),0x425b38,1,s)
     pen(q,0x648040,1,s+.03)
     index.push(j,j+1,j+2)
     const rise=rand(.04,.63),slope=rand(.35,.96),bend=rand(-.35,.29)
     for(let i=0;i<5;i++){
       const u=.25+i*.1875,delta=(i%2?-1:1)*(1.14-u)+bend
       const len=rand(.17,.35)*(near?1:1.16)
       blade(tween(p,q,u),dir+delta,len,len*rand(.052,.089),rise+rand(-.24,.22),
         slope+rand(-.22,.25),c,rand(.78,1.27),s+u*.03,near)
     }
   }
 }
 // Keep straight lengths between nodes. A taller cane has more of them,
 // shortest near the foot. The top bows further than the leaning shaft.
 const twigs=[],arching=[]
 function culm(x,z,h,dx,dz,r,near){
   const base=soil(x,z),n=near?6:4,N=Math.ceil(h/(near?.41:.55))
   const colour=any([0x375c49,0x547245,0x6a7d51,0x497156,0x6a8459])
   const at=u=>[x+dx*u*(.32+.68*u),base[1]+u*h,z+dz*u*(.32+.68*u)]
   const bearing=rand(0,tau),start=rand(.27,.49)
   let prev
   for(let i=0;i<=N;i++){
     const t=i/N,u=t-.048*sin(t*tau),p=at(u),s=u*u
     const w=r*(1-.81*u*u),gain=.58+.56*u
     prev=ring(p,w,n,colour,gain,s,prev)
     if(i&&i<N&&(near||u<.51)){
       if(near)prev=ring(at(u+.009/h),w*1.17,n,0x2b4333,gain,s,prev)
       prev=ring(at(u+.022/h),w*1.08,n,near?0xb2ac72:0x819357,gain,s,prev)
       if(near)prev=ring(at(u+.038/h),w*.97,n,colour,gain*.92,s,prev)
     }
     if(near&&x<8.3&&i===Math.round(N*2.24/h))arching.push([p,s])
     if(i===N)twigs.push([p,bearing+1.2+i])
     if(i!==N&&(u<start||rand()<(near?.31:.18)))continue
     let a=bearing+(i%2?PI:0)+rand(-.72,.72)
     const l=rand(.49,1.13)*(1.48-.81*u)
     // Keep the low branches parallel to the approach, and arch the
     // higher shoots over it. A walker should never meet a leaf head-on.
     if(x>6&&abs(z)<2.6&&u*h<2.42&&abs(p[2]+sin(a)*l)<1.36)
       a=cos(a)>0?Math.sign(z)*.41:PI-Math.sign(z)*.41
     branch(p,a,l,rand(.16,.51)*l,s,near&&u<.69,u*2.61)
   }
 }
 // The eastern opening is narrowest between the two forward canes. The
 // gaps to north, northeast and south are viewpoints; SW is the stream.
 for(const [x,z,h,dx,dz] of [
   [7.07,-1.29,4.9,-.76,.47],[7.73,-1.59,6.28,.47,1.15],
   [8.16,1.22,5.86,-.87,-.71],[6.82,1.63,4.28,-1.2,-.41],
   [9.64,-1.52,5.1,.4,-.51],[9.3,1.67,6.6,-.28,-.42]
 ])culm(x,z,h,dx,dz,rand(.038,.056),true)
 for(const [x,z,count,h,spread] of [
   [7.72,-2.29,4,5.8,.73],[8.13,2.38,4,4.8,.84],[10.16,2.37,3,6.1,.91],
   [10.35,-2.51,3,5,.76],[7.12,-4.91,4,6.32,.89],[3.21,-7.55,3,5.36,.67],
   [-2.74,-6.55,4,5.38,.94],[-6.57,-3.82,5,6.42,1.18],[-7.83,.43,4,5.2,1.02],
   [-1.96,7.33,3,5.01,.69],[3.35,6.16,4,5.4,.77],[6.63,4.15,3,4.69,.73]
 ]){
   const start=rand(0,tau)
   for(let i=0;i<count;i++){
     const a=start+i*2.4,d=spread*Math.sqrt((i+.4)/count)
     const H=h*rand(.62,1.15),lean=rand(.33,1.5)
     culm(x+d*cos(a),z+d*sin(a),H,lean*cos(a)-x*.076,lean*sin(a)-z*.072,H*rand(.006,.009),false)
   }
 }
 // The eastern path turns behind a screen of young bamboo.
 for(const [x,z,h,dx,dz] of [[6.61,.48,3.14,-.4,-.55],[6.18,.87,4.23,.8,-1.23],
   [6.4,1.26,3.88,.16,-.47],[6.62,1.41,4.78,.42,.46],
   [6.15,1.34,2.75,-.58,-1.06]])culm(x,z,h,dx,dz,.028,true)
 // A creeper follows a real low branch before its loose ends drop. The
 // runners differ in length and weight, so only one nearly grazes the pool.
 function creeper(x,z,dx,dz,height,hangs){
   const base=soil(x,z),a=Math.atan2(dz,dx),l=hypot(dx,dz)
   const reed=step(base,a,.15,height),knee=step(reed,a,l*.31,.43)
   const fork=step(knee,a+.12,l*.41,.08),tip=step(fork,a-.13,l*.28,-.13)
   const rod=[base,reed,knee,fork,tip]
   stem(rod,.026,0x4b6540,0,.085)
   branch(knee,a+.83,.83,.19,.04,true,1.66)
   branch(fork,a-.84,.56,.16,.064,true,1.97)
   branch(tip,a,.33,.04,.085,true,2.26)
   function leaf(p,dir,s,k){
     const q=step(p,dir,.052*k,-.026*k)
     const j=pen(left(p,dir,.004,0),0x77842f,.8,s)
     pen(left(p,dir,-.004,0),0x77842f,.8,s)
     pen(q,0x718841,1,s)
     index.push(j,j+1,j+2)
     const len=rand(.1,.168)*k,w=len*rand(.32,.46)
     const c=any([0x2d6643,0x468041,0x669746,0x92b550]),gain=rand(.72,1.2)
     const m=step(q,dir,len*.34,-.011)
     const j0=pen(q,c,gain*.63,s,.02)
     for(const side of [-1,1]){
       pen(left(q,dir,side*w*.64,.014),c,gain*.71,s,.17)
       pen(left(m,dir,w*side,.015*side),c,gain*(side>0?.82:1.15),s,.36)
     }
     pen(step(q,dir,len*.74,-len*.72),c,gain*1.13,s,.67)
     pen(step(m,dir,.023,-.015),c,gain*1.29,s,.34)
     index.push(j0,j0+1,j0+6,j0+1,j0+2,j0+6,j0+2,j0+5,j0+6,
       j0,j0+6,j0+3,j0+3,j0+6,j0+4,j0+4,j0+6,j0+5)
   }
   // Root to elbow, then over and under the arched cane.
   const path=[]
   for(let i=0;i<=44;i++){
     const t=i/11,b=min(3,Math.floor(t)),u=t-b,p=tween(rod[b],rod[b+1],u)
     const w=(1-i/58)*.046
     const q=left(p,a,w*sin(i*1.11),w*cos(i*1.11))
     path.push(q)
     if(i%2===0)leaf(q,a+(i%4?1.32:-1.54),i*.085/44,rand(.81,1.09))
   }
   stem(path.slice(0,12),.009,0x605d35,0,.021,true)
   stem(path.slice(11),.007,0x647038,.021,.085)
   for(const [i,len,side] of hangs){
     const p=path[i],s=i*.085/44,L=min(len,p[1]-.12),N=Math.ceil(L/.097)
     const cord=[]
     for(let j=0;j<=N;j++){
       const u=j/N,w=.046*sin(u*8+side)-.046*sin(side)
       const q=left(step(p,a,.21*sin(2.86*u),-L*u),a,w+side*.33*u,0)
       cord.push(q)
       if(j)leaf(q,a+(j%2?1.22:-1.32)+rand(-.55,.52),s+u*.56,1.21-.56*u)
     }
     stem(cord,.008,0x748340,s,s+.56,true)
   }
 }
 creeper(-5.98,-2.58,1.68,.87,1.09,[[26,1.04,-.4],[32,.72,1],[37,1.72,-1],[44,1.17,.24]])
 creeper(3.52,5.14,-1.24,-1.91,.82,[[22,.88,.22],[32,1.39,.74],[42,.79,-.49]])
 // Feathered fronds at the damp feet of the bamboos, off the walking line.
 for(const [x,z,size] of [[6.72,-1.65,.71],[7.51,1.63,.52],[9.54,-1.94,.84],
   [-5.73,-1.6,.63],[-6.41,1.36,.82],[-1.78,5.48,.52],[2.91,4.69,.73],[-.87,-5.45,.56]]){
   const base=soil(x,z),colour=any([0x45793e,0x668c45,0x85a34b])
   for(let j=0;j<6;j++){
     const a=j*2.4+rand(-.39,.39),h=rand(.75,1.12),l=size*rand(.55,1.11)
     const points=[]
     for(let i=0;i<=8;i++){
       const t=i/8,p=step(base,a,l*t*t,l*t*(h+.84-1.27*t))
       points.push(p)
       if(i<2)continue
       for(const side of [-1,1]){
         const w=l*(.037+.193*sin(t*PI))
         blade(p,a+side*(1.21-.42*t),w,.142*w,.84-t,.19,colour,rand(.7,1)+.23*t,t*.17)
       }
     }
     stem(points,.006,0x7d9038,0,.17)
   }
 }
 // The lower sprays of the four forward canes share a high, uneven arch.
 // On the hill it cuts across the view. At the water it is overhead.
 for(const [p,s] of arching){
   const a=p[2]<0?2.04:-2.28,l=p[2]<0?1.17:1.35
   const h=p[2]<0?.53:.39
   branch(p,a,l,h,s,true,1.19)
   branch(step(p,a,l*.42,h*.74),a+.39,l*.53,.14,s+.065*l,true,1.38)
 }
 // Short companion shoots break the upright outline against the light.
 for(const [p,a] of twigs)if(rand()<.84)branch(p,a,rand(.29,.67),rand(.09,.35),1,false,2.28)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('flex',new T.Float32BufferAttribute(flex,2))
 geo.setIndex(index);geo.computeVertexNormals()
 const breeze={value:0}
 const paint=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 function wind(shader){
   shader.uniforms.breeze=breeze
   shader.vertexShader='uniform float breeze; attribute vec2 flex; varying float blade;\n'+
     shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float phase=breeze*1.13+position.x*.57+position.z*.36;
       float sway=sin(phase)+.37*sin(phase*1.83+position.y*.58);
       float flutter=sin(phase*2.15+position.z*4.+position.y*2.);
       transformed.xz+=vec2(.067,.036)*flex.x*sway;
       transformed.y+=.018*flex.y*flutter;
       transformed.z+=.013*flex.y*flutter;
       blade=min(1.,flex.y*5.);`)
 }
 paint.onBeforeCompile=shader=>{
   wind(shader)
   shader.fragmentShader='varying float blade;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     #if NUM_DIR_LIGHTS > 0
       float thin=blade*max(0.,-dot(normal,directionalLights[0].direction));
       outgoingLight+=diffuseColor.rgb*thin*directionalLights[0].color*vec3(.18,.22,.09);
     #endif
     #include <opaque_fragment>`)
 }
 const stand=new T.Mesh(geo,paint)
 stand.name='隔篁竹 · 蒙络摇缀'
 stand.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 stand.customDepthMaterial.onBeforeCompile=wind
 stand.castShadow=stand.receiveShadow=true
 root.add(stand)
 return function(t,span){
   if(span<45)breeze.value=t
 }
}
