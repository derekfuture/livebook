// 西汉文字瓦当 · 试檐。正面参照故宫新00132399（径 17 cm）
// https://www.dpm.org.cn/collection/impres/230121.html
// 两侧卷云纹及瓦身比例参考宁夏文物考古研究所《盐池张家场古城址调查》图十二至十四
// https://www.nxkg.org.cn/xueshuyanjiu/198.html
// 两处实物分别取形。以下以毫米起稿，字与云纹为手绘简化，瓦架、坡度、配搭和抬起均为示意。
window.ShanHanEave=(()=>{
 'use strict'
 const pitch=16*Math.PI/180,c=Math.cos(pitch),s=Math.sin(pitch)
 const rise=155,span=310,foot=64
 // The sides of a half-round cover sit on two *different* pans.
 const bed=x=>(x*x-(span/2-foot)**2)/370
 const bottom=bed(0)-16
 // Raised, slightly rounded ridges. Positions in a local drawing of the
 // four fields, in the order 漢、并、天、下. Read down the right column first.
 const words=[
  // 漢
  [[10,56],[10,45],[9,33],[9,24]],
  [[17,54],[16,42],[15,34],[14,24]],
  [[24,50],[22,42],[21,32],[21,22]],
  [[25,46],[28,50],[30,49],[29,44]],
  [[28,43],[37,43],[45,43],[47,46]],
  [[27,36],[37,36],[50,36],[52,39]],
  [[26,29],[37,30],[47,30],[52,29]],
  [[39,47],[38,39],[38,31],[37,26],[32,23],[26,20],[22,17]],
  [[39,27],[46,24],[53,22],[57,19]],
  [[24,12],[28,16],[36,20],[42,20],[50,17],[56,13],[58,10]],
  [[34,18],[34,14],[34,9]],[[44,19],[45,13],[46,9]],
  // 并
  [[24,-61],[24,-47],[24,-37],[26,-30],[33,-26],[41,-20],[42,-15],[39,-13],[34,-14],[30,-19],[24,-23],[17,-27],[14,-34],[13,-49],[13,-62]],
  [[40,-30],[46,-26],[49,-22],[50,-17]],
  [[50,-15],[57,-18],[56,-23],[52,-29],[46,-34],[41,-37]],
  [[25,-35],[33,-35],[42,-35],[53,-35]],
  [[41,-36],[39,-41],[39,-49],[39,-52]],
  [[23,-45],[32,-45],[43,-45],[49,-46]],
  // 天
  [[-40,44],[-32,45],[-20,45],[-13,46]],
  [[-53,11],[-52,19],[-48,28],[-42,35],[-34,39],[-26,39],[-18,36],[-12,30],[-10,23]],
  [[-36,37],[-36,29],[-37,19],[-40,10]],
  [[-25,37],[-25,28],[-24,18],[-23,10]],
  // 下
  [[-56,-12],[-48,-12],[-35,-12],[-20,-12]],
  [[-44,-13],[-42,-18],[-33,-21],[-23,-21],[-18,-23]],
  [[-16,-24],[-16,-29],[-21,-31],[-31,-31],[-41,-31],[-44,-34],[-42,-40]],
  [[-43,-35],[-31,-37],[-20,-39],[-9,-40]],
  [[-43,-39],[-39,-45],[-32,-51],[-24,-55],[-12,-59]]
 ]
 // A speckled earthen surface, generated once per assembly. No image assets.
 function clay(T){
   const n=256,buf=new Uint8Array(n*n*4)
   let seed=851
   const rand=()=>((seed=seed*16807%2147483647)/2147483647)
   const grain=new Float32Array(n*n)
   // Low-frequency variations in the firing, dry dust and a few dark pits.
   for(const period of [32,8,4]){
     const count=n/period,samples=Float32Array.from({length:count*count},()=>rand()-.5)
     const at=(x,y)=>samples[(y%count)*count+x%count]
     for(let j=0;j<n;j++)for(let i=0;i<n;i++){
       const x=Math.floor(i/period),y=Math.floor(j/period)
       const u=(i%period)/period,v=(j%period)/period
       grain[j*n+i]+=((at(x,y)*(1-u)+at(x+1,y)*u)*(1-v)+(at(x,y+1)*(1-u)+at(x+1,y+1)*u)*v)*32
     }
   }
   for(let i=0;i<n*n;i++){
     const fleck=rand()<.04?rand()*132-94:0
     const l=Math.min(255,218+grain[i]+38*(rand()-.5)+fleck)
     buf.set([l,l,l,255],4*i)
   }
   const map=new T.DataTexture(buf,n,n)
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
   return new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
 }
 function make(T,parent,site){
   const group=new T.Group(),slope=new T.Group(),ray=new T.Raycaster(),surface=clay(T)
   group.name='汉瓦 · 檐口试样'
   group.position.set(site.x-parent.position.x,site.y-parent.position.y,site.z-parent.position.z)
   parent.add(group);group.add(slope);slope.rotation.x=pitch
   // Adjacent strips share their arris until a new strip is begun.
   let points=[],colors=[],uv=[],indices=[],color=new T.Color()
   function vertex(x,y,z,tone,u=x,v=y){
     points.push(x*.001,y*.001,z*.001)
     colors.push(color.r*tone,color.g*tone,color.b*tone)
     uv.push(u/166,v/166)
   }
   function grid(cols,rows,point){
     for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const a=points.length/3,b=a+cols+1
       point(i,j)
       if(i<cols&&j<rows)indices.push(a,a+1,b,b,a+1,b+1)
     }
   }
   function mesh(name,root=slope){
     const geom=new T.BufferGeometry()
     for(const [key,a,n] of [['position',points,3],['color',colors,3],['uv',uv,2]])
       geom.setAttribute(key,new T.Float32BufferAttribute(a,n))
     geom.setIndex(indices);geom.computeVertexNormals()
     const m=new T.Mesh(geom,surface)
     m.name=name;m.castShadow=m.receiveShadow=true;root.add(m)
     points=[];colors=[];uv=[];indices=[]
     return m
   }
   // Horizontal feet, with upper edges cut to the same rake as the bedding.
   function timber(front,back,half,floor,top){
     const p=[[front,floor(front)],[front,top(front)],[back,top(back)],[back,floor(back)]]
     for(let k=0;k<6;k++){
       color.setHex(k>3?0x885433:k===0?0x965b36:0x693e2a)
       grid(1,1,(i,j)=>{
         const [z,y]=p[k>3?i+3*j-2*i*j:(k+j)%4]
         const x=(k>3?(k-4):i)*2*half-half
         vertex(x,y,z,j?.81:1.04,k>3?z:x*.37,(y+z)*3.4)
       })
     }
   }
   const underside=z=>(bottom-21-z*s)/c
   for(const z of [-110,-465])timber(z+28,z-28,613,()=>-105,underside)
   timber(-77,-502,608,underside,z=>(bottom-z*s)/c)
   const wood=mesh('衬木',group)
   // Four curved pans. A narrow gap remains visible between each pair.
   const shade=[]
   for(let k=0;k<4;k++){
     const x0=(k-1.5)*span
     color.setHex([0x908d86,0xa69f94,0x9c968b,0x8b8780][k])
     const contact=span*.5-foot*15.5/17
     const edge=[-153,-143,-120,-contact,-91,-81,-65,-44,-22,0,22,44,65,81,91,contact,120,143,153]
     const depth=[-39,-43,-152,-448,-501,-505]
     for(const face of [0,1])grid(edge.length-1,depth.length-1,(i,j)=>{
       const x=edge[i],z=depth[j],X=x0+x,edgeTone=i===0||i===edge.length-1?.52:1
       const tone=face?.45:edgeTone*(j===0||j===depth.length-1?.72:1.06)
       const d=Math.abs(X),seam=Math.min(Math.abs(X-span),Math.abs(X+span))
       if(!face&&d<96)shade.push([colors.length,Math.min(1,(96-d)/28)])
       vertex(X,bed(x)-16*face,z,tone*(1-.67*Math.min(1,Math.max(0,(96-seam)/28))),X,z)
     })
     for(const z of [-39,-505])grid(edge.length-1,3,(i,j)=>{
       const x=edge[i]
       vertex(x0+x,bed(x)-[0,2,14,16][j],z,[.79,1.08,.87,.48][j])
     })
     for(const x of [-153,153])grid(1,1,(i,j)=>vertex(x0+x,bed(x)-16*j,i?-39:-505,.46,x,466*i))
   }
   const pans=mesh('四片板瓦'),panColor=pans.geometry.attributes.color,lit=panColor.array.slice()
   function tile(x0,inscribed){
     const size=inscribed?1:15.5/17
     color.setHex(inscribed?0xb4ab9c:0x99948a)
     // A continuous hollow half-pipe with its leading end embedded in the disc.
     const outer=78*size,inner=foot*size
     const level=bed(span*.5-inner)
     const length=inscribed?454:440,segments=inscribed?24:20
     const z=[-30,-50,-length+42,-length+39,-length+4,-length]
     const arch=(i,j,inside)=>{
       const a=Math.PI*i/segments
       const r=inside?inner:outer-(j>=3?5:0)
       return [r*Math.cos(a),r*Math.sin(a)+level]
     }
     for(const inside of [0,1])grid(segments,z.length-1,(i,j)=>{
       const [x,y]=arch(i,j,inside)
       const strand=.95+.044*Math.sin(i*2.8)
       vertex(x+x0,y,z[j],inside?.37:strand*[.48,1,1,.71,.97,.63][j],i*8+x0,z[j])
     })
     for(const j of [0,z.length-1])grid(segments,1,(i,inside)=>{
       const [x,y]=arch(i,j,inside)
       vertex(x+x0,y,z[j],.63)
     })
     for(const sign of [-1,1])grid(1,z.length-1,(i,j)=>{
       const width=i?outer-(j>=3?5:0):inner
       vertex(sign*width+x0,level,z[j],.43,width,z[j])
     })
     // Turned profile. The central boss, recessed letter field and wide
     // outer rim are integral; there is no loose, removable medallion.
     const profile=inscribed?
       [[0,0,1.23],[6,-.4,1.22],[12,-1.6,1.03],[15,-4,.73],[17,-4,.78],[18,-1,1.14],[20,-1,1.1],[21,-5,.64],[23,-6,.62],[29,-6,.9],[61,-6,.88],[67,-6,.62],[69,-5,.61],[71,-1,1.09],[74,0,1.19],[82,-.7,.94]]:
       [[0,0,1.27],[10,-1.2,1.18],[16,-5,.85],[19,-8,.62],[23,-7,.86],[25,-4,1.12],[28,-5,.84],[31,-8,.68],[34,-5,1.13],[36,-8,.74],[62,-8,.82],[66,-5,1.14],[68,-8,.53],[71,-7,.64],[73,-2,1.17],[82,-1,.91]]
     profile.push([84,-2,.92],[85,-4,.82],[85,-28,.78],[83,-31,.67],[78,-32,.58],[0,-32,.54])
     const n=inscribed?52:40
     grid(n,profile.length-1,(i,j)=>{
       const a=2*Math.PI*i/n,[r,z,v]=profile[j]
       const radial=r*size
       const wear=r>70?.40*Math.sin(17*a)+.36*Math.cos(7*a):0
       const x=radial*Math.cos(a),y=radial*Math.sin(a)
       vertex(x0+x,y,z+wear,v*(1+.034*Math.cos(8*a+j*1.2)),x+x0+z*.27,y-z*.15)
     })
     function ridge(path,width,angle=0){
       const A=Math.cos(angle)*size,B=Math.sin(angle)*size
       const line=new T.CatmullRomCurve3(path.map(([x,y])=>new T.Vector3(x*A-y*B,x*B+y*A,0)))
       const n=path.length===2?1:Math.ceil(path.length*(inscribed?1.55:1.25)),pts=line.getPoints(n)
       const section=inscribed?
         [[-1,-.4,.44],[-.79,1,.65],[-.40,3.25,1.17],[.05,3.56,1.38],[.49,3.16,1.16],[.84,.88,.69],[1,-.4,.44]]:
         [[-1,-.4,.44],[-.55,2.7,1.08],[0,3.6,1.38],[.55,2.7,1.08],[1,-.4,.44]]
       const base=inscribed?-6:-8
       grid(section.length-1,n+2,(i,j)=>{
         const k=Math.max(0,Math.min(n,j-1)),p=pts[k],u=pts[Math.max(0,k-1)],v=pts[Math.min(n,k+1)]
         const dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy)
         const cap=j===0?-1:j===n+2?1:0
         const [w,h,tone]=section[i],r=width*(cap?.46:k===0||k===n?.8:1)
         const x=p.x+(cap*dx*1.6-w*dy)*r/d,y=p.y+(cap*dy*1.6+w*dx)*r/d
         vertex(x+x0,y,base+(cap?-.2:h),cap?.60:tone)
       })
     }
     for(let i=0;i<4;i++){
       const a=i*Math.PI/2
       if(inscribed)for(const d of [-3.1,3.1])ridge([[20,d],[35,d-.3],[62,d],[70,d+.3]],2.55,a)
       else{
         ridge([[32,0],[68,0]],1.78,a)
         for(const side of [1,-1]){
           const curl=[[37,5],[50,5],[58,8],[59,14],[56,21],[49,29],[44,31],[40,29],[40,24],[44,16],[49,12],[51,15],[49,21]]
           ridge(curl.map(([x,y])=>side===1?[x,y]:[y,x]),1.76,a)
         }
       }
     }
     if(inscribed)for(const path of words)ridge(path,2.47)
   }
   tile(-span,false);tile(span,false)
   const adjacent=mesh('两侧卷云纹筒瓦')
   tile(0,true)
   const center=mesh('汉并天下 · 带当筒瓦')
   let previous
   function show(t=0){
     t=Math.max(0,Math.min(1,t))
     if(t===previous)return
     previous=t
     center.position.y=t*rise*.001
     const occlusion=.77/(1+9*t)
     for(const [k,w] of shade)for(let j=k;j<k+3;j++)panColor.array[j]=lit[j]*(1-w*occlusion)
     panColor.needsUpdate=true
   }
   function pick(camera,u,v){
     group.updateWorldMatrix(true,true)
     ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
     return ray.intersectObjects([center,adjacent,pans,wood],false)[0]?.object===center
   }
   show()
   return {group,show,pick}
 }
 return {make}
})()
