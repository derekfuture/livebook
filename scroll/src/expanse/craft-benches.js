// Three close studies. The two buildings own their street furniture, so no
// separate island, terrain or permanent landmark is needed on the scroll.
window.ShanBenchwork=(()=>{
 'use strict'
 const {sin,cos,PI}=Math
 const clay=0x966043,elm=0xac6940,oak=0x603523,ink=0x312423,cream=0xe9c586
 // Horizontal braces meet the two bearers carried by the roof sample.
 function trestle(T,group){
   const kit=ShanRail.meshKit(T,group),{box,spar,build}=kit.batch()
   for(const z of [-.11,-.465]){
     box(0,-.14,z,1.18,.07,.08,oak)
     for(const s of [-1,1]){
       const x=.46*s
       box(x,-.744,z,.072,1.15,.074,elm)
       box(x,-1.246,z,.108,.136,.107,0x715744)
       spar([x,-.57,z],[x-.23*s,-.166,z],.027,elm,.025,6)
     }
     box(0,-1.04,z,.97,.052,.047,oak)
   }
   for(const s of [-1,1]){
     box(.46*s,-.233,-.287,.069,.089,.522,oak)
     box(.46*s,-.92,-.287,.067,.043,.46,oak)
   }
   build('驿舍窗下 · 两榀木架')
 }
 // The counter is set back from the lane, east of the open door. Keep the
 // working area clear, including the sweep of the handle during release.
 function bakery(T,group){
   const kit=ShanRail.meshKit(T,group),{box,spar,oval,panel,grid,point,build}=kit.batch()
   const pine=0xb58257,red=0x9b3622,green=0x304549
   box(0,.34,-.667,3.36,2.4,.084,oak)
   box(0,.708,-.611,3.17,1.324,.051,ink)
   for(let i=-3;i<=3;i++){
     const x=i*.439
     box(x,.736,-.574,.412,1.142,.028,0xc89b62)
     for(let k=-2;k<=2;k++)box(x+k*.08,.736,-.55,.009,1.143,.019,oak)
     for(let j=0;j<9;j++)box(x,.26+j*.119,-.541,.414,.012,.022,oak)
   }
   for(const k of [-1,1]){
     box(k*1.633,.342,-.568,.134,2.45,.179,red)
     box(k*1.633,-.697,-.565,.176,.364,.21,green)
     box(k*.989,.562,-.444,.068,1.234,.067,oak)
     box(0,.298+k*.211,-.409,2.17,.034,.348,oak)
   }
   for(let i=0;i<10;i++){
     const x=(i%5-2)*.366,z=-.375,y=i<5?.11:.529,h=.128+.043*(i%3)
     const color=[0x71432c,0x395452,0xb7895e,0x614134][i%4]
     oval(x,y+h*.51,z,.112,h*.58,.113,color,14)
     box(x,y+h*.61,z+.109,.06,.048,.006,i%2?cream:red)
     oval(x,y+h*1.08,z,.091,.018,.091,ink,12)
   }
   // A narrow indigo valance, with faded hems, below the existing tiled roof.
   spar([-1.83,1.377,.25],[1.83,1.377,.25],.035,elm,.035,10)
   for(let i=-5;i<=5;i++){
     const x=.31*i,y=1.006+.028*cos(1.57*i)
     const edge=(s,v)=>[x+s*.152,1.38+(y-1.38)*v,.255+v*.027]
     panel(edge(-1,0),edge(1,0),edge(1,1),edge(-1,1),i%2?green:0x405354)
     box(x,y+.048,.285,.303,.011,.003,0xc6a771)
     if(i%3===0)oval(x,y+.174,.279,.052,.052,.007,0xdeba79,16)
   }
   for(const s of [-1,1]){
     spar([1.64*s,1.365,-.54],[1.64*s,1.365,.282],.038,oak)
     spar([1.64*s,1.06,-.538],[1.64*s,1.365,-.04],.025,elm)
   }
   // The counter and a pale length of pastry board meet at y = 0.
   box(0,-.46,-.054,2.17,.846,.745,0x603323)
   for(let i=-6;i<=6;i++)box(i*.16,-.48,.321,.154,.64,.016,i%2?elm:clay)
   for(const y of [-.14,-.818])box(0,y,.325,2.236,.079,.046,oak)
   box(0,-.057,-.057,2.31,.069,.85,pine)
   box(0,-.01125,0,.851,.0225,.545,0xd1a471)
   // A stack of bamboo trays and small, unbaked cakes.
   for(const sign of [-1,1]){
     const x=sign*.762
     for(let k=0;k<(sign<0?3:1);k++){
       const y=-.0225+k*.058
       grid(1,48,(s,t)=>point([x+.26*s*cos(t*2*PI),y+.008,.25*s*sin(t*2*PI)],pine))
       for(let j=0;j<4;j++){
         const h=y+j*.0145
         grid(1,48,(s,t)=>point([x+.26*cos(t*2*PI),h+.0145*s,.25*sin(t*2*PI)],j===1?oak:elm))
       }
     }
     for(let k=0;k<7;k++){
       const a=k*PI/3,dx=k?.153*cos(a):0,z=k?.153*sin(a):0
       const y=sign<0?.133:.018
       oval(x+dx,y,z,.062,.038,.062,sign<0?0xe4bb79:0xca8036,18)
       if(sign>0)for(let j=0;j<6;j++)oval(x+dx+.026*cos(j*PI/3),y+.033,z+.026*sin(j*PI/3),.012,.006,.012,0xe1a74c,6)
     }
   }
   build('槐荫东侧 · 饼铺与竹匾')
 }
 // Both tenons have a 44 mm square section. The bores are 44 and 72 mm
 // across. The right bore clears the diagonal but not a single flat edge
 // meets its wall. Make real openings so a top view reveals the gaps.
 function square(T,group){
   const kit=ShanRail.meshKit(T,group),b=kit.batch(),pegs=[]
   const half=.022,high=.039,spacing=.112
   for(const s of [-1,1]){
     const x=s*spacing/2,r=s<0?half:.036
     for(let i=0;i<96;i++){
       const corner=a=>.054/Math.max(Math.abs(sin(a)),Math.abs(cos(a)))
       const point=(a,d,y)=>[x+cos(a)*d,y,sin(a)*d]
       const a=PI*i/48,c=PI*(i+1)/48
       function ring(ri,ro,y0,y1,color,k=1){
         b.panel(point(a,ri||corner(a),y0),point(c,ri||corner(c),y0),point(c,ro||corner(c),y1),point(a,ro||corner(a),y1),color,k)
       }
       ring(r,0,high,high,0xc9874f,1+.026*cos(17*a))
       ring(r,r,high,.004,0x5d301f,.78-.3*cos(a))
       ring(0,0,.004,high,elm)
       ring(r+.0002,r+.001,high+.0001,high+.0001,0x874622)
       ring(r,.00001,.004,.004,ink)
     }
     // Straight grain and the two cut end faces of the little square pin.
     const peg=kit.batch(),w=2*half
     peg.box(0,.037,0,w,.074,w,0xf2ba6c)
     for(let j=-6;j<=6;j++){
       const k=j*.003
       for(const dir of [-1,1]){
         peg.box(k,.037,dir*(half+.00002),.00021,.0738,.00005,0xbe7641,1+.35*cos(j))
         peg.box(dir*(half+.00002),.037,k,.00005,.0738,.00018,0xbb763d,1+.3*sin(j))
       }
     }
     peg.box(0,.07405,0,w-.001,.0001,w-.001,0xd79851)
     for(let i=1;i<=6;i++){
       peg.grid(1,24,(u,v)=>peg.point([(.0028*i+.00025*u)*cos(2*PI*v),.07415,(.0023*i+.00031*u)*sin(2*PI*v)],0xae6d3e))
     }
     const pin=peg.build('方枘')
     pin.position.x=x;pegs.push(pin)
   }
   b.box(0,.002,0,.227,.004,.111,oak)
   b.build('两只圆凿')
   return {show(t){
     const bottom=.004+.07*t
     pegs[0].position.y=Math.max(high,bottom)
     pegs[1].position.y=bottom
   }}
 }
 function make(T,parent,key){
   const site=ShanPlaces.benches[key],group=new T.Group(),ray=new T.Raycaster()
   group.position.set(site.x-parent.position.x,site.y-parent.position.y,site.z-parent.position.z)
   parent.add(group)
   group.name=({tenon:'方枘与圆凿',hanTile:'驿舍前的试檐',moonMold:'巷口饼铺'})[key]
   if(key==='hanTile')trestle(T,group)
   if(key==='moonMold')bakery(T,group)
   let content
   function update(view,distance){
     group.visible=distance<(key==='tenon'?5:34)
     if(!group.visible)return
     if(key==='moonMold'&&distance>=7){
       if(content)content.group.visible=false
       return
     }
     if(!content){
       if(key==='tenon')content=square(T,group)
       else content=(key==='hanTile'?ShanHanEave:ShanMoonMold).make(T,group,{x:group.position.x,y:group.position.y,z:group.position.z})
     }
     if(content.group)content.group.visible=true
     content.show(view[key]||0)
   }
   function pick(camera,u,v,t){
     if(!content||!group.visible||content.group?.visible===false)return false
     content.show(t)
     if(content.pick)return content.pick(camera,u,v)
     group.updateWorldMatrix(true,true)
     ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
     return !!ray.intersectObject(group,true).length
   }
   return {update,pick}
 }
 return {make}
})()
