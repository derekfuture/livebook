// 梧竹幽居。参照上海市绿化市容局《借景——拙政园的精妙所在》和
// Wikimedia Commons 的 Wuzhuyouju of Zhuozhengyuan Garden 实景。
// 取粉墙四洞、檐外翘角、檐下回廊和低坐槛。开口、柱距、脊饰均为拟景。
window.ShanGardenMoon=function({stone,wood,tile,wall,fine,blocks},x,z){
 const {PI,sin,cos,sqrt,asin,abs}=Math
 const floor=1.56,mid=2.58,top=4.39,r=1.26,foot=sqrt(r*r-(mid-floor)**2)
 const white=0xf4ecd9,slate=0x4b5859,ink=0x303d41,ash=0x75807b
 const cedar=0x66382b,umber=0x402b25
 stone.box(x,-.21,z,5.35,3.18,5.35,0x898575)
 stone.box(x,1.47,z,5.5,.18,5.5,0xbcb39c)
 // 轴线沿四个洞口贯通。碰撞区只落在两侧墙脚和外围的坐槛。
 for(const [c,s] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const p=(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d]
   const bar=(brush,u,y,d,w,h,t,color)=>brush.box(...p(u,y,d),c?w:t,h,c?t:w,color)
   const stop=(a,b,d,e)=>{
     const [l,,f]=p(a,0,d),[m,,n]=p(b,0,e)
     blocks.push([Math.min(l,m),Math.max(l,m),Math.min(f,n),Math.max(f,n)])
   }
   for(const sign of [-1,1]){
     // 从地面的截弦起笔，沿半圆弧扫到顶心。内外墙共用洞口，
     // 四角按各自墙厚斜接，砖券往里收，保留从斜侧看到的进深。
     const arc=(i,radius,d)=>{
       const a=i<8?asin((mid-floor)/radius)*(i/8-1):(i-8)*PI/24
       return p(sign*radius*cos(a),mid+radius*sin(a),d)
     }
     const edge=(i,d)=>p(sign*d*(i<=14?1:(20-i)/6),
       i<=8?floor+(mid-floor)*i/8:mid+(top-mid)*Math.min(1,(i-8)/6),d)
     for(let i=0;i<20;i++){
       const a=(radius,d)=>arc(i,radius,d),b=(radius,d)=>arc(i+1,radius,d)
       stone.plane(a(r,1.563),b(r,1.563),b(r,1.797),a(r,1.797),0x5d625d)
       for(const side of [-1,1]){
         const d=1.68+.103*side,t=1.68+.117*side
         wall.plane(a(r+.084,d),b(r+.084,d),edge(i+1,d),edge(i,d),white)
         stone.plane(a(r+.084,d),b(r+.084,d),b(r+.064,t),a(r+.064,t),ash)
         stone.plane(a(r,t),b(r,t),b(r+.064,t),a(r+.064,t),slate)
       }
     }
     stop(foot*sign,1.79*sign,1.56,1.8)
     const w=(c?2.43:2.25)-.83,cap=(c?2.445:2.235)-.82
     bar(wall,sign*(.83+w/2),1.85,2.34,w,.58,.18,white)
     bar(stone,sign*(.82+cap/2),2.176,2.34,cap,.076,.21,0x908976)
     stop(sign*.82,sign*2.46,2.22,2.46)
   }
   // 每角一柱，檐下留一圈透空挂落。
   wood.branch(p(2.32,2.19,2.32),p(2.32,4.8,2.32),.096,cedar,.083,8)
   bar(wood,0,4.49,1.68,3.58,.21,.24,umber)
   bar(wood,0,4.54,2.32,4.81,.225,.173,cedar)
   bar(wood,0,4.17,2.32,4.65,.058,.076,umber)
   wood.plane(p(-1.68,4.58,1.68),p(1.68,4.58,1.68),
      p(2.32,4.625,2.32),p(-2.32,4.625,2.32),0x76503c)
   for(let j=-7;j<=7;j++){
     const a=.29*j
     fine.branch(p(a-.117,4.174,2.32),p(a,4.433,2.32),.022,cedar,.022,4)
     fine.branch(p(a+.117,4.174,2.32),p(a,4.433,2.32),.022,cedar,.022,4)
   }
   // 以同一条戗脊合拢相邻两坡。檐中压低，四隅向外挑起。
   const roof=(u,v,h=0)=>{
     const k=u*2-1,d=.066+3.014*v
     return p(d*k,4.63+2.07*(1-v)**1.86+.61*v**3*abs(k)**5+h,d)
   }
   tile.cloth(16,8,(u,v)=>roof(u,v),slate,(u,v)=>.83+.22*v)
   wood.cloth(16,8,(u,v)=>roof(u,v,-.144),umber)
   wood.cloth(16,1,(u,v)=>v?roof(u,.75,-.13):p((2*u-1)*2.32,4.605,2.32),umber)
   tile.cloth(16,1,(u,v)=>roof(u,1,-.144*v),ink)
   for(let j=0;j<24;j++){
     fine.cloth(2,8,(u,v)=>roof((j+.23+.54*u)/24,v,.045*sin(PI*u)-.007),j%3?0x647172:ash)
   }
   wood.branch(p(2.32,4.69,2.32),roof(1,1,-.154),.126,cedar,.055)
   const line=Array.from({length:9},(_,i)=>roof(1,i/8,.063))
   tile.cord([...line,p(3.18,5.59,3.18)],.113,ink,.049,6)
 }
 wood.box(x,4.606,z,3.39,.08,3.39,0x75513d)
 tile.rings([[x,6.56,z,.265],[x,6.74,z,.142],[x,6.8,z,.216],
   [x,6.92,z,.205],[x,6.99,z,.005]],ink,10)
}
