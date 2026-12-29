// 语文必修上册 33 页，1961 年安江早稻。参照《深圳植物志》稻的形态
// 和《作物学报》2007, 33(4):652 的枝梗分布，布色、位置、姿态为拟景。
window.ShanRiceHill=(()=>{
 'use strict'
 const {sin,cos,PI,max,min,abs}=Math,tau=PI*2
 function make(T){
   const root=new T.Group(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
   root.name='安江 · 一蔸早稻'
   const xyz=[],rgb=[],ids=[],weights=[],tri=[],bones=[],wind=[]
   const color=new T.Color(),up=V(0,1,0),east=V(1,0,0)
   let seed=196107
   const rnd=()=>(seed=seed*16807%2147483647)/2147483647
   const range=(a,b)=>a+(b-a)*rnd()
   function morph(t){
     t=min(1,max(0,t));return t*t*(3-2*t)
   }
   function joint(parent,name,pivot){
     const b=new T.Bone()
     b.name=name;b.idInRig=bones.length
     if(parent)parent.add(b)
     bones.push(b)
     b.bend=(x,z)=>{
       b.rotation.set(x,0,z)
       b.position.copy(pivot).applyQuaternion(b.quaternion).negate().add(pivot)
     }
     return b
   }
   const fixed=joint(null,'根际',V())
   let a=fixed,b=fixed,blend=0
   function attach(first,second=first,t=0){a=first;b=second;blend=t}
   function point(p,ink,k=1){
     const i=xyz.length/3
     xyz.push(p.x,p.y,p.z)
     color.set(ink)
     rgb.push(color.r*k,color.g*k,color.b*k)
     ids.push(a.idInRig,b.idInRig,0,0)
     weights.push(1-blend,blend,0,0)
     return i
   }
   function join(start,n,closed=true){
     for(let j=0;j<(closed?n:n-1);j++){
       const l=start+j,r=start+(j+1)%n
       tri.push(l-n,r-n,l,l,r-n,r)
     }
   }
   function perpendicular(d){
     return V().crossVectors(d,abs(d.y)>.94?east:up).normalize()
   }
   function tube(path,n,radius,ink,skin){
     let u
     for(let i=0;i<path.length;i++){
       const p=path[i],t=i/(path.length-1),r=radius(t,i)
       const d=path[min(i+1,path.length-1)].clone().sub(path[max(0,i-1)]).normalize()
       if(!u)u=perpendicular(d)
       const v=V().crossVectors(d,u).normalize()
       u=V().crossVectors(v,d).normalize()
       if(skin)skin(p.y)
       const start=xyz.length/3
       for(let j=0;j<n;j++){
         const s=j*tau/n
         const q=p.clone().addScaledVector(u,r*cos(s)).addScaledVector(v,r*sin(s))
         if(p.y===0){q.y=0;attach(fixed)}
         point(q,ink,.84+.20*t+.10*cos(s))
       }
       if(i)join(start,n)
     }
   }
   // Each spikelet is a closed, laterally compressed husk with a short tip.
   // The two staggered rings give separate lit and shaded sides. Its stalk
   // starts exactly on the branch segment, including on the inner branches.
   function grain(base,d,axis,amount,near,tone){
     const dir=d.clone().addScaledVector(axis,amount).normalize()
     const u=perpendicular(dir),v=V().crossVectors(dir,u)
     const length=range(.0081,.00995),width=range(.00155,.00199)
     const p=base.clone().addScaledVector(dir,range(.0021,.0045))
     const ink=tone<.2?0xb4b458:tone>.78?0xd4b759:0xc8ba5d
     const k=range(.87,1.10),m=near?4:3
     const l=point(base.clone().addScaledVector(u,-.00029),0x9b9a44)
     point(base.clone().addScaledVector(u,.00029),0xa8a14e)
     const butt=point(p,0x9c993b,.83*k)
     tri.push(l,l+1,butt)
     for(let r=0;r<2;r++)for(let j=0;j<m;j++){
       const phi=(j+.47*r)*tau/m
       const q=p.clone().addScaledVector(dir,(r?.71:.27)*length)
       q.addScaledVector(u,width*cos(phi)).addScaledVector(v,.75*width*sin(phi))
       point(q,ink,k*(.98+.16*cos(phi)+.06*r))
     }
     join(butt+m+1,m)
     const tip=point(p.clone().addScaledVector(dir,length),0xb9a04a,.95*k)
     for(let j=0;j<m;j++){
       const f=butt+1+j,g=butt+1+(j+1)%m
       tri.push(butt,g,f,f+m,g+m,tip)
     }
   }
   function sample(path,t){
     const q=t*(path.length-1),j=min(Math.floor(q),path.length-2)
     return path[j].clone().lerp(path[j+1],q-j)
   }
   function fruit(path,count,start,near,tone){
     const d=path[path.length-1].clone().sub(path[0]).normalize()
     const u=perpendicular(d),v=V().crossVectors(d,u)
     const angle=range(0,tau)
     for(let i=0;i<count;i++){
       const t=start+(1-start)*i/(count-1)
       const p=sample(path,t),phi=angle+2.78*i
       const axis=u.clone().multiplyScalar(cos(phi)).addScaledVector(v,sin(phi))
       const dir=sample(path,min(1,t+.1)).sub(sample(path,max(0,t-.1))).normalize()
       dir.y-=.22
       grain(p,dir,axis,i===count-1?.07:range(.33,.62),near,tone+range(-.23,.23))
     }
   }
   function panicle(neck,angle,dip,near,index){
     const forward=V(cos(angle),0,sin(angle)),side=V(-sin(angle),0,cos(angle))
     const arc=range(.213,.244),start=range(.63,.94),end=dip
     const rachis=[neck],tone=range(.22,.76)
     const axis=t=>forward.clone().multiplyScalar(sin(start+(end-start)*t))
       .addScaledVector(up,cos(start+(end-start)*t)).addScaledVector(side,.06*sin(5*t+index)).normalize()
     for(let j=1;j<=12;j++)rachis.push(rachis[j-1].clone().addScaledVector(axis((j-.5)/12),arc/12))
     tube(rachis,4,t=>.00138-.00096*t,0xa69f4b)
     // Lower primary branches carry more secondary branches. Upper ones
     // shorten towards the tip of the drooping panicle.
     let secondary=0
     for(let j=0;j<12;j++){
       const t=(j+1)/12,base=rachis[j+1],tangent=axis(t)
       const normal=V().crossVectors(tangent,side).normalize()
       const phi=j*2.37+angle
       const spread=side.clone().multiplyScalar(cos(phi)).addScaledVector(normal,sin(phi))
       const long=[4,4,4,3,3,3,2,2,2,1,1,0][j]
       const length=(.103-.065*t*t)*range(.92,1.07)
       const branch=[base]
       for(let m=1;m<=4;m++){
         const f=(m-.5)/4
         const direction=tangent.clone().addScaledVector(spread,.40-.18*f)
         direction.y-=.32+f*(1.74-.82*t)
         branch.push(branch[m-1].clone().addScaledVector(direction.normalize(),length/4))
       }
       tube(branch,3,f=>.00061-.00033*f,0xb2a34d)
       for(let k=0;k<long;k++){
         const q=.10+.109*k,origin=sample(branch,q)
         const d=sample(branch,q+.15).sub(origin).normalize()
         const wing=V().crossVectors(d,spread).normalize().multiplyScalar(k%2?1:-1)
         d.addScaledVector(wing,.45).addScaledVector(spread,.19).normalize()
         const w=range(.027,.042)
         const mid=origin.clone().addScaledVector(d,w*.53)
         d.y-=.51
         const end=mid.clone().addScaledVector(d.normalize(),w*.47)
         // Submillimetre secondary twigs are two-sided ribbons.
         const fork=[origin,mid,end]
         for(let i=0;i<3;i++){
           const r=.00036-.00008*i
           const first=point(fork[i].clone().addScaledVector(wing,-r),0xa89d43)
           point(fork[i].clone().addScaledVector(wing,r),0xb4a959)
           if(i)join(first,2,false)
         }
         fruit(fork,3+((index+secondary++)%2),.26,near,tone)
       }
       fruit(branch,5+(j%2),.09+.115*long,near,tone)
     }
   }
   function blade(at,angle,length,width,rank,skin){
     const out=V(cos(angle),0,sin(angle)),side=V(-sin(angle),0,cos(angle))
     const phase=range(0,tau),tip=range(2.23,2.81)-.49*rank
     const hue=[0x909338,0x818d32,0x788832,0x87983c][rank]
     const p=at.clone(),rise=range(.15,.45)
     for(let i=0;i<=16;i++){
       const t=i/16,bend=rise+(tip-rise)*t**1.28
       if(i)p.addScaledVector(out,sin(bend)*length/16).addScaledVector(up,cos(bend)*length/16)
         .addScaledVector(side,.11*sin(phase+t*3)*length/16)
       const normal=out.clone().multiplyScalar(-cos(bend)).addScaledVector(up,sin(bend))
       const twist=.46*sin(phase+3*t)+.43*t
       const across=side.clone().multiplyScalar(cos(twist)).addScaledVector(normal,sin(twist))
       const edge=width*(.6+.46*sin(PI*t))*(1-t**3.25)
       const c=rank===0&&i>12?0xbc9c4b:hue
       const k=.82+.21*t+.09*sin(t*4+phase)
       skin(p.y)
       const first=point(p.clone().addScaledVector(across,-edge),c,k)
       point(p.clone().addScaledVector(normal,-edge*.31),c,k*1.32)
       point(p.clone().addScaledVector(across,edge),c,k*.86)
       if(i)join(first,3,false)
     }
   }
   // A small, unbleached strip tied to one culm. Both loose ends share
   // their attachment at the knot and move independently of the panicles.
   function cloth(p,top){
     attach(top)
     const linen=0xc4b797,shadow=0x9e8d70
     const knot=p.clone().add(V(.003,0,.007))
     tube([-.012,-.009,0,.009,.012].map(y=>p.clone().add(V(0,y,0))),12,
       (_,i)=>[.006,.007,.0062,.0076,.006][i],linen)
     tube([-.012,-.008,.006,.011].map(x=>knot.clone().add(V(x,x*.32,0))),8,
       (_,i)=>[.003,.009,.008,.004][i],shadow)
     for(const sign of [-1,1]){
       const loose=joint(top,'布尾',knot)
       wind.push(t=>loose.bend(.085*sin(3*t+sign),.086*cos(3.4*t+sign)+.048*sin(t*5)))
       const len=sign<0?.087:.127
       for(let i=0;i<=12;i++){
         const f=i/12
         attach(top,loose,f)
         const q=knot.clone().add(V(sign*len*(.63*f-.32*f*f),-len*f,.022*sin(f*4)+.051*f))
         const first=xyz.length/3
         for(let j=0;j<4;j++){
           const k=(j-1.5)*.0063
           point(q.clone().add(V(k,sign*k*.31+(i===12?.003*cos(j*2):0),.003*sin(f*7+j)+k*sin(f*2))),
             linen,.88+.08*cos(j*2+f*6))
         }
         if(i)join(first,4,false)
       }
     }
   }
   // Tiller neck x,z, height, azimuth and final inclination from vertical.
   // A narrow shared footprint opens gradually into distinct drooping heads.
   const shoots=[
     [.018,.142,1.106,2.62,2.88],[-.128,.069,.995,2.97,2.76],[.131,.079,.978,.16,2.82],
     [-.058,-.024,1.147,3.48,2.93],[.031,-.041,1.170,-.37,2.76],
     [.114,-.082,1.069,-.90,2.83],[-.031,-.121,1.015,-1.91,2.73],
     [.080,.032,1.089,.78,2.84],[-.097,.007,1.058,2.29,2.94],
     [-.068,.093,.919,1.88,2.97],[.107,-.014,.898,.88,2.77]
   ]
   shoots.forEach(([x,z,h,angle,dip],i)=>{
     const base=V(.18*x,0,.18*z),neck=V(x,h,z),tilt=V(cos(angle),0,sin(angle))
     const lower=joint(fixed,'稻秆 '+(i+1),base)
     const upper=joint(lower,'穗颈 '+(i+1),V(x*.7,h*.70,z*.7))
     const phase=range(0,tau),strength=range(.8,1.16)
     wind.push(t=>{
       const wave=.016*sin(1.87*t+3*x)+.007*sin(3.45*t+2*z+phase)
       lower.bend(.005*cos(2*t+z),wave*strength)
       upper.bend(.010*sin(t*2+phase),.03*sin(t*1.87-.61+3*x)+.009*cos(t*4.57+phase))
     })
     const skin=y=>attach(lower,upper,morph((y/h-.38)/.30))
     const path=t=>{
       const p=base.clone().lerp(neck,t)
       p.addScaledVector(tilt,.045*(t**10-t))
       return p
     }
     const nodes=[.23,.422,.602,.765].map(f=>f+range(-.025,.025))
     const stalk=[0,.075,...nodes.flatMap(t=>[t-.012,t,t+.009]),.88,.93,.97,1]
     if(i===0)stalk.splice(11,0,.692)
     tube(stalk.map(path),6,(_,j)=>(.0044-.00265*stalk[j])*(nodes.includes(stalk[j])?1.28:1),
       i%3===0?0x909139:0xa5a744,skin)
     // Alternate the blades on two sides, wrapped at the sheath and
     // narrowing to a sharp point. The upper flag leaf is more erect.
     const bearing=i===0?.17:angle+range(-.74,.78)
     nodes.forEach((t,k)=>{
       const dir=bearing+(k%2?PI:0)+range(-.15,.15)
       const len=[.42,.51,.434,.314][k]*range(.85,1.10)
       blade(path(t),dir,len,range(.0069,.0094),k,skin)
     })
     attach(upper)
     panicle(neck,angle,dip,i<3,i)
     if(i===0)cloth(path(.692),upper)
   })
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
   geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
   geometry.setIndex(tri)
   geometry.computeVertexNormals()
   const mesh=new T.SkinnedMesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
   mesh.name='早稻 · 穗轴与枝梗'
   mesh.add(fixed)
   mesh.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
   mesh.boundingSphere=new T.Sphere(V(0,.64,0),.86)
   mesh.receiveShadow=true
   root.add(mesh)
   function update(t=0){for(const drift of wind)drift(t)}
   update()
   return {root,update}
 }
 return {make}
})()
