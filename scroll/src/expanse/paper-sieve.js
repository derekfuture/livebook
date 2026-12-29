// 《纸的发明》三下 47–48 · 竹帘抄起一层浆。槽与帘取意于七上历史 85 的想象图。
// 帘丝与纤维为近看放大、抽稀。末帧仍是湿纸，器具尺寸、入水轨迹均为示意。
window.ShanPaperSieve=function(T,root){
 'use strict'
 const {batch,rand,mix,any}=window.ShanBrush(T,root,71947)
 const {sin,cos,PI,max,min,sqrt}=Math,tau=2*PI,both=[-1,1],level=.66
 function ease(a,b,x){
   const k=min(1,max(0,(x-a)/(b-a)))
   return k*k*(3-2*k)
 }
 function grain(w,h,pixel){
   const data=new Uint8Array(w*h*4)
   for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
     data[k]=data[k+1]=data[k+2]=min(255,max(0,255*pixel(i,j)))
     data[k+3]=255
   }
   const map=new T.DataTexture(data,w,h)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
   map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true
   return map
 }
 function mapped(b,uv,name,parent,mat){
   const m=b.finish(name,parent,mat)
   m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   m.receiveShadow=true
   return m
 }

 // The board grain follows the long edge, turning onto the worn bevels.
 const streak=Array.from({length:128},()=>rand(.58,1))
 const wood=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:grain(256,128,(i,j)=>{
   const a=tau*i/256,v=128+j+1.6*sin(a+j*.049)+1.2*cos(a*2-j*.098)+.41*cos(4*a+j*.19)
   return mix(streak[v&127],streak[(v+1)&127],v%1)+rand(-.05,.05)+.08*sin(v*.54)
 })})
 function boards(parent,name){
   const b=batch(),uv=[]
   function plank(x,y,z,w,h,d,c){
     const alongX=w>d,L=alongX?w:d,m=(alongX?d:w)/2,n=h/2,r=min(.009,m*.22,n*.2)
     const p=[[-m,-n+r],[-m+r,-n],[m-r,-n],[m,-n+r],[m,n-r],[m-r,n],[-m+r,n],[-m,n-r]]
     const section=s=>p.map(([a,v])=>alongX?[x+s*L/2,y+v,z+a]:[x-a,y+v,z+s*L/2])
     const left=section(-1),right=section(1),u=rand()
     let v=rand()
     for(let i=0;i<8;i++){
       const j=(i+1)%8,end=v+Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])*3.65
       b.plane(left[i],left[j],right[j],right[i],c,i%2?1:i===4||i===6?1.27:.83)
       uv.push(u,v,u,end,u+L*.73,end+.024,u+L*.73,v+.024)
       v=end
     }
     for(const side of [left,right])for(const face of [[0,1,2,3],[0,3,4,7],[7,4,5,6]]){
       b.plane(...face.map(i=>side[i]),c,.74)
       for(const i of face)uv.push(p[i][0]*5,p[i][1]*3)
     }
   }
   function finish(){
     const m=mapped(b,uv,name,parent,wood)
     m.castShadow=true
   }
   return {plank,finish}
 }
 const vat=boards(root,'抄槽 · 槽板与底木'),joints=batch()
 vat.plank(0,.114,0,1.55,.08,1.016,0x6d4932)
 for(const s of both){
   vat.plank(.553*s,.04,0,.149,.08,1.044,0x694530)
   for(const [y,h,c] of [[.235,.19,0x8c5738],[.425,.19,0xa26940],[.608,.176,0x915936],[.738,.084,0xc48a52]]){
     const rim=y>.7
     vat.plank(0,y,s*(rim?.493:.488),rim?1.60:1.54,h,rim?.094:.066,c)
     vat.plank(s*(rim?.753:.738),y,0,rim?.094:.068,h,rim?.892:.91,c)
   }
   // Darker marks left by the slurry on the inner walls.
   joints.box(0,level+.018,s*.454,1.41,.04,.004,0x716048)
   joints.box(s*.703,level+.018,0,.004,.04,.91,0x716048)
   for(const end of both){
     const x=end*.666
     joints.box(x,.414,s*.527,.076,.56,.024,0x79472c)
     for(const y of [.234,.42,.605])joints.oval(x,y,s*.537,.012,.012,.003,0x4c3021,7)
     joints.oval(x,.779,s*.493,.014,.003,.014,0x70422a,8)
   }
 }
 vat.finish()
 joints.finish('木销与水痕')
 // One continuous picking surface across the gaps between bamboo splints.
 const target=new T.Mesh(new T.BoxGeometry(1.16,.054,.70),new T.MeshBasicMaterial({visible:false}))
 target.name='竹帘';root.add(target)
 const frame=boards(target,'帘框'),mat=batch()
 for(const s of both){
   frame.plank(s*.556,0,0,.048,.048,.70,0x985527)
   frame.plank(0,0,s*.33,1.064,.04,.04,0xb67135)
   for(const end of both){
     const z=.329*end
     mat.oval(.555*s,.023,z,.008,.003,.008,0x512f1a,7)
     for(let j=-1;j<=1;j++){
       const x=s*(.505+j*.006)
       mat.cord([[x,-.012,z-.021],[x,.021,z-.021],[x+.004*s,.021,z+.021],[x+.004*s,-.012,z+.021]],
         .0026,0x623822,.0026,4)
     }
   }
 }
 frame.finish()
 const count=73,step=.62/count
 for(let i=0;i<count;i++){
   const z=-.31+(i+.5)*step,w=step*rand(.315,.405),h=rand(-.001,.001)
   const c=any([0xdfb05f,0xc7964b,0xe6b868,0xc8924a,0xe1a85b])
   mat.cloth(3,3,(u,v,j,k)=>[mix(-.534,.534,u),h+[0,.003,.003,-.001][k],z+w*[-1,-.53,.84,1][k]],c,
     (u,v,j,k)=>[.58,1.13,.92,.39][k]*(j===0||j===3?.76:1),true)
 }
 for(let i=-5;i<=5;i++){
   const x=i*.096
   for(const s of both)mat.branch([x+s*.0023,.004,-.313],[x+s*.0023,.004,.313],.0018,0x704424,.0018,4)
   for(let j=0;j<count;j+=5){
     const z=(j+.5)*step-.31
     mat.plane([x-.005,.006,z-.002],[x-.005,.006,z+.002],[x+.005,.006,z+.002],[x+.005,.006,z-.002],0xa5703a)
   }
 }
 mat.finish('竹篾与缚线',target)

 // Lay fibres in short uneven arcs. Both surfaces use the same stock, with
 // the flecks more dispersed in the water than on the drained sheet.
 function fibres(b,uv,n,w,d,y,palette){
   for(let i=0;i<n;i++){
     const x=rand(-w,w),z=rand(-d,d),a=rand(0,PI),dx=cos(a),dz=sin(a)
     const len=rand(.007,.032),r=rand(.00065,.0022),bend=rand(-.005,.005)
     b.cloth(3,1,(u,v)=>{
       const l=len*(u-.5),offset=bend*sin(PI*u)+(v-.5)*r*(.4+1.9*sin(PI*u))
       uv.push(.5,.5)
       return [x+l*dx-offset*dz,y,z+l*dz+offset*dx]
     },any(palette),1,true)
   }
 }
 const stock=grain(128,128,(x,y)=>.91+rand(-.17,.17)+.055*sin(.47*x+.26*y)*cos(.16*y))
 const bath=batch(),bathUV=[]
 bath.cloth(28,18,(u,v)=>{
   bathUV.push(2*u,1.3*v)
   return [1.418*(u-.5),level,.918*(v-.5)]
 },0x92bfc0,(u,v)=>rand(.88,1.11)*(.75+.25*ease(0,.13,min(u,v,1-u,1-v)))*
   (1+.083*sin(12*u+7*v)+.087*cos(18*v-7*u)+.08*sin(45*v+11*u)),true)
 for(let i=0;i<65;i++){
   const x=rand(-.585,.585),z=rand(-.428,.428),w=rand(.019,.103),h=rand(.001,.006)
   bath.cloth(5,1,(u,v)=>{
     bathUV.push(u,v)
     return [x+w*u,level+.002,z+h*(v*sin(PI*u)+sin(5*u))]
   },0xeaf6eb,rand(.64,1.24),true)
 }
 fibres(bath,bathUV,330,.675,.424,level+.0015,[0xfef4cd,0xf3efdf,0xdcdab7,0x81968a])
 const water=mapped(bath,bathUV,'浆水 · 散纤维',root,new T.MeshLambertMaterial({
   vertexColors:true,map:stock,transparent:true,opacity:.81
 }))
 water.renderOrder=2
 const film=batch(),filmUV=[]
 film.cloth(46,28,(u,v,i,j)=>{
   const dx=i===0||i===46?rand(-.007,.007):0,dz=j===0||j===28?rand(-.007,.007):0
   filmUV.push(2*u,1.2*v)
   return [(u-.5)*1.016+dx,.009+rand(-.0008,.0008),.572*(v-.5)+dz]
 },0xfffdf0,(u,v)=>rand(.85,1.1)*(.77+.23*ease(0,.05,min(u,v,1-u,1-v))),true)
 fibres(film,filmUV,570,.492,.269,.0102,[0xb29a6f,0xe0cfab,0xcdba94,0xfffee9,0xebe2c1])
 const sheet=mapped(film,filmUV,'留在帘上的一层湿纸',target,new T.MeshPhongMaterial({
   map:stock,vertexColors:true,transparent:true,specular:0x6e7b72,shininess:17
 }))
 sheet.renderOrder=1
 // The same landing points feed the drops and ripples. No particle history
 // is needed, so scrubbing backwards or jumping straight to either end works.
 const drops=Array.from({length:24},(_,i)=>({
   x:rand(-.504,.504),z:i%3?rand(.09,.297):rand(-.284,.10),
   phase:rand(),cycle:rand(.48,.77),r:rand(.0052,.0095),until:rand(.72,.97)
 }))
 const matrix=new T.Matrix4()
 function instances(name,geometry,color,n){
   const obj=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color}),n)
   obj.name=name;obj.frustumCulled=false
   obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
   root.add(obj)
   return obj
 }
 const bead=new T.SphereGeometry(1,6,5),p=bead.attributes.position
 for(let i=0;i<p.count;i++){
   const width=.81-.38*p.getY(i)
   p.setXYZ(i,width*p.getX(i),p.getY(i),width*p.getZ(i))
 }
 const beads=instances('帘底漏水',bead,0xdbf7f4,drops.length)
 const ring=new T.RingGeometry(.908,1,24);ring.rotateX(-PI/2)
 const ripples=instances('落水处',ring,0xe6f1dc,drops.length+4)
 function put(obj,x,y,z,r,h){
   matrix.makeScale(r,h,r).setPosition(x,y,z)
   obj.setMatrixAt(obj.count++,matrix)
 }
 function pose(f,t=0){
   const plunge=ease(.06,.33,f),lift=ease(.43,.69,f),show=ease(.69,.99,f)
   const swish=ease(.23,.35,f)*(1-ease(.43,.59,f))*sin((f-.23)*36)
   const tip=.19+.062*ease(.07,.18,f)-.252*ease(.18,.33,f)+.027*lift+.27*show
   target.position.set(.032*swish,.87+.022*ease(0,.055,f)-.302*plunge+.33*lift+.18*show,
     .13-.186*ease(.01,.29,f)+.103*ease(.31,.57,f)-.047*show)
   target.rotation.set(tip,0,.012*swish,'ZXY')
   target.updateMatrix()
   const load=ease(.333,.524,f)
   water.material.opacity=.82-.24*ease(.17,.31,f)*(1-ease(.46,.565,f))
   sheet.visible=load>0
   sheet.material.opacity=load*(.72+.198*ease(.51,.91,f))
   sheet.material.color.setRGB(.41+.35*lift,.71+.16*lift,.87+.13*lift)
   beads.count=ripples.count=0
   if(f>.13&&f<.6){
     for(const s of both)for(const e of both){
       const a=(t*1.48+(s+e*2)*.19+1)%1
       const r=(.023+.061*a)*sin(PI*ease(.13,.60,f))
       if(r>.005)put(ripples,target.position.x+s*.526,level+.003,target.position.z+e*.292,r,1)
     }
   }
   if(f>.515&&f<.97){
     const m=target.matrix.elements
     for(const d of drops){
       const h=m[1]*d.x-m[5]*.005+m[9]*d.z+m[13]-level
       const r=d.r*ease(.01,.075,h)*(1-ease(d.until-.09,d.until,f))
       if(r<.0005)continue
       const age=(t+d.phase)%d.cycle,fall=sqrt(2*h/9.81)
       const x=m[0]*d.x+m[8]*d.z+m[12],z=m[10]*d.z+m[14]
       const stream=(1-ease(.56,.77,f))*ease(.79,.54,d.cycle)
       if(stream>.16)put(beads,x,level+h*.5,z,r*stream*(.82+.18*sin(t*34+d.phase*13)),h*.5)
       else if(age<fall)put(beads,x,level+h-4.905*age*age,z,r,r*(4.4-2.1*age/fall))
       else if(age<fall+.23)put(ripples,x,level+.003,z,r*(1+42*(age-fall)),1)
     }
   }
   for(const obj of [beads,ripples]){
     obj.visible=!!obj.count
     if(obj.visible)obj.instanceMatrix.needsUpdate=true
   }
 }
 pose(0)
 return {pose,target}
}
