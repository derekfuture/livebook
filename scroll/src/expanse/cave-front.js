// A foothill court in western Shanxi. One masonry bay, facing +Z.
// The hillside, cave lining and floor belong to the adjoining terrain.
window.ShanCaveFront=(()=>{
 'use strict'
 const {sin,cos,PI,sqrt,min,max,abs}=Math
 const spring=1.5,radius=1.7,half=2.06,top=4.4,back=-.36,n=24
 function draw(batch,x,y,z,variant,open=false){
   const v=(variant||0)%3
   const timber=[0x72412d,0x683a29,0x76503c][v],oak=0x4a2b20
   const paper=[0xd7bd8b,0xcdb78f,0xd9cba5][v],iron=0x392f27
   const stone=[0xa19178,0xa49076,0x968b78,0xa79480,0x928471,0x968673]
   let seed=3647+v*547
   const rand=()=>((seed=seed*48271%2147483647)/2147483647)
   const rock=()=>stone[Math.floor(rand()*stone.length)]
   const p=(u,h,d)=>[x+u,y+h,z+d]
   const box=(u,h,d,w,l,t,c,g=1)=>batch.box(x+u,y+h,z+d,w,l,t,c,g)
   const panel=(a,b,c,d,col,g)=>batch.panel(a,b,c,d,col,g)
   function face(l,r,b,t,d,col,g){
     panel(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),col,g)
   }
   // Four faces of a rail. Its end grain is hidden inside the joinery.
   function rail(l,r,b,t,front,rear,col){
     face(l,r,b,t,front,col,[.84,.99,1.09,.97])
     face(l,r,b,t,rear,col,.78)
     if(t-b>r-l){
       for(const u of [l,r])panel(p(u,b,rear),p(u,b,front),p(u,t,front),p(u,t,rear),col,.71)
     }else{
       for(const h of [b,t])panel(p(l,h,rear),p(r,h,rear),p(r,h,front),p(l,h,front),col,h===b?.62:1.1)
     }
   }
   // A slightly raised block with bevels that meet in a recessed joint.
   function block(a,b,c,d,col,g){
     const corners=[a,b,c,d]
     const middle=[(a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4]
     const relief=.026+.014*rand()
     const cap=corners.map(([u,h])=>p(u+.061*(middle[0]-u),h+.061*(middle[1]-h),relief))
     panel(...cap,col,[g*.89,g*.96,g*1.04,g])
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       panel(at(corners[i],0),at(corners[j],0),cap[j],cap[i],col,g*(i===2?1.05:.73))
     }
   }
   // Local (u,h) positions of the intrados. Curved woodwork uses the same
   // divisions and the same centre as the stone reveal.
   const arc=(i,r)=>[cos(PI*i/n)*r,spring+sin(PI*i/n)*r]
   const at=([u,h],d)=>p(u,h,d)
   const head=u=>spring+sqrt(max(0,radius*radius-u*u))
   for(const s of [-1,1]){
     const a=s*radius,b=s*half
     face(a,b,0,top,0,0x65513e)
     face(a,b,0,top,back,0x92765a)
     panel(p(b,0,back),p(b,0,0),p(b,top,0),p(b,top,back),0x877058)
     for(let i=0;i<6;i++){
       const h=i*.25,col=rock()
       panel(p(a,h,back),p(a,h,0),p(a,h+.25,0),p(a,h+.25,back),col,[.44,.72,.92,.53])
       block([a,h],[b,h],[b,h+.25],[a,h+.25],col,.85+.14*rand())
     }
   }
   panel(p(-half,top,back),p(half,top,back),p(half,top,0),p(-half,top,0),0x998167)
   for(let i=0;i<n;i++){
     const a=arc(i,radius),b=arc(i+1,radius)
     for(const d of [0,back]){
       panel(at(a,d),at(b,d),p(b[0],top,d),p(a[0],top,d),d===0?0x65513e:0x92765a)
     }
     const col=rock()
     panel(at(a,0),at(b,0),at(b,back),at(a,back),col,[.89,.69,.42,.52])
     block(a,b,arc(i+1,2.015),arc(i,2.015),col,1.05+.09*rand())
   }
   // Smaller running courses above the arch. End stones taper under the
   // outer rim of the voussoirs. A continuous bed closes the mortar seams.
   const edge=h=>sqrt(max(0,4-(h-spring)**2))
   for(let row=0;row<14;row++){
     const h=row<10?spring+.2*row:3.5+.225*(row-10)
     const b=h+.007,t=h+(row<10?.2:.225)-.006
     for(const s of row<10?[-1,1]:[1]){
       let u=row<10?edge(b):-half+.006,w=row<10?edge(t):u
       while(u<half-.015){
         let end=u+.29+rand()*.29
         if(end>half-.19)end=half-.006
         const g=.88+.16*rand()
         panel(p(s*u,b,.003),p(s*end,b,.003),p(s*end,t,.003),p(s*w,t,.003),rock(),[.86*g,.93*g,1.06*g,g])
         u=w=end+.013
       }
     }
   }
   // The timber screen sits behind the face of the stone. Paper is a
   // double-sided sheet embedded in the bars, never across the doorway.
   const pane=-.219,front=-.155,rear=-.278
   const post=(u,b,t,w,c)=>rail(u-w/2,u+w/2,b,t,front,rear,c)
   const slat=(u,b,t,w)=>rail(u-w/2,u+w/2,b,t,-.195,-.241,timber)
   const cross=(l,r,h,w)=>rail(l,r,h-w/2,h+w/2,-.191,-.245,timber)
   for(const s of [-1,1]){
     const l=s*.64,r=s*radius
     face(l,r,0,.7,pane,timber,[.68,.72,.85,.86])
     post(s*.688,0,2.04,.096,oak)
     post(s*1.655,0,spring,.09,timber)
     for(const h of [.09,.66])rail(min(l,r),max(l,r),h-.05,h+.05,-.168,-.266,timber)
     for(const k of [1,2]){
       const u=s*(.734+.292*k)
       slat(u,.14,.61,.035)
     }
     const count=v===1?4:5
     for(let j=1;j<count;j++)slat(s*(.736+.88*j/count),.7,2.045,.024)
     for(const h of [.91,1.12,1.33,1.54,1.75,1.96]){
       const end=s*sqrt(1.64**2-max(0,h-spring)**2)
       cross(min(s*.72,end),max(s*.72,end),h,.021)
     }
     box(s*1.173,.612,-.204,.88,.031,.189,oak)
   }
   // Split every arch segment at the two jambs. The lowest edge of any
   // central pane is the underside of the lintel, 2.04 m above the floor.
   for(let i=0;i<n;i++){
     const a=arc(i,radius),b=arc(i+1,radius)
     const cuts=[b[0],...[-.64,.64].filter(u=>u>b[0]&&u<a[0]),a[0]]
     const roof=u=>b[1]+(a[1]-b[1])*(u-b[0])/(a[0]-b[0])
     for(let j=1;j<cuts.length;j++){
       const l=cuts[j-1],r=cuts[j],center=abs((l+r)/2)<.64,h=center?2.04:.7
       const tone=u=>1-.21*(abs(u)/radius)**2
       panel(p(l,h,pane),p(r,h,pane),p(r,roof(r),pane),p(l,roof(l),pane),paper,[tone(l),tone(r),.79*tone(r),.79*tone(l)])
     }
     const u=arc(i,1.61),w=arc(i+1,1.61)
     for(const d of [front,rear])panel(at(a,d),at(b,d),at(w,d),at(u,d),timber,d===front?1:.73)
     panel(at(u,front),at(w,front),at(w,rear),at(u,rear),oak,.8)
   }
   rail(-1.57,1.57,2.04,2.15,-.136,-.29,oak)
   box(0,2.141,-.129,3.076,.028,.056,timber)
   for(let k=-7;k<=7;k++){
     const u=k*.195
     slat(u,2.15,head(u)-.046,k%4===0?.044:.024)
   }
   for(let j=0;j<4;j++){
     const h=2.33+j*.202,len=sqrt(1.65**2-(h-spring)**2)
     cross(-len,len,h,j===1?.042:.024)
   }
   if(!open){
     // Paired inset timber leaves, with two dark iron pulls on the stiles.
     for(const s of [-1,1]){
       box(s*.32,1.02,pane,.64,2.04,.066,timber,.76)
       for(const u of [.042,.598])post(s*u,0,2.04,.076,timber)
       for(const h of [.13,.82,1.88])rail(s*.079,s*.561,h-.057,h+.057,-.166,-.269,timber)
       for(let j=1;j<4;j++)face(s*(.08+.12*j),s*(.087+.12*j),.19,1.822,-.184,oak,.72)
       box(s*.101,1.056,-.151,.073,.138,.023,iron)
       box(s*.101,1.056,-.127,.028,.092,.035,0xc39454)
     }
   }
 }
 return {draw}
})()
