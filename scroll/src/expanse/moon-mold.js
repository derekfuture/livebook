// 人教高中美术《工艺》55–57 页，反描、刻凹纹、压实、拍出。
// 自绘玉兔和桂枝共用一副凹凸曲面。轮廓与尺寸为教学示意，非文物测绘。
window.ShanMoonMold=(()=>{
 'use strict'
 const {sin,cos,PI,hypot,max,min,abs}=Math,turn=2*PI
 const clamp=x=>max(0,min(1,x))
 function ease(a,b,t){
   const f=clamp((t-a)/(b-a))
   return f*f*(3-2*f)
 }
 // Millimetres in the plane of the die. White cuts deepest. The paths are
 // sampled onto vertices, so the impression and its inverse have real depth.
 function carving(){
   const n=320,canvas=document.createElement('canvas')
   canvas.width=canvas.height=n
   const c=canvas.getContext('2d')
   c.fillStyle='#000';c.fillRect(0,0,n,n)
   c.translate(n/2,n/2);c.scale(n/110,n/110)
   c.lineCap=c.lineJoin='round'
   function draw(path,depth,width=0){
     c.fillStyle=c.strokeStyle='rgb('+[depth,depth,depth]+')'
     if(width){c.lineWidth=width;c.stroke(path)}
     else c.fill(path)
   }
   const line=(d,h,w)=>draw(new Path2D(d),h,w)
   function oval(x,z,a,b,angle,h){
     const p=new Path2D()
     p.ellipse(x,z,a,b,angle,0,turn)
     draw(p,h)
   }
   // The far ear, tail and front feet sit a little below the haunch.
   line('M-6 -13 C-9 -20 -9 -34 -4 -38 C2 -38 5 -26 2 -15Z',170)
   line('M-3 -19 Q-1 -29 -4 -33',42,2.3)
   oval(30,9,6.2,6.7,0,185)
   line('M-5 1 Q-8 9 -15 18 C-20 23 -15 26 -7 23 L5 9Z',180)
   line('M-15 -4 Q-17 -10 -10 -15 Q-6 -19 1 -17 C5 -25 13 -35 20 -33 C23 -29 15 -18 7 -12 Q10 -10 10 -6 C25 -5 33 12 22 22 Q16 28 1 27 C-7 28 -7 23 0 21 Q-6 11 -6 1 C-11 2 -18 1 -19 -3Z',235)
   line('M5 -16 Q11 -23 16 -29',40,3.1)
   line('M3 20 C-1 11 4 5 11 6 Q17 7 18 13 M1 21 L9 21',62,2.3)
   line('M-7 1 Q-4 1 -2 -1 M-4 14 L-8 20',42,2)
   oval(-10,-9,2.1,2.4,-.4,6)
   oval(-18,-4,1.6,1.2,0,80)
   // A spray with paired leaves and four-petalled osmanthus blossoms.
   line('M6 34 C-13 34 -29 20 -29 2 Q-28 -15 -18 -23 M-28 13 L-21 4 M-16 27 Q-14 32 -7 36',148,2.2)
   line('M-29 8 Q-39 0 -36 -12 Q-29 -10 -29 8 M-27 -11 Q-31 -23 -18 -32 Q-16 -23 -27 -11 M-15 28 Q-28 32 -34 19 Q-23 17 -15 28',204)
   line('M-34 -6 L-31 2 M-24 -17 L-21 -24 M-27 22 L-21 25',37,1.5)
   function flower(x,z,r,a){
     for(let j=0;j<4;j++,a+=PI/2)oval(x+cos(a)*r*.58,z+sin(a)*r*.58,r*.52,r*.34,a,228)
     oval(x,z,r*.22,r*.22,0,72)
   }
   flower(-18,-19,6,.28);flower(-21,7,5.8,-.5);flower(-33,13,4.9,.29)
   flower(27,-15,7,.26);flower(34,-6,4.7,-.4)
   // Two beaded borders give the relief a scale against the fluted wall.
   for(const r of [41,48.8]){
     const p=new Path2D();p.arc(0,0,r,0,turn);draw(p,149,2.3)
   }
   for(let i=0;i<24;i++){
     const a=turn*i/24
     oval(45*sin(a),45*cos(a),3.8,1.9,-a,182)
   }
   const mask=c.getImageData(0,0,n,n).data,field=new Float32Array(n*n)
   // A short bevel replaces the vertical steps of the drawing.
   const weights=[1,4,6,4,1]
   for(let j=2;j<n-2;j++)for(let i=2;i<n-2;i++){
     let s=0
     for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)
       s+=mask[4*((j+y)*n+i+x)]*weights[x+2]*weights[y+2]
     field[j*n+i]=s/(255*256)
   }
   return (x,z)=>field[Math.round((z/110+.5)*n)*n+Math.round((x/110+.5)*n)]
 }
 function grain(T){
   const c=document.createElement('canvas'),n=512
   c.width=c.height=n
   const g=c.getContext('2d')
   g.fillStyle='#fff9ed';g.fillRect(0,0,n,n)
   let seed=307
   const random=()=>(seed=seed*16807%2147483647)/2147483647
   for(let j=0;j<380;j++){
     const x=random()*532-10,rate=random()*.014
     g.strokeStyle='rgba(98,45,22,'+(.025+.135*random()**2)+')'
     g.lineWidth=.5+random()**4*3.2;g.beginPath()
     for(let z=0;z<518;z+=6){
       const bend=6*sin(.026*z+.05*x)+3*cos(.013*z+.023*x)
       g.lineTo(x+bend+rate*z+random()*.5,z)
     }
     g.stroke()
   }
   const texture=new T.CanvasTexture(c)
   texture.colorSpace=T.SRGBColorSpace
   return texture
 }
 // The two parts share the vertices facing one another. Rings have six
 // additional samples per course, avoiding a dense pole at the rabbit's eye.
 function part(T,wood,cut){
   const xyz=[],round=[],rgb=[],uv=[],tris=[],levels=32,count=levels*6
   const tint=new T.Color(wood?0xb1764d:0xe4b27b)
   function vertex(x,y,z,k,r=0,h=0){
     const i=xyz.length/3
     xyz.push(x*.001,y*.001,z*.001)
     rgb.push(tint.r*k,tint.g*k,tint.b*k)
     if(wood)uv.push((x+90+.18*y)/180,(z+90+.37*y)/266)
     else{
       rgb.push(1)
       const a=Math.atan2(x,z)
       round.push(.001*r*sin(a),.001*(1.10*h-5),.001*r*cos(a))
     }
     return i
   }
   function tri(a,b,c){
     if(wood)tris.push(a,b,c)
     else tris.push(a,c,b)
   }
   function join(a,b){
     let i=0,j=0
     while(i<a.length||j<b.length){
       const p=a[i%a.length],q=b[j%b.length]
       if(i*b.length<j*a.length)tri(p,q,a[++i%a.length])
       else tri(p,q,b[++j%b.length])
     }
   }
   const flute=a=>cos(24*a)
   function face(x,z,q){
     const depth=cut(x,z)
     const tone=wood?(.87-.49*depth-.29*q**8):(.63+.62*depth-.10*q**8)
     return vertex(x,-5-3.8*depth,z,tone,39.8*sin(q*1.22),23*max(0,(q-.17)/.83)**2.05)
   }
   const pole=face(0,0,0)
   let last
   for(let i=1;i<=levels;i++){
     const q=i/levels
     const row=Array.from({length:6*i},(_,j)=>{
       const a=turn*j/(6*i),r=52*q+1.55*flute(a)*ease(.95,1,q)
       return face(r*sin(a),r*cos(a),q)
     })
     if(last)join(last,row)
     else for(let j=0;j<6;j++)tri(pole,row[j],row[(j+1)%6])
     last=row
   }
   function course(radius,y,amplitude,shade,r,h){
     const row=Array.from({length:count},(_,j)=>{
       const a=turn*j/count,f=flute(a),d=radius+amplitude*f
       return vertex(d*sin(a),y,d*cos(a),shade-(wood?.075:-.04)*amplitude*f,r,h)
     })
     join(last,row);last=row
   }
   course(53.1,-4.5,1.65,wood?.53:.82,37.9,24.5)
   course(53.8,-3.3,1.7,wood?.66:.96,38.5,26)
   if(wood){
     course(56,18.5,1.7,.94)
     course(56.6,19.6,1.7,1.08)
     course(57.6,20,1.65,1.17)
     course(61,20,0,1.07)
     // Curved shoulders flow into a solid handle. A bevel follows the
     // outline of the board at both faces, including the handle's waist.
     const path=new T.Path()
     path.moveTo(0,163)
     path.bezierCurveTo(19,163,22,157,20,143)
     path.bezierCurveTo(18,120,13,93,24,80)
     path.bezierCurveTo(38,66,69,71,71,40)
     path.bezierCurveTo(72,9,73,-46,59,-59)
     path.bezierCurveTo(49,-70,24,-72,0,-72)
     const half=path.getPoints(9),outline=half.concat(half.slice(1,-1).reverse().map(v=>new T.Vector2(-v.x,v.y)))
     function edge(y,inset,shade){
       return outline.map((p,i)=>{
         const d=outline[(i+1)%outline.length].clone().sub(outline[(i+outline.length-1)%outline.length]).normalize()
         return vertex(p.x+d.y*inset,y,p.y-d.x*inset,shade*(.83+.17*abs(d.y)))
       })
     }
     function cap(outer,inner,top){
       const points=ids=>ids.map(i=>new T.Vector2(xyz[3*i],xyz[3*i+2]))
       const ids=outer.concat(inner)
       for(const [a,b,c] of T.ShapeUtils.triangulateShape(points(outer),inner.length?[points(inner)]:[]))
         if(top)tri(ids[c],ids[b],ids[a]);else tri(ids[a],ids[b],ids[c])
     }
     const top=edge(20,3,1.08)
     cap(top,last,true)
     last=top
     for(const [y,inset,k] of [[19.35,1.1,1.21],[17,0,.99],[-17,0,.75],[-19.2,1.2,.65],[-20,3,.56]]){
       const next=edge(y,inset,k)
       join(last,next);last=next
     }
     cap(last,[],false)
   }else{
     course(55.7,16,1.68,.95,38,41)
     course(55.3,18.2,1.58,.97,35.5,48)
     course(53.8,19.6,1.45,.99,32,53)
     course(51,20,1.25,.95,29,57)
     course(34,20,0,1,21,63)
     course(16,20,0,1.04,10,66.5)
     const middle=vertex(0,20,0,1.04,0,67.5)
     for(let i=0;i<count;i++)tri(last[i],middle,last[(i+1)%count])
   }
   const geo=new T.BufferGeometry()
   for(const [name,values,n] of [['position',xyz,3],['color',rgb,wood?3:4],['uv',uv,2]])
     if(values.length)geo.setAttribute(name,new T.Float32BufferAttribute(values,n))
   geo.setIndex(tris)
   geo.computeVertexNormals()
   if(!wood){
     // First flatten the back and fill the scallops. Only when the dough
     // is seated can it flow into the cuts without shearing across them.
     const raw=geo.clone(),blank=geo.clone()
     const flat=blank.attributes.position
     for(let i=0;i<flat.count;i++){
       flat.setY(i,max(-.005,flat.getY(i)*1.052+.00026))
       const k=.98+.008*sin(.04*i)
       raw.attributes.color.setXYZ(i,tint.r*k,tint.g*k,tint.b*k)
     }
     blank.computeVertexNormals()
     raw.setAttribute('position',new T.Float32BufferAttribute(round,3))
     raw.computeVertexNormals()
     geo.morphAttributes.position=[raw.attributes.position,flat]
     geo.morphAttributes.normal=[raw.attributes.normal,blank.attributes.normal]
     geo.morphAttributes.color=[raw.attributes.color,blank.attributes.color]
   }
   const mat=new T.MeshPhongMaterial({vertexColors:true,map:wood?grain(T):null,specular:wood?0x341c0b:0x241702,shininess:wood?32:11})
   const mesh=new T.Mesh(geo,mat)
   mesh.name=wood?'木模':'饼胚'
   return mesh
 }
 // Keep contact visible below the shadow-map resolution. The transparent
 // patches sit on the counter and do not participate in picking.
 function shade(T,group,wood){
   const p=[],colors=[],idx=[]
   function oval(z,rx,rz){
     const start=p.length/3
     for(const [r,opacity] of [[0,1],[.69,.97],[.88,.68],[1,0]]){
       for(let i=0;i<32;i++){
         const j=p.length/3,a=i*turn/32,k=start+32*Math.floor((j-start)/32)+(i+1)%32
         p.push(rx*r*sin(a),.00022,z+rz*r*cos(a))
         colors.push(.037,.012,.002,opacity)
         if(r)idx.push(j-32,j,k,k,k-32,j-32)
       }
     }
   }
   if(wood){oval(0,.094,.097);oval(.109,.034,.062)}
   else oval(0,.071,.071)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,4))
   g.setIndex(idx)
   const m=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true}))
   m.name=wood?'模下阴影':'饼下阴影';group.add(m)
   return m
 }
 function make(T,parent,site){
   const group=new T.Group(),cut=carving(),ray=new T.Raycaster()
   group.name='木模印饼 · 玉兔桂花'
   group.position.set(site.x-parent.position.x,site.y-parent.position.y,site.z-parent.position.z)
   parent.add(group)
   const mold=part(T,true,cut),dough=part(T,false,cut)
   const board=shade(T,group,true),foot=shade(T,group,false)
   const x=.076,z=-.027
   group.add(mold,dough)
   function show(t=0){
     const move=ease(.09,.36,t),press=ease(.50,.94,t)
     const turnOver=ease(1.035,1.345,t),tap=ease(1.34,1.40,t)
     const release=ease(1.414,1.55,t),back=ease(1.555,1.938,t),down=ease(1.834,2,t)
     const angle=PI*(turnOver-back)
     // The entire board fits in |x| <= .073, |y| <= .020. Lift before
     // rolling about the handle, and clear the released cake before rolling back.
     const roll=sin(angle)
     const lift=roll*(.074-.014*roll)+.021*(ease(1,1.08,t)-tap)+.033*(release-down)
     mold.rotation.z=angle
     mold.position.set(x*(2*turnOver-2*back-1),.020+lift,z)
     dough.morphTargetInfluences[0]=1-press
     dough.morphTargetInfluences[1]=press-ease(.94,1,t)
     // Interpolating height and width together would add a visible bulge.
     // Correct around the bottom contact plane so the dough stays ~247 cm³.
     dough.scale.y=1-.40*press*(1-press)
     if(t<=1){
       dough.position.set(x*(1-2*move),.005*dough.scale.y+.067*ease(0,.14,t)-.052*ease(.32,.5,t),z)
     }else if(t<=1.40)dough.position.copy(mold.position)
     else dough.position.set(x,.020,z)
     dough.rotation.z=PI*turnOver
     board.position.set(mold.position.x,0,z)
     board.material.opacity=.53/(1+lift*46)
     foot.position.set(dough.position.x,0,z)
     const spread=.65+.35*move
     foot.scale.set(spread,1,spread)
     foot.material.opacity=.53*(1-ease(0,.24,t)+ease(1.30,1.40,t))
     foot.visible=foot.material.opacity>0
   }
   function pick(camera,u,v){
     group.updateWorldMatrix(true,true)
     ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
     return ray.intersectObjects([mold,dough],false).length>0
   }
   show()
   return {group,show,pick}
 }
 return {make}
})()
