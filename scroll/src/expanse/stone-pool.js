// 《小石潭记》依文拟景。潭心为原点，东侧竹径下行，西南水道藏在交错的岸口。
window.ShanStonePool=function(T,root,land){
 'use strict'
 const {abs,hypot,min,max,cos,sin,PI}=Math,tau=2*PI
 const {batch,rand,mix,any}=ShanBrush(T,root,807)
 const shelf=batch(),trees=batch(),time={value:0},soil=[]
 function ease(a,b,x){
   const k=min(1,max(0,(x-a)/(b-a)))
   return k*k*(3-2*k)
 }
 // One exposed stratum runs under the pool and up into the shore.
 // The innermost ellipse doubles as the projection plane for the moving shadows.
 function bed(x,z){
   const r=hypot(x/3.62,z/2.8),d=hypot(x,z)
   const base=-.635+.038*sin(.73*x+.51*z)+.023*cos(1.27*z-.33*x)
   if(r<=1)return base
   const side=(x+z)*.7071,s=(z-x)*.7071
   const grain=sin(2.15*x+z)*cos(2.6*z-.53*x)+.33*sin(x*4-z*3.3)
   const spur=.16*sin(1.52*x-.44*z)+.24*sin(1.08*z+.63*x)+.042*grain
   const trace=z-.31*sin(1.6*x)+.97*ease(3.5,0,abs(x-7.4))
   const track=ease(3.4,5.2,x)*ease(1.58,.37,abs(trace))
   const bank=.41+.095*(d-4)+spur+.14*grain+.77*ease(3,9,-z)+1.37*ease(4,9,-x)*ease(1,4,abs(side))
   let h=mix(base,mix(bank,.3+.29*(x-4.5),track),ease(1,1.32,r+spur*.32*ease(1,1.19,r)))
   // The submerged spine of this fold is part of the same triangulation,
   // not a boulder sitting on top. Follow the veins up past the water line.
   if(x<0&&z<0){
     const lateral=.63*x-.78*z+.36
     const rib=abs(lateral+.12*sin(3*x+z))
     const fold=ease(1,1.29+.12*rib,r)
     const crest=1.04+.22*cos(4*lateral)+.085*grain+.052*sin(9*lateral)
     const stone=base+fold*crest-.26*ease(1.33,1.55,r)
     h=mix(h,stone,ease(1.68,.83,rib)*ease(1.71,1.37,r))
   }
   if(s>2.8){
     const bend=.74*sin(1.73*s-.7)+.24*sin(3.22*s)+ease(6,10,s)*1.3
     const width=.78+.23*sin(3.2*s+.7)+ease(5,3,s)*.54
     const creek=-.38+.08*grain+1.49*ease(width*.42,width+.86,abs(side-bend))+.96*ease(10,11.3,s)
     h=min(h,mix(base,creek,ease(2.8,3.95,s)))
   }
   // The bend in the path conceals the pool from the eastern approach.
   if(x>5.8&&abs(z)<4.4){
     const lip=ease(1,0,hypot((x-7.29)/1.49,(z-1.74)/2.6))
     h+=lip*(1.03+.18*grain)
   }
   if(d<7.5)return h
   const edge=land.ground(root.position.x+x,root.position.z+z)-root.position.y
   return mix(max(edge+.06,h),edge-.48,ease(8.4+spur,15.7+spur,d))
 }
 const coord=i=>{
   const j=abs(i-80)
   return (i<80?-1:1)*(j<=50?j*.124:6.2+(j-50)*.35)
 }
 let color
 shelf.cloth(160,160,(u,v,i,j)=>{
   const x=coord(i),z=coord(j),y=bed(x,z),track=x>4.5&&abs(z-.31*sin(1.6*x)+.97*ease(3.5,0,abs(x-7.4)))<.73
   const lip=x<0&&z<0&&abs(.63*x-.78*z+.36)<1.46&&hypot(x/3.62,z/2.8)<1.47
   color=y<-.13||lip?0xb8cab2:y<.19?0x8f9481:track?0xb5a586:0x718052
   return [x,y,z]
 },()=>color,1,true)

 // Angular caps and ledges, sharing the bed's veins and wet line.
 function rock(x,z,y,w,d,h,angle){
   const c=cos(angle),s=sin(angle),n=9
   const profile=Array.from({length:n},()=>rand(.74,1.17))
   const bands=[[-.85,.84],[.13,1],[.25,.95],[.76,.83],[.8,.75],[.93,.78],[1,.4],[1,0]]
   shelf.cloth(n,bands.length-1,(u,v,i,j)=>{
     const [a,r]=bands[j],radius=profile[i%n]*r
     const p=w*(radius*cos(u*tau)+.15*a),q=d*radius*sin(u*tau)
     return [x+c*p-s*q,y+h*(a+.06*radius*sin(3*u*tau))-.087*p+.028*q,z+c*q+s*p]
   },(u,v,i,j)=>j<3?0x5d6861:j<6?0x889080:0x9aa272,
   (u,v,i,j)=>.8+.21*profile[i%n]-.19*(j===2||j===4))
 }
 ;[[-4.12,-3.11,-.52,.98,.64,1.49,.57],[-2.83,-3.49,-.52,.59,.57,.91,.31],
   [-4.32,-.98,-.47,.82,1.18,.91,-.93],[-1.03,-3.49,-.44,1.42,.58,.74,.07],
   [.84,-3.63,-.33,.68,.47,1.38,-.35],[1.06,-3.14,-.45,.76,.39,.94,-.25],
   [2.77,2.42,-.28,1.19,.8,.78,-.64],[4.22,-1.61,-.15,.86,.49,.78,-.76],
   [-4.25,2.15,-.33,1.03,.56,.91,.18],[-2.01,3.75,-.38,.92,.59,.79,.13],
   [-5.43,4.03,-.43,1.13,.47,1.16,.33],[-4.21,6.14,-.42,.66,.64,1.19,1.1]
 ].forEach(a=>rock(...a))
 for(let i=0;i<89;i++){
   const a=rand(0,tau),r=rand(1.29,2.64),x=3.62*r*cos(a),z=2.8*r*sin(a)
   if(x>3&&abs(z)<1.29||abs(x+z)<1.8&&x<0||x<0&&z<0&&r<1.6)continue
   const w=rand(.13,.69)
   rock(x,z,bed(x,z)-.39*w,w,.69*w,rand(.48,1.38)*w,rand(-1.05,1.05))
 }
 // A moving penumbra and broken light on the rock itself. No extra render target.
 const noise=`
   uniform float hour;
   varying vec3 bankPoint;
   float seedGrain(vec2 a){
     vec3 q=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
     q+=dot(q,q.yzx+33.33);
     return fract((q.x+q.y)*q.z);
   }
   float veil(vec2 p){
     vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(seedGrain(a),seedGrain(a+vec2(1.,0.)),f.x),
       mix(seedGrain(a+vec2(0.,1.)),seedGrain(a+1.),f.x),f.y);
   }`
 const stone=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 stone.onBeforeCompile=shader=>{
   shader.uniforms.hour=time
   shader.vertexShader='varying vec3 bankPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbankPoint=position;')
   shader.fragmentShader=noise+'\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p=bankPoint.xz+bankPoint.y*vec2(.46,-.72);
     float w=veil(p*2.8)+.4*veil(p*11.);
     float sun=smoothstep(.34,.75,veil(p*.64+w*.28+sin(hour*.58+p*.95)*.05)+.33*w-.09);
     float slant=length((p-vec2(.22,-.22))*vec2(.77,1.)+p.yx*.22);
     float light=(1.-smoothstep(.7,3.43,slant+w*.48))*(.58+sun*.62);
     float waterZone=1.-smoothstep(4.6,5.4,length(p));
     if(p.y>1.4&&p.x< -1.2)waterZone=max(waterZone,1.-smoothstep(9.4,10.69,length(p)));
     float wet=waterZone*(1.-smoothstep(-.032,.012,bankPoint.y));
     float fold=1.-smoothstep(.64,1.72,abs(.63*bankPoint.x-.78*bankPoint.z+.36));
     fold*=smoothstep(-1.1,2.3,-bankPoint.x)*smoothstep(-.2,1.24,-bankPoint.z);
     light+=.56*fold*(1.-smoothstep(3.,4.8,length(bankPoint.xz)));
     float joint=.63*p.x-.78*p.y+.05*veil(p*3.6)+.13*w;
     float dip=abs(fract(joint*1.99)-.52);
     diffuseColor.rgb*=1.-fold*.25*(1.-smoothstep(.0,.09,dip));
     float seam=abs(veil(vec2(p.x*.75+p.y*1.9,p.y*.25)+.19*w)-.38);
     vec3 b=diffuseColor.rgb*(.60+w*.37+.26*veil(p*94.)-.29*(1.-smoothstep(.0,.036,seam)));
     float wind=veil(vec2(p.x,p.y)*vec2(3.,1.)+hour*.044)*.16;
     float stipple=veil(vec2(p.x*.77+bankPoint.y*4.,p.y*1.7)*7.8+.49*w);
     float leaves=veil(p*3.7+sin(hour*.69)*.07)+stipple*.19+wind;
     float glaze=smoothstep(.4,.79,leaves);
     b*=mix(vec3(.69,.76,.78),vec3(1.13,1.08,.97),glaze);
     if(bankPoint.y>.02){
       float moss=smoothstep(.59,.82,stipple+.27*veil(p*7.6));
       b*=mix(vec3(.84,.91,.92),vec3(.81,1.11,.59),moss);
     }
     vec3 floorInk=b*mix(vec3(.086,.37,.35),vec3(.96,1.13,.94),light);
     if(wet>0.){
       float wave=veil(p*4.1+vec2(.08,.05)*hour+.41*veil(3.5*p-hour*.17));
       float caustic=1.-smoothstep(.0,.084,abs(wave-.52));
       floorInk+=light*vec3(.13,.14,.09)*caustic;
     }
     vec3 dry=b*mix(vec3(.19,.37,.42),vec3(1.16,1.03,.81),sun);
     dry=mix(dry,diffuseColor.rgb*(.82+.23*w+.16*stipple),smoothstep(7.9,11.25,length(bankPoint.xz)));
     diffuseColor.rgb=mix(dry,floorInk,wet);
   `)
 }
 const ledge=shelf.finish('全石为底 · 错岸',root,stone)
 // Meet the paper tint from the existing valley triangle at the outer rim.
 const {position,color:tones}=ledge.geometry.attributes
 for(let i=0;i<161*161;i++){
   const x=position.getX(i),z=position.getZ(i),d=hypot(x,z)
   if(d<=8)continue
   land.ground(root.position.x+x,root.position.z+z,soil)
   const k=ease(8,11.1,d)
   tones.setXYZ(i,mix(tones.getX(i),soil[0],k),mix(tones.getY(i),soil[1],k),mix(tones.getZ(i),soil[2],k))
 }
 const surface=new T.Mesh(new T.PlaneGeometry(17,17).rotateX(-PI/2),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{hour:time},
   vertexShader:`varying vec3 bankPoint;
   void main(){bankPoint=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:noise+`
   void main(){
     vec2 p=bankPoint.xz+vec2(-2.2,2.2);
     float r=length(p*vec2(.27,.33));
     if(length(p)>4.95&&(p.y<1.35||p.x< -8.7||p.x> -1.2||length(p)>10.66))discard;
     vec2 q=vec2(p.x-.23*p.y,p.y)+.068*veil(p*2.4+hour*.19);
     float ripple=veil(q*vec2(4.5,23.)-hour*.18+.35*veil(p*6.+hour*.12));
     float cloud=veil(q*vec2(1.7,.72)+.32*ripple);
     float flash=smoothstep(.83,.98,ripple+.16*(cloud-.55));
     vec3 tint=mix(vec3(.03,.17,.17),vec3(.54,.81,.74),smoothstep(.27,.88,cloud));
     gl_FragColor=vec4(mix(tint,vec3(.95,1.,.88),flash),.054+.17*smoothstep(.46,1.18,r)+.19*flash);
     #include <colorspace_fragment>
   }`
 }))
 surface.position.set(-2.2,0,2.2)
 surface.renderOrder=4
 surface.name='水镜'
 root.add(surface)
 // Overhanging trees. The breaks in the canopy face the pool and the brook.
 const thicket=[]
 function crown(x,y,z,w){
   const green=any([0x447849,0x507c51,0x638c4c,0x7c9952,0x316749])
   thicket.push({x,y,z,w,green})
 }
 // Draw into one small leaf atlas on first approach. The crowns have
 // depth in all directions, including from the ridge above the path.
 function foliage(){
   const ink=document.createElement('canvas')
   ink.width=ink.height=256
   const pen=ink.getContext('2d')
   for(let j=0;j<16;j++){
     const a=j*2.4,l=rand(49,112)
     pen.strokeStyle='#747966';pen.lineWidth=1.7
     pen.beginPath();pen.moveTo(128,128);pen.lineTo(128+l*cos(a),128+l*sin(a));pen.stroke()
     for(let i=0;i<50;i++){
       const b=a+rand(-.54,.54),r=rand(.16,1.01)*l,u=rand(3,10),v=rand(.68,1)
       pen.fillStyle='rgb('+Math.floor(v*232)+','+Math.floor(v*242)+','+Math.floor(v*210)+')'
       pen.beginPath();pen.ellipse(128+r*cos(b),128+.93*r*sin(b),u,u*rand(.37,.73),b+rand(-1.32,1.32),0,tau);pen.fill()
     }
   }
   const atlas=new T.CanvasTexture(ink)
   atlas.colorSpace=T.SRGBColorSpace
   const uv=[],leaf=batch()
   for(const {x,y,z,w,green} of thicket){
     for(let j=0;j<14;j++){
       const a=j*2.4,r=rand(.26,.83)*w,tilt=rand(-1.15,1.15),width=rand(.93,1.51)*w
       const dx=x+r*cos(a),dz=z+r*sin(a),h=rand(-.24,.31)*w
       leaf.cloth(1,1,(u,v)=>{
         uv.push(u,v)
         const p=width*(u-.5),q=width*(v-.5)*.82
         return [dx+p*sin(a)+q*cos(tilt)*cos(a),y+h+q*sin(tilt),dz-p*cos(a)+q*cos(tilt)*sin(a)]
       },green,.98+.71*h/w)
     }
   }
   const canopy=leaf.finish('竹外疏林',root,new T.MeshLambertMaterial({side:T.DoubleSide,map:atlas,alphaTest:.41,vertexColors:true}))
   canopy.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   canopy.castShadow=true
 }
 function oak(x,z,h){
   const y=bed(x,z),a=[x,y-.4,z],b=[x+.19,y+h*.29,z+.05],c=[x*.91,y+h*.68,z*.86]
   trees.branch(a,b,h*.047,0x494435,h*.034)
   for(let i=0;i<5;i++){
     const ang=i*2.41,dx=cos(ang),dz=sin(ang),l=h*.147
     const tip=[x+l*dx,bed(x+l*dx,z+l*dz)-.18,z+l*dz]
     trees.cord([[x+.032,y+.72,z],[x+l*.51*dx,y+.051,z+l*.51*dz],tip],h*.021,0x4b4636,.021)
   }
   trees.branch(b,c,h*.036,0x514935,h*.023)
   for(let i=0;i<5;i++){
     const v=i*2.39+x,w=rand(.18,.36)*h
     const p=i<2?b:c,q=[p[0]+w*.65*cos(v),p[1]+h*.18,p[2]+w*.65*sin(v)],e=[p[0]+w*cos(v),q[1]+.08*h,p[2]+w*sin(v)]
     trees.branch(p,q,h*.024,0x4b4636,h*.013)
     trees.branch(q,e,h*.014,0x534a38,h*.005)
     crown(...e,h*rand(.19,.28))
   }
 }
 ;[[-5.67,-3.01,5.73],[-8.49,1.81,7.85],[-8.1,7.19,5.25],[3.72,-6.95,6.12],
   [5.33,5.31,6.62],[-1.93,7.67,7.18],[-2.44,-8.75,7.46],[10.42,-3.12,6.8],[9.16,5.1,5.8]].forEach(p=>oak(...p))
 // Short fans on the damp ledges and fine shoots where the tree-line ends.
 function spray(x,y,z,a,l,c){
   const curl=rand(.3,1.03),w=l*rand(.043,.119)
   trees.cloth(2,3,(u,v)=>{
     const dr=l*v*(.24+.56*v),across=(u-.5)*2*sin(v*PI)*w
     return [x+cos(a)*dr-sin(a)*across,y+l*v*(1.3-curl*v)-abs(across)*.56,z+sin(a)*dr+cos(a)*across]
   },c,(u,v)=>.49+v*.82)
 }
 for(let i=0;i<118;i++){
   const a=rand(0,tau),r=rand(1.32,2.26),x=3.62*r*cos(a),z=2.8*r*sin(a)
   if(x>3.5&&abs(z)<1.14||abs(x+z)<1.05&&x<0)continue
   const y=bed(x,z)
   if(y<.05||x<0&&z<0&&r<1.59)continue
   for(let k=0;k<11;k++)spray(x,y-.048,z,k*2.4,rand(.17,.62),any([0x82a343,0x567c44,0x456c37,0x96aa48]))
 }
 for(const [x,z,l] of [[-4.08,-3.06,.96],[-4.22,-.95,.47],[.95,-3.55,1.12],[-2.03,3.7,.63],[2.84,2.36,.45]]){
   for(let k=0;k<12;k++)spray(x,l-.073,z,k*2.4,rand(.12,.35),any([0x9cac42,0x547836,0x769339]))
 }
 // Understory at the foot of the slope breaks up the high-water silhouette.
 for(let i=0;i<70;i++){
   const a=rand(0,tau),d=rand(8.4,12.7),x=d*cos(a),z=d*sin(a)
   if(x>0&&abs(z)<2.8||x<0&&z>0&&abs(x+z)<3.2)continue
   const h=bed(x,z),w=rand(.33,1.22)
   crown(x,h+.18*w,z,.89*w)
 }
 // Bamboo on the far bend prevents sight of the head of the brook.
 for(let j=0;j<9;j++){
   const x=-6.2+rand(-1.35,.87),z=8.73+rand(-.25,.43)
   crown(x,bed(x,z)+.27,z,rand(.66,1.32))
 }
 for(const [x,z,w] of [[7.14,.48,.93],[6.43,.25,1.12],[6.3,1.43,1.22],[7.86,1.03,.67],[6.8,-1.08,.86]]){
   const y=bed(x,z)
   crown(x,y+.35*w,z,w)
   for(let i=0;i<21;i++)spray(x,y-.08,z,i*2.4,rand(.46,.97),any([0xa6b84d,0x637635,0x689640]))
 }
 foliage()
 trees.finish('青树',root)
 const bamboo=ShanTarnBamboo(T,root,bed),swim=ShanTarnShoal(T,root,bed)
 return {
   floor(x,z){
     if(hypot(x,z)<13.5)return max(0,bed(x,z))
   },
   update(t,dt,near,camera,hush,ride,view){
     time.value=t
     bamboo(t,view.span)
     swim(view.poolTime??t,view.span)
   }
 }
}
