// 陕北院落里的磙碾。河南博物院《陶碾》文中“现代的磙碾”取形，
// 参照灵丘杨庄村石碾的长径比例。轴孔、砌台、刻痕和木架为拟制。
// The stone bed is stationary. The wooden frame turns around the post;
// the stone drum also rolls on its own horizontal journals.
window.ShanYardRoller=(()=>{
 'use strict'
 const {PI,sin,cos,abs,min,max,exp}=Math,tau=2*PI
 const radius=.85,orbit=.425,roll=.24,slope=.030/radius
 const bed=r=>.690-slope*r,level=bed(orbit)+roll
 // One small atlas, quarried stone above and pear-brown grain below.
 // UVs belong to the parts so the mineral streak rolls with the stone.
 function surface(T){
   const n=256,data=new Uint8Array(8*n*n)
   let seed=1971
   const noise=()=>(seed=seed*48271%2147483647)/2147483647
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const x=i/n,z=j/n,k=4*(i+n*j)
     const cloud=9*sin(17*x+5*sin(z*9))+5*cos(39*z+11*x)+7*cos(52*x+6*sin(17*z))
     const chip=noise()
     const dust=chip<.03?-85:chip>.95?44:62*(noise()-.5)
     const value=max(12,min(255,217+cloud+dust))
     data[k]=data[k+1]=data[k+2]=value;data[k+3]=255
     const twist=exp(-((x-.42)**2*52+(z-.62)**2*18))
     const grain=273*z+3.3*sin(8*x+7*z)+.78*sin(29*x+23*z)+9*twist
     const line=sin(grain)+.44*sin(grain*1.95)+.23*cos(grain*3.4)
     const wood=max(10,min(255,219+14*line+18*sin(grain*.22)+21*(noise()-.5)-53*twist**5))
     const m=k+4*n*n
     data[m]=wood;data[m+1]=wood*.97;data[m+2]=wood*.9;data[m+3]=255
   }
   const map=new T.DataTexture(data,n,n*2,T.RGBAFormat)
   map.colorSpace=T.SRGBColorSpace
   map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
   map.generateMipmaps=true;map.needsUpdate=true
   return new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
 }
 function make(T,root){
   const kit=ShanRail.meshKit(T,root),material=surface(T)
   const frame=new T.Group(),drum=new T.Group()
   frame.name='磙框绕立轴';drum.name='碾磙绕横轴'
   root.add(frame);frame.add(drum);drum.position.set(orbit,level,0)
   const iron=0x403a33,lip=0x74675a,beam=0xab7049,pin=0x855434
   const stone=0xc6bfac,worn=0xd0c7b4
   let seed=883
   const rand=()=>(seed=seed*16807%2147483647)/2147483647
   function sheet(){
     const batch=kit.batch(),uv=[]
     function patch(rows,cols,vertex){batch.grid(rows,cols,vertex)}
     function point(x,y,z,c,k,u,v,wood=false){
       batch.point([x,y,z],c,k)
       uv.push(.012+.976*u,(wood?.507:.007)+.486*v)
     }
     // Profiles go from the inner rim of the top face outwards, then down.
     function upright(profile,n=28){
       patch(profile.length-1,n,(u,v,i)=>{
         const [r,y,c,k=1]=profile[i],x=r*sin(tau*v),z=r*cos(tau*v)
         point(x,y,z,c,k,.5+.45*x,.5+.45*z+.08*y)
       })
     }
     // +X points towards the outer bearing. The end cap, bevel and grip
     // use the same profile as the pin, with grain parallel to the shaft.
     function spindle(profile,y,z,wood=false,n=18){
       const start=profile[0][0],length=start-profile[profile.length-1][0]
       patch(profile.length-1,n,(u,v,i)=>{
         const [x,r,c,k=1]=profile[i]
         point(x,y+r*cos(tau*v),z+r*sin(tau*v),c,k,(start-x)/length,v,wood)
       })
     }
     // Square hardwood rails with four rubbed arrises.
     function rail(x,z,length,width,height,alongX,c){
       const h=height*.5,w=width*.5,b=.006
       const rim=[[w-b,h],[w,h-b],[w,-h+b],[w-b,-h],[-w+b,-h],[-w,-h+b],[-w,h-b],[-w+b,h],[w-b,h]]
       const gain=[1.13,.92,.74,.61,.61,.72,.97,1.13,1.13]
       patch(4,8,(u,v,i,j)=>{
         const [d,y]=rim[j],a=length*(u-.5)
         point(x+(alongX?a:d),level+y,z+(alongX?-d:a),c,gain[j],u,v,true)
       })
       for(const s of [-1,1])patch(1,8,(u,v,i,j)=>{
         const [d,y]=rim[s>0?j:8-j],a=s*length*.5
         point(x+(alongX?a:d*u),level+y*u,z+(alongX?-d*u:a),c,.70,.5+d,.5+y,true)
       })
     }
     function build(name,parent){
       const o=batch.build(name,parent,material)
       o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       return o
     }
     return {patch,point,upright,spindle,rail,build}
   }
   const base=sheet(),wood=sheet(),wheel=sheet()
   // Stone foot with staggered joints. A dark core remains behind the seams.
   base.upright([[0,.45,0x71604c],[.508,.45,0x76614b],[.588,0,0x514436]])
   const blocks=[0xafa08a,0x9d8a70,0x948675,0xb6a088,0x92806e]
   for(let row=0;row<3;row++){
     const count=11-row,y0=.15*row,y1=.15*(row+1),outer=.635-row*.027
     for(let j=0;j<count;j++){
       const a=tau*(j+.48*row)/count,l=tau/count-.009
       const c=blocks[Math.floor(rand()*blocks.length)],r=outer+.017*(rand()-.5)
       const shape=[[r-.098,y1,.72],[r-.027,y1,.86],[r-.006,y1-.013,.97],
         [r,y0+.02,.84],[r-.012,y0,.56],[r-.101,y0,.52]]
       base.patch(shape.length-1,5,(u,v,i,k)=>{
         const [rr,y,g]=shape[i],edge=k===0||k===5
         const q=rr+(rand()-.5)*.006-(edge?.042:0),b=a+l*v
         base.point(q*sin(b),y,q*cos(b),c,g*(edge?.56:1),.59*v+.17*rand(),.5*u+.07*row)
       })
     }
   }
   // Radial dressing is shallow. A narrow upstand keeps stray grains on
   // the bed, outside the swept area of the roller.
   const disk=[[.038,bed(.038),.55],[.09,bed(.09),.84],[.16,bed(.16),.95],
     [.25,bed(.25),1.06],[.58,bed(.58),1.1],[.72,bed(.72),1.02],[.773,bed(.773),.93],
     [.794,.667,.78],[.81,.680,1.03],[.836,.68,1.08],[.848,.668,.95],
     [.85,.632,.88],[.85,.488,.86],[.844,.461,.81],[.822,.45,.58],[.04,.45,.50]]
   base.patch(disk.length-1,176,(u,v,i,j)=>{
     const [r,y,k]=disk[i],a=tau*v
     const tooth=j%4===1&&i>1&&i<7
     const rr=i<7?r:r+(.0031*sin(13*a)+.0019*cos(37*a))
     const x=rr*sin(a),z=rr*cos(a)
     base.point(x,y-(tooth?.0018:0),z,i<7?worn:stone,k*(tooth?.79:1)*(.95+.09*rand()),.5+x*.54,.41+z*.467+.145*(y-.45))
   })
   // Fixed kingpin. The inner rail has an open centre and turns around
   // this post between two shoulders, without driving the stone bed.
   base.upright([[0,1.144,lip],[.031,1.144,lip],[.036,1.136,iron],
     [.036,.984,iron],[.054,.984,lip],[.054,.965,iron],[.036,.965,iron],
     [.036,.859,iron],[.057,.859,lip],[.057,.837,iron],[.036,.837,iron],
     [.036,.713,iron],[.063,.707,lip],[.063,.688,iron],[.035,.687,iron],[.035,.58,iron]])
   base.build('石砌碾台 · 碾盘与立轴',root)
   // The 51 cm long drum is a slight frustum. The lower generator follows
   // the crown of the bed from r=.170 to .680 m, including under reversal.
   const cap=[[.255,.034,.48],[.255,.064,.70],[.255,.155,.94],[.255,.19,.93],
     [.251,.20,.56],[.255,.206,.98],[.255,.226,1.10],[.249,.239,1.04]]
   const inside=cap.slice().reverse().map(([x,r,k])=>[-x,r-.018*max(0,min(1,(r-.035)/.175)),k])
   const profile=cap.slice()
   for(let i=0;i<=4;i++){
     const x=.239-.478*i/4
     profile.push([x,roll+slope*x,1.02])
   }
   profile.push(...inside)
   wheel.patch(profile.length-1,128,(u,v,i,j)=>{
     const [x,r,k]=profile[i],a=tau*v
     const barrel=i>=8&&i<=12,cut=barrel&&j%4===0
     const rad=r-(cut?.0018:0)
     const y=rad*cos(a),z=rad*sin(a)
     const vein=exp(-((a-2.38-.64*x+.08*sin(x*24))**2)*57)
     const tone=k*(cut?.67:1)*(.94+.1*rand())*(1-.42*vein)
     wheel.point(x,y,z,barrel?stone:worn,tone,barrel?.5+1.92*x:.5+y*1.92,barrel?v:.5+z*1.92)
   })
   wheel.build('碾磙 · 小头朝内',drum)
   // Each half of the inner side rail butts into the pivot collar.
   for(const sign of [-1,1]){
     wood.rail(.014,sign*.218,.318,.13,.09,false,pin)
     wood.rail(.395,sign*.315,.632,.065,.079,true,beam)
   }
   wood.upright([[.038,.96,iron],[.074,.96,lip],[.083,.951,iron],
     [.083,.878,iron],[.074,.87,iron],[.038,.87,iron],[.038,.96,iron]])
   wood.rail(.759,0,.766,.098,.105,false,pin)
   // Short horizontal journals enter the sockets at the ends of the drum.
   wood.spindle([[.891,0,iron],[.891,.026,lip],[.873,.031,iron],[.826,.031,iron],
     [.826,.054,lip],[.809,.054,iron],[.805,.031,iron],[.704,.031,iron],
     [.704,.044,iron],[.686,.044,lip],[.686,.032,iron],[.664,.032,iron]],level,0)
   wood.spindle([[.189,.032,iron],[.165,.032,iron],[.165,.047,lip],[.149,.047,iron],
     [.149,.031,iron],[.058,.031,iron]],level,0)
   for(const sign of [-1,1]){
     const outline=[[.809,0,iron],[.809,.019,lip],[.803,.021,iron],[.779,.021,iron]]
     if(sign===1)wood.spindle(outline,level,.315)
     wood.rail(.101,sign*.315,.043,.074,.089,true,iron)
     wood.rail(.684,sign*.315,.054,.074,.089,true,iron)
   }
   // The push pole is fitted at the leading outer corner. Its end is
   // polished pale where many hands would have rested.
   wood.spindle([[2.016,0,pin],[2.016,.019,beam],[2.008,.027,beam],
     [1.95,.029,0xc28c56],[1.74,.028,0xc48d58],[1.50,.032,beam],
     [1.18,.035,beam],[.884,.036,pin],[.785,.036,pin]],level,-.315,true)
   wood.spindle([[.893,.035,lip],[.89,.042,iron],[.807,.043,iron],[.804,.035,iron]],level,-.315)
   wood.build('木框 · 横轴与碾杆',frame)
   // Soft contact shadows stay below the stone and the revolving frame.
   const contact=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
   function shade(parent,width,depth,y,shade){
     const geometry=new T.RingGeometry(0,1,42,5)
     const p=geometry.attributes.position,colors=[]
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),z=-p.getY(i),r=Math.hypot(x,z)
       const X=(y?orbit:0)+x*width,Z=z*depth
       p.setXYZ(i,X,y?bed(Math.hypot(X,Z))+.0008:.001,Z)
       colors.push(.032,.017,.009,shade*(1-r*r)**2)
     }
     geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4))
     const m=new T.Mesh(geometry,contact)
     m.name=y?'磙下阴影':'台下阴影'
     parent.add(m)
   }
   shade(root,1.04,1.04,false,.63)
   shade(frame,.35,.17,true,.73)
   function pose(theta=0){
     frame.rotation.y=theta
     // Match tangential speed at mid-width. The two ends inevitably slip
     // relative to this reference radius on the circular track.
     drum.rotation.x=-theta*orbit/roll
   }
   pose()
   return {pose}
 }
 return {make}
})()
