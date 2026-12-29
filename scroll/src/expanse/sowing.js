// One short pass on the open strip beside the oxen. The rig, the slot in
// the soil and the notes in the seed box use the same distance, per pane.
window.ShanSowing=(()=>{
 'use strict'
 const {sin,cos,PI,min,max,abs,hypot}=Math
 const x=-657.15,z=27.45,run=1.38,cycles=4,drops=cycles*3
 const at=id=>id==='drillBank'||id==='drillFoot'
 const near=a=>abs(a.z-z)<3.4&&abs(a.x-x)<4&&a.span<10
 const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
 const follow=a=>ease((1.74-abs(a.z-z))/1.09)*ease((3.25-abs(a.x-x))/1.9)
 const label=f=>f?.d>=1?'再播一趟':f?.moving?'停下看':f?.d?'接着播':'摇耧下种'
 const cutLabel=f=>f?.cut?'合起来':'剖开看'
 function toggle(p,cut){
   const f=p.sowing??={d:0}
   if(cut)f.cut=!f.cut
   else{
     if(f.d>=1)f.d=0
     f.moving=!f.moving
   }
 }
 function view(p,dt){
   const a=p.at,f=p.sowing
   if(f?.moving){
     if(!at(p.chosen)||p.reading)f.moving=false
     else if(!p.flight){
       f.d=min(1,f.d+dt/7)
       if(f.d>=1)f.moving=false
     }
   }
   // Follow the mouth of the drill only in its close view. The field
   // and the visitor's own bearing must stay fixed when looking around.
   const k=follow(a)*ease((3-a.span)/1.1)
   return k?{...a,x:a.x+((f?.d||0)-.5)*run*k,fieldAim:a}:a
 }
 function make(T,parent){
   const local=new T.Group()
   local.name='播种畦'
   local.position.set(x-parent.position.x,.077,z-parent.position.z)
   parent.add(local)
   const {batch}=ShanRail.meshKit(T,local)
   const tool=ShanSeedDrill(T,local)
   // A low earthen bed. Each strip shares its two edges with the next.
   // Separate draw ranges leave a short open groove between the blade
   // and the soil closing behind it. No transparent overlay or extra pass.
   const n=192,start=-1.14,end=1.96
   const level=(i,j)=>.008*sin(i*.31+j*1.6)+.004*sin(i*.13-j*5)+.005*cos(i*.94-j*.21)
   const earth=batch(),uncut=batch(),closed=batch(),kernels=batch()
   const offset=(j,i)=>j*.31+level(i+5,j+1)*.27
   const pos=i=>start+(end-start)*i/n
   const color=[0x795136,0x91623e,0x885732,0x885637,0x805535]
   for(const j of [-1,0,1]){
     earth.grid(n,8,(u,v,i,k)=>{
       const dz=[-.155,-.096,-.054,-.035,0,.035,.054,.096,.155][k]
       const h=[.001,.009,.002,-.042,-.055,-.042,.002,.009,.001][k]
       const y=h+level(i,j*8+k)*.77
       earth.point([pos(i),y,offset(j,i)+dz],color[(i*7+k)%5],k===4?.63:.91+level(i,k)*14)
     })
     for(const b of [uncut,closed])b.grid(n,4,(u,v,i,k)=>{
       const crest=b===closed
       const h=crest?[0,.024,.033,.026,0][k]:[0,.005,.009,.005,0][k]
       b.point([pos(i),h+level(i,k+j*6)*.94-(k===0||k===4?.024:0),offset(j,i)+(v-.5)*.17],
         crest?0x805131:0x956641,.98+level(i+3,k)*16)
     })
   }
   // Taper the four edges into the original, level section of the terrace.
   for(const side of [-1,1]){
     earth.grid(n,7,(u,v,i,k)=>{
       const w=side*(.448+v*(.32+.046*sin(u*13+side)+.053*cos(u*5-side)))
       earth.point([pos(i),-.123*v*v+level(i,k)*1.35,w],k>4?0xc4a672:k>2?0xa87842:0x986639,.92+level(i,k+2)*14)
     })
     earth.grid(39,36,(u,v,i,k)=>{
       const w=(v*2-1)*.875
       const dx=side*(u*(2.32+.36*sin(4*w)+.26*cos(w*11+side)))
       const h=.019*cos(w*20)*ease(u*8)+.92*level(i,k)+.014*sin(w*42+u*5)*u
       const lip=.12*ease((abs(w)-.455)/.4)
       earth.point([(side<0?start:end)+dx-.036*side,h-.136*u*u-lip,w+.07*u*sin(3*u)],
         u>.61?0xc1a474:u>.29?0xa57c4c:0x8b603a,.94+level(i,k)*15)
     })
   }
   let seed=14585
   const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   // Crumbled edges run into the older tilth and dry stubble.
   for(let i=0;i<560;i++){
     const u=start-1.48+(end-start+3.01)*rand(),side=i%2?1:-1
     const w=side*(.47+.62*rand()),r=.008+.021*rand()
     const y=-min(.078,.13*((abs(w)-.46)/.34)**2+.038*max(0,u-end,start-u)**2)
     earth.oval(u,y-.012,w,r*1.6,r*.79,r,color[i%5],4)
     if(abs(w)>.72&&i%4===1){
       const sag=rand()*.15-.052
       for(let k=0;k<3;k++){
         const dx=(rand()-.5)*.084
         earth.panel([u+dx-.006,-.089,w],[u+dx+.005,-.089,w],
           [u+sag+dx*3,rand()*.12,w+dx],[u+sag+dx*3.1,.055,w+dx],0x9e863d)
       }
     }
   }
   // Broken, sunlit lips of the neighbouring rows carry the eye beyond
   // the small section that opens up under the three shares.
   for(let row=-3;row<=3;row++){
     const edge=abs(row)>1
     const startX=edge?-3.1+rand():1.35+rand()*.14
     const stopX=9+rand()*3
     earth.grid(100,5,(u,v,i,k)=>{
       const w=row*.31+.16*(v-.5)+.041*sin(19*u+row)+.056*rand()
       const x=startX+(stopX-startX)*u
       const fall=ease(min(u,1-u)*8)
       const rise=(.059+.023*rand())*sin(v*PI)*fall
       const low=edge?0:.087*(1-ease((x-1.35)/1.95))
       const y=low+rise-.018-.014*rand()
       earth.point([x+.063*rand(),y,w],rand()<.3?0x926337:0xa07647,.8+rand()*.42)
     })
   }
   earth.build('三道土沟')
   for(let i=0;i<drops;i++)for(const j of [-1,0,1]){
     const u=((i+.5)/drops-.5)*run
     kernels.oval(u,-.026,j*.31,.021,.017,.017,0xffda68,7)
   }
   const fresh=uncut.build('铧前').geometry,cover=closed.build('铧后掩土').geometry
   const grain=kernels.build('三行谷种').geometry
   const row=4*6,strip=n*row
   // Each longitudinal strip has its own contiguous range. Combine three
   // rows at each step to reveal them in one draw.
   for(const g of [fresh,cover]){
     const idx=g.index.array,old=idx.slice()
     for(let i=0;i<n;i++)for(let j=0;j<3;j++){
       const a=i*row+j*strip
       idx.set(old.subarray(a,a+row),(3*i+j)*row)
     }
   }
   const first=t=>Math.round(n*(t-start)/(end-start))*row*3
   let last=-1,open
   return (f,visible)=>{
     local.visible=visible
     if(!visible)return
     const d=f?.d||0,cut=!!f?.cut
     if(d===last&&cut===open)return
     last=d;open=cut
     const u=(d-.5)*run,phase=(cycles*d)%1
     tool.rig.position.x=u
     tool.rig.rotation.x=.018*sin(2*PI*phase)
     tool.show(cut,phase)
     const edge=first(u+.09)
     fresh.setDrawRange(edge,fresh.index.count-edge)
     cover.setDrawRange(0,first(cut?-run*.5-.09:u-.105*(1-ease((d-.94)/.06))))
     grain.setDrawRange(0,Math.floor(d*drops+.5+1e-12)*grain.index.count/drops)
   }
 }
 return {at,near,follow,view,toggle,make,label,cutLabel,x,z,cycles,run}
})()
