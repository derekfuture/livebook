// 远香堂。广工《江苏苏州拙政园》据以取四面通景、堂北月台与池中二山的关系。
// 苏州市园林局《建筑》所述歇山、嫩戗、挂落与无裙板的落地明罩，参照远香堂南面实景取形。
// 间距、开扇位置、脊饰与轩顶作画意取舍。只留窗框透景，省去玻璃、匾联及室内陈设。
window.ShanGardenHall=function({stone,wood,tile,wall,fine,blocks}){
 const X=-7.8,Z=-34.5,P=(x,y,z)=>[X+.81*x,y,Z+z],both=[-1,1]
 const {abs,max}=Math,ink=0x323c3f,slate=0x4b5859,ash=0x75807b
 const chestnut=0x302a26,umber=0x292322,cedar=0x533527
 const xs=[-6.78,-5.14,-2.04,2.04,5.14,6.78],zs=[-4.28,-2.64,-1.08,1.08,2.64,4.28]
 function post(x,z,inside){
   const p=y=>P(x,y,z)
   stone.rings([[...p(1.56),.21],[...p(1.67),.21],[...p(1.73),.154],
     [...p(1.79),.176],[...p(1.81),.114]],0x928b7b,8)
   wood.branch(p(1.79),p(inside?6.05:5.84),.132,chestnut,.111,10)
   if(!inside){
     const h=abs(x)>6&&abs(z)>4 ? .31 : .108
     wood.box(...p(5.88+h/2),.31,h,.31,umber)
   }
   blocks.push([X+.81*x-.21,X+.81*x+.21,Z+z-.21,Z+z+.21])
 }
 // 沿四边分别排外檐柱和内步柱。明间南北通，侧面可从回廊入堂。
 function front(side,s){
   const bays=side?zs:xs,d=side?6.78:4.28,r=side?5.14:2.64
   const point=(u,y,v)=>side?P(v*s,y,u):P(u,y,v*s)
   const bar=(b,u,y,v,w,h,t,c)=>b.box(...point(u,y,v),.81*(side?t:w),h,side?w:t,c)
   const stop=(u,v,w,t)=>{
     const [x,,z]=point(u,0,v),a=.81*(side?t:w),b=side?w:t
     blocks.push([x-a,x+a,z-b,z+b])
   }
   for(let i=0;i<bays.length;i++){
     const u=bays[i],inner=i>0&&i<5
     if(!side||inner)post(...(side?[s*d,u]:[u,s*d]),false)
     if(inner){
       if(!side||i===2||i===3)post(...(side?[s*r,u]:[u,s*r]),true)
       bar(wood,u,5.73,(r+d)/2,.17,.224,d-r+.21,chestnut)
     }
   }
   bar(wood,0,5.67,d,2*bays[5]+.29,.32,.24,umber)
   bar(wood,0,5.85,d,2*bays[5]+.21,.14,.29,cedar)
   bar(wood,0,5.93,r,2*bays[4]+.15,.33,.28,chestnut)
   bar(wood,0,5.21,d,2*bays[5],.071,.105,chestnut)
   bar(wood,0,5.08,r,2*bays[4],.14,.16,umber)
   for(let i=1;i<6;i++){
     const a=bays[i-1],b=bays[i],u=(a+b)/2,w=b-a
     // 挂落两头下收，中央疏。走到檐下能看见梁下的空隙。
     for(const t of both){
       const q=(l,y)=>point(u+t*(w/2-l),y,d)
       wood.branch(q(.09,4.78),q(.63,5.22),.063,chestnut,.05,6)
       bar(fine,u+t*(w/2-.32),5.16,d,.06,.74,.079,cedar)
     }
     const n=Math.round(w/.54)
     for(let j=1;j<n;j++){
       const m=a+w*j/n,p=(l,y)=>point(m+l,y,d)
       for(const t of both)fine.branch(p(t*.089,5.21),p(t*.089,5.53),.025,chestnut,.025,4)
       fine.branch(p(-.089,5.365),p(.089,5.365),.026,cedar,.026,4)
     }
     // 两边次间落地长窗，中间留大块清明，不让窗棂截在视线上。
     if(i>1&&i<5){
       const count=side?2:4
       for(let j=1;j<count;j++)bar(wood,a+j*w/count,5.43,r,.066,.72,.09,cedar)
       if(i===3)continue
       stop(u,r,w/2,.069)
       bar(wood,u,1.64,r,w,.16,.14,umber)
       for(const y of [2.37,4.41])bar(wood,u,y,r,w,.083,.1,chestnut)
       for(let j=1;j<count;j++)bar(wood,a+j*w/count,3.34,r,.092,3.4,.11,chestnut)
       for(let j=0;j<count;j++){
         const m=a+(j+.5)*w/count
         for(const y of [2.04,4.74]){
           const p=(x,h)=>point(m+x,y+h,r)
           for(const t of both)for(const v of both)
             fine.branch(p(t*.23,0),p(0,v*.322),.023,cedar,.023,4)
         }
       }
     }
     // 框内透空的矮坐槛。北面明间和两端留给过廊与平台。
     if(i===1||i===5)continue
     stop(u,d,w/2,.165)
     bar(stone,u,1.61,d,w,.1,.28,0x878374)
     bar(stone,u,2.01,d,w,.094,.33,0xb6aa93)
     const cells=side?3:5
     for(let j=0;j<=cells;j++)bar(wall,a+.16+(w-.32)*j/cells,1.812,d,.143,.307,.23,0xc2b499)
   }
 }
 for(const s of both){front(false,s);front(true,s)}
 // 堂内起拱，廊下覆浅色望板。弧线跟着两头步柱间的梁走。
 const vault=(x,t,h=0)=>P(x,6.04+.8*(1-t*t)+h,2.64*t)
 wood.cloth(1,10,(u,v)=>vault((2*u-1)*5.14,2*v-1),0x916347)
 for(const x of xs.slice(1,5)){
   wood.cloth(1,10,(u,v)=>vault(x,2*v-1,-u*(.16+(abs(x)>5 ? .8*(1-(2*v-1)**2) : 0))),umber)
   wood.cord(Array.from({length:11},(_,i)=>vault(x,i/5-1,-.12)),.096,chestnut,.096,6)
 }
 for(const s of both){
   wood.plane(P(-6.78,5.83,s*4.28),P(6.78,5.83,s*4.28),P(5.14,6.04,s*2.64),P(-5.14,6.04,s*2.64),0x865139)
   wood.plane(P(s*6.78,5.83,-4.28),P(s*6.78,5.83,4.28),P(s*5.14,6.04,2.64),P(s*5.14,6.04,-2.64),0x865139)
 }
 // 单檐歇山。南北大坡上段等宽，至山花底再向四角放开，和东西两披共用同一条戗脊。
 const span=t=>5.3+max(0,t-2.8)
 const height=t=>5.96+3.35*(1-t/5.04)*(1-.78*t/5.04)
 const lift=t=>.62*(max(0,t-2.8)/2.24)**3
 function slope(side,s){
   const steps=side?4:9,cols=side?14:20
   const roof=(u,v,h=0)=>{
     const t=5.04-(1-v)*steps*.56,k=u*2-1
     const y=height(t)+lift(t)*abs(k)**6+h
     return side?P(s*span(t),y,t*k):P(span(t)*k,y,t*s)
   }
   tile.cloth(cols,steps,(u,v)=>roof(u,v),slate,(u,v)=>.83+.22*v)
   wood.cloth(cols,steps,(u,v)=>roof(u,v,-.185),chestnut)
   tile.cloth(cols,1,(u,v)=>roof(u,1,-.12*v),ink)
   wood.cloth(cols,1,(u,v)=>roof(u,1,-.12-.065*v),cedar)
   // 瓦垄沿落水方向排，遇到斜脊逐根截短，末端越过封檐板。
   const rows=side?34:52,pitch=2*(side?5.04:7.54)/rows
   for(let j=0;j<rows;j++){
     const center=(j+.5-rows/2)*pitch
     const start=abs(center)>(side?2.8:5.3)?(abs(center)-(side?0:2.5))/.56:9-steps
     const skip=Math.floor(start)
     fine.cloth(2,10-skip,(u,v,i,k)=>{
       const end=k+skip>9,l=end?9:k?skip+k:start,t=l*.56
       const a=(center+(u-.5)*pitch*.52)/(side?t:span(t))
       const p=roof((1+a)/2,1-(9-l)/steps,i===1 ? .055 : -.012)
       if(l===9)p[side?0:2]+=s*.018
       if(end)p[1]-=.123
       return p
     },j%3===0?0x667271:0x5e6969)
   }
   if(!side)for(const edge of [0,1]){
     const sign=edge*2-1
     const line=Array.from({length:10},(_,i)=>roof(edge,i/9,.073))
     tile.cord(line.slice(0,6),.118,ink,.128,7)
     tile.cord([...line.slice(5),P(sign*7.62,6.94,s*5.12)],.139,ink,.077,7)
     fine.cord(line.map(([x,y,z])=>[x,y+.121,z]),.044,ash,.033,5)
     wood.cloth(5,1,(u,v)=>roof(edge,u*5/9,-.33*v),0xb5a589)
     // 山花退在博风板后面，露出一层阴影。
     wood.cloth(5,1,(u,v)=>P(sign*5.23,v?height(2.8)-.24:height(u*2.8)-.14,s*u*2.8),umber)
     wood.box(...P(sign*5.28,height(2.8)-.155,s*1.4),.18,.19,2.8,chestnut)
   }
 }
 for(const s of both){slope(false,s);slope(true,s)}
 tile.box(X,9.47,Z,8.64,.43,.27,ink)
 tile.box(X,9.34,Z,8.7,.12,.396,slate)
 tile.box(X,9.71,Z,8.8,.108,.36,ash)
 for(const s of both){
   const tip=[[5.13,9.68],[5.43,9.79],[5.5,10.07],[5.34,10.24],[5.22,10.19]]
   tile.cord(tip.map(([x,y])=>P(s*x,y,0)),.155,slate,.028,7)
   fine.box(X,9.514,Z+s*.142,8.46,.047,.037,ash)
 }
}
