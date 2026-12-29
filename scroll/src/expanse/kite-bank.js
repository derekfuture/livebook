// 拂堤杨柳。枝上的嫩叶、岸边的春草同受一阵东风。
window.ShanKiteBank=function(T,parent,land){
 'use strict'
 const {sin,cos,PI,min,max,abs}=Math,tau=2*PI
 const {group,batch,rand,any,mix,tween,paint}=window.ShanBrush(T,parent,21873)
 const ground=(x,z)=>abs(x)<=7&&abs(z)<=5?0:land.ground(1225+x,425+z)-.94
 const trees=[[5.8,-3,1,0],[11.7,-4.4,.79,1.37],[16.8,-6.1,.58,2.59]]
 const bark=0x543f31,twig=0x635832,leaf=[0x8dad4c,0xa6bf54,0x799b4d,0xbac658,0x69934a]
 const wind={value:0}
 // The tip follows the stem with a little delay. A leaf and its point
 // of attachment share the same weight, even on a low-hanging branch.
 function spring(){
   const m=paint.clone()
   m.customProgramCacheKey=()=>'kite-bank'
   m.onBeforeCompile=s=>{
     s.uniforms.bankTime=wind
     s.vertexShader='uniform float bankTime; attribute float flexure;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float w=bankTime*1.68+.77*position.x-.43*position.z-2.4*flexure;
       float lift=.66*sin(w)+.34*sin(1.84*w+.66*position.y+.41*bankTime);
       transformed+=flexure*vec3(-.53-.47*lift,.08+.07*lift,.19*cos(w));`)
   }
   return m
 }
 // Give the inner forks more height, and the outer, lower boughs
 // longer reaches over the water. Keep the same forks at both scales.
 const trunk=[[0,-.19,0,.44],[0,.15,0,.335],[.13,.93,-.09,.257],
   [.045,1.63,-.18,.223],[-.27,2.3,-.17,.196],[-.31,2.88,-.12,.146],
   [-.16,3.46,.03,.105],[-.22,4.36,.22,.059],[-.05,5.12,.12,.027]]
 // trunk joint, bearing, reach, shoulder height
 const forks=[[3,-2.54,1.95,3.73],[4,.25,1.67,4.13],[4,2.5,1.42,4.28],
   [5,-.95,1.75,4.8],[5,1.38,1.56,4.93],[6,3.06,1.42,5.24],
   [6,-1.81,1.46,5.38],[7,.59,1.08,5.7],[8,-2.29,.87,5.95]]
 function willow(wood,silk,weights,[x,z,size,angle],detail){
   const base=ground(x,z)
   const point=([a,h,b])=>[x+size*(a*cos(angle)-b*sin(angle)),base+h*size,z+size*(a*sin(angle)+b*cos(angle))]
   const trunkPoints=trunk.map(point)
   const main=size===1
   const sides=detail?(main?15:8):4
   wood.cloth(sides,trunk.length-1,(u,v,i,j)=>{
     const p=trunkPoints[j],a=u*tau+.43*sin(4*v)
     const r=trunk[j][3]*size*(1+.085*cos(5*a+v*4))
     return [p[0]+r*cos(a),p[1],p[2]+r*sin(a)]
   },bark,(u,v)=>.82+.18*sin(4*v+3*tau*u)+.17*cos(7*tau*u),true)
   if(detail)for(let j=0;j<6;j++){
     const a=j*2.4,dx=cos(a)*size,dz=sin(a)*size
     const X=x+dx*rand(.74,1.13),Z=z+dz*rand(.74,1.15)
     wood.cord([[x+.07*dx,base+.51*size,z+.06*dz],[x+.38*dx,base+.135*size,z+.35*dz],
       [X,ground(X,Z)-.025,Z]],.18*size,bark,.015,5)
   }
   forks.forEach(([joint,a,len,h],i)=>{
     const p=trunkPoints[joint],dx=cos(a+angle),dz=sin(a+angle)
     const q=[p[0]+size*len*dx,base+size*h,p[2]+size*len*dz]
     const elbow=tween(p,q,.42)
     elbow[0]-=.2*size*dz;elbow[1]+=.24*size;elbow[2]+=.2*size*dx
     const thick=(.12-.009*i)*size
     if(detail)wood.cord([p,elbow,q],thick,bark,.025*size,5)
     else wood.branch(p,q,thick,bark,.044*size,3)
     const count=detail?(main?11:6):5
     for(let j=0;j<count;j++){
       const lateral=(j/(count-1)-.5)*1.72*size
       const start=detail&&j%3===0?tween(elbow,q,.47):q
       const reach=size*rand(.51,1.44),rise=size*rand(.18,.78)
       const X=start[0]+dx*reach+dz*lateral,Z=start[2]+dz*reach-dx*lateral
       // Crook first, then yield to gravity. Preserve the opening above
       // the runners, with a few longer strands on the lake side.
       const clear=main&&X<4.5&&Z>-4.8?2.59:.42
       const drop=min(start[1]-base-clear,size*rand(1.28,4.64))
       const ph=rand(0,tau),tone=any(leaf),n=detail?(main?13:9):4
       const strand=u=>{
         const t=1-(1-u)**5
         return [mix(start[0],X,t)+size*u*(.119*sin(ph+6*u)-.22*u),
           start[1]+rise*sin(PI*min(1,u*2.23))-drop*u*u,
           mix(start[2],Z,t)+.162*size*u*sin(ph+u*5)]
       }
       const swing=u=>size*u*(.092+.079*drop*u)
       const knots=Array.from({length:n+1},(_,i)=>strand(i/n))
       silk.cloth(n,1,(u,v,i)=>{
         const [a,b,c]=knots[i]
         const w=(v-.5)*size*(detail?.029-.019*u:.58*(1-.86*u))
         if(detail)weights.push(swing(u))
         return [a+w*(.34+dz),b+w*(1-u)**3,c-w*dx]
       },detail?twig:tone,u=>1.06+.21*sin(ph+u*3)-.35*u)
       if(!detail)continue
       // Alternate pointed blades. At the arch the leaves open almost
       // flat, further down they gather into longer, darker strokes.
       for(let k=1;k<=n*2;k++){
         const u=k/(2*n),m=k>>1,s=k%2?1:-1
         const p=k%2?tween(knots[m],knots[m+1],.5):knots[m],[a,b,c]=p
         const d=rand(.137,.317)*size,w=rand(.018,.048)*size
         const vx=d*(s*rand(.24,.84)+dx*(1-u)*.59-.14)
         const vz=d*(dz*(1-u)*.67+rand(-.48,.45))
         const tip=[a+vx,b-d*(.5+.56*u),c+vz]
         const mid=tween(p,tip,.44)
         mid[0]+=.24*vx;mid[1]+=.05*size
         silk.plane(p,[mid[0]+w,mid[1]+w*.53,mid[2]+w*.56],tip,
           [mid[0]-w,mid[1]-w*.39,mid[2]-w*.52],k%5?tone:0xcad965,rand(.96,1.61)-.25*u)
         const f=swing(u);weights.push(f,f,f,f)
       }
     }
   })
 }
 const distant=batch()
 for(const tree of trees)willow(distant,distant,null,tree,false)
 const far=distant.finish('春堤 · 岸柳')
 far.castShadow=false

 function verge(wood,silk,weights){
   const grass=[0x637e42,0x688a4c,0x99ae54,0x567344,0x899c46]
   // Flower heads sit at the stem ends, including when the wind rises.
   function flower(x,y,z,h,c){
     const dx=rand(-.078,.061),X=x+dx,Y=y+h,w=rand(.027,.057),f=h*.23
     silk.plane([x-.007,y,z],[x+.007,y,z],[X+.004,Y,z],[X-.004,Y,z],0x507038)
     weights.push(0,0,f,f)
     for(let i=0;i<5;i++){
       const a=tau*i/5+z,u=w*cos(a),v=w*sin(a)
       const end=(l,s)=>[X+u*l-v*s,Y+w*.35*l+(v*l+u*s)*.6,z-(v*l+u*s)*.84]
       silk.plane([X,Y,z],end(.62,-.41),end(1,0),end(.62,.41),c,rand(.92,1.32))
       weights.push(f,f,f,f)
     }
     silk.plane([X-.013,Y+.01,z],[X,Y+.022,z-.011],[X+.013,Y+.01,z],[X,Y,z+.011],0xe8a438)
     weights.push(f,f,f,f)
   }
   function patch(X,Z,rx,rz,n,height,petal){
     for(let i=0;i<n;i++){
       const a=rand(0,tau),r=rand()**.67,x=X+rx*r*cos(a),z=Z+rz*r*sin(a)
       if(abs(x)<4.45&&abs(z)<3.38)continue
       const y=ground(x,z)-.018
       if(y< -1.03)continue
       const h=height*(1-.57*r)*rand(.72,1.36)
       for(let j=0;j<7;j++){
         const b=j*2.4+a,d=h*rand(.24,1.07)
         const dx=cos(b)*d,dz=sin(b)*d,w=rand(.016,.035)
         const tall=h*rand(.53,1.1)
         silk.cloth(1,2,(u,v)=>{
           const width=(u-.5)*w*(v===1?.05:1.23)
           weights.push(tall*.3*v*v)
           return [x+dx*(.09+.86*v*v)+width,y+tall*(1.63*v-.63*v*v),z+dz*(.07+.73*v*v)+.64*width]
         },any(grass),(u,v)=>.45+.92*v+.15*u)
       }
       if(petal&&(i===0||rand()<.42))flower(x,y,z,h*rand(1.03,1.52),petal)
     }
   }
   const cream=0xfff6cc,gold=0xfed151,rouge=0xe99486
   for(const p of [
     [-5.4,1.8,1.23,.6,13,.29,cream],[-4.68,-1.23,.64,.34,12,.19],
     [-6,-3.9,1.8,.67,19,.31],[-2.72,-4.75,1.35,.52,16,.27,gold],
     [-1.18,-4.24,.55,.26,8,.18],[1.99,-4.87,1.74,.67,14,.29],
     [4.91,-2.71,.9,.49,22,.36,cream],[6.65,-2.61,1.21,.64,16,.31],
     [4.95,.76,.69,.39,14,.25,gold],[6.11,1.37,.93,.45,11,.36],
     [-3.35,3.87,1.7,.61,19,.28,rouge],[-1.35,3.51,.66,.32,9,.22,cream],
     [2.64,4.24,1.11,.43,18,.26,cream],[4.07,3.44,.82,.52,14,.32],
     [9.73,-3.21,1.85,.83,14,.31],[12.2,-4.4,1.22,.68,14,.39]
   ])patch(...p)

   // Trace the actual waterline across the sloping terrain triangles.
   // Break the silhouette only in small groups, leaving open stretches.
   for(const x of [-8.4,-6.75,-.68,3.88,4.69,8.8,11.9]){
     let z=-5
     while(z> -13&&ground(x,z)>-.87)z-=.16
     if(z<=-13)continue
     patch(x,z+.21,.63,.36,7,.46)
     for(let j=0;j<4;j++){
       const X=x+rand(-.67,.56),Z=z+rand(-.23,.49),d=rand(.11,.34)
       wood.oval(X,ground(X,Z),Z,d,.56*d,.73*d,any([0x887753,0x787260,0x94896f]),6,rand(-.35,.17))
     }
   }
 }
 let near
 function detail(){
   near=group(parent,'草长莺飞')
   const wood=batch(),silk=batch(),weights=[]
   for(const tree of trees)willow(wood,silk,weights,tree,true)
   verge(wood,silk,weights)
   wood.finish('柳骨与岸石',near)
   const fringe=silk.finish('垂丝与堤草',near,spring())
   fringe.geometry.setAttribute('flexure',new T.Float32BufferAttribute(weights,1))
   fringe.geometry.boundingSphere.radius+=.6
   fringe.receiveShadow=true
 }
 return {update(t,close){
   if(close&&!near)detail()
   far.visible=!close
   if(near)near.visible=close
   wind.value=t
 }}
}
