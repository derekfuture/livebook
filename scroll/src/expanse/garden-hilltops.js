// 雪香云蔚亭与待霜亭。形制与坐槛参看苏州市园林局《建筑》、上海市绿化市容局
// 《一个园，一座亭》和两亭实景。柱距、台高、出入口与瓦作依画面估取，省匾联。
window.ShanGardenHilltops=function(parts,sites){
 'use strict'
 const {stone,wood,tile,wall,fine,blocks}=parts
 const {PI,cos,sin,abs,max,hypot,atan2}=Math
 const ink=0x303d41,slate=0x4c595c,ash=0x72807c,cedar=0x6d3a2c,umber=0x442c26
 const decks=[]
 function build({x,z,y,angle=0},hex){
   const c=cos(angle),s=sin(angle)
   const p=(u,h,v)=>[x+u*c+v*s,y+h,z+v*c-u*s]
   const r=2.25,b=cos(PI/6),height=hex?2.86:3.15
   const corner=(i,r)=>[r*cos(i*PI/3),r*sin(i*PI/3)]
   const outline=rad=>Array.from({length:6},(_,i)=>corner(i,rad))
   const square=(w,d)=>[[-w,d],[w,d],[w,-d],[-w,-d]]
   const posts=hex?outline(1.83):[[-3.04,1.8],[-1.63,1.8],[1.63,1.8],[3.04,1.8],
     [3.04,-1.8],[1.63,-1.8],[-1.63,-1.8],[-3.04,-1.8]]
   decks.push((X,Z)=>{
     const u=abs((X-x)*c-(Z-z)*s),v=abs((X-x)*s+(Z-z)*c)
     if(hex?v<=r*b&&u*b+v*.5<=r*b:u<=3.5&&v<=2.25)return y
   })
   // 台明收进一层，底脚埋入山体。六角台面与柱网共用朝向。
   const deck=hex?outline(r):square(3.5,2.25)
   const rim=(i,h,k=1)=>p(deck[i][0]*k,h,deck[i][1]*k)
   for(let i=0;i<deck.length;i++){
     const j=(i+1)%deck.length
     stone.plane(rim(i,-2-y,.978),rim(j,-2-y,.978),rim(j,-.14,.978),rim(i,-.14,.978),0x898576)
     stone.plane(rim(i,-.14,.978),rim(j,-.14,.978),rim(j,-.14),rim(i,-.14),0x918b7a)
     stone.plane(rim(i,-.14),rim(j,-.14),rim(j,0),rim(i,0),0xaba48e)
   }
   for(let i=1;i<deck.length-2;i+=2)stone.plane(rim(0,0),rim(i,0),rim(i+1,0),rim(i+2,0),0xbfb69d)
   function stop([X,,Z],d){blocks.push([X-d,X+d,Z-d,Z+d])}
   posts.forEach(([u,v],i)=>{
     const [a,d]=posts[(i+1)%posts.length],w=hypot(a-u,d-v),A=atan2(v-d,a-u)
     const pt=(t,h,k=0)=>p(u+t*(a-u)+k*sin(A),h,v+t*(d-v)+k*cos(A))
     const bar=(brush,h,t,l,color,k=0)=>brush.box(...pt(.5,h,k),w,t,l,color,angle+A)
     stone.rings([[...pt(0,0),.17],[...pt(0,.15),.17],[...pt(0,.21),.122]],0x928d80,8)
     wood.branch(pt(0,.19),pt(0,height+.11),.117,cedar,.099,8)
     stop(pt(0,0),.17)
     bar(wood,height-.14,.25,.194,umber)
     bar(wood,height+.013,.086,.23,cedar)
     // 檐枋上承托屋面，补齐从山脚仰看时柱头上方的空当。
     if(hex||i!==3&&i!==7){
       wood.plane(pt(0,height),pt(1,height),pt(1,height+.329),pt(0,height+.329),umber)
     }else{
       wood.cloth(12,1,(t,k)=>pt(t,height+k*(elevation(abs(2*t-1)*.6)-height-.11),-.085),umber)
     }
     for(const side of [0,1]){
       const t=side?1:-1
       wood.branch(pt(side,height-.58),pt(side-.42*t/w,height-.25),.059,cedar,.043,5)
     }
     if(hex?i===2||i===5:i===3||i===7)return
     // 坐槛上铺青砖，靠背从槛边向外弯出，两头收回到柱上。
     bar(wall,.2,.4,.3,0xe6dfc9)
     bar(stone,.436,.082,.378,0x797e78)
     bar(wood,.934,.082,.09,cedar,.177)
     for(const side of [0,1])wood.branch(pt(side,.934),pt(side,.934,.19),.048,cedar)
     const n=Math.ceil(w/.25)
     for(let j=1;j<n;j++){
       const t=j/n
       stop(pt(t,0),.175)
       fine.cord([pt(t,.462,.05),pt(t,.787,.085),pt(t,.932,.179)],.033,umber,.028,4)
     }
   })
   // 每片坡面与檐底共用边界。小瓦只在近看时显现。
   function slope(roof,n,m,rows,end=false){
     tile.cloth(n,m,(u,v)=>roof(u,v),slate,(u,v)=>.89+.21*v)
     wood.cloth(n,m,(u,v)=>roof(u,v,-.133),umber)
     tile.cloth(n,1,(u,v)=>roof(u,1,-v*.133),ink)
     for(let j=0;j<rows;j++){
       // 卷棚两片大坡的瓦垄沿落水方向直下，遇戗脊即止。
       const span=end?3:4.2,halfWidth=end?1.8:3
       const center=((2*j+1)/rows-1)*span
       const extra=abs(center)-halfWidth
       const start=hex||extra<=0?0:end?extra/1.2:.6+extra/3
       fine.cloth(2,m,(u,v)=>{
         const t=start+(1-start)*v,a=(j+.25+.5*u)/rows
         const w=end?1.8+1.2*t:3+3*max(0,t-.6)
         const along=hex?a:max(0,Math.min(1,.5+(a-.5)*span/w))
         return roof(along,t,.042*sin(PI*u)-.006)
       },j%3?0x5e6c6d:ash)
     }
   }
   if(hex){
     // 六条戗脊同聚于宝顶。角梁一直伸到檐下，檐中稍低。
     for(let i=0;i<6;i++){
       const [a,d]=corner(i,1),[e,f]=corner(i+1,1)
       const roof=(u,v,h=0)=>{
         const k=.073+2.927*v
         return p((a+(e-a)*u)*k,2.97+2.23*(1-v)**1.82+.46*v**3*abs(2*u-1)**3+h,(d+(f-d)*u)*k)
       }
       slope(roof,8,6,12)
       const rib=Array.from({length:7},(_,j)=>roof(0,j/6,.054))
       tile.cord([...rib,p(a*3.19,3.8,d*3.19)],.089,ink,.056,6)
       wood.branch(p(1.83*a,height,1.83*d),roof(0,1,-.143),.097,umber,.052)
     }
     tile.rings([[5.11,.21],[5.29,.138],[5.4,.177],[5.52,.076],[5.78,.007]]
       .map(([h,r])=>[...p(0,h,0),r]),ink,8)
   }else{
     // 卷棚歇山。两面在顶上平滑相接，不另立正脊。山花下两披与大坡共享四角。
     const half=t=>3+3*max(0,t-.6)
     for(const side of [-1,1]){
       const face=(u,t,h=0,end=false)=>{
         const k=2*u-1,lift=.55*(max(0,t-.6)/.4)**3*abs(k)**5
         return p(half(t)*(end?side:k),elevation(t)+lift+h,3*t*(end?k:side))
       }
       slope(face,20,10,34)
       slope((u,v,h)=>face(u,.6+.4*v,h,true),14,4,24,true)
       for(const edge of [0,1]){
         const sign=2*edge-1
         const line=Array.from({length:11},(_,j)=>face(edge,j/10,.059))
         tile.cord([...line,p(sign*4.35,4.19,side*3.16)],.092,ink,.063,6)
         wood.cloth(6,1,(u,v)=>face(edge,.6*u,-v*.245),0xad9e85)
         wood.branch(p(sign*3.04,height,side*1.8),face(edge,1,-.144),.109,umber,.056)
       }
       for(const u of [1.63,3.04]){
         wood.box(...p(side*u,height-.012,0),.166,.191,3.86,cedar,angle)
       }
     }
   }
 }
 function elevation(t){return 3.25+1.66*(1-t*t)**2/(1+2.9*t*t)}
 build(sites[0],false)
 build(sites[1],true)
 return {floor(x,z){return decks[0](x,z)??decks[1](x,z)}}
}
