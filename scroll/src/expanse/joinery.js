// 人教高中《工艺》印 47–49，按木条 1–6 的两向投影取形。
// Each nibble is one 10 mm slice (lower front/back, upper front/back).
// Dimensions and cuts are from the drawings. Pose, tray and wood colour are ours.
window.ShanJoinery=(()=>{
 'use strict'
 const sections=[[3,3,3,3],[3,10,2,3],[3,10,11,3],[3,2,2,3],[3,3,11,11],[15,15,15,15]]
 function cells(piece){
   const [slot,a,b]=[[5,1,1],[2,1,-1],[1,-1,-1],[3,-1,-1],[4,1,-1],[0,1,1]][piece]
   const u=slot>>1,out=[]
   for(let x=0;x<10;x++){
     const bits=sections[piece][x-3]??15
     for(let k=0;k<4;k++)if(bits&(1<<k)){
       const p=[]
       p[u]=a*(2*x-9)
       p[(u+1)%3]=b*(1-2*(k&1))
       p[(u+2)%3]=(slot%2?2:-2)-a*b*(2*(k>>1)-1)
       out.push([p[0],-p[2],p[1]])
     }
   }
   return out
 }
 // The uncut bar slides left onto a small trestle. Only when its right
 // tip has cleared the crosspiece can that piece rise out of its seat.
 function offset(i,key,lift){
   if(i===5)return [-key/1000,0,0]
   if(i!==3)return [0,0,0]
   const phase=x=>Math.max(0,Math.min(1,x))
   const rise=phase(lift/.30),across=phase((lift-.30)/.30),down=phase((lift-.60)/.40)
   return [.068*across,.07*rise-.11*down,0]
 }
 function grain(T){
   const canvas=document.createElement('canvas')
   canvas.width=512;canvas.height=128
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,512,128)
   let seed=43
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let n=0;n<165;n++){
     const y=random()*138-5,slope=random()*7-3.5
     ctx.strokeStyle='rgba(98,47,18,'+(.035+random()*.14)+')'
     ctx.lineWidth=.32+random()**3*1.6;ctx.beginPath()
     for(let x=0;x<=512;x+=4){
       const dy=4.5*Math.sin(.016*x+.058*y)*Math.exp(-((x-234)**2)/21000)
       ctx.lineTo(x,y+dy+slope*x/512+random()*.44)
     }
     ctx.stroke()
   }
   const t=new T.CanvasTexture(canvas)
   t.colorSpace=T.SRGBColorSpace
   return t
 }
 function make(T,parent,site){
   const group=new T.Group()
   group.position.set(site.x-parent.position.x,site.y-parent.position.y,site.z-parent.position.z)
   group.name='榫卯工艺 · 六根鲁班锁'
   parent.add(group)
   const texture=grain(T),ray=new T.Raycaster()
   const material=new T.MeshLambertMaterial({map:texture,vertexColors:true})
   const pieces=[]
   function bar(i){
     const blocks=cells(i),along=[1,2,0,2,1,0][i]
     const rgb=new T.Color([0xae6842,0xbc7946,0xa75631,0xd25831,0xa75f37,0xf4b866][i])
     const p=[],uv=[],colors=[],tri=[]
     const has=(a,c,d)=>{
       const b=a.slice();b[c]+=2*d
       return blocks.some(v=>v.every((q,j)=>q===b[j]))
     }
     // Emit only exposed faces. The dark arris follows the cut perimeter,
     // never the 10 mm construction grid. Grain runs along the full stick.
     for(const cell of blocks)for(let k=0;k<3;k++)for(const s of [-1,1]){
       if(has(cell,k,s))continue
       const u=(k+(s>0?1:2))%3,v=3-k-u,end=k===along
       const edge=j=>[-1,1].map(d=>!has(cell,j,d))
       const X=edge(u),Y=edge(v),n=p.length/3
       for(let y=0;y<4;y++)for(let x=0;x<4;x++){
         const a=cell.slice()
         a[k]+=s
         a[u]+=[-1,-.92,.92,1][x];a[v]+=[-1,-.92,.92,1][y]
         p.push(...a.map(q=>.005*q))
         const dark=x===0&&X[0]||x===3&&X[1]||y===0&&Y[0]||y===3&&Y[1]
         const tone=(dark?.64:1.31)*(end?.83:1)
         colors.push(rgb.r*tone,rgb.g*tone,rgb.b*tone)
         const other=along===u?v:u
         uv.push(.5+(end?a[v]*.062:a[along]*.049),.50+a[other]*.108+.012*i)
         const j=n+y*4+x
         if(x<3&&y<3)tri.push(j,j+1,j+4,j+4,j+1,j+5)
       }
     }
     const geom=new T.BufferGeometry()
     for(const [name,data,size] of [['position',p,3],['color',colors,3],['uv',uv,2]])
       geom.setAttribute(name,new T.Float32BufferAttribute(data,size))
     geom.setIndex(tri);geom.computeVertexNormals()
     const m=new T.Mesh(geom,material)
     m.name='木条 '+(i+1);m.castShadow=m.receiveShadow=true
     pieces.push(m);group.add(m)
   }
   for(let i=0;i<6;i++)bar(i)
   const kit=ShanRail.meshKit(T,group),rest=kit.batch()
   // Dark lacquer, narrow feet. Its upper face is level with the underside of six.
   for(const x of [-.096,-.063]){
     rest.box(x,-.028,0,.007,.042,.015,0x783e29)
     rest.box(x,-.048,0,.013,.004,.032,0x542d1e)
     rest.box(x,-.045,0,.010,.002,.023,0x995134)
     rest.box(x,-.009,0,.012,.004,.020,0x633321)
   }
   rest.box(-.0795,-.022,0,.032,.004,.006,0x673423)
   rest.box(-.0795,-.006,0,.049,.003,.021,0x693b22)
   rest.box(-.0795,-.00225,0,.052,.0045,.026,0x673524)
   rest.build('托木',group,kit.material)
   const contact=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.48,depthWrite:false})
   const shade=new T.RingGeometry(0,1,24,4)
   const pos=shade.attributes.position,rgba=[]
   for(let i=0;i<pos.count;i++){
     const r=Math.hypot(pos.getX(i),pos.getY(i))
     rgba.push(.024,.007,.002,Math.max(0,1-r*r)**2)
   }
   shade.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
   function shadow(x,w,d){
     const m=new T.Mesh(shade,contact)
     m.rotation.x=-Math.PI/2;m.position.set(x,-.0498,0)
     m.scale.set(w,d,1);group.add(m);return m
   }
   shadow(0,.036,.042);shadow(-.08,.046,.026)
   const foot=shadow(.078,.026,.065)
   function show(key=0,lift=0){
     for(const i of [3,5])pieces[i].position.fromArray(offset(i,key,lift))
     foot.visible=lift>.97
   }
   function pick(camera,u,v,key,lift){
     show(key,lift)
     group.updateWorldMatrix(true,true)
     ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
     const hit=ray.intersectObjects(pieces,false)[0]
     return hit?pieces.indexOf(hit.object)+1:0
   }
   return {group,show,pick}
 }
 return {cells,offset,make}
})()
