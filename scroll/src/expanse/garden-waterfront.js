// 八上美术印 17 页，参照小飞虹和香洲。柱间、出檐及水岸尺度为园中拟景。
window.ShanGardenWaterfront=function(parts){
 'use strict'
 const {stone,wood,tile,fine,wall,blocks}=parts
 const {sin,cos,abs,min,max,hypot,atan2,PI}=Math,sides=[-1,1]
 const ash=0x505c5a,ink=0x313d40,cedar=0x663729,red=0x9c4029,light=0xb35937
 const dark=0x482c22,grey=0x89897c,chalk=0xeee5cf
 function frame(x,z,a){
   const c=cos(a),s=sin(a)
   const p=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v]
   function box(b,u,y,v,w,h,d,col,t=0){
     b.box(...p(u,y,v),w,h,d,col,a,t)
   }
   function stop(u,v,r,d){
     const [X,,Z]=p(u,0,v),w=r*c+d*s,h=r*s+d*c
     blocks.push([X-w,X+w,Z-h,Z+h])
   }
   return {p,box,stop}
 }
 // Draw both faces of each roof. The narrow tile rolls may fade out at
 // distance, leaving the shaped eaves, dark courses and solid ridges.
 function slope(surface,n,reverse=false){
   const count=Math.ceil(n/3)
   tile.cloth(count,6,(u,v)=>surface(u,v),ash,(u,v)=>.86+.22*v,reverse)
   wood.cloth(count,6,(u,v)=>surface(u,v,-.119),dark,1,!reverse)
   for(let i=0;i<count;i++){
     const a=i/count,b=(i+1)/count
     wood.plane(surface(a,1,0),surface(b,1,0),surface(b,1,-.12),surface(a,1,-.12),cedar)
   }
   for(let i=0;i<n;i++){
     fine.cloth(2,4,(u,v)=>surface((i+.23+.54*u)/n,v,.045*sin(u*PI)),0x697370,1,reverse)
     const a=(i+.5)/n,b=.296/n
     fine.plane(surface(a-b,1,-.107),surface(a+b,1,-.107),
       surface(a+b*.73,1,-.158),surface(a-b*.73,1,-.158),0x9b8260)
   }
 }
 const {path}=ShanGardenWalk
 const [x0,z0]=path[10],[x1,z1]=path[9],run=x1-x0,fall=z0-z1
 const midX=(x0+x1)/2,midZ=(z0+z1)/2
 const len=hypot(run,fall),L=len/2,bay=len/3,angle=atan2(fall,run)
 const rise=u=>1.56+.3*max(0,min(1,(L-abs(u))/bay))
 function bridge(){
   const {p,box,stop}=frame(midX,midZ,angle)
   for(let i=0;i<4;i++){
     const u=-L+i*bay,y=rise(u)
     if(i===1||i===2)box(stone,u,y-.405,0,.44,.2,2.79,grey)
     box(wood,u,y+2.93,0,.19,.23,3.18,cedar)
     box(wood,u,y+3.32,0,.13,.14,2.14,dark)
     box(wood,u,y+3.53,0,.14,.44,.14,cedar)
     for(const s of sides){
       const v=s*1.21
       if(i===1||i===2){
         box(stone,u,.44,s*.99,.31,1.84,.32,grey)
         box(stone,u,.09,s*.99,.315,.49,.325,0x555f56)
       }
       stone.branch(p(u,y,v),p(u,y+.16,v),.158,grey,.137,8)
       wood.branch(p(u,y+.14,v),p(u,y+3.1,v),.11,red,.096,10)
       box(wood,u,y+3.05,v,.38,.15,.31,cedar)
       for(const k of sides)fine.branch(p(u,y+2.62,v),p(u+k*.23,y+2.92,v),.046,cedar,.074)
     }
   }
   for(let i=0;i<3;i++){
     const start=i*bay-L,dy=rise(start+bay)-rise(start),t=atan2(dy,bay)
     // Keep the sloped surfaces on one datum, including the rail frets.
     function strip(b,x,h,z,w,r,d,c){
       box(b,start+x,rise(start)+h+x*dy/bay,z,w/cos(t),r,d,c,t)
     }
     strip(stone,bay/2,-.185,0,bay+.024,.358,2.8,0x9e9a86)
     for(let j=0;j<6;j++)strip(stone,(j+.5)*bay/6,-.023,0,bay/6-.013,.046,2.74,j%2?0xc4bba6:0xbcb69f)
     strip(wood,bay/2,3.741,0,bay+.05,.16,.16,cedar)
     for(const s of sides){
       const v=1.21*s
       for(let k=0;k<8;k++)stop(start+(k+.5)*bay/8,v,bay/16,.107)
       strip(wood,bay/2,.135,v,bay,.114,.13,cedar)
       strip(wood,bay/2,.835,v,bay,.097,.136,red)
       strip(wood,bay/2,.883,v,bay,.027,.156,light)
       strip(wood,bay/2,2.975,v,bay,.22,.205,cedar)
       strip(wood,bay/2,2.57,v,bay,.052,.085,dark)
       strip(wood,bay/2,3.38,s*.78,bay,.136,.14,dark)
       // Linked meanders below, smaller hanging fretwork above the view.
       const step=(bay-.21)/5
       for(let j=0;j<5;j++){
         const x=.105+(j+.5)*step
         box(wood,start+x,rise(start+x)+.48,v,.052,.62,.068,red)
         strip(fine,x,.48,v,step,.045,.058,red)
         for(const k of sides){
           // Each return meets the arm of its neighbour on the sloping rail.
           strip(fine,x+k*step*.25,.48+k*.157,v,step*.5,.044,.055,red)
           box(fine,start+x+k*step*.26,rise(start+x+k*step*.26)+.48+k*.073,v,.045,.17,.056,red)
           box(fine,start+x+k*step*.5,rise(start+x+k*step*.5)+.48+k*.23,v,.044,.17,.054,red)
           box(fine,start+x+k*.18,rise(start+x+k*.18)+2.744,v,.042,.315,.064,cedar)
         }
         strip(fine,x,2.723,v,.37,.043,.069,cedar)
         box(fine,start+x,rise(start+x)+2.555,v,.054,.147,.067,cedar)
       }
     }
   }
   for(const s of sides){
     const roof=(u,v,h=0)=>{
       const x=(2*u-1)*(L+.41)
       // Roll the tiles continuously over the crown of the corridor.
       const crown=.668*(1-v)**1.61*(1+1.61*v*(1-v)**6)
       return p(x,rise(x)+3.202+crown+.114*abs(2*u-1)**9*v+h,s*1.91*v)
     }
     slope(roof,69,s>0)
     for(const end of [0,1])wood.cloth(6,1,(u,v)=>roof(end,u,-.158*v),cedar)
     for(let j=0;j<29;j++)fine.cord([0,.35,.69,1].map(v=>roof((j+.5)/29,v,-.14)),.047,cedar,.041,4)
   }
 }
 function boat(){
   const {p,box,stop}=frame(-38.6,-38.27,.052)
   for(let i=-6;i<=6;i++)stop(i*14/13,0,7/13,2.33)
   // Dressed stone courses darken towards the water. The bow platform
   // stands clear of the pavilion, with low stone rails on three sides.
   box(stone,0,.5,0,13.87,1.75,4.52,0x656c65)
   const rock=[0x505c58,0x737970,0x858579,0x999582,0xb6ac95]
   const worn=[0x5a645e,0x6c7368,0x797a72,0x918f81,0xaba48b]
   for(let j=0;j<5;j++){
     const y=j*.294+.005
     for(const s of sides){
       const n=9+j%2
       for(let k=0;k<n;k++){
         const x=((k+.5)/n-.5)*13.86
         box(stone,x,y,s*2.23,13.86/n-.022,.279,.146+j*.004,(k*5+j*7)%4<2?rock[j]:worn[j])
       }
       box(stone,s*6.9,y,0,.14,.282,4.57,rock[j])
     }
   }
   box(stone,0,1.41,0,14,.18,4.7,0xb4ae98)
   for(const s of sides){
     for(const x of [4.93,6.69]){
       box(stone,x,1.874,s*2.095,.18,.75,.18,grey)
       box(stone,x,2.225,s*2.095,.228,.12,.228,0xaaa58d)
     }
     for(const y of [1.62,2.076])box(stone,5.81,y,s*2.095,1.76,.124,.145,grey)
   }
   for(const y of [1.62,2.076])box(stone,6.69,y,0,.145,.144,4.19,grey)
   box(stone,6.69,1.858,0,.184,.723,.184,grey)
   box(stone,6.69,2.225,0,.228,.12,.228,0xaaa58d)
   // The steep upper slopes end in small white gables. The four lower
   // skirts meet along swept ridges that continue past the eave.
   function hip(x,y,w,d,h){
     const lift=x>0?.93:.68
     const H=(a,v)=>y+h*(1-v)**1.8+abs(a)**4*(.168*(1-v)+lift*v*v)
     const run=v=>w*(.52+.48*max(0,(v-.5)*2))
     const side=(s,a,v,r=0)=>p(x+a*run(v),H(a,v)+r,s*d*v)
     for(const s of sides){
       slope((u,v,r)=>side(s,2*u-1,v,r),26,s>0)
       const end=(u,v,r=0)=>{
         const a=2*u-1,b=.5+.5*v
         return p(x+s*run(b),H(a,b)+r,d*b*a)
       }
       slope(end,28,s<0)
       for(const k of sides){
         const roof=(v,r=0)=>side(k,s,v,r)
         wall.cloth(5,1,(u,v)=>{
           const base=H(u,.5)-.142
           return p(x+s*run(0),base+v*(H(1,.5*u)-base),k*d*.5*u)
         },chalk)
         const crest=Array.from({length:8},(_,i)=>roof(i/7,.029))
         tile.cord(crest,.091,ink,.079,6)
         tile.branch(crest[7],p(x+s*(w+.144),y+lift+.35,k*(d+.144)),.091,ink,.01,7)
         wood.cord([p(x+s*w*.58,y-.225,k*d*.69),roof(.78,-.144),roof(1,-.1)],.087,cedar,.058)
       }
       tile.cord([0,.34,.74,1].map(u=>side(1,u*s,0,.067)),.101,ink,.085,7)
       tile.branch(side(1,s,0,.059),p(x+s*run(0),y+h+.51,0),.086,ink,.018)
     }
   }
   // White stern with paired shuttered windows and a dark, open upper storey.
   // Leave the white walls thick at the reveals. Let daylight pass
   // through the two lower openings and the four sides of the loft.
   for(const x of [-6.86,-3.46])box(wall,x,3.203,0,.17,3.406,4.19,chalk)
   box(stone,-5.16,1.668,0,3.62,.338,4.24,grey)
   box(wood,-5.16,4.941,0,3.71,.186,4.32,red)
   box(wood,-5.16,5.126,0,3.465,.237,4.016,cedar)
   box(wood,-5.16,6.73,0,3.78,.276,4.428,cedar)
   box(wood,-5.16,6.884,0,3.62,.189,4.168,dark)
   for(const x of [-6.984,-3.332]){
     box(wood,x,2.704,0,.106,2.388,1.534,dark)
     box(wood,x,3.931,0,.179,.147,1.783,cedar)
     for(const s of sides){
       box(wood,x,2.69,s*.767,.156,2.406,.13,cedar)
       for(let j=0;j<4;j++)box(fine,x,2.721,s*(.095+j*.17),.116,2.23,.156,0x794333)
     }
   }
   for(const s of sides){
     const flank=2.005*s
     box(wall,-5.16,2.082,flank,3.23,.496,.18,chalk)
     box(wall,-5.16,4.278,flank,3.23,1.256,.18,chalk)
     for(const k of [-1,0,1])box(wall,-5.16+k*1.419,2.99,flank,k?.392:.522,1.32,.18,chalk)
     for(const x of [-5.905,-4.415]){
       for(const k of sides)box(wood,x+.465*k,2.99,s*2.064,.063,1.32,.168,dark)
       for(let j=-3;j<=3;j++)box(fine,x+j*.129,2.99,s*2.145,.045,1.31,.053,0x826046)
       for(const y of [2.33,3.65])box(wood,x,y,s*2.114,1.07,.108,.185,cedar)
     }
     for(let j=0;j<=4;j++){
       const x=-6.88+.86*j,z=s*1.984
       box(wood,x,5.858,z,.122,1.7,.144,j%2?cedar:red)
       box(wood,-5.16+s*1.713,5.858,j*.986-1.972,.138,1.7,.117,red)
     }
     for(const y of [5.27,6.367]){
       box(wood,-5.16,y,s*1.984,3.5,.075,.112,red)
       box(wood,-5.16+s*1.713,y,0,.123,.075,3.931,red)
     }
     for(let i=-7;i<=7;i++){
       box(fine,-5.16+.215*i,5.829,s*1.976,.04,1.54,.052,cedar)
       box(fine,-5.16+s*1.703,5.829,.246*i,.052,1.54,.04,cedar)
     }
   }
   hip(-5.16,6.865,2.34,2.883,1.394)
   // The shallow covered middle bay drops between the tower and the open bow.
   for(const s of sides){
     const v=1.804*s
     box(wall,-1.172,1.796,v,4.47,.59,.126,chalk)
     for(const y of [1.63,2.09,3.223,3.67])box(wood,-1.17,y,v,4.46,.124,.167,cedar)
     for(let j=0;j<=3;j++){
       const x=-3.37+j*1.47
       box(wood,x,2.597,v,.106,2.196,.17,cedar)
       if(j<3)for(const k of [-1,0,1])
         box(fine,x+.735+.365*k,3.45,v,.035,.44,.051,red)
     }
     const canopy=(u,v,r=0)=>p(-3.43+4.58*u,3.822+.837*(1-v)**1.56+r,s*2.24*v)
     slope(canopy,25,s>0)
     wood.cloth(6,1,(u,v)=>canopy(1,u,-v*.147),cedar)
     for(const x of [1.04,4.94]){
       stone.branch(p(x,1.5,v),p(x,1.722,v),.176,grey,.134,8)
       wood.branch(p(x,1.716,v),p(x,4.652,v),.12,red,.103,10)
       box(wood,x,4.524,v,.395,.217,.38,cedar)
       for(const k of sides)fine.branch(p(x,4.003,v),p(x+k*.37,4.429,v),.051,cedar,.078)
     }
     for(const y of [1.945,2.26,4.38])box(wood,2.99,y,v,3.9,y>4?.25:.094,.149,cedar)
     for(let j=-4;j<=4;j++)box(fine,2.99+j*.391,2.104,v,.049,.317,.071,red)
     box(wood,2.99,1.891,v,3.9,.124,.494,cedar)
     for(const x of [1.383,2.99,4.597])box(wood,x,1.684,v,.106,.39,.288,dark)
     box(wood,1.065,2.702,s*1.289,.122,2.384,.963,0x432e27)
     for(let j=0;j<7;j++)box(fine,1.139,2.927,s*(.867+.134*j),.042,1.638,.039,0x90533c)
   }
   box(wood,2.99,4.617,0,4.19,.182,3.946,dark)
   for(const x of [1.04,4.94])box(wood,x,4.391,0,.186,.278,3.836,dark)
   for(let j=-3;j<=3;j++)box(fine,2.99,4.493,j*.45,3.9,.083,.083,cedar)
   // Chamfered opening between the shaded cabin and the open pavilion.
   box(wood,1.065,4.062,0,.144,.392,3.515,dark)
   for(const s of sides){
     wood.branch(p(1.065,3.45,s*.839),p(1.065,3.915,s*.411),.064,cedar,.064,6)
     for(const x of [1.01,1.12])wood.plane(p(x,3.42,s*.858),p(x,3.89,s*.407),
       p(x,3.951,s*.407),p(x,3.951,s*.858),dark)
     box(wood,4.94,4.025,1.647*s,.168,.149,.53,cedar)
     fine.branch(p(4.94,3.73,s*1.793),p(4.94,4.279,s*1.288),.062,cedar,.102)
   }
   hip(2.99,4.68,2.815,3.048,1.316)
 }
 bridge();boat()
 return {floor(x,z){
   const dx=x-midX,dz=z-midZ,u=(dx*run-dz*fall)/len,v=(dx*fall+dz*run)/len
   if(abs(u)<=L+1e-6&&abs(v)<=1.4)return rise(u)
 }}
}
