// 月下扎灯的长案。局部 +Z 朝看灯人，案心留给能动的纸和灯。
window.ShanLampStall=function(T,parent){
 'use strict'
 const {batch,rand,mix}=ShanBrush(T,parent,23115)
 const b=batch(),sides=[-1,1],{sin,cos,PI,exp}=Math,tau=2*PI
 const elm=0x99613e,oak=0x72432f,nut=0x503021,hemp=0xe2b778
 const top=.86,back=-.34,bar=2.38
 function bead([x,y,z],w,h,d,c){
   b.rings([-.94,-.65,0,.65,.94].map(t=>{
     const f=Math.sqrt(1-t*t)
     return [x,y+t*h,z,w*f,d*f]
   }),c,8)
   for(const s of sides){
     const p=i=>[x+w*.341*cos(i*PI/4),y+s*.94*h,z+d*.341*sin(i*PI/4)]
     for(let i=1;i<7;i+=2)b.plane(p(0),p(i),p(i+1),p(i+2),c)
   }
 }

 // 四块拼板。顺木纹分细条，行至节疤处自然绕开，刨过的棱接一线亮光。
 for(let j=0;j<4;j++){
   const c=[0xb37a50,0xb88054,0xac734d,0xb37a50][j]
   const front=.435-.2175*j,rear=front-.2175
   const edge=[[top,front-.004],[top,rear+.004],[.856,rear],[.803,rear],
               [.799,rear+.004],[.799,front-.004],[.803,front],[.856,front]]
   const point=(x,i)=>[x,...edge[i%8]]
   for(const s of sides){
     const tip=i=>point(s*1.29,i)
     for(let i=1;i<7;i+=2)b.plane(tip(0),tip(i),tip(i+1),tip(i+2),elm,.93)
   }
   for(let i=1;i<8;i++){
     if(i===6||i===2&&j<3)continue
     b.plane(point(-1.29,i),point(1.29,i),point(1.29,i+1),point(-1.29,i+1),
             c,i===4?.56:i===7?1.24:.85)
   }
   const knot=[-.67,.41,-.19,.82][j],phase=rand(0,tau)
   const tones=Array.from({length:16},()=>rand(.82,1.13))
   b.cloth(22,15,(u,v)=>{
     const x=2.58*u-1.29,a=(x-knot)*7
     const bend=.006*sin(6*x+phase+v)+.019*exp(-a*a)*sin(tau*(v-.5))
     return [x,top,mix(front-.004,rear+.004,v)-bend*sin(PI*v)]
   },c,(u,v,i,k)=>{
     const r=((u*2.58-1.29-knot)*10)**2+((v-.5)*9)**2
     return tones[k]*(1-.35*exp(-r)+.04*sin(6*r)/(1+r))*rand(.96,1.04)
   })
 }
 const streak=Array.from({length:13},()=>rand(.72,1.16))
 b.cloth(18,12,(u,v)=>[u*2.58-1.29,.803+.053*v+.004*sin(u*16+v)*sin(v*PI),.435],
         elm,(u,v,i,k)=>streak[k]*rand(.93,1.06))
 // 腿足、牙条、穿枨。榫头在腿外露出一点，底下的长枨搭在两根横枨之间。
 for(const s of sides){
   const x=s*1.105
   b.box(0,.741,s*.335,2.12,.116,.049,oak)
   b.box(0,.692,s*.359,2.12,.012,.009,elm)
   b.box(x,.741,0,.053,.116,.58,oak)
   b.box(x,.214,0,.054,.064,.58,oak)
   b.box(s*1.133,.214,0,.01,.033,.034,elm)
   for(const t of sides){
     const z=t*.335
     b.box(x,.4285,z,.094,.741,.094,oak)
     b.box(x,.029,z,.095,.058,.095,nut)
     for(const y of [.214,.742]){
       b.box(x,y,t*.385,.032,.038,.008,elm)
       b.box(x+.005,y,t*.39,.006,.032,.003,nut)
     }
     b.box(s*1.154,.742,z,.008,.041,.033,elm)
     b.box(s*1.008,.641,z,.173,.043,.044,oak,0,-s*.84)
   }
 }
 b.box(0,.214,0,2.16,.049,.042,oak)

 // 竹节用一圈凹痕和外鼓的箨环起伏。横杆两头露出竹壁和暗下去的内腔。
 const cane=0xc7a559,joint=0x96753c
 function bamboo(at,lo,hi,r,nodes){
   const profile=[[lo,r,cane]]
   for(const p of nodes)profile.push([p-.014,r,cane],[p-.004,r+.002,joint],
     [p,r+.004,0xe6c279],[p+.005,r+.002,0xb59249],[p+.015,r,cane])
   profile.push([hi,r,cane])
   b.cloth(10,profile.length-1,(u,v,i,k)=>at(profile[k][0],profile[k][1],u*tau),
     (u,v,i,k)=>profile[k][2],(u,v)=>.98+.08*cos(5*tau*u+.4)+.04*sin(9*v))
 }
 const rail=(x,r,a)=>[x,bar+r*cos(a),back+r*sin(a)]
 bamboo(rail,-1.33,1.33,.024,[-1.16,-.91,-.63,-.32,.035,.39,.69,.97,1.19])
 for(const s of sides){
   const x=s*1.24
   b.cloth(10,1,(u,v)=>rail(s*1.33,.024-.007*v,u*tau),0xe9cd8e)
   b.cloth(10,1,(u,v)=>rail(s*(1.33-.03*v),.017,u*tau),nut,(u,v)=>.74-.6*v)
   const inside=i=>rail(s*1.3,.017,tau*i/10)
   for(let i=1;i<9;i+=2)b.plane(inside(0),inside(i),inside(i+1),inside(i+2),nut,.19)

   bamboo((y,r,a)=>[x+r*sin(a),y,back+r*cos(a)],top,bar-.016,.029,[1.02,1.31,1.63,1.93,2.19])
   b.box(x,.882,back,.088,.044,.088,oak)
   b.rings([[x,.904,back,.041],[x,.913,back,.041],[x,.918,back,.029]],joint,10)
   for(let i=0;i<5;i++){
     const y=.918+i*.007
     b.rings([[x,y,back,.03],[x,y+.003,back,.034],[x,y+.007,back,.03]],i===2?oak:hemp,10)
   }
   // 两道交叉的绳从柱后兜起，越过横杆，再沿柱身收紧。
   const tie=(u,v,w)=>[x+s*u,bar+v,back+w]
   for(const d of sides)for(let i=0;i<2;i++){
     const a=d*(.037+i*.009),h=-.059-i*.009
     b.cord([tie(-d*.03,h,-.012),tie(-d*.014,h,-.031),tie(d*.014,h,-.031),
       tie(a,-.015,-.027),tie(a,.012,-.027),tie(a,.029,-.011),tie(a,.029,.011),
       tie(a,.012,.027),tie(a,-.012,.027),tie(0,-.038,.035+i*.003),
       tie(-d*.025,h,.024),tie(-d*.034,h,0),tie(-d*.03,h,-.012)],
       .0046,i?hemp:0xa66839,.0046,6)
   }
   bead(tie(-.02,-.063,.031),.013,.012,.009,0xae6635)
   for(const d of sides)b.cord([tie(-.02,-.063,.031),tie(-.023+d*.009,-.088,.038),
     tie(-.018+d*.014,-.124+d*.016,.029)],.004,hemp,.0027)
 }

 // 左边一叠错开的彩卡和削好的铅笔，右边的剪刀合拢，线头从木线轴松下来。
 function local(x,y,z,a){
   return (u,v,w)=>[x+u*cos(a)+w*sin(a),y+v,z+w*cos(a)-u*sin(a)]
 }
 b.box(-1.073,.861,.117,.244,.002,.334,0xb33e30,.121)
 b.box(-1.05,.863,.104,.244,.002,.334,0xe7ae4d,.034)
 b.box(-1.037,.865,.11,.244,.002,.334,0x568f87,-.086)
 const pencil=local(-1.054,.8701,.132,1.23)
 b.branch(pencil(-.081,0,0),pencil(.066,0,0),.0044,0x26354a,.0044,6)
 b.branch(pencil(.066,0,0),pencil(.083,0,0),.0044,0xfad397,.0011,6)
 b.branch(pencil(.083,0,0),pencil(.087,0,0),.0011,0x25272c,.0002,6)
 b.branch(pencil(-.088,0,0),pencil(-.079,0,0),.0047,hemp)
 bead(pencil(-.09,0,0),.004,.0043,.004,0xab4c37)

 const ruler=local(.904,.86,.28,.095)
 b.box(...ruler(0,.002,0),.32,.004,.034,0xeac47d,.095)
 for(let i=0;i<=60;i++){
   const x=-.15+.005*i,z=i%10===0?-.003:i%2===0?.004:.01
   b.plane(ruler(x,.0043,.017),ruler(x+.0008,.0043,.017),
           ruler(x+.0008,.0043,z),ruler(x,.0043,z),nut)
 }
 const snip=local(.915,.865,.086,.28)
 for(const s of sides){
   const w=s===1?.022:.015,z=s*(w+.006)
   b.cloth(14,8,(u,v)=>{
     const r=.005*cos(v*tau)
     return snip(.064+(.031+r)*cos(u*tau),.005*sin(v*tau),z+(w+r)*sin(u*tau))
   },0x9f3228)
   b.cord([snip(.039,0,z),snip(.024,0,s*.013),snip(0,0,0)],.005,0x97402c,.004,6)
   const blade=(x,z,h)=>snip(x,s*h,-s*z)
   const profile=[[.016,-.004],[.016,.008],[-.072,.006],[-.11,.001],[-.11,-.0005],[-.072,-.001]]
   const p=(i,h=.0026)=>blade(...profile[i%6],h)
   for(const h of [.0002,.0026]){
     b.plane(p(0,h),p(1,h),p(2,h),p(5,h),s>0?0xb8c4c6:0x849098)
     b.plane(p(5,h),p(2,h),p(3,h),p(4,h),s>0?0xb8c4c6:0x849098)
   }
   for(let i=0;i<6;i++)b.plane(p(i),p(i+1),p(i+1,.0002),p(i,.0002),0x667981)
   b.plane(p(1),p(2),blade(-.072,.004,.0029),blade(.012,.006,.0029),0xf2f1df)
 }
 bead(snip(0,.003,0),.006,.0025,.006,0xf5bf64)

 const spool=local(1.115,top,-.107,0)
 const section=(y,r)=>[...spool(0,y,0),r]
 b.rings([section(0,.039),section(.009,.039),section(.009,.026),
          section(.079,.026),section(.079,.039),section(.088,.039),
          section(.088,.009),section(.04,.009)],elm,12)
 for(let i=0;i<12;i++){
   const h=.009+i*.0058
   b.rings([section(h,.031),section(h+.003,.033),section(h+.0058,.031)],
           i%3?0xe7be7e:0xd5a864,10)
 }
 b.cord([spool(-.028,.018,.015),spool(-.066,.002,.022),spool(-.104,.002,.017),
         spool(-.161,.002,-.005),spool(-.187,.002,-.006),spool(-.236,.002,.015),
         spool(-.27,.002,.021),spool(-.301,.002,.014)],.002,hemp)
 return b.finish('元宵灯摊 · 竹架与木案')
}
