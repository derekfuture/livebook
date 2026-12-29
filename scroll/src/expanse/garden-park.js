// Water court beyond the reading garden. The textbook plan supplies the
// adjacencies, not a survey. The eastern connection and return walk are ours.
window.ShanGardenPark=function(parts){
 'use strict'
 const {H,blocks,stone,wood,wall,tile,fine,tree,bush,crag,rand,any,tuft,edge,pavilion}=parts
 const {PI,cos,sin,hypot,atan2,min,max,abs,ceil}=Math
 const ash=0x535e60,ink=0x303d41,red=0x7d412e,chalk=0xf2ebd7,clay=0xa99f87
 const {path}=ShanGardenWalk,bridge=ShanGardenWaterfront(parts)
 const walks=[]
 // All widths are shared by the stonework and the walking surface. At the
 // ends of the corridor the paving meets the bridge under its first course.
 function slab([x,z],[u,v],width,pier=false){
   const l=hypot(u-x,v-z),a=atan2(z-v,u-x),c=cos(a),s=sin(a)
   const p=(t,y,d=0)=>[x+c*t+s*d,y,z-s*t+c*d]
   walks.push([x,z,c,s,l,width*.5])
   const top=1.56-.004*(walks.length%3)
   stone.box(...p(l*.5,top-.136),l+.29,.27,width,clay,a)
   if(pier){
     const n=ceil(l/3)
     for(let i=0;i<n;i++)stone.box(...p(l*i/n,-.42),.4,3.55,width*.9,0x757970,a)
   }else stone.box(...p(l*.5,-.34),l+.26,3.29,width-.12,0x8d8978,a)
   for(const d of [-1,1]){
     stone.box(...p(l*.5,top-.09,d*(width*.5-.093)),l+.23,.2,.195,0xbcb59e,a)
     stone.box(...p(l*.5,1.24,d*(width*.5-.042)),l+.19,.09,.091,0x77776c,a)
   }
   for(let j=1;j<l-.17;j+=1.18)fine.box(...p(j,top),.019,.009,width-.38,0x726f63,a)
 }
 for(let i=0;i<path.length;i++){
   if(i===9||i===5||i===4)continue
   slab(path[i],path[(i+1)%path.length],2.72)
 }
 slab([9.53,-6.46],path[0],2.49)
 // Terrace: the cross path from the east meets the north face of the hall.
 stone.box(-7.8,-.33,-36.53,13.3,3.55,14.5,0x878579)
 stone.box(-7.8,1.462,-36.53,13.44,.19,14.62,0xb2aa91)
 // Stop at the terrace edge, keeping the stone floor a single surface.
 slab(path[4],[-1.05,-41.66],2.86)
 slab([-14.54,-42.13],path[6],2.69)
 for(let i=0;i<9;i++){
   const x=-14.4+1.65*i
   stone.box(x,1.96,-43.55,.17,.89,.18,0xd0c9b1)
   stone.box(x,2.398,-43.55,.21,.093,.21,0xd2cbb6)
   if(i<8)for(const y of [1.74,2.2])stone.box(x+.825,y,-43.55,1.64,.124,.126,0xc7c1a7)
 }
 blocks.push([-14.51,-1.09,-43.65,-43.45])
 for(let i=0;i<16;i++)stone.box(-14.1+.84*i,.71,-43.81,.83,.93,.11,any([0x797871,0x828170,0x868578]))
 ShanGardenHall(parts)
 const hills=ShanGardenHilltops(parts,[
   {x:-10,z:-61.5,y:4.95},{x:6.15,z:-63.5,y:4.53,angle:.08}
 ])
 // Covered ways. The section is open beside the water, with a dark underside
 // and ribs that rise very slightly at either end of the ridge.
 function gallery([x,z],[u,v],bays,w=2.13,inset=0){
   const l=hypot(u-x,v-z),a=atan2(z-v,u-x),c=cos(a),s=sin(a)
   const p=(t,y,d=0)=>[x+c*t+s*d,y,z-s*t+c*d]
   tile.box(...p(l*.5,5.13),l+.94,.138,.198,ink,a)
   for(const d of [-1,1]){
     for(let i=0;i<=bays;i++){
       // The short turn shares its posts with the bridge and the next
       // corridor. A pair on the joint itself would block the way round.
       if(bays===1)continue
       const t=inset+(l-2*inset)*i/bays,b=w*.5*d,[X,,Z]=p(t,0,b)
       wood.box(X,2.96,Z,.154,2.96,.154,red,a)
       wood.box(X,4.04,Z,.5,.1,.21,0x623825,a)
       stone.box(X,1.695,Z,.24,.28,.24,ash,a)
       blocks.push([X-.126,X+.126,Z-.126,Z+.126])
       if(d===1)wood.box(...p(t,4.19),.138,.19,w+.39,0x562e1e,a)
     }
     wood.box(...p(l*.5,4.24,w*.5*d),l+.47,.324,.21,red,a)
     const roof=(t,r,h=0)=>p((l+.92)*t-.46,4.3+.81*(1-r)**1.7+.19*r*abs(2*t-1)**9+h,(w*.5+.55)*d*r)
     tile.cloth(bays*5,5,(t,r)=>roof(t,r),ash)
     wood.cloth(bays*5,4,(t,r)=>roof(t,r,-.106),0x523226)
     const n=ceil(l*5.25)
     for(let i=0;i<n;i++)fine.cloth(2,6,(t,r)=>roof((i+t*.55)/n,r,.046*sin(PI*t)),0x707a78)
   }
 }
 gallery([9.53,-6.65],path[1],4,2.04)
 gallery(path[8],path[9],3,2.13,.86)
 gallery(path[10],path[11],1)
 gallery(path[11],path[12],3,2.13,1.28)
 gallery(path[12],[-32.68,-13.53],1)
 gallery([-25.56,-13.53],path[14],1)
 // The six-sided pavilion sits at the junction of three bridges. A
 // fourth, separate crossing links the two hills across the narrow creek.
 pavilion(-28.08,-52.83,true)
 const crossings=[
   [[-45.9,-56.8],[-43.74,-58.03],[-40.22,-57.04],[-37.32,-54.48],[-33.18,-54.16],[-29.82,-53.84]],
   [[-28.08,-54.86],[-28.08,-55.92],[-24.41,-56.1],[-22,-57.4],[-18.73,-58.96]],
   ShanGardenWalk.crossing,
   [[-3.74,-60.78],[-1.38,-61.28],[1.25,-62.22]],
   [[15.32,-59.02],[17.5,-59.15],[19.7,-60.47],[24.37,-60.47],[24.37,-59]],
   [[-42.95,-70.83],[-40.54,-70.64]]
 ]
 for(const row of crossings)for(let i=1;i<row.length;i++)slab(row[i-1],row[i],1.32,true)
 // 倚玉轩 opens west across the inlet. 小沧浪 has a low sill on its
 // water side and windows to the south. Leave the channel under the room open.
 ShanGardenTower(parts,-36.2,-70.3,-.08)
 ShanGardenMoon(parts,24.37,-56.2)
 const wings=[[-36.2,-70.3,4.62,3.46],[24.37,-56.2,2.75,2.75]]
 function wing(x,z,w,d,turn=false){
   const a=turn?PI/2:0,c=cos(a),s=sin(a)
   const p=(u,y,v)=>[x+u*c+v*s,y,z+v*c-u*s]
   const box=(b,u,y,v,l,h,t,col)=>b.box(...p(u,y,v),l,h,t,col,a)
   function stop(u,v,l,t){
     const [X,,Z]=p(u,0,v),dx=turn?t:l,dz=turn?l:t
     blocks.push([X-dx*.5,X+dx*.5,Z-dz*.5,Z+dz*.5])
   }
   wings.push([x,z,(turn?d:w)*.5,(turn?w:d)*.5])
   box(stone,0,1.39,0,w,.31,d,0xa59e8a)
   if(turn)box(stone,0,.06,0,w-.16,2.46,d-.16,0x858279)
   const B=w*.446,D=d*.425,posts=[-B,-B*.374,B*.374,B]
   const h=turn?4.99:4.52
   const beam=turn?0x4a3328:0x713826
   for(const f of [-1,1]){
     const v=D*f
     for(const u of posts){
       if(!turn)box(stone,u,.02,v,.44,2.64,.44,0x757970)
       box(stone,u,1.63,v,.26,.22,.26,ash)
       wood.branch(p(u,1.72,v),p(u,h,v),.102,beam,.092,8)
       box(wood,u,h-.26,v,.52,.11,.26,beam)
       stop(u,v,.22,.22)
     }
     box(wood,0,h-.135,v,w,.28,.21,beam)
     box(wood,0,h-.449,v,w-.54,.074,.107,beam)
     for(let i=0;i<3;i++){
       const l=posts[i+1]-posts[i],m=(posts[i+1]+posts[i])/2
       for(let j=1;j<10;j++)box(fine,posts[i]+j*l/10,h-.32,v,.039,.21,.092,beam)
       if(!turn&&f<0){
         box(wood,m,2.08,v,l,.124,.29,beam)
         box(wood,m,2.37,v,l,.091,.096,beam)
         for(let j=1;j<6;j++)box(wood,posts[i]+j*l/6,1.93,v,.058,.8,.068,beam)
         stop(m,v,l,.28)
       }else if(f>0||i!==1){
         const r=turn ? v*.63 : v
         box(wall,m,1.99,r,l,.91,.129,chalk)
         for(let j=0;j<9;j++)box(wood,posts[i]+j*l/9,(h+1.96)*.5,r,.044,h-2.86,.084,beam)
         for(const y of [2.45,2.78,h-.87])box(wood,m,y,r,l,.066,.085,beam)
         stop(m,r,l,.15)
       }
     }
     const roof=(u,v,t=0)=>p((2*u-1)*(B+.25+(turn?1.63:.69)*v-(turn ? .73 : .08)),
       h+.07+(turn?1.38:1.07)*(1-v)**1.73+.51*v*abs(2*u-1)**8+t,f*(D+.77)*v)
     tile.cloth(20,6,(u,v)=>roof(u,v),ash)
     wood.cloth(16,5,(u,v)=>roof(u,v,-.091),0x45332a)
     for(let j=0;j<38;j++)fine.cloth(2,6,(u,v)=>roof((j+.57*u)/38,v,.053*sin(PI*u)),0x65716e)
     for(const i of [0,1])tile.cord(Array.from({length:11},(_,j)=>roof(i,j/10,.052)),.086,ink,.07)
     tile.cord(Array.from({length:21},(_,j)=>roof(j/20,1)),.069,ink,.052)
     const side=(u,v)=>p(f*(B+.25+(turn?1.63:.69)*v-(turn ? .73 : .08)),
       h+.07+(turn?1.38:1.07)*(1-v)**1.73+.51*v*abs(2*u-1)**8,(2*u-1)*(D+.77)*v)
     tile.cloth(12,6,side,ash)
     box(wood,f*B,h-.134,0,.19,.27,2*D+.19,beam)
   }
   box(tile,0,h+(turn?1.51:1.2),0,2*B+(turn?-.87:.46),.16,.18,ink)
 }
 wing(-18.6,-38.38,5.84,4.74,true)
 wing(-29.12,-13.53,7.37,3.41)
 gallery([-16.18,-35.06],[-14.2,-35.06],1,1.8)

 edge(-54,-16,-54,-63,4.36)
 edge(-54,-63,-44,-82,4.08)
 edge(-44,-82,-12,-81.6,4.51)
 edge(-12,-81.6,27,-77,4.06)
 edge(27,-77,29,-65,3.96)
 edge(29,-65,29,-46,4.17)
 edge(29,-46,28,-31,3.96)
 edge(28,-31,24,-20,3.78)
 edge(24,-20,11,-11,3.72)
 edge(-54,-16,-37,-11.13,3.86)
 edge(-37,-11.13,-13,-11,3.86)
 // Irregular waterline. Sample the same triangulated surface used for
 // walking and leave clearances for every landing.
 function onPath(x,z,pad=0){
   for(const [u,v,c,s,l,d] of walks){
     const t=(x-u)*c-(z-v)*s
     if(t>=-.18-pad&&t<=l+.18+pad&&abs((x-u)*s+(z-v)*c)<=d+pad)return true
   }
   return false
 }
 function keepFree(x,z,pad){
   return onPath(x,z,pad)||bridge.floor(x,z)!==undefined||
     (x>-14.55-pad&&x< -1.05+pad&&z< -29.15+pad&&z> -43.87-pad)||
     (abs(x+38.6)<7.62+pad&&abs(z+38.27)<2.74+pad)||
     (abs(x+10)<3.95+pad&&abs(z+61.5)<2.61+pad)||hypot(x-6.15,z+63.5)<2.69+pad||
     wings.some(([u,v,w,d])=>abs(x-u)<w+pad&&abs(z-v)<d+pad)||
     hypot(x+28.08,z+52.83)<3+pad
 }
 const greens=[0x57784d,0x395e47,0x878a46,0x2e5251,0x6a845a]
 // Sample rows of the actual shore, including the island inlets. Draw on
 // the wet side, so the stones don't run up the lawn in concentric rings.
 for(let z=-79;z< -16;z+=1.52)for(let x=-53;x<24;x+=1.52){
   const u=x+rand(-.47,.47),v=z+rand(-.47,.47)
   if(H(u,v)>.05||max(H(u-1.42,v),H(u+1.42,v),H(u,v+1.42),H(u,v-1.42))<.22||keepFree(u,v,.83))continue
   const low=u>-4.5&&u<3&&v< -56
   const h=rand(1.26,low?1.67:2.57)
   crag(u,v,h,rand(.71,low ? .97 : 1.44),-.92,rand(-.37,.42))
   if(h>1.73&&rand(0,1)<.6)bush(u,v,rand(.75,1.53),.32)
 }
 for(const [x,z,h] of [[-17.8,-61,5.2],[-6,-67,5.65],[11,-65,5.13],[-45.3,-25,6.2],[-18,-30,4.16],[11.54,-25.69,5.87],[16,-41,6.8],[-46,-61,6.6],[-45,-42,4.3],[-41.5,-30.8,2.73]]){
   for(let i=0;i<6;i++){
     const u=x+rand(-2.6,2.6),v=z+rand(-2.1,2.1)
     if(H(u,v)>-.18&&!keepFree(u,v,1.52))crag(u,v,h*rand(.5,1.07),rand(1.1,2.5),-.34,rand(-.84,.84))
   }
 }
 // Broken limestone and low planting on the two steep south faces. Keep
 // the saddle low so that the little stone bridge is visible from the hall.
 for(const [x,z,w] of [[-10,-61.5,8],[6.15,-63.5,6.1]]){
   for(let i=0;i<43;i++){
     const u=x+rand(-w,w),v=z+rand(2.4,7.32),h=H(u,v)
     if(h<.28||keepFree(u,v,.26))continue
     if(i%3!==1)crag(u,v,rand(1.14,2.54),rand(.51,1.33),h-.92,rand(-.44,.51))
     if(i%4!==0)bush(u+.16,v+.11,rand(.62,1.22),h-.03)
   }
 }
 // Keep a gap in the canopy behind the roof and across the bridge.
 function grove(x,z,h){
   const y=H(x,z)
   if(y<.49||y>5||keepFree(x,z,2.42))return
   // Leave the two roofs legible from above as well as at eye level.
   if((x> -47&&x< -30&&z< -62)||(x>17&&z> -66&&z< -45))h*=.67
   if(abs(x+1.56)<6&&z< -64&&z> -75)h*=.57
   if(x>5&&x<14&&z< -64&&z> -75)h*=.81
   if(x> -28&&x< -14&&z> -31)h*=.68
   if(x< -47&&z> -44&&z< -29)h*=.78
   tree(x,z,h,greens,rand(-1.57,1.57))
   for(let j=0;j<5;j++){
     const u=x+rand(-3.2,3.2),v=z+rand(-2.6,2.6)
     if(!keepFree(u,v,1.1)&&H(u,v)>.16)bush(u,v,rand(.71,2.68))
   }
 }
 for(let i=0;i<32;i++)grove(rand(-49,25),rand(-81,-76.5),rand(7,15))
 for(let i=0;i<23;i++)grove(rand(-53,-46.8),rand(-73,-16),rand(6,13.75))
 for(let i=0;i<18;i++)grove(rand(21,27),rand(-74,-19),rand(7,14))
 for(const [x,z,h] of [[-17.5,-64,10.5],[-4.6,-66.8,7.3],[6,-68.8,9.8],[10.8,-67,7.3],[-12.4,-67.7,8.4],
   [17,-35,12.5],[19,-29,7.7],[12,-31,8.3],[16,-21,9.4],[6,-29,6.42],[-3,-26.4,6.1],[-14,-26.2,6.3],
   [-18,-24.2,8.35],[-21,-22,5.9],[-21,-29,8.8],[-40,-18.4,10.31]])grove(x,z,h)
 // Stagger the outer shoreline. The old winter causeway stays outside
 // the wall and the shore is left low by its last arch.
 for(let i=0;i<46;i++){
   const z=-13-i*1.13
   let x=-44
   while(x> -63&&H(x,z)>.14)x-=.41
   if(x<=-63||x> -47)continue
   crag(x,z,rand(1.16,2.67),rand(.71,1.93),-.88,rand(-.26,.42))
   if(i%2===0)bush(x+.85,z,rand(.77,2.18),.41)
 }
 for(let x=-46;x< -14;x+=1.24){
   // Start beyond the rear wall. The water below 小沧浪 is still inside.
   let z=-10.78
   while(z<1&&H(x,z)>.14)z+=.31
   crag(x,z,rand(1.37,2.32),rand(.82,1.64),-.79)
   bush(x,z-.43,rand(.76,2.16),.38)
 }
 for(const [x,z,h] of [[-41,-14,6.83],[-29,-10,7.7],[-37.5,-14,5.47],[-18,-12.3,6.7],
   [-46,-46,8.8],[-46,-66,10.2],[-37,-76.4,8.82],[-22,-79,7.8],[10,-77,12.4],
   [-21,-61,9.6],[14.1,-63,8.3],[-8.2,-70.1,8.1],[3,-68.6,5.22]])grove(x,z,h)
 for(let i=0;i<120;i++){
   const x=rand(-46,22),z=rand(-71,-13),y=H(x,z)
   if(y<.37||y>4.28||keepFree(x,z,1.75))continue
   bush(x,z,rand(.54,1.44))
 }
 // Short stems and sprays around the moon gates, clear of the doorway.
 for(const [x,z] of [[27.95,-58.45],[27.88,-53.65],[24.34,-51.81]]){
   for(let j=0;j<7;j++){
     const u=x+rand(-.52,.52),v=z+rand(-.69,.69),h=rand(3.8,6.3)
     if(H(u,v)<.35)continue
     const y=H(u,v)-.23,lean=rand(-.31,.23)
     wood.branch([u,y,v],[u+lean,y+h,v+.37],.043,0x677248,.019,5)
     for(let i=4;i<=8;i++){
       const k=i/8,a=(j+i)*2.39
       tuft(u+k*lean,y+k*h-.3,v+k*.37,.65,.81,a,.45,any(greens))
     }
   }
 }
 // Long drooping sprays frame the views across the water without a new
 // material, alpha layer or animated simulation.
 function willow(x,z,sign,h){
   const y=H(x,z)-.4
   const mid=[x+.41*sign,y+h*.4,z+.19]
   wood.branch([x,y,z],mid,.247,0x554c3b,.161)
   for(let i=0;i<6;i++){
     const a=i*2.37,r=rand(1.2,2.3)
     const arm=[mid[0]+sign+.72*r*cos(a),y+h*rand(.57,.85),z+.74*r*sin(a)]
     const end=[arm[0]+r*cos(a),arm[1]+h*.13,arm[2]+r*sin(a)]
     wood.cord([mid,arm,end],.114,0x4a4937,.025)
     for(let j=0;j<6;j++){
       const b=j*2.37,w=rand(.27,1.38),length=rand(1.58,3.83)
       const dx=end[0]+cos(b)*w,dz=end[2]+sin(b)*w
       const u=[dx,end[1]-.13,dz],v=[dx+sign*.26,end[1]-length,dz+.3]
       wood.cord([end,u,v],.021,0x667344,.006,4)
       tuft(dx,v[1],dz,.35,length,b,.17,any([0x8c9958,0x688247,0x697d4b,0x84944c]))
       tuft(dx,u[1]-.6,dz,1.05,.92,b,.96,any(greens))
     }
   }
 }
 willow(-45.8,-34.4,1,8.7)
 willow(-41.4,-27,-1,7.92)
 willow(7.4,-41,-1,9.15)
 // Vary the water line in front of the two hills. Recess each base
 // into the ground and follow the slope above it with smaller outcrops.
 for(const [x,z,w] of [[-10.51,-54.55,6.5],[6.23,-55.55,5.84]]){
   for(let i=0;i<13;i++){
     const u=x+w*(i-6)/6
     let v=z
     while(H(u,v)<.18&&z-v<4.7)v-=.32
     if(z-v>=4.7||keepFree(u,v,.41))continue
     const a=rand(.54,1.18)
     crag(u,v+.38,rand(1.07,1.65),a,-.69,.22*cos(i))
     if(i%3!==0)tuft(u,.18,v+.46,a,.87,i*1.42,.43,any(greens))
   }
 }
 // Lily pads open at a notch. A few high leaves on stalks and buds catch
 // the light. Keep the centre of the water clear for reflections.
 function lotus(x,z){
   if(H(x,z)>-.24||keepFree(x,z,.04))return
   const a=rand(0,2*PI),r=rand(.23,.53),h=rand(0,1)**3*.56+.06
   const leaf=any([0x497151,0x56805f,0x77915b,0x365c52,0x899655])
   const point=(t,k)=>[x+r*k*cos(a+t),h+.086*k*(1+sin(t+a)+.31*sin(t*4)),z+r*k*sin(a+t)]
   stone.cloth(9,1,(u,v)=>point(6.05*u,v),leaf,(u,v)=>.79+v*.31+.11*cos(15*u))
   if(h>.165)wood.branch([x-.17,-.2,z],point(0,0),.018,0x636c3e,.013,4)
   if(rand()<.092){
     const y=h+.28
     wood.branch([x,-.17,z],[x+.19,y,z],.018,0x647647,.016,4)
     stone.rings([[x+.19,y,z,.022],[x+.19,y+.104,z,.098],[x+.19,y+.202,z,.066],[x+.19,y+.273,z,.007]],0xe4a9a5,6)
   }
 }
 for(const [x,z,w,d,n] of [[-15,-48,6,2.91,65],[1,-52,9,3.2,81],[-30,-39,3.36,3.8,36],[-26,-23,4,2.85,23],[-8,-25,5,2.5,32],[-36,-60,5,3.5,48],[17,-54,4.1,3.4,34]]){
   for(let i=0;i<n;i++)lotus(x+w*rand(-1,1),z+d*rand(-1,1))
 }
 return {
   floor(x,z){
     const y=bridge.floor(x,z)
     if(y!==undefined)return y
     const hill=hills.floor(x,z)
     if(hill!==undefined)return hill
     if(hypot(x+28.08,z+52.83)<2.55)return 1.58
     if(wings.some(([u,v,w,d])=>abs(x-u)<=w&&abs(z-v)<=d))return 1.56
     if(x>=-14.52&&x<=-1.08&&z>=-43.84&&z<=-29.22||onPath(x,z))return 1.56
   }
 }
}
