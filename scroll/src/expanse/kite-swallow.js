// 《村居》纸鸢。借高中美术《工艺》66–69 页硬翅沙燕的骨法。
// 形制、尺寸与花色是画中设想。纸样以毫米计，原点在燕额上方，向下为正。
window.ShanKiteSwallow=function(T,parent){
 'use strict'
 const {sin,cos,sqrt,abs,min,max,PI,hypot}=Math
 const {batch,rand,mix}=window.ShanBrush(T,parent,66169)
 const ink=0x1d303a,blue=0x304f59,jade=0x28817a,green=0x77af91
 const red=0xc43e27,blush=0xf07e48,wine=0x8b3028,gold=0xe9ae54,paper=0xffe8b6
 // 对折拓样。左、右半张纹理分别储存彩绘与从纸背透出的淡色。
 function painting(){
   const size=1024,half=size/2,s=size/1440
   const pigment=new Uint32Array(size*half).fill(ink)
   // Fill a closed outline. Each segment is a line or a quadratic brush curve.
   function fill(c,x,y,...path){
     const points=[[x*s,y*s]]
     for(const seg of path){
       if(seg.length===4){
         const [u,v,a,b]=seg
         for(let i=1;i<16;i++){
           const t=i/16,q=1-t
           points.push([(q*q*x+2*q*t*u+t*t*a)*s,(q*q*y+2*q*t*v+t*t*b)*s])
         }
         x=a;y=b
       }else [x,y]=seg
       points.push([x*s,y*s])
     }
     const rows=[]
     let [a,b]=points.at(-1)
     for(const [u,v] of points){
       for(let j=max(0,Math.ceil(min(b,v)-.5));j<min(size,max(b,v)-.5);j++){
         const i=a+(u-a)*(j+.5-b)/(v-b)
         const row=rows[j]??=[]
         row.push(max(0,min(half,Math.round(i))))
       }
       a=u;b=v
     }
     rows.forEach((xs,j)=>{
       xs.sort((a,b)=>a-b)
       for(let i=1;i<xs.length;i+=2)pigment.fill(c,j*half+xs[i-1],j*half+xs[i])
     })
   }
   function dot(c,x,y,w,h=w,t=0){
     const edge=Array.from({length:32},(_,i)=>{
       const a=i*PI/16,u=w*cos(a),v=h*sin(a)
       return [x+u*cos(t)-v*sin(t),y+u*sin(t)+v*cos(t)]
     })
     fill(c,...edge[0],...edge.slice(1))
   }
   function bloom(x,y,r){
     dot(wine,x,y,r*.66)
     for(let j=0;j<5;j++){
       const a=2*PI*j/5-PI/2,u=cos(a)*r,v=sin(a)*r
       dot(red,x+u*.58,y+v*.58,.49*r,.42*r,a)
       dot(blush,x+u*.77,y+v*.77,.21*r,.32*r,a)
       dot(red,x+u*.68,y+v*.68,.21*r,.28*r,a)
       dot(wine,x+u*.37,y+v*.37,r*.3,r*.14,a)
       for(const d of [-.17,.17]){
         const px=cos(a+d)*r,py=sin(a+d)*r
         dot(gold,x+px*.39,y+py*.39,r*.23,r*.025,a+d)
         dot(paper,x+px*.57,y+py*.57,r*.048)
       }
     }
     dot(wine,x,y,.32*r);dot(gold,x,y,.23*r);dot(paper,x,y,.11*r)
   }
   // 额头留金线，白眼圈外挑，喙下压一笔朱砂。
   for(const [c,r] of [[gold,134],[ink,126],[blue,107],[ink,84]])dot(c,0,154,r)
   fill(gold,0,40,[38,60,44,93],[20,68,0,81])
   fill(red,0,52,[28,63,29,79],[16,71,0,74])
   fill(gold,0,233,[103,255,141,192],[142,300,0,421])
   fill(red,0,246,[104,265,144,205],[142,299,0,392])
   fill(wine,0,298,[67,289,114,253],[91,320,0,377])
   fill(paper,0,313,[35,313,58,299],[26,326,0,337])
   fill(gold,12,159,[14,78,67,90],[112,108,132,75],[119,163,106,143])
   fill(green,27,112,[47,72,80,93],[108,104,125,89],[118,138,86,117])
   dot(ink,72,166,66,69)
   fill(paper,14,171,[46,101,87,112],[131,121,138,103],[123,169,102,182])
   dot(paper,70,164,56,54,-.3);dot(red,66,161,47,48)
   dot(ink,60,166,40,42,.19);dot(paper,48,146,10);dot(gold,79,179,5)
   fill(gold,57,237,[111,233,140,160],[131,229,57,237])
   fill(gold,0,196,[38,227],[0,284]);fill(blush,0,223,[32,228],[0,273])
   fill(ink,0,219,[34,228],[0,232])
   // 上膀金边，飞羽一层层露出尖端。
   fill(gold,142,319,[406,333,682,399],[701,433],[646,410,142,331])
   fill(red,177,350,[459,354,678,421],[595,477,211,497])
   fill(gold,270,365,[507,378,639,423],[396,400,270,365])
   for(let i=0;i<4;i++){
     const y=413+85*i,x=665-i*14
     fill(ink,174,y+25,[420,y-45,x+19,y+22],[x-7,y+123,163,y+142])
     fill(paper,200,y+36,[466,y-36,x,y+27],[x-40,y+124,179,y+127])
     fill(i===3?red:jade,207,y+36,[465,y-27,x-17,y+32],[x-67,y+108,188,y+114])
     fill(i===3?blush:green,251,y+35,[470,y+4,x-50,y+35],[484,y+22,251,y+82])
     fill(ink,291,y+64,[503,y+13,x-20,y+32],[476,y+25,291,y+87])
     dot(gold,x-82,y+52,17,8,-.29)
     for(let j=0;j<3;j++)dot(paper,x-113-j*19,y+58+j*3,6-j,4-j*.55,-.29)
     fill(blue,x-18,y+100,[x+28,y+67,x+37,y+22],[x+55,y+84,x-18,y+100])
     dot(gold,x+21,y+73,6,10,.65)
   }
   fill(ink,0,685,[231,735,604,734],[704,697],[693,818],[0,791])
   fill(gold,140,719,[460,773,668,735],[650,761,147,733])
   fill(ink,76,349,[226,336,401,416],[486,478,399,577],[313,694,99,720])
   fill(gold,95,359,[277,360,394,429],[473,486,376,583],[285,687,132,700])
   fill(red,96,370,[277,372,385,435],[457,485,365,580],[285,675,132,687])
   fill(wine,146,401,[345,377,413,490],[321,433,146,442])
   dot(ink,300,512,98,96);dot(paper,300,512,88,86)
   bloom(300,511,73)
   for(let i=0;i<6;i++)dot(gold,387-i*34,566+i*(31-i*2.1),6)
   // 胸腹白地，团花下接成对的如意云头。
   dot(ink,0,549,199,202);dot(gold,0,550,181,189)
   dot(paper,0,552,168,177)
   fill(jade,0,670,[96,615,74,472],[147,496,113,575],[96,626,0,688])
   fill(green,49,652,[87,598,143,584],[126,642,49,652])
   fill(ink,0,672,[112,596,98,516],[119,582,0,681])
   fill(jade,66,656,[150,612,133,531],[157,582,137,601],[145,653,66,656])
   fill(green,70,466,[109,476,146,512],[122,459,70,466])
   fill(jade,113,474,[98,429,67,406],[118,423,113,474])
   dot(red,132,462,8)
   for(let i=0;i<4;i++)dot(gold,41+22*i,682-i*(5+2*i),6-i*.5)
   bloom(0,516,104)
   dot(red,0,685,10)
   // 剪尾。弧形的墨地包着几道细长的翎纹。
   fill(blue,0,737,[114,732,150,744],[170,895,658,1362],[196,1008,0,1005])
   fill(gold,0,757,[82,741,127,764],[159,927,635,1351],[223,1018,0,974])
   fill(ink,0,770,[80,754,117,774],[153,946,589,1314],[245,1036,0,956])
   fill(red,27,856,[144,922,498,1237],[230,1015,27,934])
   fill(blush,58,917,[193,973,397,1152],[217,1011,58,939])
   fill(jade,0,939,[199,983,576,1325],[136,1050,0,1033])
   fill(green,0,963,[167,990,415,1214],[121,1043,0,1016])
   fill(gold,0,833,[53,750,104,794],[138,820,105,861],[83,897,0,938])
   fill(jade,0,842,[51,761,96,799],[130,820,94,858],[70,888,0,925])
   fill(ink,0,850,[72,767,97,822],[104,853,0,909])
   fill(gold,0,870,[54,797,81,828],[86,845,0,896])
   dot(red,68,833,8);dot(blush,0,866,15,19)
   for(let i=0;i<5;i++)dot(paper,42+i*42,1001+i*(15+i*1.6),8-i)
   const data=new Uint8ClampedArray(size*size*4)
   for(let j=0;j<size;j++){
     const tooth=rand(-3,3)
     for(let i=0;i<half;i++){
       const c=pigment[j*half+i],p=(j*size+i)*4,q=(j*size+size-1-i)*4
       const grain=rand(-9,9)+tooth
       const r=c>>16,g=c>>8&255,b=c&255
       data[p]=r+grain;data[p+1]=g+grain;data[p+2]=b+grain;data[p+3]=255
       data[q]=137+.34*r+grain;data[q+1]=118+.34*g+grain;data[q+2]=89+.34*b+grain;data[q+3]=255
     }
   }
   const tex=new T.DataTexture(new Uint8Array(data.buffer),size,size)
   tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
   tex.anisotropy=4;tex.needsUpdate=true
   return tex
 }
 // 纸面随两道弧形膀条略向后掠，风把骨架间的纸吹鼓。
 const crown=x=>9+150*(1-sqrt(max(0,1-(x/150)**2)))
 const top=x=>304+83*(x/710)**2+.058*max(0,abs(x)-680)**2
 const bottom=x=>745+51*(x/710)**2-.058*max(0,abs(x)-680)**2
 function point(x,y,offset=0){
   const a=abs(x),t=(y-top(x))/(bottom(x)-top(x))
   let z=-108*(x/710)**2
   if(t<0)z-=11*(1-(x/150)**2)*sin(PI*(y-crown(x))/(top(x)-crown(x)))
   else if(t<1)z-=sin(PI*t)*(a<150?12*cos(x/150*PI/2):22*sin((a-150)/560*PI))
   else z-=58*((y-bottom(x))/645)**2
   return [x*.001,(700-y)*.001,(z+offset)*.001]
 }
 const coords=[],uv=[],index=[]
 // Each paper section shares its edge samples with its neighbour.
 function panel(side,back,columns,rows,sample){
   const reverse=(side<0)!==back,n=columns+1
   for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
     const [x,y]=sample(i/columns,j/rows,i,j),p=coords.length/3
     coords.push(...point(side*x,y))
     uv.push(back?1-x/1440:x/1440,y/1440)
     if(i&&j){
       if(reverse)index.push(p-n-1,p,p-1,p-n-1,p-n,p)
       else index.push(p-n-1,p-1,p,p-n-1,p,p-n)
     }
   }
 }
 const wing=[0,25,50,75,100,125,140,147,150,185,220,255,290,325,360,395,430,465,500,535,570,605,640,665,680,690,700,706,710]
 const tail=[[0,150,745],[0,150,774],[0,157,799],[0,179,832],[0,224,886],[0,288,960],
             [0,350,1030],[9,371,1053],[45,396,1078],[116,434,1116],[200,478,1162],
             [295,523,1209],[386,567,1256],[489,613,1305],[579,649,1348],[663,669,1390]]
 for(const side of [-1,1])for(const back of [false,true]){
   panel(side,back,8,5,(u,v,i)=>[wing[i],mix(crown(wing[i]),top(wing[i]),v)])
   panel(side,back,wing.length-1,10,(u,v,i)=>[wing[i],mix(top(wing[i]),bottom(wing[i]),v)])
   panel(side,back,8,tail.length-1,(u,v,i,j)=>{
     const [a,b,y]=tail[j],x=mix(a,b,wing[i]/150)
     return [x,j?y:bottom(x)]
   })
 }
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 surface.setIndex(index);surface.computeVertexNormals()
 // A thin sheet transmits some sunlight even when seen against the sky.
 const inkWash=painting()
 const paperMesh=new T.Mesh(surface,new T.MeshLambertMaterial({
   map:inkWash,emissiveMap:inkWash,emissive:0xfff4e8,emissiveIntensity:.4
 }))
 paperMesh.name='纸鸢 · 朱喉双燕眼'
 paperMesh.castShadow=paperMesh.receiveShadow=true;parent.add(paperMesh)

 const frame=batch(),bamboo=0x814625,split=0x955629,thread=0x5d341e,cotton=0xffdc95
 function rib(n,trace,r,end,c=bamboo){
   frame.cord(Array.from({length:n+1},(_,i)=>trace(i/n)),r,c,end,6)
 }
 function lash(x,y){
   const p=point(x,y,-6),radius=abs(x)>600?.0054:.008
   for(const s of [-1,1]){
     const loop=Array.from({length:11},(_,i)=>{
       const t=i*PI/5,h=radius*sin(t)
       return [p[0]+s*h,p[1]+h,p[2]+radius*cos(t)]
     })
     frame.cord(loop,.0018,thread,.0018,4)
   }
 }
 for(const s of [-1,1]){
   rib(12,t=>point(s*149*sin(t*PI/2),14+145*(1-cos(t*PI/2)),-6),.0046,.0046,split)
   rib(3,t=>point(s*149,mix(159,bottom(149),t),-6),.0046,.0056,split)
   for(const edge of [top,bottom]){
     rib(wing.length-1,t=>{
       const station=wing[Math.round(t*(wing.length-1))]
       const x=station-max(0,station-680)/6
       return point(s*x,edge(x)+(edge===top?4:-4),-7)
     },.0057,.0032)
     lash(s*149,edge(149)+(edge===top?4:-4))
     lash(s*703,edge(703)+(edge===top?4:-4))
   }
   frame.branch(point(s*703,top(703),-5),point(s*703,bottom(703),-5),.0036,bamboo)
   // 尾条交叉，削薄至两端。
   rib(19,t=>point(s*mix(-149,665,t),mix(bottom(149)-4,1387,t),-6),.0048,.0027,split)
   rib(tail.length-1,t=>{
     const [,b,y]=tail[Math.round(t*(tail.length-1))]
     return point(s*(b-4),y,-4)
   },.0027,.0019)
 }
 lash(0,861);lash(0,bottom(0)-4)
 // 上提线对筝面约 65°，下提线稍长。交点留给长线。
 const a=point(149,top(149)+4,1)
 const knot=new T.Vector3(0,.23,a[2]+hypot(a[0],a[1]-.23)*Math.tan(65*PI/180))
 for(const anchor of [a,[-a[0],a[1],a[2]],point(0,bottom(0)-4,1)]){
   frame.branch(anchor,knot.toArray(),.00165,cotton,.00165,5)
 }
 frame.oval(...knot.toArray(),.005,.006,.007,thread,6)
 frame.finish('纸鸢 · 竹骨与三股提线')
 return {knot}
}
