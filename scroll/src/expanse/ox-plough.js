// 东汉牛耕图。两牛、一犁、扶犁人取教材拓片下层，余部仍回整幅读。
// The plough, handles and hooves share a metre scale. The field continues
// the existing river terrace, without a ground decal or a second sky.
window.ShanOxPlough=(()=>{
 'use strict'
 const {min,max,sin,cos,PI,hypot,abs}=Math
 const length=9.6,front=1.57,blade=-2.34
 const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
 // The foreground tracks the beam in close views only.
 function follow(a){
   return ease((11.5-a.span)/6.8)*ease((14-hypot(a.x+650,a.z-25))/10)
 }
 const at=id=>id==='ploughBank'||id==='ploughTeam'||id==='ploughHand'
 const near=v=>v.span<32&&hypot(v.x+650,v.z-25)<20
 const label=f=>f?.d>=length?'再看一趟':f?.paused?'接着耕':'停下看'
 function toggle(p){
   const f=p.tillage
   if(!f||f.d>=length)p.tillage={d:0}
   else f.paused=!f.paused
 }
 function view(p,dt,reduce){
   const a=p.at
   if(!near(a))return a
   // The two tools occupy adjacent beds. A close look at the seed
   // drill must not unexpectedly follow the team in the other row.
   if(ShanSowing.at(p.chosen))return ShanSowing.view(p,dt)
   const f=p.tillage??={d:0,paused:reduce}
   if(!f.paused&&!p.flight&&f.d<length&&a.span<19&&hypot(a.x+650,a.z-25)<10){
     f.d=min(length,f.d+dt*(.25+.41*ease(min(f.d,length-f.d)/.71)))
     if(f.d===length)f.paused=true
   }
   // Leave a wide observer on the bank. In the two close views move
   // with the team. Free panning, wheel and the fold keep their own aim.
   const k=follow(a)*(1-ShanSowing.follow(a))
   return k?{...a,x:a.x+(f.d-length/2)*k,fieldAim:a}:a
 }
 function make(T,root,land){
   const {batch}=ShanRail.meshKit(T,root)
   let seed=10517
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const soil=(x,z)=>land.ground(x+root.position.x,z+root.position.z)-root.position.y
   const local=new T.Group()
   root.add(local)
   // Seedlings along the irregular margins. Earth colours underneath are
   // mixed on the original land mesh and its normals carry into the field.
   function border(){
     const verge=batch()
     for(let j=0;j<780;j++){
       const end=j%6===0,s=j%2?1:-1
       const x=end?(j%8?1:-1)*(10+3.2*rnd()):rnd()*25-12.5
       const z=end?(rnd()-.5)*11:s*(3.6+.35*sin(.63*x)+2.4*rnd())
       const y=soil(x,z)-.013,high=.045+.24*rnd()
       const color=[0x778042,0x657346,0xaba459,0x918b48,0xbb903f][j%5]
       for(let i=0;i<3;i++){
         const a=rnd()*6.28,h=high*(.53+.52*rnd()),w=.013
         const u=x+.081*cos(a),v=z+.065*sin(a)
         verge.panel([x-w,y,z],[x+w,y,z],[u+.002,y+h,v],[u,y+h,v+.002],color,[.42,.63,1.2,1])
       }
     }
     // An airy, early-flowering tree on the bund. Its position and season
     // illustrate the language text, independently of the rubbing.
     function tree(x,z,scale){
       const y=soil(x,z)-.08,wood=0x51402e
       const v=(a,b,c)=>[x+a*scale,y+b*scale,z+c*scale]
       function sprig(a,angle,depth,r,l){
         const lean=angle+1.22*(rnd()-.5)
         const b=[a[0]+l*cos(lean),a[1]+l*(.14+.83*rnd()),a[2]+l*sin(lean)]
         verge.spar(v(...a),v(...b),r*scale,wood,r*scale*.64,6)
         if(depth){
           sprig(b,lean+.83,depth-1,r*.68,l*.81)
           sprig(b,lean-1.25,depth-1,r*.56,l*.69)
         }else{
           for(let i=0;i<9;i++){
             const u=rnd(),p=v(...b.map((n,k)=>n*u+(1-u)*a[k]+(rnd()-.5)*.37))
             verge.oval(...p,.042+.078*rnd(),.053,.081,i%3?0xf8e0c9:0xe79683,4)
           }
         }
       }
       verge.spar(v(0,0,0),v(.26,1.18,0),.179*scale,wood,.116*scale,9)
       for(let j=0;j<5;j++)sprig([.26,1.17,0],1.256*j,3,.082,.51+.68*rnd())
     }
     tree(7.15,5.56,1.34);tree(10.95,6.34,.83)
     verge.build('田埂 · 草叶与花枝',local)
   }
   let team,drill
   function work(){
     const rig=new T.Group()
     rig.name='二牛一人一犁';local.add(rig)
     const oxen=ShanDraftOxen.make(T,rig)
     const wood=0x844a28,oak=0x5e351e,hemp=0xc5985a,iron=0x483f34
     const kit=batch(),{spar,box,oval,panel}=kit
     // The transverse beam sits directly on both flattened yoke seats.
     box(0,1.328,0,.115,.096,2.25,wood)
     for(const s of [-1,1]){
       const z=.72*s
       for(const k of [-1,1]){
         const edge=z+k*.254
         spar([0,1.404,edge],[.04,.887,edge],.019,oak,.018,8)
         spar([.04,.9,edge],[.06,.787,z],.013,hemp,.013,6)
         for(let j=-2;j<=2;j++)box(0,1.327,edge+j*.013,.12,.109,.009,j%2?hemp:oak)
       }
     }
     // A straight beam, its post and heel, followed by the handle.
     spar([.135,1.42,0],[-2.83,.28,0],.057,wood,.068,9)
     for(let j=-3;j<=3;j++)box(.017*j,1.36,0,.012,.172,.133,j%2?hemp:oak)
     spar([-2.59,.044,0],[-2.55,.627,0],.047,oak,.043,8)
     spar([-2.91,.014,0],[-2.329,.048,0],.059,wood,.038,8)
     spar([-2.82,.032,0],[-3.143,1.009,0],.046,oak,.035,10)
     spar([-3.032,.998,0],[-3.32,1.026,0],.032,wood,.03,10)
     oval(-3.32,1.026,0,.033,.031,.032,oak)
     for(const s of [-1,1]){
       panel([-2.73,.02,s*.125],[blade,-.021,0],[-2.481,.095,0],[-2.7,.135,s*.04],iron)
       panel([-2.74,.023,s*.125],[-2.625,.091,s*.104],[-2.681,.23,s*.085],[-2.79,.206,s*.122],0x5c4938)
     }
     kit.build('横木、直辕与犁铧',rig)
     // Successive ridges disappear into the graded bank at both ends.
     const start=front-length/2+blade
     const n=192
     function line(b,z,x0,x1){
       b.grid(n,5,(u,v,i,k)=>{
         const x=x0+(x1-x0)*u
         const lift=[-.009,.012,.042,.062,.027,-.012][k]
         const l=.47+.23*sin(.43*i+z)+.68*rnd()
         const dz=z-.23+.312*v+.041*sin(1.51*x+z*.34)+.019*sin(4.6*x+3*z)+.034*rnd()
         b.point([x+.043*(rnd()-.5),lift*l*ease(min(u,1-u)*23),dz],
           [0x997043,0x71502d,0x88522f,0xac7544,0x8c5530,0x835632][k],.58+.67*rnd())
       })
     }
     const rows=batch()
     for(let k=1;k<=10;k++)line(rows,-.304*k,-8.8-rnd()*2.12,7.2+rnd()*2.1)
     // Clods and dry stalks catch the light, breaking up the parallel runs.
     for(let j=0;j<442;j++){
       const x=-9.4+17*rnd(),z=.052-3.26*rnd(),h=.008+.044*rnd()
       if(j%7===0)rows.spar([x,.032,z],[x+.15,.045+.04*rnd(),z+.13],.007,0xb99562,.003,3)
       else rows.oval(x,.008,z,.024+.076*rnd(),h,.022+.034*rnd(),[0x896136,0xb27c49,0x694a30][j%3],4)
     }
     line(rows,0,-9.84,start+.06)
     rows.build('先前耕过的垄',local)
     const newEarth=batch()
     line(newEarth,0,start,length+start)
     const g=newEarth.build('犁铧走过才翻开的土',local).geometry
     const a=cityActor({T,era:2},{name:'扶犁人',role:'hand',hat:'scarf',beard:true,
       seed:987,hatColor:0x4e3a32,color:0x864128,trim:0x533020,skirt:0x323f43,
       pace:1/.18,phase:1.62,detail:2})
     a.root.rotation.y=PI/2
     a.root.position.set(-3.68,0,.284)
     rig.add(a.root)
     const bones=a.mesh.skeleton.bones,chest=bones[1]
     const grip=new T.Vector3(-3.21,1.016,0),hand=new T.Vector3(),inv=new T.Matrix4()
     // The rear handle is fixed in the moving plough frame. Solve two
     // links in the shoulder plane after the gait and torso are posed.
     function reach(j,x,y,z){
       const arm=bones[j],dx=x-arm.position.x,dy=arm.position.y-y,r=hypot(dx,z)
       const b=Math.acos(min(.999,max(-.99,(dy*dy+r*r-.285**2-.328**2)/(2*.285*.328))))
       const h=Math.atan2(r,dy)-Math.atan2(.328*sin(b),.285+.328*cos(b))
       arm.rotation.set(-h,Math.atan2(dx,z),0,'YXZ')
       bones[j+1].rotation.set(-b,0,0)
       bones[j+2].rotation.set(0,0,0)
     }
     // A light switch, held clear of the animals.
     const staff=batch()
     staff.spar([0,.035,.063],[0,-.13,-.52],.011,oak,.006,7)
     staff.build('短枝',bones[8])
     function show(d,t){
       rig.position.x=front+d-length/2
       oxen.show(d,t)
       g.setDrawRange(0,30*Math.floor(n*d/length))
       const walk=ease(min(d,length-d)*5)
       a.gaze(.09*sin(.78*t),.19)
       a.pose(d+.04*(1-walk)*sin(t),walk)
       chest.rotation.x+=.216
       chest.updateWorldMatrix(true,false)
       inv.copy(chest.matrixWorld).invert().multiply(rig.matrixWorld)
       hand.copy(grip).applyMatrix4(inv)
       reach(12,hand.x,hand.y,hand.z)
       reach(6,-.358,.065+.066*sin(1.7*t),.445)
     }
     return {show}
   }
   return {update(t,dt,nearby,camera,hush,ride,v){
     local.visible=nearby&&v.span<100
     if(!local.visible)return
     if(!team){border();team=work()}
     team.show(v.tillage||0,t)
     if(v.span<36&&!drill)drill=ShanSowing.make(T,root)
     if(drill)drill(v.sowing,v.span<36)
   }}
 }
 return {make,view,near,at,label,toggle,length,follow}
})()
