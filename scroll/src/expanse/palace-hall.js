// 外朝的三种殿顶。米制，原点在台面，南为 +Z。柱网与屋脊控制轮廓，
// 举折、斗栱、彩画与脊饰用色块概括，尺寸是长卷中的取景比例。
// 故宫博物院《太和殿》《中和殿》《保和殿》《太和门》
// /explore/building/{236465,236464,236434,236439}.html
window.ShanHall=function(b,x,y,z,w,d,h,bays,depth,kind,fine,gate=false){
 const {abs,min,max,round,sin}=Math,sides=[-1,1]
 const point=kind==='point',wing=kind==='wing',gable=kind==='gable'||wing,heavy=!point&&!wing
 const red=0x923d2a,cinnabar=0xad4931,wood=0x592f26,shadow=0x3e2925,brick=0x70695a
 const teal=0x25524c,blue=0x223f4b,jade=0x458275,ink=0x222e30,ochre=0xb88034
 const tile=0xd59a3f,crest=0xe3ad54,amber=0xb16b26,gold=0xe4b765,stone=0xc5b69b
 const W=w/2,D=d/2,S=min(h/22,d/15,w/16),cap=S*(point?2.09:1.24)
 const reach=min(S*3.48,w/bays*.61,d/depth*.67)
 const eave=h*(point?.438:wing?.546:kind==='hip'?.377:.398),upper=heavy?h*(kind==='hip'?.605:.631):eave
 const inset=heavy?min(w/bays*.89,d/depth*.95,reach*1.56):0
 const crown=h-cap
 const at=(u,v,t)=>[x+u,y+v,z+t]
 const lift=(p,v)=>[p[0],p[1]+v,p[2]]
 const slab=(u,v,t,W,H,D,c)=>b.box(...at(u,v,t),W,H,D,c)
 // Face-local u follows the eaves. A hip line is shared by both pitches,
 // including its swept-up tip. Only the centre of a gable stays vertical.
 function around(A,B,draw){
   for(const end of [false,true])for(const sign of sides){
     const put=end?(u,v,t)=>at(sign*t,v,u):(u,v,t)=>at(u,v,sign*t)
     draw(put,end?B:A,end?A:B,end,sign)
   }
 }
 function roof(A,B,low,high,collar){
   const cut=gable&&!collar?.589:0
   const a=collar?W-inset-.11*S:point?0:gable?A-B*(1-cut):A-B*.907
   const c=collar?D-inset-.11*S:B*cut
   const curl=S*(collar?.86:point?1.38:1.11)
   const rise=t=>low+(high-low)*(1-t)**(collar?1.36:1.52)
   const m=fine?(collar?3:cut?2:6):collar||cut?2:3
   const n=fine?4:2
   const edge=.35*S
   around(A,B,(put,L,R,end,sign)=>{
     const base=end?c:a,run=end?a:c
     // Cylindrical tiles run straight down the slope, clipped at each hip.
     // The palette alternates across courses in a single continuous mesh.
     const extent=t=>base+(L-base)*t
     const pitch=t=>rise(cut+(1-cut)*t)
     const sweep=(u,t)=>{
       const amount=abs(u)**(5+L*.14)*t**3
       const wing=amount*S*.43
       return put(extent(t)*u+wing*u,pitch(t)+curl*amount,run+(R-run)*t+wing)
     }

     const rim=fine?20:wing?4:6
     const eaves=u=>sweep(2*u-1,1)
     const columns=fine?rim*max(1,round(2*L/(rim*.342*max(.86,S)))):rim
     // Match both the position and the light/dark phase of every row
     // when crossing the break between the gable and the lower pitch.
     const central=fine&&cut&&!end?max(4,min(columns-4,4*round(columns*a/(4*L)))):columns
     // Each tile course begins at its own intersection with the hip,
     // then follows a constant plan coordinate to the eaves. The final
     // row is snapped to the same polyline as the edge board below it.
     function field(span,rows,flat){
       const cols=flat?central:columns
       b.cloth(cols,rows,(u,v,i,j)=>{
         let dx=span*(2*u-1),p
         if(flat)p=flat(2*u-1,v)
         else if(!fine)p=sweep(2*u-1,v)
         else if(j===rows){
           const k=min(rim-1,Math.floor(u*rim)),a=eaves(k/rim),q=eaves((k+1)/rim)
           p=a.map((s,i)=>s+(q[i]-s)*(u*rim-k))
         }else{
           if(central<columns){
             const i=(2*u-1)*columns
             const split=abs(i)<=central?a*i/central:Math.sign(i)*(a+(L-a)*(abs(i)-central)/(columns-central))
             dx=split+(dx-split)*v
           }
           const start=max(0,(abs(dx)-base)/(L-base))
           const t=start+(1-start)*v
           p=sweep(extent(t)?dx/extent(t):0,t)
         }
         if(fine&&i%2&&(j>0&&j<rows||flat&&j===rows||central<columns&&j===0&&abs(dx)<a))p[1]+=.042*S
         return p
       },tile,(u,t,i)=>fine?(i%2?1.08:.734)+.047*sin(i*13.7)+.055*t:.91+.055*t)
     }
     if(cut&&!end){
       const flat=(u,t)=>put(u*a,rise(cut*t),c*t)
       field(a,n,flat)
       // Vertical gable below the two overhanging verges, with the tie
       // beam on the break of the short hip. Seen only from east and west.
       for(let j=0;j<n;j++){
         const P=flat(1,j/n),Q=flat(1,(j+1)/n)
         for(const s of sides){
           const p=[x+s*(a-.09*S),P[1],P[2]],q=[x+s*(a-.09*S),Q[1],Q[2]]
           b.plane(p,q,[q[0],y+pitch(0)-.14*S,q[2]],[p[0],y+pitch(0)-.14*S,p[2]],red)
           if(fine){
             b.branch(lift(p,-.22*S),lift(q,-.22*S),.19*S,teal,.19*S,5)
             b.branch(lift(p,-.43*S),lift(q,-.43*S),.08*S,gold,.08*S,4)
           }
           b.branch(lift(p,.089*S),lift(q,.089*S),.193*S,crest,.193*S,fine?6:3)
         }
       }
     }
     if(cut&&end&&fine){
       slab(sign*a,pitch(0)+.075*S,0,.41*S,.25*S,c*2.1,teal)
       for(let i=-6;i<=6;i++){
         const t=abs(i)/7
         b.branch(put(t*c*Math.sign(i),pitch(0),a),put(t*c*Math.sign(i),rise(cut*t)-.2*S,a),.078*S,i?wood:gold,.08*S,4)
       }
     }
     field(L,m)
     // Continuous, closed edge to the yellow tiles, red soffit and dark
     // shadow board. At corners the soffit meets its neighbour on the hip.
     const skirt=(u,v)=>lift(eaves(u),-v*edge)
     b.cloth(rim,1,skirt,amber)
     b.cloth(rim,1,(u,v)=>lift(eaves(u),-edge*(1+v*.53)),wood)
     const soffit=(u,v)=>lift(sweep(2*u-1,1-v*.86),-edge*1.53-v*(pitch(1-v*.86)-low))
     b.cloth(rim,1,soffit,shadow)
     if(fine){
       b.cloth(rim,1,(u,v)=>{
         const p=lift(eaves(u),-edge*(.7+.24*v))
         p[end?0:2]+=sign*.012*S
         return p
       },crest)
       for(let j=0;j<rim;j++){
         const k=j/rim
         b.branch(soffit(k,.01),soffit(k,1),.074*S,cinnabar,.09*S,4)
       }
     }
     // One diagonal ridge per pitch, turned clockwise around the hall.
     const hip=t=>sweep(end?-sign:sign,t)
     const steps=fine?8:m
     const ridge=Array.from({length:steps+1},(_,j)=>lift(hip(j/steps),.091*S))
     b.cord(ridge,.213*S,ochre,.163*S,fine?6:3)
     if(!fine)return
     b.cord(ridge.map(p=>lift(p,.17*S)),.146*S,crest,.094*S,4)
     const count=kind==='hip'&&bays===11?10:point||gate?7:wing?3:9
     for(let j=0;j<count;j++){
       const t=1-(j+.73)*(collar||cut?.82:.406)/count
       const k=min(steps-1,Math.floor(steps*t)),f=t*steps-k
       const p=ridge[k].map((v,i)=>v+(ridge[k+1][i]-v)*f)
       const r=S*(.141+.025*(j===count-1))
       const head=(height,offset,size)=>{
         const q=lift(p,.13*S+r*height)
         q[0]+=r*offset*Math.sign(ridge[k+1][0]-ridge[k][0])
         q[2]+=r*offset*Math.sign(ridge[k+1][2]-ridge[k][2])
         return q.concat(r*size)
       }
       b.rings([head(0,0,1.19),head(1.19,-.11,.78),head(1.94,.36,.67),head(2.57,.52,.04)],crest,4)
     }
   })
 }
 // Eaves of the upper roof sit one bay inside the lower ring of columns.
 const A=W-inset+reach,B=D-inset+reach
 const collarTop=upper-(upper-eave)*.443
 if(heavy)roof(W+reach,D+reach,eave,collarTop,true)
 roof(A,B,upper,crown,false)
 if(point){
   // Gilt finial above the four converging ribs.
   const top=(dy,r)=>[x,y+crown+dy*S,z,r*S]
   b.rings([top(-.57,.79),top(.07,.99),top(.22,.68),top(.41,.49),
     top(.83,.68),top(1.34,.52),top(1.58,.23),top(1.81,.28),top(2.09,0)],gold,fine?14:6)
 }else{
   const tip=A-B*(gable?.411:.907)
   slab(0,crown+.145*S,0,tip*2+.29*S,.46*S,.62*S,ochre)
   slab(0,crown+.423*S,0,tip*2+.44*S,.155*S,.77*S,crest)
   for(const s of sides){
     const p=(i,j)=>at((tip+i*S)*s,crown+j*S,0)
     // Returned tails above the ends of the ridge.
     b.cord([p(-.16,.16),p(.18,.58),p(.16,.99),p(-.23,1.137)],.343*S,crest,.11*S,fine?8:4)
     if(fine){
       b.branch(p(.17,.67),p(-.63,.38),.264*S,ochre,.145*S,6)
       b.branch(p(.31,.56),p(.42,.16),.13*S,gold,.065*S,5)
     }
   }
 }
 // Broader central bay, narrower end bays. The gate is cut right through,
 // with the same three open bays on both faces, also in the distant model.
 function grid(L,n){
   const list=[0]
   for(let j=0;j<n;j++)list.push(list[j]+(j===(n-1)/2?1.14:j===0||j===n-1?.91:1))
   return list.map(t=>L*(2*t/list[n]-1))
 }
 const X=grid(W,bays),Z=grid(D,depth),r=.422*S
 const soffit=eave-.544*S,top=soffit-1.87*S
 const hallW=point?W-2.68*S:bays>=5?X[bays-1]:W-r
 const hallD=point?D-2.68*S:depth>=3?Z[depth-1]:D-r
 const opening=gate?X[(bays+3)/2]:0
 const span=hallW-opening
 for(const s of sides){
   if(!gate&&s===1)continue
   const centre=gate?s*(hallW+opening)/2:0,run=gate?span:2*hallW
   slab(centre,top*.5,0,run,top,hallD*2,gate?red:wood)
   if(fine)slab(centre,.17*S,0,run+.05*S,.34*S,hallD*2+.05*S,brick)
 }
 // A dark, solid ceiling spans the gallery, never the gate passage below.
 slab(0,(top+soffit)/2,0,w,soffit-top,d,blue)
 slab(0,soffit+.397*S,0,w+.835*S,.82*S,d+.835*S,shadow)
 if(heavy){
   slab(0,(upper+collarTop)*.5-.42*S,0,(W-inset)*2,upper-collarTop+.75*S,(D-inset)*2,teal)
   slab(0,upper-.15*S,0,2*(W-inset)+.84*S,.78*S,2*(D-inset)+.84*S,shadow)
 }
 function pier(pos){
   const p=(dy,radius)=>lift(pos,dy).concat(radius*r)
   b.rings([p(0,1.38),p(.225*S,1.33),p(.315*S,1.04)],stone,8)
   b.rings([p(.31*S,1),p(top+.15*S,.884)],cinnabar,10)
 }
 // Painted beam faces, folded brackets projecting towards the eaves.
 function beams(put,L,R,Y,list,high,side){
   const fascia=(u,v,l,t,k,c)=>{
     b.plane(put(u-l/2,v-t/2,R+k),put(u+l/2,v-t/2,R+k),
       put(u+l/2,v+t/2,R+k),put(u-l/2,v+t/2,R+k),c)
   }
   const bottom=Y-2.37*S
   fascia(0,bottom+.32*S,2*L+.13*S,.709*S,.34*S,high?blue:teal)
   fascia(0,bottom+.754*S,2*L+.16*S,.17*S,.38*S,cinnabar)
   if(!fine)return
   const beam=(u,v,t,w,h,d,c)=>{
     const q=put(u,v,R+t*S)
     b.box(...q,(side?d:w)*S,h*S,(side?w:d)*S,c)
   }
   for(let j=0;j<list.length;j++){
     const u=list[j],v=list[j+1]
     beam(u,bottom+.932*S,.22,.49,.28,.79,teal)
     beam(u,bottom+1.121*S,.45,1.36,.23,.49,jade)
     beam(u,bottom+1.34*S,.65,.31,.33,1.5,ochre)
     beam(u,bottom+1.538*S,.91,1.95,.26,.46,teal)
     for(const s of sides){
       const a=u+s*.484*S
       b.branch(put(a,bottom+1.206*S,R+.513*S),put(a,bottom+1.76*S,R+1.764*S),.131*S,jade,.126*S,4)
     }
     if(j===list.length-1)continue
     const mid=(u+v)/2,l=v-u
     fascia(mid,bottom+.32*S,.86*l,.455*S,.366*S,blue)
     for(const s of sides){
       const a=mid+s*.316*l
       fascia(a,bottom+.32*S,.175*l,.309*S,.385*S,jade)
       const diamond=(i,j)=>put(a+i*l,bottom+(.32+j)*S,R+.405*S)
       b.plane(diamond(-.071,0),diamond(0,.137),diamond(.071,0),diamond(0,-.137),gold)
     }
     fascia(mid,bottom+.327*S,.233*l,.126*S,.396*S,gold)
     beam(mid,bottom+1.183*S,.386,.354,.73,.991,teal)
     beam(mid,bottom+1.511*S,.658,1.36,.343,.827,jade)
   }
 }
 function screen(put,l,r,R,door,count){
   const width=r-l,mid=(l+r)/2
   const panel=(u,v,w,h,t,c)=>b.plane(put(u-w/2,v-h/2,R+t*S),put(u+w/2,v-h/2,R+t*S),
     put(u+w/2,v+h/2,R+t*S),put(u-w/2,v+h/2,R+t*S),c)
   panel(mid,top*.5,width,top,.043,red)
   const base=top*(door?.304:.38),limit=top*.901,ht=limit-base
   if(!door)panel(mid,base*.45,width,base*.9,.055,brick)
   if(!fine){
     panel(mid,(base+limit)/2,width*.876,ht,.071,ink)
     return
   }
   const step=width/count
   for(let j=0;j<count;j++){
     const u=l+step*(j+.5)
     panel(u,(base+limit)*.5,step*.842,ht,.074,ink)
     if(kind==='hip'&&bays===11){
       for(let i=0;i<4;i++)for(const s of sides){
         const node=(k,a)=>put(u+s*step*.421*(2*k-1)+a,base+ht*(i+k)/4,R+.086*S)
         b.plane(node(0,0),node(0,.05*S),node(1,.05*S),node(1,0),0x945639)
       }
     }else{
       for(const s of sides)panel(u+s*step*.204,(base+limit)*.5,step*.047,ht,.085,wood)
       for(let i=1;i<=5;i++)panel(u,base+ht*i/6,step*.842,.049*S,.099,0x83503a)
     }
     if(door){
       panel(u,base*.513,step*.815,base*.571,.075,wood)
       panel(u,base*.513,step*.697,base*.491,.09,cinnabar)
       panel(u,base*.881,step*.331,.07*S,.1,gold)
     }
   }
   for(const v of [base-.064*S,limit+.074*S])panel(mid,v,width,.105*S,.11,cinnabar)
 }
 around(W,D,(put,L,R,end,sign)=>{
   const list=end?Z:X,n=list.length-1
   beams(put,L,R,eave,list,false,end)
   if(heavy){
     const sub=grid(L-inset,max(1,n-2))
     beams(put,L-inset,R-inset,upper,sub,true,end)
   }
   for(let j=0;j<=n;j++){
     const u=list[j]
     if(!end||j>0&&j<n){
       if(fine)pier(put(u,0,R))
       else{
         b.plane(put(u-r,0,R),put(u+r,0,R),put(u+r,top,R),put(u-r,top,R),cinnabar)
         if(!wing||j===0||j===n)b.plane(put(u,0,R-r),put(u,0,R+r),put(u,top,R+r),put(u,top,R-r),red)
       }
     }
   }
   if(end&&!point){
     b.plane(put(-hallD,0,hallW+.05*S),put(hallD,0,hallW+.05*S),
       put(hallD,top,hallW+.05*S),put(-hallD,top,hallW+.05*S),red)
     return
   }
   const panels=point||bays<5?grid(end?hallD:hallW,n):list.slice(1,-1)
   for(let j=1;j<panels.length;j++){
     const l=panels[j-1],r=panels[j],mid=(l+r)/2
     if(gate&&abs(mid)<opening)continue
     const door=point?!end&&sign===1||abs(mid)<.01:abs(mid)<w/bays*2.61
     screen(put,l,r,end?hallW:hallD,door,point?4:6)
   }
 })
}
