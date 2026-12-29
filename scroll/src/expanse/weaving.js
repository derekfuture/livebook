// A home at the edge of the high grass. Only the outer silhouette exists
// when the whole scroll is open. The working loom lives in the doorway.
window.ShanWeaving=function(T,root,land){
 'use strict'
 const {batch,group,any,rand}=ShanBrush(T,root,71823)
 const {sin,cos,PI,hypot,abs,max,min}=Math
 const timber=0x613526,ash=0x96704c,elm=0x805136,walnut=0x40251c,plaster=0xd2ab73,
       straw=0x9b7143,mud=0xb7804e,ink=0x362d28,red=0x9c3c21,cream=0xe9cb8d,blue=0x2c5256
 const ground=(x,z)=>land.ground(x-337.5,z-90.625)-5.38
 const walls=[[-5.35,5.35,-3.3,-2.86],[-5.25,-4.97,-3,.9],[4.95,5.25,-3,.9],
   [-5,-1.85,-.9,-.64],[1.82,5,-.94,-.64],[-.87,.87,-1.17,1.19],
   [2.21,3.97,-.84,-.11],[-6.66,-6.38,-2,6.56],[6.15,6.46,-2,6.56],
   [-6.64,-3.28,6.33,6.69],[-1.14,6.46,6.33,6.69]]
 const far=group(root,'谷口 · 屋脊'),near=group(root,'柴门与窗')
 let made=false,loom,hares,pair,cloth,weft=0,start,active=false,last=-1,play,beat
 const beats=[.04,.18,.55,.755]
 const yardY=.16
 function roof(b,x,y,z,w,d,h,fine,shade){
   // Straw hung in courses, tied ridge and overhanging eaves.
   for(const s of [-1,1]){
     const pitch=(u,v)=>[x+(u-.5)*(w+.37*v),y+h*(1-v)**1.32+.082*cos(2*PI*u)*v,z+s*v*d]
     b.cloth(fine?42:8,5,pitch,shade,(u,v,i,j)=>.84+.11*sin(i*8.41)+.085*sin(8*v)+v*.08,s===1)
     b.cloth(fine?42:8,1,(u,v,i)=>{const p=pitch(u,1);p[1]-=v*(.18+.026*cos(i*17));return p},0x705038,.88)
     if(!fine)continue
     const count=Math.ceil(w*7)
     for(let i=0;i<count;i++){
       const u=(i+.5)/count,p=pitch(u,1),q=pitch(u,.37)
       p[1]-=.205;q[1]-=.17
       b.branch(q,p,.042,ash,.04)
     }
     for(let i=0;i<90*w;i++){
       const u=rand(.002,.998),v=rand(.01,.97),len=rand(.059,.32)
       const a=pitch(u,v),c=pitch(u+.001,min(v+len,1))
       a[1]+=.014;c[1]+=.006
       if(v+len>1){c[2]+=s*rand(.01,.07);c[1]-=rand(.03,.204)}
       b.plane(a,[a[0]+.029,a[1],a[2]],c,[c[0]-.005,c[1],c[2]],any([0xb28a54,0x896336,0xcca46b,0x62432a]),rand(.61,1.09))
     }
   }
   b.branch([x-w/2-.08,y+h,z],[x+w/2+.08,y+h,z],.115,0x694c36,.126)
   for(const s of [-1,1])b.plane([x+s*w*.445,y-.11,z-d*.9],[x+s*w*.445,y+h-.08,z],[x+s*w*.445,y+h-.08,z],[x+s*w*.445,y-.11,z+d*.9],mud)
 }
 function house(b,x,y,z,w,d,h,shade){
   b.box(x,y+h/2-.55,z,w,h+1.1,d,plaster)
   b.box(x,y+h*.43,z+d*.5,w*.16,h*.87,.08,walnut)
   for(const s of [-1,1])b.box(x+s*w*.29,y+h*.55,z+d*.5,w*.19,h*.34,.07,timber)
   roof(b,x,y+h,z,w+.87,d*.62,h*.51,false,shade)
 }
 const village=batch()
 for(const [x,z,w,d,h] of [[15,1,6,3.7,2.4],[-15,1,7.5,3.6,2.4],[-21,5,5,3.3,2],[-14,12,6,3.8,2]]){
   house(village,x,ground(x,z),z,w,d,h,any([straw,0x795842]))
 }
 village.finish('坡上人家')
 const distant=batch()
 house(distant,0,0,-1.1,10.5,4.2,2.6,straw)
 distant.box(0,.48,6.5,12.7,1,.33,mud)
 roof(distant,-2.2,2.06,6.5,3.28,.83,.57,false,0x87603f)
 distant.finish('草屋',far)
 function grove(b,x,z,scale,fine){
   const base=ground(x,z)
   const p=(u,h,v)=>[x+u*scale,base+h*scale,z+v*scale]
   b.cord([p(0,-.35,0),p(-.19,1.44,0),p(.23,2.09,0),p(.46,3.56,.15)],scale*.218,0x47342a,scale*.095)
   for(let i=0;i<9;i++){
     const a=i*2.4,k=.88+sin(i)*.39,dx=cos(a)*k,dz=sin(a)*k,h=2.48+i*.234
     const tip=p(1.51*dx,h,dz)
     b.cord([p(i<4?-.1:.29,1.57+i*.117,0),p(dx,h-.45,dz*.4),tip],.092*scale,0x493a2f,.028*scale)
     if(!fine){b.oval(...tip,1.13*scale,.64*scale,.81*scale,0x63632c,6);continue}
     for(let j=0;j<6;j++){
       const [cx,cy,cz]=p(1.57*dx+rand(-.85,.85),h+rand(-.16,.5),dz+rand(-.83,.83))
       b.branch(tip,[cx,cy,cz],.03*scale,walnut,.006)
       const c=any([0x52602d,0x78742d,0x8b7929,0x535224,0x967126,0x666526])
       for(let l=0;l<48;l++){
         const a=rand(0,2*PI),r=rand(.016,.77),u=cx+scale*r*cos(a),v=cz+scale*r*sin(a)
         const y=cy+scale*(.23-.45*r*r+rand(-.18,.18))
         const w=rand(.07,.22)*scale
         b.plane([u-w,y,v],[u,y+w*.6,v-w],[u+w*.8,y-.18*w,v],[u,y-w*.63,v+w],c,rand(.68,1.28))
       }
     }
   }
 }
 function lattice(b,x){
   b.box(x,1.35,-.81,3.19,2.7,.24,plaster)
   b.box(x,1.55,-.653,2.38,1.21,.092,timber)
   b.box(x,1.55,-.595,2.21,1.05,.051,0xe0ac63)
   for(let i=-11;i<=11;i++)b.box(x+i*.098,1.55,-.558,.024,1.1,.032,timber)
   for(const s of [-1,1]){
     b.box(x+s*.77,1.55,-.54,.062,1.09,.052,elm)
     for(const h of [.24,.47])b.box(x,1.55+s*h,-.54,2.23,.031,.036,elm)
   }
   b.box(x,.92,-.61,2.54,.107,.36,ash)
   b.box(x,2.29,-.66,3.26,.135,.164,elm)
 }
 function build(){
   const b=batch(),trim=batch()
   b.box(0,.032,-.9,10.86,.25,5.06,0xa47c52)
   b.box(0,1.55,-3.04,10.4,3.1,.26,plaster)
   b.box(0,1.36,-2.88,3.95,2.26,.08,0x745038)
   for(let i=-8;i<9;i++){
     b.box(i*.212,1.31,-2.82,.204,2.25,.1,any([0x482c1f,0x503023,0x472e22]))
   }
   for(const s of [-1,1]){
     b.box(s*5.1,1.37,-1, .26,2.8,4.23,plaster)
     lattice(b,s*3.46)
     b.box(s*1.78,1.41,-.75,.15,2.55,.31,elm)
     b.box(s*1.56,1.34,-1.23,.13,2.36,1.15,timber,s*.39)
     for(const x of [1.89,5.03]){
       b.branch([s*x,.11,1.12],[s*x,2.87,1.12],.108,timber,.093,10)
       b.box(s*x,.24,1.12,.322,.22,.33,0x705747)
       b.box(s*x,2.51,1.12,.39,.14,.28,ash)
       for(const i of [-1,1])b.branch([s*x,2.2,1.12],[s*x+i*.46,2.66,1.12],.059,elm,.06)
     }
   }
   b.box(0,2.65,1.12,10.84,.207,.24,timber)
   b.box(0,2.68,-.74,10.46,.29,.29,timber)
   for(const s of [-1,1])for(const h of [.31,.53])b.box(s*3.44,h,-.716,3.37,.078,.23,elm)
   b.box(0,2.81,-.96,10.48,.08,4.35,ink)
   roof(b,0,2.88,-1,11.53,2.89,1.38,true,straw)
   // Earthen wall framing the bend in the footpath. Leave the gate open.
   for(const [l,r] of [[-6.46,-3.31],[-1.09,6.34]]){
     b.box((l+r)/2,.532,6.51,r-l,1.18,.34,mud)
     b.box((l+r)/2,1.1,6.51,r-l+.06,.079,.42,ash)
   }
   for(const x of [-6.5,6.34]){
     b.box(x,.55,2.05,.315,1.16,9.17,mud)
     b.box(x,1.12,2.05,.387,.084,9.28,ash)
   }
   for(const s of [-1,1]){
     const x=-2.21+s*1.15
     b.box(x,1,6.5,.19,2.4,.19,walnut)
     b.box(x,.25,6.5,.36,.48,.35,ash)
     b.box(x,2.19,6.5,.17,.11,1.32,timber)
     const yaw=-s*1.16
     for(let i=0;i<7;i++){
       const u=-s*(i+.5)*.145
       b.box(x+u*cos(yaw),1,6.5-u*sin(yaw),.143,1.94,.085,elm,yaw)
     }
     for(const h of [.35,1.66]){
       b.box(x-s*.52*cos(yaw)+.065*sin(yaw),h,6.5+s*.52*sin(yaw)+.065*cos(yaw),1,.095,.062,timber,yaw)
     }
   }
   b.box(-2.21,2.13,6.5,2.95,.2,.18,timber)
   roof(b,-2.21,2.34,6.5,3.1,.82,.56,true,0x936b44)
   // A folded saddle cloth and the reins at the gatepost.
   b.box(-4,1.21,5.91,1.22,.11,.14,timber)
   for(const x of [-4.43,-3.57])b.box(x,.6,5.91,.092,1.23,.12,elm)
   for(const s of [-1,1])b.cloth(12,7,(u,v)=>[-4.03+u*.77-.385,1.28-v*.62,5.91+s*(.041*sin(16*u)+.16+.12*v)],v=>v<.12||v>.88?cream:red)
   b.box(-4.03,1.258,5.91,.77,.057,.32,red)
   for(let j=0;j<3;j++)b.cord(Array.from({length:31},(_,i)=>[-3.73+sin(.21*i)*.125,1.02+cos(.21*i)*(.31-.021*j),5.53+j*.011]),.012,walnut)
   for(const [x,z] of [[-5,3.5],[7.1,5],[-8,.65]])grove(b,x,z,x>0?1.19:1,true)
   b.finish('院墙、檐廊与柴门',near)
   details(trim)
   trim.finish('窗前与机畔',near)
   loom=ShanLoom(T,group(near,'两综一梭',0,yardY,0))
   pair=group(near,'双兔',3.5,0,8.125)
   hares=ShanHares(T,pair)
   made=true
 }
 function details(b){
   // Comb, a bronze mirror seen from its decorated back, a lacquer box.
   b.box(3.16,.785,-.214,1.79,.068,.65,0x552c23)
   b.box(3.16,.74,-.214,1.74,.035,.62,red)
   for(const x of [2.41,3.9])for(const z of [-.44,.032])b.box(x,.437,z,.091,.57,.083,timber)
   const m=group(near,'窗下 · 镜背',3.17,1.189,-.235),k=batch()
   m.rotation.y=-.28;m.rotation.x=-.18
   const brass=0xc99850,patina=0x537b65
   k.branch([0,0,-.032],[0,0,.024],.276,0x96613c,.275,48)
   k.oval(0,0,0,.271,.271,.037,patina,32)
   for(const [r,w] of [[.027,.011],[.113,.007],[.195,.006],[.242,.005],[.269,.009]]){
     k.cord(Array.from({length:49},(_,i)=>[r*cos(i*PI/24),r*sin(i*PI/24),.041]),w,brass,w,5)
   }
   for(let i=0;i<12;i++){
     const a=i*PI/6,u=cos(a),v=sin(a)
     k.oval(u*.157,v*.157,.041,.035,.0135,.01,brass,8,a)
     k.oval(u*.218,v*.218,.041,.01,.01,.009,brass,6)
   }
   k.oval(0,0,.045,.04,.04,.045,brass,10)
   k.finish('铜镜与镜钮',m)
   b.box(3.17,.849,-.24,.49,.05,.29,elm)
   for(const s of [-1,1])b.box(3.17+.156*s,.952,-.21,.041,.21,.055,ash)
   for(const y of [.861,.887,.915,.936])b.box(3.713,y,-.239,.37,.023,.34,y===.915?cream:red)
   b.box(2.68,.838,-.23,.201,.022,.034,cream,.12)
   for(let i=0;i<23;i++)b.box(2.59+.008*i,.836,-.18-.001*i,.005,.017,.093,cream,.12)
   // A ribbon on the clothes chest. Woven colour runs with the folds.
   for(const s of [-1,1]){
     b.box(.929*s,.307,-1.96,.87,.29,.68,walnut)
     b.box(.929*s,.492,-1.96,.89,.083,.689,elm)
     for(let j=0;j<2;j++)b.box(.929*s,.586+.107*j,-1.96,.79,.102,.5,j?blue:cream)
     b.cloth(9,15,(u,v)=>[.929*s+(u-.5)*.42,.764-.51*max(0,v-.45)*1.38+.013*sin(12*u),-2.19+min(v,.45)*1.4+.024*cos(u*12)],u=>u>.16&&u<.84?red:ash)
   }
   // The rail and a basket of dyed yarn.
   for(const x of [-4.33,-2.75])b.branch([x,0,1.75],[x,2.21,1.75],.044,elm,.037)
   b.branch([-4.55,2.07,1.75],[-2.53,2.07,1.75],.043,ash,.052)
   const drying=batch()
   for(const [x,c,w] of [[-4.026,0xe6cf99,.407],[-3.471,blue,.52],[-3.026,red,.18]]){
     drying.cloth(16,14,(u,v)=>[x+(u-.5)*w,2.12-v*1.54,1.776+.032*cos(11*u+v)],(u,v,i,j)=>[1,3,13,15].includes(i)||[12,13].includes(j)?cream:c)
   }
   cloth=drying.finish('风过布帛',near)
   cloth.userData.rest=cloth.geometry.attributes.position.array.slice()
   for(const [x,z,y,s] of [[-1.301,.51,yardY,1],[1.56,-.42,yardY,.84]]){
     const p=(h,r)=>[x,y+h*s,z,r*s]
     b.rings([p(0,.21),p(.29,.33),p(.3,.31),p(.18,.27)],ash,17)
     for(let j=0;j<9;j++)b.rings([p(j*.033,.22+j*.014),p(j*.033+.018,.22+j*.014)],0xb78643,17)
     for(let i=-1;i<=1;i++)b.oval(x+i*s*.155,y+.303*s,z+.03*cos(i*3),.131*s,.105*s,.125*s,[blue,cream,red][i+1],12)
   }
   for(let j=0;j<6;j++){
     const x=-5.93+(j%3)*.52,z=1.62+Math.floor(j/3)*.64
     const pot=any([0x79412c,0x633c2e,0x985d36])
     b.rings([[x,0,z,.14],[x,.34,z,.241],[x,.43,z,.215],[x,.51,z,.132],[x,.557,z,.145],[x,.56,z,.12],[x,.43,z,.105]],pot)
     b.oval(x,.436,z,.113,.012,.113,ink,10)
   }
   // Keep the track on the same triangles as the feet and the weeds.
   for(let j=0;j<2550;j++){
     const a=rand(0,PI*2),r=rand(1,15.7),x=sin(a)*r,z=cos(a)*r+2.9
     const y=ground(x,z),path=abs(x+2.3-.82*sin(.42*z))
     const beside=abs(x)>.6&&abs(z-6.5)<.53||abs(x)>5.26||z>9.3||z< -4.3
     if(path<1.07&&z>2||abs(x)<5.52&&z<1.8&&z>-3.8)continue
     if(beside&&rand()<.81){
       const h=rand(.061,.34),c=any([0x878342,0x997436,0xb59149,0x525530])
       for(let i=0;i<4;i++)b.plane([x,y-.06,z],[x+.025,y-.06,z],[x+rand(-.15,.15),y+h,z+rand(-.15,.15)],[x,y-.033,z],c)
       if(j%7===0)b.oval(x,y+h,z,.047,.035,.043,cream,5)
     }else if(j%4===0){
       const w=rand(.026,.135)
       b.oval(x,y+.002,z,w,.025,w*.61,any([0x92633c,0x825937,0x715b42]),5)
     }
   }
 }
 const ray=new T.Raycaster()
 function hit(camera,u,v){
   if(!made||!near.visible)return false
   ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
   const first=ray.intersectObjects(near.children,true)[0]
   let mesh=first?.object
   while(mesh&&mesh!==near){
     if(mesh.name==='两综一梭')return true
     mesh=mesh.parent
   }
   return false
 }
 function throwShuttle(t,onBeat){
   if(!made||active)return false
   active=true;start=t;beat=0;play=onBeat
   return true
 }
 function update(t,dt,close,camera,hush,ride,view){
   const local=close&&view.span<69&&hypot(view.x+337.5,view.z+90.625)<43
   near.visible=local;far.visible=!local
   if(active){
     const phase=min(1,max(0,(t-start)/1.68))
     loom.pose(weft+phase)
     while(beat<beats.length&&phase>=beats[beat]){
       if(phase-beats[beat]<.15&&local)play?.(beat)
       beat++
     }
     if(phase>=1){weft=1-weft;active=false;play=null}
   }
   if(!local)return
   if(!made)build()
   if(t===last)return
   last=t
   pair.visible=view.span<26&&hypot(view.x+334,view.z+82.5)<23
   if(pair.visible)hares.pose(t)
   if(view.span>28)return
   const a=cloth.geometry.attributes.position,p=cloth.userData.rest
   for(let i=0;i<a.count;i++){
     const v=2.12-p[3*i+1]
     a.setZ(i,p[3*i+2]+v*.063*sin(2.1*t-v*2.2+p[3*i]*3))
   }
   a.needsUpdate=true
 }
 return {blocks:walls,update,hit,throwShuttle,
   floor(x,z){if(abs(x)<5.42&&z> -3.3&&z<1.63)return yardY},
   get busy(){return active}}
}
