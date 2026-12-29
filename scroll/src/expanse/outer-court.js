// The outer court, read northwards from the Meridian Gate. One compressed
// plan for walking, sight lines, bridges and steps. Not a visitor map.
window.ShanPalace=function(T,root){
 'use strict'
 const {group,batch,any,rand}=ShanBrush(T,root,1420)
 const {abs,min,max,cos,sin,PI}=Math
 const scale=.21,axis=group(root,'南北中轴')
 axis.scale.setScalar(scale)
 // At sheet scale an eave may span just two pixels. Preserve the silhouettes
 // without creating the individual halls, porticoes or stone balusters.
 const outline=group(axis,'门与殿的轮廓'),site=group(axis,'外朝')
 const paint=batch()
 const body=0x913b24
 function silhouette(x,z,y,w,d,h,tip=false){
   paint.box(x,y+h*.26,z,w,h*.52,d,body)
   for(const s of [-1,1]){
     const end=tip?0:(w-d)*.51
     for(const side of [-1,1]){
       const p=[x+s*end,y+h,z],q=[x+s*(w*.5+2),y+h*.48,z+side*(d*.5+2)]
       if(side===1)paint.plane(q,[q[0],q[1],z-d*.5-2],p,p,0xb27d39)
       if(s===1)paint.plane(q,[x-w*.5-2,q[1],q[2]],[x-end,p[1],z],p,0xd19a4b)
     }
   }
 }
 paint.box(0,-.55,-27,243,1.2,469,0x908574)
 paint.box(0,.11,-27,8,.13,470,0xd1c3a1)
 for(const s of [-1,1]){
   paint.box(s*118,4,-38,7,8,437,body)
   paint.box(s*50,6,238,25,12,100,body)
   silhouette(s*50,274,12,25,25,15,true)
   silhouette(s*73,72,1,73,10,9)
 }
 paint.box(0,6,191,126,12,37,body)
 silhouette(0,191,12,60,25,24)
 silhouette(0,72,3,60,22,20)
 for(const [z,w,d,h] of [[-97,64,37,27],[-164,24,24,19],[-224,54,26,21]]){
   paint.box(0,4,z,1.83*w,8,d+21,0xdeceb0)
   silhouette(0,z,8,w,d,h,w===d)
 }
 paint.finish('外朝远影',outline)
 let model
 function resolve(){
   if(!model)model=build()
   return model
 }
 return {
   get blocks(){return resolve().blocks},
   floor(x,z){if(abs(x)<27&&abs(z)<65)return resolve().floor(x,z)},
   update(t,dt,local,camera,hush,ride,view){
     const near=view.span<237&&Math.hypot(view.x-root.position.x,view.z-root.position.z)<188
     outline.visible=!near;site.visible=near
     if(near)resolve().update(t,dt,local,camera,hush,ride,view)
   }
 }
 function build(){
   const white=0xdbc9a6,stone=0xb5ac92,ash=0x958e7d,
         bricks=0x857b69,green=0x2b5a59,grey=0x686458
   const b=batch(),f=batch(),blocks=[]
   const block=(l,r,n,s)=>blocks.push([l*scale,r*scale,n*scale,s*scale])
   const water=x=>132-25*(x/115)**2
   const crossings=[[-42,6.2],[-16,6.2],[0,8.6],[16,6.2],[42,6.2]]
   const court=group(site,'外朝 · 远观'),close=group(site,'外朝 · 檐下')
   const terraced=[[-97,117,60],[-164,64,48],[-224,98,53]]
   const farHalls=[]
   function hall(id,z,y,w,d,h,n,m,kind,gate=false){
     const args=[0,y,z,w,d,h,n,m,kind]
     function form(parent,fine){
       const g=batch()
       ShanHall(g,...args,fine,gate)
       return g.finish(id,parent)
     }
     const mesh=form(court,false)
     farHalls.push([z,mesh,()=>form(close,true)])
     if(gate){
       for(const s of [-1,1])block(min(10*s,w*s/2),max(10*s,w*s/2),z-d/2,z+d/2)
       for(const s of [-1,1])for(const edge of [-1,1])block(s*3.817-.38,s*3.817+.38,z+edge*d/2-.38,z+edge*d/2+.38)
     }else block(-w/2,w/2,z-d/2,z+d/2)
   }
   function meridian(fine){
     const g=batch(),p=group(fine?close:court,'午门',0,0,191)
     const gates=ShanMeridian(g,fine,ShanHall)
     if(!fine)for(const [x1,x2,z1,z2] of gates.blocks)block(x1,x2,z1+191,z2+191)
     g.finish('五凤楼',p)
     return p
   }
   // Pale seams divide the square into stretches of paving, interrupted by
   // the curved river. Only the actual openings below the bridges carry water.
   function pave(x0,x1,z0,z1){
     for(let x=x0;x<x1;x+=3.3){
       const r=min(x1,x+3.3)
       b.plane([x,0,z0],[x,0,z1],[r,0,z1],[r,0,z0],bricks,rand(.92,1.025))
     }
   }
   pave(-122,122,-263,90)
   pave(-122,122,173,211)
   pave(-64,64,211,299)
   for(const s of [-1,1]){
     b.cloth(84,1,(u,v)=>{
       const x=(u-.5)*244
       return [x,0,v?(s<0?90:173):water(x)+s*6.4]
     },bricks,(u,v,i)=>.96+.035*sin(i*17),s<0)
     b.cloth(84,1,(u,v)=>{
       const x=(u-.5)*244
       return [x,-3*v,water(x)+s*6.4]
     },ash,.81)
     b.cloth(84,1,(u,v)=>{
       const x=(u-.5)*244
       return [x,.07,water(x)+s*(6.4+.91*v)]
     },stone)
     for(let x=-118;x<118;x+=3){
       if(crossings.some(([cx,w])=>abs(x+1.5-cx)<w/2+1.2))continue
       const a=water(x)+s*6.91,c=water(x+3)+s*6.91
       b.box(x+1.5,.49,(a+c)/2,3,.8,.25,white,Math.atan((a-c)/3))
       f.box(x,.67,a,.37,1.34,.37,white)
     }
   }
   b.cloth(106,7,(u,v)=>{
     const x=(u-.5)*244
     return [x,-1.69+.048*cos(u*180+v*7),water(x)+(v-.5)*13]
   },0x437370,(u,v,i,j)=>.93+.23*sin(41*i+6*j))
   const rise=u=>1.19*max(0,1-u*u)
   for(const [x,w] of crossings){
     const z=water(x)
     b.cloth(3,20,(u,v)=>[x+(u-.5)*w,rise(2*v-1)+.032,z+(v-.5)*26],white,.94)
     for(const s of [-1,1]){
       const edge=x+w*.5*s
       b.cloth(1,26,(u,v)=>{
         const q=2*v-1
         return [edge,u?rise(q)+.04:-1.9+2.31*Math.sqrt(max(0,1-2.5*q*q)),z+q*13]
       },stone,.98)
       const count=x===0?13:11
       for(let j=0;j<=count;j++){
         const q=2*j/count-1,h=rise(q),v=z+q*13
         b.box(edge,h+.7,v,.43,1.52,.44,white)
         f.oval(edge,h+1.51,v,.23,.26,.23,white,6)
         if(j<count){
           const h2=rise(q+2/count)
           b.box(edge,.48+(h+h2)*.5,v+13/count,.23,.85,26/count,white)
           f.branch([edge,h+1,v],[edge,h2+1,v+26/count],.12,white)
         }
       }
     }
   }
   for(let x=-117;x<117;x++){
     if(crossings.some(([i,w])=>abs(i-x-.5)<w*.5))continue
     block(x,x+1,water(x)-6.8,water(x)+6.8)
   }
   // The central stone way, landings and three levels of white stone.
   const ramps=[]
   function stair(x,z,y,width,h,len,s){
     const count=Math.ceil(h/.18)
     for(let j=0;j<count;j++){
       const depth=len*(1-j/count)
       b.box(x,y+h*(j+.5)/count,z+s*depth/2,width,h/count+.002,depth,white)
     }
     const pt=(u,t)=>[x+u,y+h*t+.06,z+s*len*(1-t)]
     for(const u of [-width*.5,0,width*.5]){
       const a=u? .28:width*.09
       b.plane(pt(u-a,0),pt(u+a,0),pt(u+a,1),pt(u-a,1),u?stone:0xc1b298)
     }
     ramps.push({x,z,y,width,h,len,s})
   }
   function rail(x,z,length,y,horizontal){
     const p=(n,h)=>[x+(horizontal?n:0),y+h,z+(horizontal?0:n)]
     const n=Math.ceil(length/3.3)
     // Interrupt a rail at a stair, never anywhere else.
     if(horizontal)block(x,x+length,z-.11,z+.11)
     else block(x-.11,x+.11,z,z+length)
     b.box(...p(length/2,.5),horizontal?length:.28,.96,horizontal?.28:length,white)
     for(let i=0;i<=n;i++){
       const u=i*length/n
       f.box(...p(u,.64),.41,1.35,.41,white)
       f.box(...p(u,1.34),.45,.23,.45,stone)
     }
   }
   function deck(z,w,d,y,h,opening){
     b.box(0,y+h/2,z,w,h,d,stone)
     b.box(0,y+h-.12,z,w+.32,.26,d+.32,white)
     b.box(0,y+.11,z,w+.39,.25,d+.37,ash)
     for(const s of [-1,1]){
       rail(s*w/2,z-d/2,d,y+h,false)
       for(const sign of [-1,1])rail(sign<0?-w/2:opening/2,z+s*d/2,(w-opening)/2,y+h,true)
     }
   }
   for(const [z,w,d] of terraced){
     for(let i=0;i<3;i++){
       deck(z,w-3*i,d-4*i,i*2.71,2.71,24)
       for(const s of [-1,1]){
         if(z===-97&&s===1||z===-224&&s===-1)stair(0,z+s*(d/2-2*i),2.71*i,24,2.71,i===0?6:2,s)
       }
     }
   }
   // The three platforms meet along their centre. The access slope at
   // either end follows the same elevations as the drawn stone treads.
   b.box(0,4.03,-161,22,8.13,120,white)
   for(const z of [-131,-192])for(const s of [-1,1])rail(10.8*s,z-11,22,8.13,false)
   deck(72,77,30,0,3.9,30)
   for(const s of [-1,1])stair(0,72+s*15,0,30,3.9,7.5,s)
   for(const [a,c] of [[-61,49.5],[94.5,119],[145,171],[211,299]]){
     b.box(0,.022,(a+c)/2,7,.06,c-a,0xbdb4a0)
     for(const s of [-1,1])b.box(3.69*s,.031,(a+c)/2,.37,.073,c-a,white)
   }
   hall('太和门',72,3.9,60,22,20,9,4,'gable',true)
   hall('太和殿',-97,8.13,64,37,26.92,11,5,'hip')
   hall('中和殿',-164,8.13,24,24,19,3,3,'point')
   hall('保和殿',-224,8.13,54,26,21.37,9,5,'gable')
   farHalls.push([191,meridian(false),()=>meridian(true)])
   // Low covered walks enclose the two very different courts. Long plain
   // stretches of wall leave the centre clear. No trees inside the square.
   function gallery(x,z,length,along){
     const half=length*.5
     const p=(u,y,v)=>along?[x+v,y,z+u]:[x+u,y,z+v]
     b.box(x,3.1,z,along?6:length,6.2,along?length:6,body)
     b.box(x,5.99,z,along?7.6:length,.75,along?length:7.6,green)
     for(const s of [-1,1]){
       b.cloth(1,3,(u,v)=>p((u-.5)*length,8.62-2.28*v*(1.3-.3*v),s*4.62*v),0xc48e43)
       const n=Math.ceil(length/4.4)
       for(let j=0;j<n;j++){
         const a=-half+(j+.5)*length/n
         f.box(...p(a,3.2,s*3.06),along?.18:3.28,4.97,along?3.28:.18,0x57312b)
         f.box(...p(a-1.96,3,s*3.55),.45,5.98,.45,0xaf4729)
       }
     }
     block(x-(along?3:half),x+(along?3:half),z-(along?half:3),z+(along?half:3))
   }
   for(const s of [-1,1]){
     gallery(119*s,-45,429,true)
     gallery(90*s,183,56,false)
     gallery(78*s,72,81,false)
     gallery(64*s,-258,110,false)
     // Side gates south of the main square, then the flanking pavilions.
     for(const [x,z,w,d,h,n,m,k] of [[62,72,17,9,11,3,2,'wing'],[94,72,11,9,12,3,3,'point'],[103,-32,30,20,18,5,3,'gable']]){
       b.box(s*x,1,z,w+4,2,d+4,stone)
       ShanHall(b,s*x,2,z,w,d,h,n,m,k,false)
       block(s*x-w*.5,s*x+w*.5,z-d*.5,z+d*.5)
     }
     // Small dark silhouettes seen from the bridges, kept at a distance.
     const x=s*21
     b.box(x,1,91,3.14,2,4,stone)
     b.box(x,2,91,3.37,.38,4.13,white)
     const bronze=0x414f44
     f.oval(x,3.6,91,1.17,1.74,1.42,bronze,10)
     f.oval(x,5.02,91.62,1.36,1.28,1.22,bronze,12)
     f.oval(x,4.82,92.57,.8,.46,.56,bronze,9)
     for(const side of [-1,1]){
       f.branch([x+side*.68,4.22,91.68],[x+side*.74,2.42,92.35],.32,bronze,.26,9)
       f.oval(x+side*.74,2.47,92.48,.45,.23,.54,bronze,8)
       f.oval(x+side,5.75,91.71,.44,.41,.34,bronze,8)
     }
     // Beyond the red walls: broken eaves, lanes and canopies at the shore.
     for(let v=-236+rand(0,23);v<192;v+=rand(19,32)){
       const u=s*rand(146,164),w=rand(13,24),d=rand(8,14),h=rand(6,9)
       if(rand(0,1)>.21){
         b.box(u,(h-7)*.5,v,w,h+7,d,any([0xb8a687,0xc7b393,0x917a60]))
         for(const edge of [-1,1])b.cloth(1,2,(a,k)=>[u+(a-.5)*(w+2),h+3.14*(1-k),v+edge*k*(d*.5+1)],grey)
       }
       const t=s*rand(129,136),z=v+rand(-8,11),y=rand(7,15)
       b.branch([t,-3,z],[t+2,y,z+1],.68,0x4b382a,.31)
       for(let i=0;i<3;i++)b.oval(t+rand(-2,4),y+rand(-2,3),z+rand(-3,4),rand(4,8),rand(2,4),rand(4,7),any([0x485638,0x555d30,0x82753d]),6)
     }
   }
   b.finish('庭院与台阶',site)
   f.finish('廊柱与望柱',close)
   function floor(u,v){
     const x=u/scale,z=v/scale
     if(abs(x)>122||z< -263||z>299||z>211&&abs(x)>64)return
     let y=0
     if(abs(z-water(x))<17){
       const bridge=crossings.find(([i,w])=>abs(i-x)<=w/2+.39)
       if(bridge)y=rise((z-water(bridge[0]))/13)
     }
     if(abs(z-72)<=15&&abs(x)<=38.5)y=3.9
     if(z<0){
       if(abs(x)<=11&&abs(z+161)<=60)y=8.13
       for(const [p,w,d] of terraced)for(let i=0;i<3;i++)
         if(abs(x)<=(w-3*i)/2&&abs(z-p)<=(d-4*i)/2)y=max(y,2.71*(i+1))
     }
     for(const step of ramps){
       const offset=(z-step.z)*step.s
       if(offset>=0&&offset<=step.len&&abs(x-step.x)<=step.width/2)y=max(y,step.y+step.h*(1-offset/step.len))
     }
     return y*scale
   }
   const halls=farHalls.map(([z,mesh,make])=>({z,mesh,make}))
   function update(t,dt,local,camera,hush,ride,view){
     const x=view.x-root.position.x,z=view.z-root.position.z
     close.visible=local&&view.span<86
     for(const h of halls){
       const near=close.visible&&view.span<49&&Math.hypot(x,z-h.z*scale)<32
       if(near&&!h.full)h.full=h.make()
       if(h.full)h.full.visible=near
       h.mesh.visible=!near
     }
   }
   return {floor,blocks,update}
  }
}
