// 人教高中美术《工艺》63–65 页。边长 10 厘米，折线连接相邻两边的中点。
// A corner comes to rest on its opposite diagonal. On the lamp two folded
// tabs meet on the bisector of neighbouring faces, not across the lit star.
window.ShanLampPaper=function(T,parent,source){
 'use strict'
 const {cos,sin,PI,sqrt}=Math,turn=2*PI/5
 const V=(...p)=>new T.Vector3(...p)
 const radius=.05/sin(PI/5),r=radius*cos(PI/5),edge=r*sin(PI/5)
 const mid=r*cos(PI/5),flap=radius-mid,depth=mid*(1+sqrt(5))/2
 const {group,batch}=ShanBrush(T,parent,768)
 const paper=group(parent,'一张五边形',-.395,.864,.13)
 const lamp=group(parent,'无骨花灯',.045,.865+depth,.07)
 const thin=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const light=thin.clone()
 const pink=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x301011})
 function surface(points,colors,name,at,mat){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.computeVertexNormals()
   const m=new T.Mesh(g,mat)
   m.name=name;at.add(m);return m
 }
 const colour=c=>new T.Color(c).toArray()
 function face(p,c,a,b,d,u,v=u,w=u){
   p.push(...a.toArray(),...b.toArray(),...d.toArray())
   c.push(...colour(u),...colour(v),...colour(w))
 }
 // A flat sample with the pencil diagonals visible before the fold.
 const paperPoints=[],paperColors=[],tabs=[]
 const lines=batch(),centre=V(0,0,0)
 for(let i=0;i<5;i++){
   const a=i*turn,v=V(sin(a),0,-cos(a)),t=V(cos(a),0,sin(a))
   const m=v.clone().multiplyScalar(mid)
   const s=m.clone().addScaledVector(t,-edge),e=m.clone().addScaledVector(t,edge)
   face(paperPoints,paperColors,centre,s,e,0xffb579,0xe47045,0xf98d53)
   const pencil=(a,b)=>lines.branch([a.x,.00025,a.z],[b.x,.00025,b.z],.00036,0x843525,.00036,3)
   pencil(s,e)
   const base=group(paper,'折角',...m.toArray())
   base.rotation.y=-a
   const hinge=group(base,'纸角')
   const pts=[],colors=[]
   face(pts,colors,V(-edge,0,0),V(edge,0,0),V(0,0,-flap),0xe65237,0xf2754f,0xffac63)
   surface(pts,colors,'角尖',hinge,pink)
   tabs.push(hinge)
 }
 surface(paperPoints,paperColors,'折线以内',paper,pink)
 // A diagonal cuts the core where the line through two original corners
 // crosses the mid-segments at either end.
 const pt=i=>V(sin(i*turn),0,-cos(i*turn)).multiplyScalar(radius)
 const diagonal=(set,a,b)=>set.branch([a.x,.00022,a.z],[b.x,.00022,b.z],.00032,0x6c3631,.00032,4)
 const d=flap/(radius*(1-cos(2*turn)))
 for(let i=0;i<5;i++){
   diagonal(lines,pt(i).lerp(pt(i+2),d),pt(i+2).lerp(pt(i),d))
   const marks=batch()
   for(const k of [-2,2]){
     const end=pt(0).lerp(pt(k),d);end.z+=mid
     diagonal(marks,V(0,0,-flap),end)
   }
   marks.finish('对角线',tabs[i],thin)
 }
 lines.finish('铅线与折痕',paper,thin)
 // Face normals of a dodecahedron. The upper face is left open.
 const normals=[V(0,-1,0)]
 const ringY=1/sqrt(5)
 for(const y of [-1,1])for(let i=0;i<5;i++){
   const a=(i+(y>0?.5:0))*turn
   normals.push(V(2*sin(a),y,2*cos(a)).multiplyScalar(ringY))
 }
 normals.push(V(0,1,0))
 const parts=['灯底','下圈','上圈'].map(label=>group(lamp,label))
 const geometry=parts.map(()=>({p:[],c:[]}))
 for(let i=0;i<11;i++){
   const n=normals[i],o=n.clone().multiplyScalar(depth)
   const {p,c}=geometry[i===0?0:i<=5?1:2]
   for(const [j,b] of normals.entries()){
     if(Math.abs(n.dot(b)-ringY)>.0001)continue
     const outward=b.clone().addScaledVector(n,-ringY).normalize()
     const across=V().crossVectors(n,outward).multiplyScalar(edge)
     const m=o.clone().addScaledVector(outward,mid)
     const s=m.clone().add(across),e=m.clone().sub(across)
     const star=m.clone().addScaledVector(outward,-flap)
     face(p,c,o,s,star,0xfff3bf,0xffae53,0xffdb78)
     face(p,c,o,star,e,0xfff3bf,0xffdb78,0xffae53)
     face(p,c,s,e,star,0xb7281e,0xe44821,0xff802a)
     if(j===11)continue
     // A hair's width between glued tabs avoids coincident triangles.
     const tip=m.clone().addScaledVector(n.clone().add(b).normalize(),flap).addScaledVector(outward,-.00032)
     face(p,c,s,e,tip,0xb7251b,0xdc5129,0xfc9260)
   }
 }
 geometry.forEach(({p,c},i)=>surface(p,c,parts[i].name+' · 纸片',parts[i],light))
 function pose(bend,split,lit){
   for(const tab of tabs)tab.rotation.x=bend*(PI-.052)
   parts[1].position.y=split*.173
   parts[2].position.y=split*.357
   const dim=lit*(1-split*.87)
   light.color.setRGB(.44+.56*dim,.088+.912*dim,.084+.916*dim)
   source.intensity=.122*dim
 }
 return {lamp,paper,pose}
}
