// 见山楼。苏州市园林局《拙政园》中花园实景与《木窗的匠心和工艺》。
// 下层绕水廊，楼上收进。明瓦窗取深色框、浅色边和两排窗心，尺度为远观拟景。
window.ShanGardenTower=function({stone,wood,tile,wall,fine,blocks},x,z,a){
 const {sin,cos,abs,max,PI}=Math,c=cos(a),s=sin(a),both=[-1,1]
 const chalk=0xeee6d4,ash=0x56605f,ink=0x333f41,bark=0x392a26,cedar=0x694032
 const p=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v]
 const box=(b,u,y,v,w,h,d,color)=>b.box(...p(u,y,v),w,h,d,color,a)
 const rx=4.35*abs(c)+3.075*abs(s),rz=4.35*abs(s)+3.075*abs(c)
 blocks.push([x-rx,x+rx,z-rz,z+rz])
 box(stone,0,-.37,0,8.54,2.86,6.02,0x79796e)
 box(stone,0,.19,0,8.57,.41,6.04,0x525c56)
 box(stone,0,.98,0,8.62,.21,6.08,0xaaa088)
 box(wall,0,1.28,0,8.64,.41,6.09,chalk)
 box(stone,0,1.52,0,8.7,.08,6.15,0xbcb29a)

 // The round east doorway is open through the thickness of the wall.
 function doorway(){
   const ring=(t,d)=>p(d,2.578+1.018*sin(t),1.018*cos(t))
   for(let i=0;i<24;i++){
     const t=i*PI/12,u=t+PI/12
     function edge(k,d){
       const f=1/max(abs(cos(k)),abs(sin(k)))
       return p(d,2.68+1.12*f*sin(k),1.89*f*cos(k))
     }
     for(const d of [3.08,3.22])wall.plane(ring(t,d),ring(u,d),edge(u,d),edge(t,d),chalk)
     stone.plane(ring(t,3.08),ring(t,3.22),ring(u,3.22),ring(u,3.08),0x867f6e)
   }
 }
 doorway()
 box(wall,-3.15,2.68,0,.14,2.24,3.78,chalk)
 box(wood,0,3.824,0,6.53,.18,3.94,bark)
 for(const k of both){
   const v=k*1.89
   for(const h of [1.64,3.45,3.74])box(wood,0,h,v,6.42,.096,.12,cedar)
   for(const j of both)box(wood,2.076*j,2.19,v,2.08,.096,.12,cedar)
   // Recess the shaded north screen behind the open southern bays.
   if(k<0){
     box(wood,0,2.67,v,6.24,2.22,.038,0x2f2926)
     for(const u of [-.52,0,.52])box(wood,u,2.63,v,.056,2.18,.112,cedar)
     box(wood,0,2.195,v,2.08,.078,.107,cedar)
   }else for(const j of both)box(wood,2.59*j,2.83,v-.069,1.04,1.2,.039,0x614637)
   for(let j=-6;j<=6;j++){
     const u=j*.52
     if(abs(j)>=2)box(wood,u,2.68,v,.071,2.24,.13,bark)
     if(abs(j)>=2&&abs(j)<6){
       const m=u+.26*Math.sign(j)
       box(wood,m,1.887,v,.465,.54,.078,cedar)
       for(const offset of [-.079,.079])box(fine,m+offset,2.81,v,.026,1.2,.047,cedar)
     }
   }
 }
 // The gallery runs around the building. Leave the west side clear
 // where it meets the approach from the hill.
 function post(u,v){
   box(stone,u,1.639,v,.185,.158,.185,0x878479)
   wood.branch(p(u,1.716,v),p(u,3.924,v),.078,bark,.069,8)
   box(wood,u,3.683,v,.29,.115,.269,cedar)
 }
 for(const k of both){
   const v=2.832*k
   for(const u of [-4.1,-3.14,-1.044,1.044,3.14,4.1])post(u,v)
   box(wood,0,3.789,v,8.43,.154,.16,bark)
   box(wood,0,3.92,2.383*k,8.21,.095,1.021,bark)
   box(wood,0,1.932,v,8.25,.104,.356,cedar)
   box(wood,0,2.264,v,8.25,.082,.096,bark)
   for(let j=-14;j<=14;j++){
     const u=j*.272
     fine.branch(p(u,1.96,v),p(u,2.245,v+k*.048),.024,cedar,.025,4)
     if(j%4===0)box(wood,u,1.737,v,.077,.364,.208,bark)
   }
   for(const h of [-1.84,1.84])post(4.1*k,h)
   box(wood,4.1*k,3.789,0,.16,.154,5.81,bark)
   box(wood,3.646*k,3.92,0,.921,.095,3.75,bark)
 }
 box(wood,4.1,1.932,0,.356,.104,5.66,cedar)
 box(wood,4.1,2.264,0,.096,.082,5.66,bark)
 for(let j=-9;j<=9;j++){
   const v=j*.281
   fine.branch(p(4.1,1.96,v),p(4.15,2.245,v),.024,cedar,.025,4)
   if(j%3===0)box(wood,4.1,1.737,v,.208,.364,.077,bark)
 }

 // Two courses of pale-edged panes under the shadow of the upper eaves.
 box(wood,0,5.022,0,6.44,1.552,3.91,bark)
 for(const k of both)for(const side of [false,true]){
   const n=side?6:10,len=side?3.84:6.4,depth=side?3.22:1.955
   const q=(t,y,d)=>side?p(k*d,y,t):p(t,y,k*d)
   function panel(batch,t,y,w,h,d,color){
     batch.plane(q(t-w/2,y-h/2,d),q(t+w/2,y-h/2,d),
       q(t+w/2,y+h/2,d),q(t-w/2,y+h/2,d),color)
   }
   for(let i=0;i<n;i++){
     const t=(i+.5)*len/n-len/2
     for(const y of [4.705,5.27]){
       panel(wood,t,y,.536,.45,depth+.012,0xdcd2b7)
       panel(wood,t,y,.419,.336,depth+.018,0x514338)
       panel(fine,t,y,.029,.338,depth+.023,0x8e7860)
       panel(fine,t,y,.42,.03,depth+.024,0x8e7860)
     }
   }
 }

 // Shared edge curves keep the lower skirts and the upper hip roof
 // closed at their corners. The upper tiles roll over a rounded crown.
 function roof(top){
   const W=top?3.97:4.82,D=top?2.75:3.535
   const width=v=>top?3.21+.76*max(0,2*v-1):3.16+1.66*v
   const depth=v=>top?D*v:1.91+1.625*v
   const height=(t,v)=>(top?5.65:3.803)+(top?
     1.015*(1-v)**1.62*(1+1.62*v*(1-v)**4):.572*(1-v)**1.51)
     +abs(t)**5*(top?.397:.286)*v*v
   function pitch(surface,n,flip){
     const count=Math.ceil(n/4),rows=top?6:4
     tile.cloth(count,rows,(u,v)=>surface(u,v,0),ash,(u,v)=>.84+.2*v,flip)
     wood.cloth(count,rows,(u,v)=>surface(u,v,-.105),bark,1,!flip)
     wood.cloth(count,1,(u,v)=>surface(u,1,-.115*v),cedar)
     for(let i=0;i<n;i++)
       fine.cloth(2,top?3:2,(u,v)=>surface((i+.22+u*.56)/n,v,.012+.046*sin(PI*u)),0x717b77,1,flip)
   }
   for(const k of both){
     const side=(t,v,r=0)=>p(t*width(v),height(t,v)+r,k*depth(v))
     pitch((u,v,r)=>side(2*u-1,v,r),top?36:44,k>0)
     pitch((u,v,r)=>{
       const t=2*u-1,b=top?.5+.5*v:v
       return p(k*width(b),height(t,b)+r,t*depth(b))
     },top?24:32,k<0)
     for(const end of both){
       const crest=Array.from({length:7},(_,i)=>side(end,i/6,.029))
       tile.cord(crest,.065,ink,.06,5)
       tile.branch(crest[6],p(end*(W+.092),height(end,1)+.234,k*(D+.092)),.063,ink,.015,5)
       if(top)wall.cloth(6,1,(u,v)=>{
         const bottom=height(u,.5)-.15
         return p(end*3.21,bottom+v*(height(1,.5*u)-bottom),k*D*.5*u)
       },chalk)
     }
   }
 }
 roof(false)
 roof(true)
}
