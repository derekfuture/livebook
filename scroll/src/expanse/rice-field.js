// July at Anjiang in the school text. The fields fill the floor of a
// valley south of the river, with the central path open to the visitor.
window.ShanRiceField=(()=>{
 'use strict'
 const {sin,cos,abs,min,max,hypot,PI}=Math
 const lane=z=>-.93+.66*sin(.21*z)-.084*z
 const cross=x=>.78+.17*x+.12*sin(.69*x)
 // A single phase for light travelling over the panicles and sound.
 const wind=(x,z,t)=>.53+.31*sin(1.86*t-.82*x-.31*z)+.15*sin(2.63*t-.52*z+.27*x)
 function make(T,root,land){
   const {batch}=ShanRail.meshKit(T,root)
   const ground=(x,z)=>land.ground(root.position.x+x,root.position.z+z)-12
   let seed=196107
   const r=()=>((seed=seed*16807%2147483647)/2147483647)
   const time={value:0},detail=new T.Group()
   root.add(detail)
   // Each path is laid over samples of the actual terrain. Its thin
   // flanks end in the soil. There is no separate field-sized base.
   const earth=batch(),dust=0xc5a161
   function bund(axis,start,end,w,step){
     const bend=axis?cross:lane
     const point=(along,offset)=>axis?[along,bend(along)+offset]:[bend(along)+offset,along]
     earth.grid(110,8,(u,v)=>{
       const j=v*2-1,t=start+(end-start)*u
       const [x,z]=point(t,j*w*(1+.06*sin(t*2.2)))
       const y=.126-.177*j**6+.016*r()+step
       earth.point([x,ground(x,z)+y,z],abs(j)>.68?0x859249:dust,.72+.28*r()-.12*abs(j))
     })
     for(let i=0;i<460;i++){
       const t=start+r()*(end-start),[x,z]=point(t,(i%2?1:-1)*w*(.7+.48*r()))
       if(axis&&abs(lane(z)-x)<.4||!axis&&abs(cross(x)-z)<.3)continue
       const y=ground(x,z)+.05
       for(let j=0;j<3;j++){
         const h=.07+.17*r(),q=2*PI*r()
         earth.panel([x-.017,y,z],[x+.017,y,z],[x+h*cos(q),y+h,z+h*sin(q)],[x+h*cos(q),y+h,z+h*sin(q)+.005],
           j?0x899444:0xc4ba64,[.5,.63,1.22,1])
       }
     }
   }
   bund(false,-22,21,.59,0)
   bund(true,-14,15,.42,-.024)
   // Worn edges and very small broken straw along the path. Use the
   // same crown as the underlying bund, with a bare patch for the folder.
   for(let i=0;i<470;i++){
     const v=9.2*r()-4.6,j=(r()-.5)*1.62
     const u=lane(v)+j*.59*(1+.06*sin(v*2.2))
     if(hypot(u+.89,v-1.13)<.31)continue
     const y=.151-.177*j**6,a=r()*PI
     const dx=.045*cos(a),dz=.045*sin(a)
     if(abs(j)>.47||r()<.19)earth.spar([u-dx,y,v-dz],[u+dx,y+.002,v+dz],
       .002+.004*r(),i%2?0x84683d:0xe9bd74,.001,3)
   }
   earth.build('田埂').castShadow=false
   // The folder was left on the path. Nothing identifies the school or
   // claims to reproduce a particular object.
   const folder=batch()
   folder.box(0,.009,0,.294,.017,.395,0x6d4026)
   folder.box(0,.032,0,.265,.033,.364,0xe6d3a5)
   for(let i=0;i<3;i++)folder.box(.004*i,.046+.003*i,-i*.002,.26,.003,.36,0xf9e7c3)
   folder.box(-.009,.059,-.006,.297,.011,.394,0x254e4b)
   folder.box(-.145,.036,0,.028,.063,.397,0x37362d)
   folder.box(-.119,.067,0,.005,.003,.386,0xae915e)
   folder.box(-.013,.066,-.08,.142,.003,.064,0xcebd94)
   folder.box(-.013,.068,-.08,.128,.002,.05,0x45615b)
   folder.box(-.013,.07,-.08,.12,.002,.044,0xd9cfb0)
   const book=folder.build('讲义夹',detail)
   book.position.set(-.89,.132,1.13)
   book.rotation.y=-.73
   // The distant crop is painted in overlapping clumps. Individual leaves
   // and hanging heads replace the larger brushwork close to the reader.
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
   mat.onBeforeCompile=s=>{
     s.uniforms.riceTime=time
     s.vertexShader='uniform float riceTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
       vec2 uvField=instanceMatrix[3].xz;
       float gust=.53+.31*sin(1.86*riceTime-dot(uvField,vec2(.82,.31)))+
          .15*sin(2.63*riceTime+dot(uvField,vec2(.27,-.52)));
       float flex=position.y*position.y;
       vec2 lean=vec2(.169*gust-.056,.028*sin(2.4*riceTime+uvField.y));
       transformed.xz+=flex*vec2(dot(lean,instanceMatrix[0].xz),dot(lean,instanceMatrix[2].xz));
       transformed.y-=.046*flex*gust;
       vColor.rgb*=.79+.32*gust+.075*sin(uvField.y*9.7+uvField.x*16.);
       #include <project_vertex>`)
   }
   mat.customProgramCacheKey=()=> 'paddy-wave-1'
   const m=new T.Matrix4(),tone=new T.Color()
   function grain(near){
     const form=batch()
     const leafCount=near?10:5
     for(let i=0;i<leafCount;i++){
       const a=2*PI*i/leafCount,h=i%3===0?.92:.65+.29*r()
       const spread=near?.21+.145*r():.33+.21*r()
       form.grid(near?3:2,1,(u,v)=>{
         const f=spread*(.16+.84*u*u)
         const side=(v-.5)*(near?.033:.154)*(1-.98*u**3)
         form.point([f*cos(a)-side*sin(a),h*(1.37*u-.37*u*u),f*sin(a)+side*cos(a)],
           i%3?0x658138:0x8b9a44,.24+u*(.72+.23*v))
       })
     }
     for(let i=0;i<(near?5:3);i++){
       const a=i*2.398,h=.91+.14*r(),d=.04+.08*i/(near?4:2)
       form.grid(near?6:3,1,(u,v)=>{
         const spread=d+u*.213
         const side=(v-.5)*(near?.011:.044)*(1-.76*u*u)
         form.point([cos(a)*spread-sin(a)*side,h-.65*(u-.29)**2,spread*sin(a)+side*cos(a)],
           i%3?0xb29f3c:0xb5ac56,.81+.46*v+.14*sin(u*16))
       })
       if(near){
         form.spar([0,0,0],[d*cos(a),h-.052,d*sin(a)],.005,0x889330,.002,3)
         for(let j=1;j<10;j++){
           const u=j*.092,l=.041+.048*r(),v=d+u*.213,y=h-.65*(u-.29)**2
           const x=v*cos(a),z=v*sin(a),dx=.051*(r()-.5),dz=.064*(r()-.5)
           form.panel([x,y,z],[x+.003,y,z+.001],[x+dx+.008,y-l,z+dz],[x+dx-.004,y-l,z+dz+.009],j%3?0xd4b84c:0xa9a33f,[.73,.84,1.4,.98])
         }
       }
     }
     return form.build('禾',new T.Group()).geometry
   }
   // Cull groups of stalks, preserving the same two draw calls. Clip
   // against the actual off-axis camera, including narrow side-by-side
   // views. The wind only changes the shader, never the instance buffers.
   const clip=new T.Frustum(),pv=new T.Matrix4(),last=new T.Matrix4()
   const at=new T.Vector3(),padding=new T.Vector3(.8,1.38,.8)
   function cull(layer,cells){
     const blocks=[...cells.values()],attrs=[layer.instanceMatrix,layer.instanceColor]
     const sources=attrs.map(a=>{
       a.setUsage(T.DynamicDrawUsage)
       return a.array.slice()
     })
     return ()=>{
       let changed=false
       for(const b of blocks){
         const show=clip.intersectsBox(b.box)
         if(b.visible!==show)changed=true
         b.visible=show
       }
       if(!changed)return
       let count=0
       for(const b of blocks)if(b.visible){
         for(let i=0;i<attrs.length;i++){
           const a=attrs[i],k=a.itemSize
           a.array.set(sources[i].subarray(k*b.offset,k*(b.offset+b.size)),k*count)
         }
         count+=b.size
       }
       layer.count=count
       if(count)for(const a of attrs){
         a.clearUpdateRanges()
         a.addUpdateRange(0,count*a.itemSize)
         a.needsUpdate=true
       }
     }
   }
   function patch(near){
     const grid=near?.225:.456
     const region=near?18:51
     const cells=new Map(),size=near?1:3
     for(let j=-region;j<=region;j++){
       const z=j*grid,x0=-.078*z+.1*sin(.5*z)
       for(let i=near?-18:-35;i<=(near?18:35);i++){
         const x=i*grid+x0+.038*sin(z*1.7+i*.2),d=hypot(x,z)
         if(near?d>=3.9:d<3.9)continue
         const u=x+grid*.41*(r()-.5),v=z+grid*.38*(r()-.5)
         if(abs(u-lane(v))<.567||abs(v-cross(u))<.42||hypot(u,v)<.325)continue
         const edge=max(abs(u+.097*v)+.83*sin(.65*v)-14,abs(v+.12*u)-20)
         if(edge>r()*2.18)continue
         // Drooping plots converge on the footpath; narrow openings
         // follow the two rises in the ground, breaking up the rows.
         if(abs(v+.18*u+9)<.48||abs(u-.12*v-9)<.38||abs(u+.15*v+9)<.25)continue
         const q=sin(.49*u+.11*v)+sin(.53*v+.1*u)
         const id=Math.floor(u/size)*100+Math.floor(v/size)
         if(!cells.has(id))cells.set(id,{points:[],box:new T.Box3()})
         const cell=cells.get(id),y=ground(u,v)-.018
         cell.box.expandByPoint(at.set(u,y,v).add(root.position))
         cell.points.push([u,y,v,.714+.133*r()+q*.045,.74+.28*r()+q*.063,r()*6.283])
       }
     }
     const points=[]
     for(const b of cells.values()){
       b.offset=points.length;b.size=b.points.length
       b.box.expandByVector(padding)
       points.push(...b.points)
       delete b.points
     }
     const layer=new T.InstancedMesh(grain(near),mat,points.length)
     layer.name=near?'近处的禾叶':'起伏的稻浪'
     for(let i=0;i<points.length;i++){
       const [x,y,z,h,t,a]=points[i]
       m.makeRotationY(a)
       for(let k=4;k<=6;k++)m.elements[k]*=h
       layer.setMatrixAt(i,m.setPosition(x,y,z))
       layer.setColorAt(i,tone.setRGB(t,t,.9*t))
     }
     layer.computeBoundingSphere()
     root.add(layer)
     return {layer,trim:cull(layer,cells)}
   }
   const outer=patch(false),inner=patch(true)
   let hill
   return {update(t,dt,nearby,camera,hush,ride,v){
     time.value=t
     const d=hypot(v.x-root.position.x,v.z-root.position.z)
     outer.layer.visible=v.span<133&&d<72
     inner.layer.visible=v.span<52&&d<43
     if(outer.layer.visible){
       pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
       if(!pv.equals(last)){
         clip.setFromProjectionMatrix(pv)
         outer.trim();inner.trim();last.copy(pv)
       }
     }
     detail.visible=v.span<38&&d<28
     if(!detail.visible)return
     if(!hill){
       hill=ShanRiceHill.make(T)
       // Light through the translucent hulls, distinct from the shady leaves.
       hill.root.traverse(o=>{
         if(!o.isMesh)return
         const c=o.geometry.getAttribute('color')
         for(let i=0;i<c.count;i++){
           const gain=c.getX(i)>c.getY(i)*.95?1.92:1.27
           c.setXYZ(i,c.getX(i)*gain,c.getY(i)*gain,c.getZ(i)*gain)
         }
       })
       detail.add(hill.root)
     }
     hill.update(t)
   }}
 }
 return {wind,make}
})()
