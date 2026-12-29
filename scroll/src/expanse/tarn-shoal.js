// 潭中鱼。局部原点在水面，长度以米计。鱼种未详，形色据文意拟作。
window.ShanTarnShoal=function(T,root,bed){
 'use strict'
 const {sin,cos,PI,abs,hypot,min,max,round}=Math,tau=PI*2
 let seed=827
 const rand=(a=0,b=1)=>a+(b-a)*(seed=seed*48271%2147483647)/2147483647
 const school=[]
 // Each fish keeps an oblong reach. Separate the swept areas where
 // depths coincide so seeking straight to a sentence needs no simulation.
 function reach(x,z,y,size,angle,a,b){
   return {x,z,y,size,c:cos(angle),s:sin(angle),a,b,w:a+.65*size,h:b+.65*size}
 }
 function apart(p,q){
   if(p.y-.13*p.size>q.y+.18*q.size+.019||q.y-.13*q.size>p.y+.18*p.size+.019)return true
   const x=p.x-q.x,z=p.z-q.z
   const c=abs(p.c*q.c+p.s*q.s),s=abs(p.c*q.s-p.s*q.c)
   return abs(x*p.c+z*p.s)>p.w+q.w*c+q.h*s||abs(x*p.s-z*p.c)>p.h+q.h*c+q.w*s||
          abs(x*q.c+z*q.s)>q.w+p.w*c+p.h*s||abs(x*q.s-z*q.c)>q.h+p.h*c+p.w*s
 }
 function add(f,start,leave,dash,arc){
   const next=leave+dash+rand(1.1,2.6),glide=rand(1.32,2.41)
   school.push({...f,start,leave,dash,arc,next,glide,period:next+glide+rand(.31,1.64),
     phase:rand(0,tau),rate:rand(5.3,8.6)})
 }
 // At the stone in sunlight the nearest fish hangs, darts out and
 // doubles back. Leave room for its shadow between the two smaller fish.
 add(reach(.095,.167,-.18,.362,-.24,.73,.31),3.8,1.25,2.2,5.17)
 add(reach(-.15,-.51,-.305,.281,.29,.625,.23),.73,1.64,1.78,4.41)
 add(reach(-.82,.27,-.424,.224,-.68,.412,.198),2.16,2.38,1.68,-3.82)
 add(reach(.91,-.24,-.424,.194,.92,.455,.188),1.37,1.04,1.54,-4.6)
 const groups=[[-1.49,-.55,-.75],[1.83,-.6,.47],[-.84,-1.49,.21],
   [-1.59,1.29,.66],[2.06,-.38,.3],[.49,1.26,-.47]]
 for(let i=0;school.length<99&&i<4200;i++){
   const [gx,gz,dir]=groups[i%groups.length]
   const x=gx+rand(-.87,.87),z=gz+rand(-.68,.68),y=[-.18,-.305,-.424,-.091][Math.floor(rand(0,4))]
   const size=rand(.086,i<160?.218:.155)
   const p=reach(x,z,y,size,dir+rand(-.75,.75),size*rand(1.32,2.61),size*rand(.65,1.08))
   if(hypot(x/1.01,z/.62)<1+p.a||hypot(x/3.3,z/2.48)+p.w/2.48>.99||
      hypot((x+.49*(y+.7))/3.3,(z+.41*(y+.7))/2.48)+(p.w+.034)/2.48>.99||
      !school.every(q=>apart(p,q)))continue
   add(p,rand(0,tau),rand(.86,5.34),rand(1.08,2.6),rand(2.25,4.86)*(rand()<.5?1:-1))
 }

 // A single skin and a single wash for all 99. Stations run from
 // the nose to the tips of the fork. The eye moves with the skull.
 function strip(){
   const shape=[],dyes=[],faces=[]
   function dot(u,y,z,ink,tone=1,alpha=1,fan=0){
     const j=round(u*20)
     dyes.push(ink,tone,alpha)
     shape.push(j,j/20-u,y,z,fan)
     return shape.length/5-1
   }
   function quad(a,b,c,d){faces.push(a,b,d,b,c,d)}
   function mount(name,thin){
     const count=shape.length/5,colors=[],ix=[],dye=new T.Color()
     for(let i=0;i<school.length;i++){
       // Grey-green or tea-coloured backs and a pale silver flank.
       const warm=sin(3.69*i+1),shade=.86+.13*cos(i*5.23)
       for(let j=0;j<dyes.length;j+=3){
         const ink=dyes[j],v=dyes[j+1]*shade
         dye.setHex(ink)
         colors.push(dye.r*v*(1+.29*warm),dye.g*v,dye.b*v*(1-.17*warm))
         if(thin)colors.push(dyes[j+2])
       }
       for(const j of faces)ix.push(j+i*count)
     }
     const geom=new T.BufferGeometry()
     const pos=new T.BufferAttribute(new Float32Array(count*school.length*3),3)
     geom.setAttribute('position',pos.setUsage(T.DynamicDrawUsage))
     geom.setAttribute('color',new T.Float32BufferAttribute(colors,thin?4:3))
     geom.setIndex(ix)
     geom.boundingSphere=new T.Sphere(new T.Vector3(0,-.34,0),3.5)
     const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
       transparent:thin,depthWrite:!thin,forceSinglePass:true})
     const mesh=new T.Mesh(geom,paint)
     mesh.name=name;mesh.renderOrder=thin?1:0;mesh.userData.noTouch=true
     mesh.layers.set(3);root.add(mesh)
     return {mesh,pos,shape}
   }
   return {dot,quad,faces,mount,shape}
 }
 const skin=strip(),wash=strip()
 // Half-width and half-height in body lengths. A dark operculum line
 // separates the olive head from the first pale scales.
 const rings=[
   [.007,.009],[.048,.054],[.068,.077],[.074,.088],[.076,.098],[.079,.107],
   [.078,.111],[.075,.109],[.07,.104],[.063,.098],[.053,.088],[.044,.078],
   [.034,.067],[.027,.054],[.021,.043],[.017,.036],[.011,.031]
 ]
 const back=0x253c38,olive=0x475a46,flank=0x87926f,silver=0xd5cca3,ink=0x0f211f
 for(let j=0;j<rings.length;j++){
   const [w,h]=rings[j]
   for(let k=0;k<12;k++){
     const a=k*PI/6,r=min(k,12-k),u=j/20
     const tone=r<1?back:r===1?olive:r===2?flank:r===3?0x677b66:silver
     const hue=j===4&&r<4?back:j===0?ink:j===5&&r===2?silver:tone
     const v=skin.dot(u,h*cos(a),w*sin(a),hue,(r===1&&j%3===0?.63:1)*rand(.88,1.14))
     if(j){
       const n=k===11?v-11:v+1
       skin.quad(v-12,v,n,n-12)
     }
   }
 }
 for(const end of [0,(rings.length-1)*12]){
   for(let j=1;j<11;j++)skin.faces.push(end,end+j,end+j+1)
 }
 for(const side of [-1,1]){
   // Incline the iris towards the crown. The dark pupil and its point
   // of light sit on successively smaller rings.
   for(const [radius,y,z,hue] of [[.035,.036,.064,ink],[.029,.038,.067,0xe1bd67],
      [.023,.039,.068,0xe1bd67],[.02,.04,.069,0x071012],[.006,.047,.069,0x071012],
      [.004,.048,.069,0xfefbe8],[0,.049,.07,0xfffbe2]]){
     for(let k=0;k<8;k++){
       const a=k*PI/4,r=radius*cos(a)
       const v=skin.dot(.11+radius*sin(a),y+.84*r,side*(z-.54*r),hue)
       if(hue!==ink){
         const n=k===7?v-7:v+1
         skin.quad(v-8,v,n,n-8)
       }
     }
   }
 }
 // Soft shadow edges, broadened slightly at the shoulders. Draw beneath
 // the translucent fins in the same pass. Its centre follows the spine.
 for(let j=0;j<=20;j++){
   const [w,h]=rings[j]||[.015+.006*(j-16),.032+(j-16)*.019]
   for(let k=0;k<5;k++){
     const spread=(j===7||j===8)&&(k===0||k===4)?1.24:1
     const v=wash.dot(j/20,h,w*spread*(k-2)*.74,0x102e30,1,
       (k===0||k===4?0:k===2?.58:.44)*(j<16?1:.56)*(j===0||j===20?.3:1))
     if(j&&k)wash.quad(v-6,v-1,v,v-5)
   }
 }
 const shadeEnd=wash.shape.length
 function fin(n,ray){
   for(let i=0;i<=n;i++)for(let j=0;j<=2;j++){
     const v=ray(i/n,j/2,i%2?olive:flank,j===0?.91:j===1?.7:.43)
     if(i&&j)wash.quad(v-4,v-1,v,v-3)
   }
 }
 fin(12,(r,f,color,alpha)=>{
   const h=r*2-1
   return wash.dot(.765+f*(.138+.097*abs(h)),h*(.021+f*(.114-.017*abs(h))),0,color,1,alpha)
 })
 fin(8,(r,f,c,a)=>wash.dot(.316+.203*r+.104*f,.09-.017*r+(.087-.061*r)*f,.007*f,c,1,a))
 fin(4,(r,f,c,a)=>wash.dot(.55+.082*r+.107*f,-.057-.061*f,0,c,1,a))
 for(const s of [-1,1]){
   fin(6,(r,f,c,a)=>wash.dot(.229+.022*r+(.074+.092*r)*f,-.008-(.018+.057*r)*f,
     s*(.076+(.105-.055*r)*f),c,1,a,s*f))
   fin(4,(r,f,c,a)=>wash.dot(.424+.033*r+.104*f,-.073-.049*f,s*(.024+.052*f*r),c,1,a))
 }
 const solid=skin.mount('皆若空游无所依',false),thin=wash.mount('鳍尾与石上鱼影',true)
 const X=[],Z=[],C=[],S=[]
 function swim(f,i,t){
   const {x,z,y,c,s,size,a,b,start,leave,dash,arc,next,glide,period,phase,rate}=f
   const time=(t%period+period)%period,first=time<next
   const u=min(1,max(0,first?(time-leave)/dash:(time-next)/glide))
   const angle=start+(first?0:arc)+(first?arc:Math.sign(arc)*tau-arc)*u*u*(3-2*u)
   const m=a*cos(angle),n=b*sin(angle),v=-a*sin(angle),w=b*cos(angle)
   const speed=hypot(v,w),d=Math.sign(arc)/speed
   const heading=Math.atan2(d*(v*s+w*c),d*(v*c-w*s))
   const kick=4*u*(1-u)
   const turn=min(2.36,a*b*size/speed**3)*kick*Math.sign(arc)
   const beat=rate*t+phase+angle*4*Math.sign(arc)
   const flick=sin(rate*t*1.55+phase)
   const level=y+.009*sin(angle+phase)
   // Integrate local tangents, preserving length through a tight turn.
   // The head holds its line while a travelling wave grows tailward.
   X[8]=x+m*c-n*s;Z[8]=z+m*s+n*c
   for(let j=0;j<=20;j++){
     const h=max(0,j/20-.18)
     const yaw=heading+(8-j)/20*turn+h*h*(.118+.91*kick)*sin(beat-6.24*h)
     C[j]=cos(yaw);S[j]=sin(yaw)
   }
   for(let j=9;j<=20;j++){
     X[j]=X[j-1]-size*.025*(C[j-1]+C[j]);Z[j]=Z[j-1]-size*.025*(S[j-1]+S[j])
   }
   for(let j=7;j>=0;j--){
     X[j]=X[j+1]+size*.025*(C[j+1]+C[j]);Z[j]=Z[j+1]+size*.025*(S[j+1]+S[j])
   }
   const above=level-bed(X[8],Z[8])
   for(const batch of [solid,thin]){
     const {shape,pos}=batch,out=pos.array
     let cursor=i*shape.length/5*3
     for(let k=0;k<shape.length;k+=5){
       const j=shape[k],u=shape[k+1],v=shape[k+2],r=shape[k+3],fan=shape[k+4]
       if(batch===thin&&k<shadeEnd){
         const wide=r*(1+.63*abs(.49*S[j]-.41*C[j])*v/Math.max(.012,abs(r)))
         const px=X[j]+above*.49-size*S[j]*wide,pz=Z[j]+above*.41+size*C[j]*wide
         out[cursor++]=px;out[cursor++]=bed(px,pz)+.002;out[cursor++]=pz
       }else{
         const spread=r+fan*(.024*flick-.038*kick)
         out[cursor++]=X[j]+size*(C[j]*u-S[j]*spread)
         out[cursor++]=level+size*(v+abs(fan)*flick*.021)
         out[cursor++]=Z[j]+size*(S[j]*u+C[j]*spread)
       }
     }
   }
 }
 return function(t,span){
   solid.mesh.visible=thin.mesh.visible=span<24
   if(span>=24)return
   for(let i=0;i<school.length;i++)swim(school[i],i,t)
   solid.pos.needsUpdate=thin.pos.needsUpdate=true
 }
}
