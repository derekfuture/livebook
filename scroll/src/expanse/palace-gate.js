// 午门. Local metres, south is +Z. The Palace Museum gives a 12 m
// terrace, 60.05 × 25 m main hall and thirteen bays in each wing.
// https://www.dpm.org.cn/explore/building/236454.html
// The plan follows the proportions in the 1940s drawings reproduced at
// https://www.sohu.com/a/351359613_755852 . Openings and ramps are estimates.
window.ShanMeridian=function(b,fine,hall){
 'use strict'
 const {sin,cos,abs,PI,hypot,round}=Math
 const {plane,cloth,box,branch,cord,rings}=b,blocks=[],sides=[-1,1]
 const red=0x923d2a,lac=0xa33821,shade=0x522b24,ink=0x33272a,
       tile=0xd59a3f,ridge=0xe7ad4d,gilt=0xecbe6a,green=0x285957,
       teal=0x367471,stone=0xb6a48b,marble=0xe6dbbe,grey=0x625d52
 const mix=(a,b,u)=>a+(b-a)*u
 // The four numbers at a corner give the foot and the inset at the
 // top. Carry the batter through the reveals so no daylight shows.
 const pt=([x,z,dx,dz],y)=>[x+dx*y/12,y,z+dz*y/12]
 function wall(a,c){
   const layer=(y,h,color,k)=>plane(pt(a,y),pt(c,y),pt(c,h),pt(a,h),color,k)
   if(!fine){layer(0,12,red);return}
   layer(0,.23,grey)
   const bays=round(hypot(c[0]-a[0],c[1]-a[1])/2.4)
   for(let i=0;i<bays;i++){
     const corner=u=>a.map((v,j)=>mix(v,c[j],u/bays))
     const left=corner(i),right=corner(i+1)
     plane(pt(left,.23),pt(right,.23),pt(right,1.19),pt(left,1.19),stone,.97+.067*sin(13.7*i))
   }
   layer(1.19,1.29,0x957e66)
   layer(1.29,1.44,0xcebaa0)
   cloth(1,3,(u,v)=>pt(u?c:a,1.44+10.56*v),red,(u,v)=>.85+.18*v)
 }
 const n=fine?16:6
 // An outward-facing rectangular portal precedes each barrel vault.
 // The open leaves fold into the square vestibule, clear of the arch.
 function entry(p,r,h,depth,studs){
   const face=(u,y)=>p(u,y,y/12)
   plane(face(-r,h),face(r,h),face(r,12),face(-r,12),red)
   plane(face(-r,h),face(r,h),p(r,h,depth),p(-r,h,depth),shade)
   for(const s of sides){
     plane(face(s*r,0),face(s*r,h),p(s*r,h,depth),p(s*r,0,depth),0x84604c)
   }
   if(!fine)return
   // Yellow glazed lintel, stone jambs and the hinge posts.
   const along=p(1,0,0)[0]===p(0,0,0)[0]
   const trim=(u,y,d,w,l,t,color)=>{
     const [x,,z]=p(u,y,d)
     box(x,y,z,along?t:w,l,along?w:t,color)
   }
   trim(0,h+.17,h/12-.08,2*r+2.5,.47,.6,0xa76c2e)
   trim(0,h+.47,h/12-.12,2*r+2.72,.2,.76,tile)
   for(let j=-r-1.17;j<r+1.26;j+=.31)
     branch(p(j,h+.59,h/12+.14),p(j,h+.45,h/12-.5),.095,ridge,.11,5)
   for(const s of sides){
     trim(s*(r-.05),h/2,1.04,.27,h,.76,stone)
     trim(s*(r-.15),h/2,1.49,.31,h,.4,shade)
     trim(s*(r-.13),h*.49,1.65+r/2,.23,h*.98,r,lac)
     const leaf=(d,y,t=.253)=>p(s*(r-t),y,d+1.65)
     for(let j=1;j<studs;j++){
       const a=j*r/studs
       plane(leaf(a,0),leaf(a+.022,0),leaf(a+.022,.97*h),leaf(a,.97*h),0x762b21)
     }
     for(let j=0;j<9;j++)for(let i=0;i<studs;i++){
       const y=h*(.081+j*.105),a=(i+.5)*r/studs
       plane(leaf(a-.08,y,.265),leaf(a,y+.084,.265),leaf(a+.08,y,.265),leaf(a,y-.084,.265),gilt)
     }
     const ring=[]
     for(let j=0;j<=10;j++)ring.push(leaf(r*.82+.16*cos(PI*j/5),h*.43+.2*sin(PI*j/5),.33))
     cord(ring,.038,gilt,.038,4)
     branch(leaf(r*.82,h*.43+.19,.23),leaf(r*.82,h*.43+.19,.38),.13,ridge,.105,6)
   }
 }
 function vault(x,r,spring,end){
   const arch=u=>[x-r*cos(PI*u),spring+r*sin(PI*u)]
   const mouth=(X,y)=>[X,y,-18.5+y/12]
   const inner=(X,y)=>[X,y,end]
   const cap=(p,h)=>cloth(n,1,(u,v)=>{
     const [X,y]=arch(u)
     return p(X,v?h:y)
   },red)
   cap(mouth,12)
   cap(inner,spring+r+.16)
   const dim=(u,v)=>.36+.69*(2*v-1)**2
   const at=(X,y,v)=>[X,y,mix(-18.5+y/12,end,v)]
   cloth(n,fine?6:1,(u,v)=>at(...arch(u),v),0x897967,dim)
   for(const s of sides)cloth(1,fine?6:1,(u,v)=>at(x+s*r,u*spring,v),0xb9a78d,dim)
   if(!fine)return
   // Stone courses continue into the shade. Leave the sightline along
   // the axis completely open, even in the distant model.
   for(const s of sides)for(const y of [.25,.74])
     cloth(1,5,(u,v)=>at(x+s*(r-.019),y+u*.09,v),0x887662,dim)
   cloth(1,8,(u,v)=>[x+r*(2*u-1),.013,mix(-18.5,end,v)],x?0x867b6a:0xb9a886,dim)
 }
 const north=(x,t=0)=>[x,-18.5,t,1],south=(x,t=0)=>[x,18.5,t,-1]
 const wing=(s,z,t=0)=>[s*37,z,s,t]
 const middle=2.91,side=2.5,hidden=2.25
 function straight(x,r,h){
   entry((u,y,d)=>[x+u,y,18.5-d],r,h+r+.16,5.6,9)
   vault(x,r,h,12.9)
 }
 straight(0,middle,4.14)
 for(const s of sides){
   straight(14*s,side,3.68)
   for(const edge of [north,south])wall(edge(s*middle),edge(s*(14-side)))
   wall(south(s*(14+side)),south(37*s,s))
   wall(north(s*(14+side)),north(s*(48-hidden)))
   wall(north(s*(48+hidden)),north(63*s,-s))
   wall(north(63*s,-s),[63*s,98,-s,-1])
   wall([63*s,98,-s,-1],wing(s,98,-1))
   wall(wing(s,98,-1),wing(s,24+hidden))
   wall(wing(s,24-hidden),wing(s,18.5,-1))
   // The two smaller passages turn through ninety degrees. From the
   // south their mouths face each other, from the north all five align.
   const east=(u,y,d)=>[s*(37+d),y,24+u]
   const h=3.12+hidden+.16
   entry(east,hidden,h,11-hidden,8)
   vault(48*s,hidden,3.12,24-hidden)
   const a=48-hidden,c=48+hidden,t=24-hidden,e=24+hidden
   plane([s*a,h,t],[s*c,h,t],[s*c,h,e],[s*a,h,e],shade)
   plane([s*c,0,t],[s*c,0,e],[s*c,h,e],[s*c,h,t],0x745c4a)
   plane([s*a,0,e],[s*c,0,e],[s*c,h,e],[s*a,h,e],0x745c4a)
   // The clearances include the folded door leaves. Shared by both LODs.
   const solid=(lo,hi,z0,z1)=>blocks.push(s<0?[-hi,-lo,z0,z1]:[lo,hi,z0,z1])
   solid(middle-.36,14-side+.36,-18.5,18.5)
   solid(14+side-.36,a+.1,-18.5,18.5)
   solid(c-.1,63,-18.5,98)
   solid(37,a+.1,18.5,t+.36)
   solid(37,c-.1,e-.36,98)
 }
 // A crenellated outer parapet, a level one facing the river.
 function parapet(x,z,X,Z,outer){
   const dx=X-x,dz=Z-z,L=hypot(dx,dz),steps=round(L/2.54)
   const p=(u,y)=>[x+dx*u,y,z+dz*u]
   box(...p(.5,12.34),abs(dx)+.48,.68,abs(dz)+.48,grey)
   if(!fine)return
   box(...p(.5,12.08),abs(dx)+.54,.17,abs(dz)+.54,stone)
   if(outer)for(let j=0;j<steps;j++)
     box(...p((j+.5)/steps,12.84),dx?1.42:.46,.39,dz?1.42:.46,grey)
   else box(...p(.5,12.72),abs(dx)+.56,.12,abs(dz)+.56,stone)
 }
 plane([-62,12,-17.5],[62,12,-17.5],[62,12,17.5],[-62,12,17.5],grey)
 parapet(-54,-17.28,54,-17.28,false)
 parapet(-38.22,17.28,38.22,17.28,true)
 box(0,13,0,63,2,29,stone)
 box(0,13.87,0,63.2,.26,29.25,marble)
 for(const s of sides){
   plane([s*38,12,17.5],[s*62,12,17.5],[s*62,12,97],[s*38,12,97],grey)
   parapet(s*59.8,-17.28,s*61.78,-17.28,false)
   parapet(s*61.78,-17.28,s*61.78,96.78,false)
   parapet(s*38.22,17.28,s*38.22,96.78,true)
   parapet(s*38.22,96.78,s*61.78,96.78,true)
   if(fine){
     for(let j=0;j<10;j++)box(0,12.1+.2*j,s*(15.86-.125*j),5.1,.2,2.56-.25*j,marble)
     for(const k of sides){
       box(k*16.95,14.42,s*14.24,28.6,.77,.28,marble)
       box(k*16.95,14.88,s*14.24,28.7,.18,.35,marble)
       for(let i=0;i<=14;i++){
         const x=k*(2.65+28.6*i/14)
         box(x,14.62,s*14.24,.39,1.26,.39,marble)
         box(x,15.27,s*14.24,.45,.22,.45,marble)
       }
     }
   }
   // The sloping access at each rear corner is scenery, outside the walk.
   // Stop short of the adjoining arcade and leave both posterns open.
   box(56.9*s,6,-20.61,5.8,12,6.38,grey)
   const ramp=(u,v,y=0)=>[s*(59.8+21.2*u),12-11.86*u+y,-17.5-6.3*v]
   const ground=p=>[p[0],0,p[2]]
   for(const v of [0,1]){
     const a=ramp(0,v),c=ramp(1,v)
     plane(a,c,ground(c),ground(a),grey)
     if(fine)branch(ramp(0,v,.23),ramp(1,v,.23),.28,stone,.28,4)
   }
   const A=ramp(1,0),C=ramp(1,1)
   plane(A,C,ground(C),ground(A),grey)
   cloth(fine?64:1,1,(u,v)=>ramp(u,v),grey,(u,v,i)=>i%2?1:1.22)
   blocks.push([s*67.5-13.5,s*67.5+13.5,-23.8,-17.5])
 }
 // A square pavilion at either end of each wing. The two skirts share
 // a hip profile but have independent pitches. No ridge across the apex.
 function tower(x,z){
   const lift=(a,h)=>[a[0],a[1]+h,a[2]]
   box(x,12.19,z,20,.38,20,stone)
   box(x,17.78,z,13.92,10.8,13.92,red)
   box(x,18.42,z,19.46,1.42,19.46,green)
   box(x,22.8,z,14.71,1.23,14.71,green)
   for(const s of sides)for(const end of [false,true]){
     const p=end?(u,y,v)=>[x+s*v,y,z+u]:(u,y,v)=>[x+u,y,z+s*v]
     const strip=(a,c,Y,H,t,color)=>plane(p(a,Y,t),p(c,Y,t),p(c,Y+H,t),p(a,Y+H,t),color)
     for(const u of [-9.41,-6.96,-2.96,2.96,6.96,9.41]){
       if(end&&abs(u)>9)continue
       if(fine){
         branch(p(u,12.38,9.41),p(u,17.85,9.41),.34,lac,.292,7)
         branch(p(u,12.38,9.41),p(u,12.64,9.41),.46,marble,.4,6)
       }else strip(u-.34,u+.34,12.38,5.34,9.41,lac)
     }
     if(fine){
       strip(-9.73,9.73,18.04,.13,9.75,gilt)
       strip(-7.36,7.36,22.46,.13,7.37,gilt)
       for(const [a,c] of [[-6.76,-3.08],[-2.82,2.82],[3.08,6.76]]){
         strip(a,c,13,3.98,6.98,shade)
         strip(a+.13,c-.13,13.22,3.32,7.01,ink)
         for(const y of [13.18,15.93,16.64])strip(a,c,y,.115,7.03,gilt)
         for(let j=0;j<=4;j++){
           const u=mix(a,c,j/4)
           strip(u-.06,u+.06,13.18,3.54,7.06,0xb97b3b)
         }
       }
       for(let i=-4;i<=4;i++){
         const u=i*2.14
         strip(u-.39,u+.39,18.38,.32,9.77,teal)
         branch(p(u,18.44,9.7),p(u,18.94,10.88),.185,green,.24,4)
       }
     }
     function roof(inner,outer,y,rise){
       const m=fine?5:2,k=fine?12:2
       const surface=(u,v)=>{
         const q=2*u-1,flare=abs(q)**5*v**3,width=mix(inner,outer,v)+.35*flare
         return p(q*width,y+rise*(1-v)*(1-.42*v)+.92*flare,width)
       }
       cloth(k,m,surface,tile,(u,v,i)=>fine&&i%2?.77:1.025)
       cloth(k,1,(u,v)=>lift(surface(u,1),-.34*v),0xb77a32)
       cloth(k,1,(u,v)=>lift(surface(u,1-v*.42),-.34-rise*(.42*v)*(.58+.42*.42*v)),shade)
       if(fine){
         const corner=(1+(end?s:-s))/2
         const path=Array.from({length:m+1},(_,j)=>lift(surface(corner,j/m),.08))
         cord(path,.2,ridge,.153,5)
         cloth(k,1,(u,v)=>lift(surface(u,1),-.28-.08*v),ridge)
       }
     }
     roof(6.84,11.45,19.39,2.12)
     roof(.21,9.52,23.91,4.59)
   }
   rings([[x,28.24,z,.69],[x,28.69,z,.75],[x,28.96,z,.35],
     [x,29.43,z,.58],[x,29.88,z,.46],[x,30.21,z,.03]],gilt,fine?10:3)
 }
 // A continuous roof, not thirteen disconnected pavilions. The short
 // returns meet the sides of the main hall below its sweeping eaves.
 function gallery(x,z,along,length,half,count){
   const p=(u,y,v)=>along?[x+v,y,z+u]:[x+u,y,z+v]
   const beam=(u,y,v,w,h,d,color)=>box(...p(u,y,v),along?d:w,h,along?w:d,color)
   const A=length/2,H=along?17.65:17.94,D=half+1.41
   beam(0,(H+12)/2,0,length,H-12,half*1.41,shade)
   beam(0,H-.78,0,length,.91,half*2+.4,green)
   beam(0,H+2.84,0,length,.39,.62,ridge)
   for(const s of sides){
     const roof=(u,v)=>p((u-.5)*length,H+2.8*(1-v)*(1-.4*v),s*D*v)
     cloth(fine?count*10:1,3,roof,tile,(u,v,i)=>i%2?.76:1.03)
     if(fine)for(const u of [0,1])cloth(3,1,(v,t)=>t?p((u-.5)*length,H-.4,s*D*v):roof(u,v),shade)
     beam(0,H-.22,s*(D-.06),length,.46,.22,0xb2762f)
     plane(p(-A,H-.4,s*D),p(A,H-.4,s*D),p(A,H-.4,0),p(-A,H-.4,0),shade)
     for(let j=1;j<count;j++){
       const u=mix(-A,A,j/count)
       if(fine){
         branch(p(u,12,s*half),p(u,H-1,s*half),.28,lac,.24,6)
         beam(u,H-1.2,s*half,1.4,.36,.85,teal)
         beam(u,H-.78,s*(half+.36),.48,.26,1.45,green)
         beam(u,H-.98,s*(half+.28),.38,.15,.14,gilt)
       }else plane(p(u-.3,12,s*half),p(u+.3,12,s*half),p(u+.3,H-1,s*half),p(u-.3,H-1,s*half),lac)
     }
     if(fine)beam(0,H-.74,s*(half+.21),length,.09,.07,ridge)
   }
 }
 for(const s of sides){
   tower(s*50,0)
   tower(s*50,82.72)
   gallery(s*50,41.36,true,63.9,9.41,13)
   gallery(s*35.3,0,false,10.6,6.06,3)
 }
 hall(b,0,14,0,60.05,25,23.8,9,5,'hip',fine)
 // South-facing blue plaque with the two gilt characters 午門.
 box(0,26.86,8.91,2.25,3.22,.47,lac)
 box(0,26.86,9.16,1.94,2.77,.08,gilt)
 box(0,26.86,9.22,1.84,2.66,.07,0x1c4772)
 if(fine){
   box(0,26.94,8.15,1.3,.69,1.25,shade)
   const stroke=(x,y,w,h)=>box(x,26.86+y,9.278,w,h,.06,gilt)
   for(const y of [.89,.55])stroke(0,y,y>.8?.63:.86,.09)
   stroke(.024,.56,.098,.67)
   box(-.29,27.75,9.28,.4,.096,.073,gilt,0,.95)
   for(const s of sides){
     stroke(s*.36,-.64,.086,.91)
     stroke(s*.095,-.436,.082,.47)
     for(const y of [-.22,-.43,-.64])stroke(s*.225,y,.28,.072)
   }
   stroke(.3,-1.075,.19,.084)
 }
 return {blocks}
}
