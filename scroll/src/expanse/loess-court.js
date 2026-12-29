// A hillside study, not a survey of a particular house. The court, stair
// and roof occupy three different levels of the same walkable hillside.
window.ShanLoess=(()=>{
 'use strict'
 const {PI,sin,cos,abs,min,max,floor,hypot}=Math
 const low=-146.875,x0=1581.25,y0=38,mx=-2.95,mz=3.35
 const roller=id=>id==='millStone'||id==='millRing'
 const overMill=a=>a.span<6&&hypot(a.x-x0-mx,a.z-low-mz)<2
 const near=a=>a.span<40&&hypot(a.x-x0,a.z-low)<26
 const half=6.18
 // A return takes place above the flank of the cave. Step length and
 // contact phase match cityActor's planted foot, including the quiet turn.
 const pace=5.1,travel=16*PI/pace,period=travel+1.8
 function walk(t){
   const n=floor(t/period),b=t-n*period,s=min(b,travel)
   const sign=n%2?-1:1,f=max(0,(b-travel)/1.8)
   const x=sign*(.18*pace*s-1.44*PI)
   return {x,z:-3.63,step:n*16+floor(s*pace/PI+.00001),walking:b<travel,
     turn:sign*PI*(.5-f*f*(3-2*f)),time:s}
 }
 // Walk through the open middle bay before turning to look back.
 // Interpolating the target alone would cut through the inhabited roof.
 function passage(a,f,t,frame){
   const {outside,inside,enter,start,roof}=f
   const h=enter?t:1-t
   const smooth=(a,b)=>{const k=max(0,min(1,(h-a)/(b-a)));return k*k*(3-2*k)}
   const approach=smooth(0,roof?.45:.36),descend=smooth(roof?.24:0,roof?.60:.42)
   const walk=smooth(roof?.55:.31,.9),turn=smooth(.762,1)
   const x=outside.eyeX+(x0-outside.eyeX)*approach
   const porch=low+3.22
   const z=outside.eyeZ+(porch-outside.eyeZ)*approach+(inside.eyeZ-porch)*walk
   const y=outside.eyeY+(inside.eyeY-outside.eyeY)*descend
   a.yaw=start.yaw*(1-approach)+3.14159*turn
   a.pitch=start.pitch*(1-descend)-.109*turn
   const r=frame(a).reach
   a.x=x-sin(a.yaw)*r;a.z=z-cos(a.yaw)*r
   a.lift=0
   a.lift=y-frame(a).eyeY
 }
 function make(T,root,land){
   const {batch}=ShanRail.meshKit(T,root)
   const ridge=batch(),close=new T.Group()
   let seed=8698,walker,mill,moving,ray
   root.add(close)
   const rnd=()=>((seed=seed*48271%2147483647)/2147483647)
   const ground=(x,z)=>land.ground(x+x0,z+low)-y0
   const dust=0xba905a,stone=0x8f785e,ochre=0xb28c60,dark=0x4f3926
   // Each roof butts against the next earthen tread. Exposed lateral
   // faces run into the graded ground, not a rectangular platform.
   const rows=[[0,0,0,-9.42],[-3.09,4.7,-10.75,-18.8],[3,9.4,-20.56,-28.17]]
   const light=batch()
   for(const [x,y,z,back] of rows){
     const l=x-half,r=x+half
     ridge.grid(18,12,(p,q)=>{
       const a=l+2*half*p,d=z+(back-z)*q
       ridge.point([a,y+4.7,d],dust,.88+rnd()*.11+.06*Math.cos(a*3))
     })
     ridge.box(x,y+4.54,z-.16,12.4,.32,.34,ochre)
     ridge.box(x,y+4.4,z+.017,12.41,.112,.155,stone)
     for(const u of [l,r]){
       ridge.grid(11,6,(p,q)=>{
         const v=z+p*(back-z)
         ridge.point([u,y-.14+4.84*q,v],ochre,.69+.13*rnd()+.14*q)
       })
     }
     // A handful of large shapes carry the windows from far away.
     if(y>0){
       light.box(x,y+2.15,z-.24,12.36,4.44,.4,stone)
       for(let k=-1;k<=1;k++){
         const u=x+4.12*k
         light.box(u,y+.93,z-.025,3.32,1.86,.08,dark)
         light.grid(10,1,(p,q)=>{
           const a=PI*p
           light.point([u+1.66*cos(a)*q,y+1.84+1.51*sin(a)*q,z+.015],dark)
         })
         for(let i=-1;i<=1;i+=2){
           light.box(u+1.03*i,y+1.54,z+.03,.82,1.26,.06,0xbd9b66)
           light.box(u+1.03*i,y+1.54,z+.07,.064,1.28,.05,dark)
           light.box(u+1.03*i,y+1.65,z+.07,.86,.075,.05,dark)
         }
         light.box(u,y+2.44,z+.035,1.68,.33,.065,0xc5a46c)
         light.box(u,y+1,z+.052,1.08,2.01,.08,k?0x64412b:0x3e2d24)
       }
     }
   }
   // Stone stair on the east flank. The highest tread lands exactly on
   // the roof. A low wall runs downhill to the opening of the lower yard.
   for(let i=0;i<27;i++){
     const v=2.72-(i+.5)*.365,h=4.7*(i+1)/27
     ridge.box(7.12,h*.5-.06,v,1.93,h+.12,.369,stone,.86+rnd()*.11)
     ridge.box(7.1,h-.041,v+.014,1.98,.083,.395,i%4?0xb39a77:0xa48c69)
     ridge.box(8.23,(h+.33)*.5-.07,v,.38,h+.47,.37,ochre)
     ridge.box(8.23,h+.325,v,.43,.09,.384,stone)
   }
   ridge.box(7.12,4.56,-8.32,1.94,.28,2.46,dust)
   ridge.box(7.12,2.24,-8.08,1.94,4.62,1.97,ochre)
   for(const [x,z,y,n] of [[-3.08,0,4.7,12],[3.07,0,4.7,12],[.38,-10.76,9.4,9],[-6.09,-10.75,9.4,9]]){
     for(let i=0;i<n;i++)ridge.box(x+(i-(n-1)*.5)*.505,y+.105,z-.12,.5,.2+.032*rnd(),.31,stone,.83+.17*rnd())
   }
   // Fieldstones follow the actual edge of the terrace.
   for(let i=0;i<28;i++){
     const u=-8+i*.51,v=6.15+.33*sin(i*.12)
     if(abs(u)<1.7)continue
     const base=ground(u,v),s=.235+.08*rnd()
     ridge.box(u,base+s-.13,v,.53,2*s+.19,.4,stone,.78+.23*rnd())
     ridge.box(u,base+2*s-.027,v,.551,.108,.48,0xb29a7b)
   }
   // A descending stone path cuts across the outer shoulder.
   for(let i=0;i<38;i++){
     const v=6.5+i*.42,u=.46+4.4*sin(.035*i)
     // Embed risers in the slope. The two cheeks run below every step.
     const y=ground(u,v),w=1.23+.16*rnd()
     ridge.box(u,y-.54,v,w,1.14,.52,0x987e58,.88+.15*rnd())
     for(const side of [-1,1]){
       ridge.box(u+side*.791,y-.45,v,.34,1.36,.53,stone,.78+.19*rnd())
       ridge.box(u+side*.791,y+.206,v,.36,.091,.54,0xb29e7b)
     }
   }
   // The upper two households are linked around the side of the cliff.
   for(let i=0;i<27;i++){
     const v=-7.53-i*.365,h=4.7*(i+1)/27
     ridge.box(4.18,4.7+h*.5-.054,v,1.88,h+.108,.381,stone,.75+.18*rnd())
     ridge.box(4.18,4.7+h-.041,v+.014,1.91,.083,.395,0xb6a487)
     ridge.box(5.22,4.7+h*.5,v,.32,h+.38,.37,ochre)
   }
   ridge.box(4.18,6.91,-18.05,1.91,4.96,1.93,stone)
   // Broken field walls and raw earth wrap the otherwise straight cut.
   for(const [u,y,v] of rows){
     for(let side of [-1,1]){
       const l=u+side*half
       ridge.grid(13,9,(p,q)=>{
         const z=v-p*6.68+1.1*sin(PI*p)*q
         const x=l+side*q*(side===1&&y<9?.19:3.26+.83*sin(p*7))
         const top=y+4.7-.14*p
         const h=(top-.11+rnd()*.1)*(1-q*q)+(ground(x,z)-.39)*q*q
         ridge.point([x,h,z],ochre,.78+.22*rnd())
       })
     }
   }
   function tree(u,v,scale){
     const base=ground(u,v)-.21
     const pos=(x,y,z)=>[u+x*scale,base+y*scale,v+z*scale]
     ridge.spar(pos(0,0,0),pos(.16,2,0),.175*scale,0x59432c,.098*scale)
     for(let i=0;i<8;i++){
       const a=i*2.4,h=2.15+rnd()*1.65,r=1.73-.56*(h-2)
       const b=pos(.18+cos(a)*r,h,sin(a)*r)
       ridge.spar(pos(.115,1.42+rnd()*.55,0),b,.067*scale,0x493727,.027*scale)
       for(let j=0;j<3;j++){
         const leaf=pos(.18+cos(a)*r+rnd()-.5,h+.1+rnd()*.53,sin(a)*r+rnd()-.5)
         ridge.spar(b,leaf,.025*scale,0x5c4731,.009)
         ridge.oval(...leaf,scale*(.51+.23*rnd()),.34*scale,.61*scale,[0x898339,0xb18a37,0xd59c3d,0x747546][j+i&3],5)
       }
     }
   }
   tree(-7.76,3.73,1.48);tree(-10.57,-11.01,1.31);tree(10.5,-10.6,1.06);tree(8.28,12.47,1.31)
   ridge.build('依坡的院顶和石阶')
   for(let i=-1;i<=1;i++){
     const u=i*4.12
     light.box(u,2.18,-.28,4.12,4.45,.56,stone)
     light.box(u,.94,.016,3.31,1.88,.06,dark)
     light.grid(10,1,(p,q)=>{
       light.point([u+1.66*cos(p*PI)*q,1.86+1.42*sin(p*PI)*q,.04],dark)
     })
   }
   const far=light.build('坡下窑脸远影')
   function detail(){
     const b=batch()
     for(const [u,y,z] of rows)for(let i=-1;i<=1;i++)
       ShanCaveFront.draw(b,u+i*4.12,y,z,(1+i+Math.round(y/4.7))%3,!y&&i===0)
     const clay=0x9f7249
     for(const u of [-1.7,1.7])b.box(u+Math.sign(u)*.047,.71,-3.39,.094,1.61,6.16,clay,.66)
     b.grid(24,9,(p,q)=>{
       const a=p*PI
       b.point([1.7*cos(a),1.5+1.7*sin(a),-.36-6.09*q],0xd8ae73,.69-.29*q+.039*rnd())
     })
     b.box(0,1.59,-6.48,3.46,3.33,.12,clay,.4)
     b.panel([-1.7,.012,-6.43],[-1.7,.012,-.34],[1.7,.012,-.34],[1.7,.012,-6.43],0x8b6843,[.28,.87,.9,.31])
     // Low bench and a crock catch the light on the sheltered side.
     for(const u of [-1.41,-.86]){
       for(const z of [-2.17,-1.38])b.box(u,.22,z,.075,.44,.07,dark)
     }
     b.box(-1.135,.47,-1.775,.72,.09,1.01,0x825332)
     function pot(x,y,z,r,h){
       b.grid(14,7,(a,f,i,k)=>{
         const w=r*[.56,.88,1,.95,.57,.67,.54,.45][k]
         b.point([x+w*cos(a*2*PI),y+h*[0,.21,.52,.74,.89,1,1,.69][k],z+w*sin(a*2*PI)],k>=6?0x322117:0x734529)
       })
     }
     pot(-1.06,.518,-1.7,.141,.24)
     pot(1.29,0,-.81,.241,.55)
     pot(-5.83,0,.61,.31,.77);pot(-5.17,0,.52,.21,.43)
     // The hanging produce is illustrative. Stems rest on a rail
     // above the side windows.
     for(const s of [-1,1]){
       const u=4.12*s
       b.spar([u-1.6,2.94,.21],[u+1.6,2.94,.21],.048,dark,.048)
       for(const sign of [-1,1])b.spar([u+sign*1.46,2.94,.21],[u+sign*1.46,2.94,-.11],.043,dark)
       for(let i=0;i<4;i++){
         const x=u+s*(.78+i*.176)
         b.spar([x,2.97,.21],[x,2.29,.25],.012,0x927445)
         for(let k=0;k<8;k++){
           const d=k%2?1:-1,y=2.86-k*.071+.04*rnd(),len=.103+.09*rnd()
           b.spar([x,y,.23],[x+d*.091,y-len,.26+.052*rnd()],.046,s===1?0xad3619:0xd4922d,.01,5)
         }
       }
     }
     // A tuft grows out of an earth seam. The bare path and the
     // sweep of the mill handle stay open.
     for(let i=0;i<285;i++){
       const x=24*(rnd()-.5),v=-19+rnd()*37
       const lane=.46+4.4*sin(.083*(v-6.5))
       if(v<6.7&&abs(x)<(v>0?8.76:10.5)||v>6.7&&abs(x-lane)<1.15)continue
       const base=ground(x,v)
       for(let j=0;j<9;j++){
         const a=j*2.33,h=.14+.31*rnd(),r=h*.85
         b.spar([x+.11*cos(a),base-.064,v+.11*sin(a)],[x+r*cos(a),base+h,v+r*sin(a)],.021,j%3?0xa88c40:0x7b722b,.002,3)
       }
     }
     for(const [u,v,y] of [[-4.89,-1.63,4.7],[-3.48,-1.71,4.7],[.71,-12.32,9.4],[-2.22,-12.69,9.4]]){
       b.oval(u,y+.058,v,.62,.071,.57,0x875125,14)
       b.oval(u,y+.1,v,.56,.067,.51,0xc58736,14)
       for(let i=0;i<36;i++){
         const r=.47*Math.sqrt(rnd()),a=i*2.399
         b.oval(u+cos(a)*r,y+.169-r*.085,v+sin(a)*r,.058,.034,.069,i%3?0xe3a438:0x932e1b,4)
       }
     }
     for(let i=0;i<48;i++){
       const x=rnd()*10-5
       if(abs(x)<1.9)continue
       const y=ground(x,6.48)
       b.oval(x,y+.02,6.47,.24,.12+.075*rnd(),.23,0x927d60,5)
     }
     b.build('三孔窑脸与内室',close)
     const mount=new T.Group()
     mount.position.set(mx,0,mz);close.add(mount)
     mill=ShanYardRoller.make(T,mount)
     moving=mount
     walker=cityActor({T,era:6},{name:'窑顶路过的人',role:'hand',color:0x6c7675,trim:0x424240,hat:'scarf',seed:753,phase:0,pace,detail:1})
     close.add(walker.root)
   }
   return {
     floor(x,z){
       if(x>6.18&&x<8.29&&z<2.72&&z>=-9.5)return 4.7*min(27,1+floor((2.72-z)/.365))/27
       for(const [u,y,v,d] of rows)if(abs(x-u)<half&&z<v&&z>=d)return y+4.7
     },
     update(t,dt,near,camera,hush,ride,v){
       const show=near&&v.span<62&&hypot(v.x-x0,v.z-low)<64
       if(show&&!mill)detail()
       far.visible=!show;close.visible=show
       if(!show)return
       mill.pose(v.millAngle||0)
       const p=walk(t)
       walker.root.position.set(p.x,4.697,p.z)
       walker.root.rotation.y=p.turn
       walker.pose(p.time,p.walking)
     },
     hit(camera,u,v){
       if(!moving||!close.visible)return false
       ray??=new T.Raycaster()
       ray.setFromCamera({x:u*2-1,y:1-2*v},camera)
       return ray.intersectObject(moving,true).length>0
     }
   }
 }
 return {make,walk,roller,near,overMill,passage}
})()
