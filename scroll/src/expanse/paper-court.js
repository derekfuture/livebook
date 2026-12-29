// 语文三下 47–48 页列出的原料和工序。历史七上 85 页图题标明是想象图，
// 这间开敞草棚、器具、尺寸与摆放也都是想象。纸槽前后留出一条穿堂路。
window.ShanPaperCourt=function(T,root,land){
 'use strict'
 const {batch,group,rand,any,mix}=ShanBrush(T,root,81523)
 const {sin,cos,abs,PI,hypot,exp,min,max}=Math,tau=PI*2,sides=[-1,1]
 const oak=0x75442c,nut=0x4d3126,elm=0x97603b,reed=0xb48149,flax=0xdcb878,
       thatch=0xa77f48,stone=0x807d70,straw=0xe5cc96,paper=0xffedc1
 const far=group(root,'纸坊 · 草檐'),near=group(root,'纸坊 · 檐下')
 // 屋脊略向中间下沉，草束顺坡层层压住下茬，檐下另扎一面薄席。
 const z0=-3.53
 // 横木的断面在侧视时会露出来。八边形用三个四边面封口。
 function cut(b,[x,y,z],r,axis,depth=r){
   const tip=i=>{
     const u=r*cos(i*PI/4),v=depth*sin(i*PI/4)
     if(axis==='x')return [x,y+u,z+v]
     if(axis==='z')return [x+u,y+v,z]
     return [x+u,y,z+v]
   }
   for(let i=1;i<7;i+=2)b.plane(tip(0),tip(i),tip(i+1),tip(i+2),elm,.86)
 }
 function shed(b,fine){
   const count=fine?56:10
   for(const s of sides){
     const roof=(u,v,dy=0)=>{
       const x=2*u-1
       return [x*(3.56+.24*v)-.31,2.19+.89*(1-v)**1.58+.095*x*x
         +.016*sin(u*15+v)+.009*sin(u*43-v)+dy,z0+s*(1.51*v+.015*sin(21*u)*v)]
     }
     b.cloth(count,6,(u,v)=>roof(u,v),thatch,(u,v,i)=>.84+.14*cos(i*1.831)+.12*v,s>0)
     b.cloth(count,4,(u,v)=>roof(u,v,-.164),0x77502e,.75,s<0)
     b.cloth(count,1,(u,v)=>roof(u,1,-.164*v),0x805c35,
        (u,v,i)=>.68+.19*sin(i*71)+.39*(1-v))
     for(const edge of [0,1])b.cloth(6,1,(u,v)=>roof(edge,u,-.164*v),0x8a643d)
     if(fine){
       for(let j=0;j<660;j++){
         const u=rand(.002,.996),v=j<245?1:rand(.18,1),len=rand(.08,.26),w=rand(.001,.004)
         const hair=(a,h)=>{
           const p=roof(a,h,.013)
           if(h===1){p[1]-=rand(.04,.22);p[2]+=s*rand(.009,.084)}
           return p
         }
         const p=hair(u,v),q=hair(u+w,v-len)
         b.plane(q,[q[0]+w*7,q[1],q[2]],p,[p[0]-w*2,p[1],p[2]],any([0x886035,0xc89c5e,0x67472f,0xddb979]),rand(.71,1.08))
       }
       for(let i=0;i<=18;i++){
         const t=.045+.91*i/18
         b.cord([0,.29,.59,.99].map(v=>roof(t,v,-.187)),.036,oak,.029)
       }
     }
     const z=z0+s*1.066
     b.branch([-3.78,2.015,z],[3.15,2.015,z],.083,nut,.071,8)
     if(fine){
       cut(b,[-3.78,2.015,z],.083,'x')
       cut(b,[3.15,2.015,z],.071,'x')
     }
     for(const x of [-3.35,2.74]){
       b.rings([[x,-.035,z,.175],[x,.126,z,.148],[x,.147,z,.098]],stone,8)
       b.branch([x,.096,z],[x,2.08,z],.096,oak,.077,9)
       b.branch([x,1.51,z],[x-.56*Math.sign(x),2.013,z],.054,elm,.049)
       if(fine)for(const y of [1.45,1.48,1.51,1.936,1.964,1.992]){
         b.rings([[x,y,z,.098],[x,y+.021,z,.1]],y<1.8?reed:flax,10)
       }
     }
   }
   // 梁和叉手落在两排柱上，中央不设挡板或立柱。
   for(const x of [-3.35,2.74]){
     b.branch([x,2.096,z0-1.33],[x,2.096,z0+1.33],.064,oak,.068,8)
     for(const s of sides){
       b.branch([x,2.096,z0+s*.88],[x,2.839,z0],.056,nut)
       if(fine)cut(b,[x,2.096,z0+s*1.33],s<0?.064:.068,'z')
     }
   }
   b.branch([-3.86,2.861,z0],[3.27,2.861,z0],.082,nut,.08,9)
   b.cloth(fine?35:9,8,(u,v)=>[mix(-3.87,3.25,u),3.066+.095*(2*u-1)**2+
     .092*sin(v*tau)+.016*sin(u*15),z0+.127*cos(v*tau)],0x785232)
   if(!fine)return
   cut(b,[-3.87,3.161,z0],.092,'x',.127)
   cut(b,[3.25,3.161+.016*sin(15),z0],.092,'x',.127)
   for(let j=0;j<14;j++){
     const u=(j+.5)/14,y=3.066+.095*(2*u-1)**2+.016*sin(u*15)
     b.cloth(1,7,(a,v)=>[mix(-3.87,3.25,u)+.035*a,y+.103*sin(v*tau),z0+.139*cos(v*tau)],reed)
   }
 }

 // 晒纸板的正面朝 +Z，木纹和纸边随各自的板面倾斜。
 function rack(b,sheets,uv,x,z,w,h,yaw,tilt){
   const a=cos(yaw),s=sin(yaw),c=cos(tilt),d=sin(tilt)
   function point(u,v,f=0){
     const l=u*w,t=f*c-h*(v-.5)*d
     return [x+a*l+s*t,h*v*c+f*d,z-s*l+a*t]
   }
   const fine=!!sheets
   for(const sign of sides){
     const u=sign*.374
     b.branch(point(u,0,-.075),point(u,.985,-.075),.039,nut,.034)
     b.branch(point(u,.908,-.08),point(u,.64*d/(h*c),-.64),.034,oak,.044)
   }
   for(const v of [.143,.886])b.branch(point(-.514,v,-.059),point(.514,v,-.059),.043,oak)
   const boards=fine?6:1
   for(let i=0;i<boards;i++){
     const u0=i/boards-.5,u1=(i+1)/boards-.501
     const col=[elm,0x8f5833,0x99623d,0x965d39,0x885433,0x995d3c][i]
     const low=fine?rand(.023,.038):.03,high=fine?rand(.967,.993):.984
     for(const e of sides){
       const u=e<0?u0:u1,v=e<0?low:high
       b.plane(point(u0,low,.02*e),point(u1,low,.02*e),point(u1,high,.02*e),point(u0,high,.02*e),col,e>0?1:.77)
       b.plane(point(u,low,-.02),point(u,low,.02),point(u,high,.02),point(u,high,-.02),oak)
       b.plane(point(u0,v,-.02),point(u0,v,.02),point(u1,v,.02),point(u1,v,-.02),elm,.79)
     }
     if(fine)for(let j=0;j<22;j++){
       const u=rand(u0+.007,u1-.007),v=rand(low,.94),end=min(high,v+rand(.08,.86)),width=rand(.0009,.005)
       b.cloth(1,5,(p,q)=>point(u+.004*sin(q*5+j)+p*width,mix(v,end,q),.021),
         any([0xa97146,0x7f482e,0xb58454,0x74482c]))
     }
   }
   for(const row of [0,1]){
     const phase=rand(0,7),shear=rand(-.017,.015)
     const paperPoint=(u,v)=>{
       const r=u*2-1,l=v*2-1
       const X=.429*r+shear*l+.004*cos(9*v+phase)+.004*r**8*sin(67*v+phase)
       const Y=.298+.411*row+.177*l-.36*shear*r+.002*sin(15*u+phase)+.003*l**8*sin(57*u)
       const lift=.0016*sin(7*r+phase)*cos(l*7)+.0015*sin(24*u-v)+.026*(u*v)**9
       return point(X,Y,.024+lift)
     }
     if(!fine){b.cloth(1,1,paperPoint,paper);continue}
     sheets.cloth(29,19,(u,v)=>{
       uv.push(.015+.967*u,.014+.97*v)
       return paperPoint(u,v)
     },row?paper:0xf4dfb2,(u,v)=>.96+.031*sin(11*u+phase)*cos(13*v)+rand(-.028,.036))
   }
 }

 // 晾干后留有短纤维、湿度深浅和浅浅的帘纹。只给近处的纸调制一张小纹理。
 function paperSurface(){
   const w=384,h=256,data=new Uint8Array(w*h*4)
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const k=4*(y*w+x)
     data[k]=220+rand(-17,18)+5*sin(x*.036+y*.14)*cos(y*.105)+(y%4===0?10:0)
   }
   for(let j=0;j<4600;j++){
     const x=rand(),y=rand(),a=rand(0,tau),l=rand(2,13),dye=rand()<.2?rand(132,194):rand(225,255)
     for(let i=0;i<l;i++){
       const u=(w+x*w+i*cos(a))%w|0,v=(h+y*h+i*sin(a)+sin(4*i/l))%h|0
       data[4*(v*w+u)]=dye
     }
   }
   for(let i=0;i<data.length;i+=4){
     data[i+1]=data[i];data[i+2]=data[i];data[i+3]=255
   }
   const map=new T.DataTexture(data,w,h)
   map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
   map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true
   return new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide})
 }

 function mortar(b,fine){
   const x=-2.6,z=-.15
   const wall=[[.341,-.026,.53],[.387,.029,.73],[.404,.112,.75],[.428,.226,.84],[.454,.341,.88],[.455,.424,.94],[.445,.496,1.12],
     [.42,.527,1.25],[.322,.519,1.13],[.292,.43,.77],[.222,.232,.61],[0,.202,.56]]
   b.cloth(fine?43:11,wall.length-1,(u,v,i,j)=>{
     const [r,y]=wall[j],a=u*tau,q=r*(1+.022*sin(5*a)+.016*cos(9*a)+.012*sin(13*a+j))
     return [x+q*cos(a),y+.01*cos(3*a)+.005*sin(7*a),z+q*.93*sin(a)]
   },stone,(u,v,i,j)=>wall[j][2]*rand(.69,1.27),true)
   const pulp=(u,v)=>{
     const r=v*.314,a=u*tau
     return [x+r*cos(a),.405+.02*sin(a*3)*v+.013*cos(31*v+sin(a*7))*v,z+r*.93*sin(a)]
   }
   b.cloth(fine?35:10,fine?10:2,pulp,straw,()=>rand(.77,1.13))
   // 杵头埋在湿浆里，长柄斜倚臼口。
   const profile=[[0,.028],[.036,.104],[.17,.093],[.24,.054],[.76,.037],[.961,.045],[1,.032],[1.01,0]]
   b.cloth(fine?14:7,profile.length-1,(u,v,i,j)=>{
     const [t,r]=profile[j],a=tau*u
     return [x-.058-.925*t+r*.752*cos(a),.31+1.056*t+r*.659*cos(a),z-.038-.065*t+r*sin(a)]
   },(u,v,i,j)=>j<2?nut:j===6?elm:oak,u=>1+.12*sin(13*tau*u),true)
   if(!fine)return
   for(let j=0;j<340;j++){
     const a=rand(0,tau),v=rand(.18,.87),u=rand()
     const strand=t=>{
       const p=pulp(u+.026*t,v+.047*cos(t*3+a))
       p[1]+=.008+.004*sin(a+6*t)
       return p
     }
     const p=strand(0),q=strand(1)
     b.plane(p,[p[0]+.004,p[1],p[2]],q,[q[0]-.002,q[1]+.002,q[2]],any([0xffebba,0xad8650,0xdab473]))
   }
 }
 function materials(b,fine){
   const bar=-1.976
   for(const x of [-4.21,-2.15]){
     b.branch([x,-.033,bar],[x,1.49,bar],.041,elm,.031,8)
     if(fine)cut(b,[x,1.49,bar],.031,'y')
   }
   b.branch([-4.31,1.373,bar],[-2.04,1.373,bar],.041,oak,.039,8)
   if(!fine){
     b.oval(-3.8,.104,-.29,.53,.117,.286,elm,7)
     b.oval(-3.57,.123,-.986,.594,.147,.155,flax,7)
     b.cloth(5,2,(u,v)=>[-4.17+.41*u,1.398-v*.72,bar+.076+.052*cos(14*u)],0x576c74)
     return
   }
   cut(b,[-4.31,1.373,bar],.041,'x')
   cut(b,[-2.04,1.373,bar],.039,'x')
   // 剥下的树皮向两边卷曲，断口露出浅色内层。横放一捆麻头。
   for(let i=0;i<20;i++){
     const x=-3.8,z=-.08-(i%4)*.139,y=.009+.036*Math.floor(i/4),len=rand(.69,1.02)
     const p=(u,v,k)=>[x+(u-.5)*len+.021*sin(8*v+i),y+.056*(2*v-1)**2+
       .011*sin(7*u+i)+.005*cos(22*u+v)+k,z+.138*(v-.5)+.019*sin(3*u+i)+.135*(u-.5)*sin(i)]
     b.cloth(10,4,(u,v)=>p(u,v,0),any([0x914d2a,0x673d24,0x975f34]),()=>rand(.65,1.16))
     b.cloth(10,4,(u,v)=>p(u,v,.019),any([0xc3965d,0xd0a265,0xe1b47d]),()=>rand(.8,1.14))
     for(const u of [0,1])b.cloth(4,1,(a,v)=>p(u,a,.019*v),reed)
     for(const v of [0,1])b.cloth(10,1,(u,t)=>p(u,v,.019*t),nut)
   }
   for(let i=0;i<125;i++){
     const a=rand(0,tau),r=.148*rand()**.5,l=rand(.83,1.25)
     b.cloth(1,9,(u,v)=>{
       const t=2*v-1,x=t*l/2,q=r*(.84+.49*t**4-.253*exp(-168*(abs(x)-.257)**2))
       return [-3.57+x,max(.001,.123+q*cos(a)+.016*t*t+.009*sin(17*v+a)),-.986+q*sin(a)+.018*u-.11*x]
     },any([0xaf834d,straw,flax,0xdfbf8a,0xb9935b]))
   }
   for(const sign of sides)for(let j=-1;j<=1;j++){
     const x=.257*sign+.016*j
     b.cloth(1,14,(u,v)=>[-3.57+x+.018*u,.126+.098*cos(tau*v),-.975+.099*sin(tau*v)-.11*x],oak)
   }
   // 两截磨损的布头和垂落有缺口的旧网，共用一根晾杆。
   for(const [x,w,h,col] of [[-3.95,.42,.736,0x576c74],[-3.528,.321,.513,0xc6a16d]]){
     b.cloth(32,20,(u,v,i,j)=>{
       const t=min(1,max(0,(j-5)/5)),drop=j<5?(j-5)/10:j>10?(j-10)/10:0
       const fold=.037*sin(16*u+v)+.022*sin(u*22+v*4)
       return [x+w*(u-.5)+.022*drop*sin(7*v),1.373+.046*sin(t*PI)-h*abs(drop)
           +.035*drop*drop*sin(15*u)+.022*rand()*drop**8,bar-.046*cos(t*PI)+.025*drop+fold*drop]
     },col,()=>rand(.81,1.11))
   }
   const net=(i,j)=>{
     const u=i/16,v=j/15
     return [-3.258+.99*u-.052*v*sin(5*u),1.425-.784*v-.11*sin(u*PI)*v,
       bar+.062+.056*sin(11*u+v)*v+.044*cos(v*6)]
   }
   for(let j=0;j<15;j++)for(let i=j%2;i<=16;i+=2)for(const s of sides){
     if(i+s<0||i+s>16||hypot(i-6,j-9)<1.9||i>10&&j>12)continue
     b.branch(net(i,j),net(i+s,j+1),.0052,0x947341,.0052,3)
   }
   for(let i=0;i<=16;i+=2)b.cord([net(i,0),[-3.258+.99*i/16,1.434,bar],[-3.258+.99*i/16,1.34,bar-.06]],.008,nut)
 }
 // 只从岸边伸进院内。柳枝向外探，右岸把眼前的空处留给旧柳。
 function bank(b,fine){
   const floor=(x,z)=>land.ground(root.position.x+x,root.position.z+z)-root.position.y
   const x=-5.89,z=-.77,y=floor(x,z),bark=0x65462e
   const trunk=[[x,y-.12,z],[x-.166,y+.92,z+.11],[x+.08,y+1.68,z+.03],[x-.05,y+2.7,z-.28]]
   b.cord(trunk,.197,bark,.067,fine?9:5)
   // 扭枝上长出一蓬蓬垂条，末梢轻弯，留出能透过天光的长缝。
   const sprays=[[-1.66,.87,.77,1.92],[1.17,1.15,-.59,1.61],[-.85,1.39,-1.37,2.18],
      [1.71,.96,.51,1.78],[-1.4,1.65,-.07,2.56],[.16,2.08,.84,2.3],[.62,2.13,-.85,2.03]]
   sprays.forEach(([dx,dy,dz,drop],i)=>{
     const p=trunk[i<3?2:3],q=[p[0]+dx,p[1]+dy,p[2]+dz]
     const mid=[p[0]+.46*dx,p[1]+.78*dy,p[2]+.52*dz+.19*sin(i)]
     b.cord([p,mid,q],.09,bark,.023,fine?5:3)
     const ink=[0x6d853a,0x809543,0x54743a,0x889f4d][i%4]
     const count=fine?9:3
     for(let k=0;k<count;k++){
       const a=i*5.7+k*2.4,l=.55+.37*sin(1.72*a),h=drop*(.74+.31*cos(3.32*a))
       const tip=t=>{
         const v=1-(1-t)**5
         return [q[0]+cos(a)*l*v-.18*t+.065*sin(11*t+a)*t,
           q[1]+.38*sin(PI*v)-h*t**1.52,q[2]+sin(a)*l*v+.081*t*sin(7*t+a)]
       }
       b.cloth(1,fine?8:3,(u,t)=>{
         const p=tip(t),w=(u-.5)*(fine?.039:.52)*(1-.84*t)
         p[0]+=w;p[2]+=.46*sin(a)*w
         return p
       },ink,(u,t)=>.83+.42*cos(a*3+t))
       if(!fine)continue
       for(let j=0;j<21;j++){
         const t=(j+rand(.23,.79))/22,p=tip(t),s=j%2?-1:1
         const w=rand(.033,.065)*(1-.56*t),lean=rand(.074,.21)*s
         const end=[p[0]+lean,p[1]-rand(.16,.33),p[2]+.16*sin(a+j)]
         const u=p[0]+lean*.68,v=p[1]-.107
         b.plane(p,[u-w,v,p[2]+w],end,[u+w,v,p[2]-w],ink,rand(.76,1.52))
       }
     }
   })
   if(!fine)return
   // 散生的苇叶沿浅滩分成几片，不把路口围起来。
   for(const [cx,cz,rx,rz,n] of [[-5.8,-.51,1.31,1.43,14],[-5.29,2.38,1.82,.72,8],
       [5.19,-.88,.73,2.1,12],[5.88,2.63,2.63,1.1,14]]){
     for(let j=0;j<n;j++){
       const a=rand(0,tau),r=rand()**.71,x=cx+rx*r*cos(a),z=cz+rz*r*sin(a)
       const y=floor(x,z),h=rand(.41,.91)*(1-.59*r)
       for(let k=0;k<5;k++){
         const f=k*2.4+a,d=h*rand(.36,1.08),w=rand(.029,.055),rise=h*rand(.64,1.22)
         b.cloth(1,2,(u,t)=>{
           const across=w*(u-.5)*(1-t*t),along=t*t*d
           return [x+cos(f)*along-sin(f)*across,y-.025+rise*t*(1.56-.87*t),
             z+sin(f)*along+cos(f)*across]
         },any([0x74814b,0x87964a,0x889f4d,0x9b8c4a]),(u,t)=>.42+.81*t)
       }
       if(j%4===1){
         const stalk=[x+.12*h,y+h,z]
         b.branch([x,y-.018,z],stalk,.009,0x848345,.006,3)
         b.branch(stalk,[stalk[0]+.089,y+h+.16,z],.024,0xd6be7c,.003,4)
       }
     }
   }
 }
 function make(parent,fine){
   const b=batch(),sheets=fine&&batch(),uv=[]
   shed(b,fine)
   rack(b,sheets,uv,2.437,-1.57,1.069,1.604,-.164,.218)
   rack(b,sheets,uv,3.662,-1.312,1.11,1.51,-.342,.262)
   mortar(b,fine)
   materials(b,fine)
   if(fine){
     const m=sheets.finish('竹帘留下的浅纹',parent,paperSurface())
     m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     m.receiveShadow=true
   }
   bank(b,fine)
   b.finish('草檐、石臼和晒纸板',parent)
 }
 make(far,false)
 near.visible=false
 return {update(t,dt,local,camera,hush,ride,view){
   const detail=local&&view.span<64&&hypot(view.x-root.position.x,view.z-root.position.z)<42
   if(detail&&!near.children.length)make(near,true)
   near.visible=detail;far.visible=!detail
 }}
}
