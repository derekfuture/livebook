// A wet, unfinished demonstration vessel, not a model of an excavated pot.
// One helical strip. A pane only changes the last visible section, never the clay in another pane.
window.ShanCoil=function(T,root,work,grain){
 'use strict'
 const {PI,cos,sin,max,min}=Math,tau=PI*2
 const group=new T.Group()
 group.name='席上 · 泥条盘筑'
 group.position.set(work.x-root.position.x,work.y-root.position.y,work.z-root.position.z)
 root.add(group)
 const sides=12,stride=4,rows=stride*work.limit
 const p=[],uv=[],colors=[],tri=[],ends=[]
 const clay=new T.Color(0xcb734c)
 // Inner curves darken where damp clay presses into the previous course.
 function vertex(x,y,z,k,u,v){
   p.push(x,y,z);uv.push(u,v)
   colors.push(clay.r*k,clay.g*k,clay.b*k)
 }
 function stitch(n,strip){
   const a=p.length/3-2*n
   for(let i=0;i<n;i++){
     const j=(i+1)%n,b=a+i,c=a+j
     if(strip)tri.push(b,b+n,c+n,b,c+n,c)
     else tri.push(b,c,c+n,b,c+n,b+n)
   }
 }
 const base=[[0,.001,.3],[.145,.001,.35],[.154,.005,.46],[.157,.022,.69],
   [.152,.032,.73],[.134,.034,.55],[.106,.035,.75],[.062,.034,.84],[0,.033,.85]]
 for(let h=0;h<base.length;h++){
   const [r,y,k]=base[h]
   for(let j=0;j<80;j++){
     const a=tau*j/80,x=r*sin(a),z=r*cos(a)
     vertex(x,y,z,k,3*x,3*z)
   }
   if(h)stitch(80,false)
 }
 const foot=tri.length
 for(let i=0;i<=rows;i++){
   const t=i/(stride*work.step),a=tau*t+.53,S=sin(a),C=cos(a)
   // A wide belly and a narrower mouth. Neighbouring courses overlap even on the shoulder.
   const r=.131+.088*(1-cos(tau*t/13))*.5+.003*cos(a*3+.15*t)+.0025*sin(a+t*.5)
   const y=.0224+.0245*t+.0018*sin(a*2-.31*t)+.001*cos(4*a+.52*t)
   const size=1+.048*sin(7*a+.23*t)+.033*cos(11*a)+.031*sin(2.1*a)
   if(i%stride===0)ends.push([r*S,y,r*C,a,size])
   for(let j=0;j<sides;j++){
     const b=tau*j/sides,v=sin(b),u=cos(b)
     const radius=r+size*.0215*u
     const shade=(.56+.44*u*u)*(.85+.15*u)*(.95+.045*sin(8*a+b)+.03*sin(17*a-3*b))
     vertex(radius*S,y+.0179*v*size,radius*C,shade,t*4+.062*v,.143*t+.14*v)
   }
   if(i)stitch(sides,true)
 }
 const geo=new T.BufferGeometry()
 for(const [key,data,n] of [['position',p,3],['color',colors,3],['uv',uv,2]])
   geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
 geo.setIndex(tri);geo.computeVertexNormals();geo.computeBoundingSphere()
 const body=new T.Mesh(geo,new T.MeshPhongMaterial({map:grain,vertexColors:true,specular:0x4d3527,shininess:25}))
 const end=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshPhongMaterial({color:0xb96140,specular:0x4d3527,shininess:25}))
 group.add(body,end)
 let at=-1
 function update(position){
   const step=min(work.limit,max(0,Math.round(position)))
   if(step===at)return
   at=step
   geo.setDrawRange(0,foot+step*stride*sides*6)
   const [x,y,z,a,size]=ends[step]
   end.visible=step>0;end.position.set(x,y,z)
   end.rotation.y=a;end.scale.set(.012,.0179*size,.0215*size)
 }
 // Panes share a draw buffer. Pick against the intended range at ground scale,
 // even when the other pane last rendered an exaggerated distant landmark.
 const ray=new T.Raycaster(),proxy=new T.Mesh(geo,body.material)
 proxy.position.set(work.x,work.y,work.z);proxy.updateMatrixWorld()
 function pick(camera,u,v,position){
   ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
   const last=at
   update(position)
   const hit=ray.intersectObject(proxy,false)[0]
   if(last>=0)update(last)
   return !!hit
 }
 return {group,update,pick}
}
