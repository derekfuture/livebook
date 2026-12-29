// 两幅单面陶塑习作。据书中正面可见的轮廓、衣褶和毯纹作高浮雕。
// 同案对照，各自取景，不能用来量原物或补推背面的人与乐器。
window.ShanGlazeStudies=function(T,root){
 'use strict'
 const {batch,group,light}=ShanBrush(T,root,3171)
 const {cos,sin,PI}=Math
 const ochre=0xcc8642,sand=0xe8b56b,umber=0x85411e,honey=0xeaa650,deep=0x523027,
   cream=0xe4b981,green=0x197454,spruce=0x124c43,cobalt=0x21536a
 const blocks=[],frames=[]
 function finish(work,mesh,field=false){
   const mat=light.clone()
   if(field)mat.defines={DRAPE:1,...(work.id==='stripeCamel'?{STRIPED:1}:{})}
   mat.customProgramCacheKey=()=>field?'glazeDrape':'glazeClay'
   mat.onBeforeCompile=shader=>{
     shader.uniforms.bodyOnly=work.amount
     const vars='varying vec2 motif; varying vec3 biscuitPoint, biscuitNormal, biscuitEye;\n'
     shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       motif=uv;
       biscuitPoint=position;
       biscuitNormal=normalMatrix*normal;
       biscuitEye=-(modelViewMatrix*vec4(position,1.)).xyz;
     `)
     shader.fragmentShader=vars+`
       uniform float bodyOnly;
       float salt(vec2 p){
         vec3 t=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
         t+=dot(t,t.yzx+33.33);
         return fract((t.x+t.y)*t.z);
       }
       float wash(vec2 p){
         vec2 f=fract(p),k=f*f*(3.-2.*f),j=floor(p);
         return mix(mix(salt(j),salt(j+vec2(1,0)),k.x),
           mix(salt(j+vec2(0,1)),salt(j+1.),k.x),k.y);
       }
     `+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 P=biscuitPoint;
       vec3 N=biscuitNormal*inversesqrt(max(.00001,dot(biscuitNormal,biscuitNormal)));
       vec3 V=normalize(biscuitEye);
       if(dot(N,V)<0.)N=-N;
       vec2 facet=P.xy+.31*P.z;
       float cloudy=wash(facet*vec2(.083,.036));
       float grit=wash(facet*.63);
       float grain=wash(facet*.27);
       vec3 glaze=outgoingLight;
       #ifdef DRAPE
         vec2 uv=motif+(vec2(grit,grain)-.5)*.007;
         float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
         vec3 milk=vec3(.94,.666,.348);
         vec3 jade=vec3(.031,.231,.132),blue=vec3(.031,.147,.215);
         vec3 gold=vec3(.804,.329,.084),rust=vec3(.223,.061,.008);
         #ifdef STRIPED
           float x=uv.x*12.+.14*sin(uv.y*6.)+.08*sin(8.*uv.y+uv.x*12.);
           float index=mod(floor(x),6.);
           vec3 band=index<1.?jade:index<2.?rust:index<3.?blue:index<4.?gold:index<5.?jade:rust;
           glaze=mix(band,milk,smoothstep(.31,.47,abs(fract(x)-.5)));
           if(edge<.053)glaze=mix(jade,gold,.21+.18*sin(200.*(uv.y-uv.x)));
         #else
           vec2 tile=mat2(4.47,4.47,3.55,-3.55)*uv+vec2(.19,.04);
           vec2 cell=floor(tile+.5);
           vec2 delta=abs(tile-cell);
           float distance=max(delta.x,delta.y);
           float index=mod(cell.x*3.+cell.y,4.);
           vec3 enamel=index<1.?jade:index<2.?blue:index<3.?gold:milk;
           glaze=mix(rust,enamel,smoothstep(.05,.13,distance));
           glaze=mix(glaze,milk,smoothstep(.32,.47,distance));
           if(edge<.071)glaze=mix(rust,gold,.33+.29*sin(240.*(uv.y+uv.x)));
         #endif
       #endif
       float brine=clamp((cloudy-.68)*1.82+(grain-.48)*.38,.0,.61);
       glaze=mix(glaze,glaze*vec3(.82,.65,.48),brine);
       glaze*=.53+cloudy*.4+grain*.35+grit*.14;
       glaze=mix(glaze,glaze*vec3(.36,.22,.13),smoothstep(.56,.99,.46*cloudy+.54*grit)*.85);
       float bare=max(bodyOnly,1.-smoothstep(-26.,-19.,P.z));
       vec3 clay=vec3(.626,.366,.223)*(.85+.21*grain+.066*grit);
       vec3 key=normalize(vec3(-.48,.72,.64));
       float lit=.31+.75*max(0.,dot(N,key))+.063*N.y;
       vec3 refl=reflect(-V,N);
       float rim=pow(max(0.,1.-abs(dot(V,N))),3.);
       float gleam=max(0.,dot(refl,normalize(vec3(-.4,.62,.68))));
       float shine=.54*pow(gleam,67.)+.19*pow(gleam,10.);
       float canopy=.158*smoothstep(.37,.98,refl.y)*(.5+grit);
       vec3 sky=vec3(.66,.86,.88)*(.16*rim+canopy)+vec3(1.,.95,.75)*shine;
       outgoingLight=mix(glaze,clay,bare)*lit+sky*(1.-bare)+clay*rim*.09;
       #include <opaque_fragment>
     `)
   }
   const obj=mesh.finish(work.name,work.root,mat)
   obj.userData.place=work.id
   blocks.push(obj)
   return obj
 }
 function model(pattern){
   const stripe=pattern==='stripeCamel',height=stripe?252:308
   const s=(stripe?.582:.562)/height
   const center=stripe?103:112,x=stripe?-.405:.405
   const frame=group(root,stripe?'竖纹毯习作':'菱格毯习作',x,.795,0)
   frame.rotation.y=stripe?.071:-.091
   const pad=batch()
   pad.box(0,.009,0,.476,.018,.266,0x45251e)
   pad.box(0,.019,0,.463,.005,.25,0xa77847)
   pad.box(0,.026,0,.46,.012,.25,0x533326)
   pad.finish('承板',frame)
   const piece=group(frame,'驼与伎乐',-s*center,.032+height*s,0)
   piece.scale.set(s,-s,s)
   const work={name:frame.name,id:pattern,root:piece,amount:{value:0},bare:false}
   frames.push(work)
   const b=batch()
   // Separate the distant pair of legs, then sweep the weight into the nearer knees.
   function leg(x,y,end,knee,dx,z,r,shade){
     const j=(end+y)*.5,c=x+dx
     b.rings([[x,y,z,r*1.53],[x,j-11,z,r*.81],[knee,j-4,z,r*.78],
       [knee,j,z,r],[knee,j+4,z,r*.84],[c,end-17,z,r*.57],[c,end-10,z,r*.51],
       [c-1,end-6,z,r*.62],[c-5,end-4,z,r*.91],[c-6,end-1,z,r*1.06],[c-6,end,z,0]],shade,12)
   }
   const plinth=stripe?244:297
   if(stripe){
     leg(83,158,plinth,88,14,-8,7.1,0xa0734c)
     leg(158,145,plinth,164,-6,-9,6.75,0xa26d44)
     leg(73,149,plinth,72,1,7,7.3,0xb6865e)
     leg(145,145,plinth,146,-6,9,7.7,0xb78c69)
     b.oval(108,135,0,62,31,23,0xc69764,24)
     b.oval(147,144,0,24,27,18,0xb57b4a,18,-.31)
     b.cord([[163,125,-1],[170,136,-1],[173,152,-1],[171,177,-1]],2.3,umber,.7)
   }else{
     leg(84,190,plinth,83,-6,-9,8.3,0xbf733b)
     leg(202,171,plinth,206,3,-10,9.7,0xc8873f)
     leg(91,182,plinth,90,1,8,10.1,honey)
     leg(186,172,plinth,189,-2,8,12,sand)
     b.oval(131,162,0,85,45,30,ochre,24)
     b.oval(191,167,1,25,39,18,sand,18,-.09)
     b.cord([[205,130,-1],[217,148,0],[217,165,1],[210,195,1]],2.1,honey,.75)
   }
   const low=stripe?54:61,high=stripe?169:207
   b.box((low+high)/2,plinth+(height-plinth)/2,0,high-low,height-plinth,49,stripe?0xa98a62:0xd9a05a)
   b.box((low+high)/2,plinth+.9,0,high-low+2.1,3.4,50.5,stripe?0xd3b894:0xfacf87)
   const neck=stripe?[[50,58,0,14,10],[44,72,0,15,11],[38,85,0,15,13],[35,98,0,14,13],
     [36,112,0,16,14],[44,126,0,21,16],[55,138,0,24,18],[62,150,0,20,17],[65,161,0,11,11]]:
     [[46,69,0,16,12],[37,87,0,19,15],[28,111,0,17,15],[23,136,0,17,15],
     [28,151,0,22,18],[37,165,0,25,21],[49,180,0,31,22],[62,191,0,27,19],[76,200,0,14,11]]
   b.rings(neck,stripe?0xc99a65:sand,18)
   for(let i=-4;i<=4;i++){
     const edge=neck.map(([x,y,z,r,d],j)=>[x-r*.89+.35*cos(i+j),y,i*1.46+.6,1.7+.59*sin(j*2+i),2.6])
     edge.push([stripe?55:68,stripe?184:224,1+i*.12,.1,.1])
     b.rings(edge,i%3?umber:ochre,6)
   }
   const head=(x,y,k)=>{
     b.oval(x,y,0,18*k,13*k,11*k,sand,16,.8)
     b.oval(x-10*k,y-7*k,0,13*k,6.88*k,8*k,honey,14,.61)
     b.oval(x-13*k,y-1*k,1,9*k,3*k,6*k,ochre,12,.66)
     b.oval(x+9*k,y-6*k,8*k,5*k,2.5*k,2*k,umber,10,-.44)
     b.oval(x+7*k,y-5*k,-7*k,4*k,1.8*k,1.6*k,umber,8,-.6)
     b.oval(x-15*k,y-9*k,6*k,1.7*k,.85*k,1.2*k,umber,8,-.18)
     b.oval(x-2*k,y-4*k,10.4*k,3*k,2*k,1.15*k,cream,10,.38)
     b.oval(x-2*k,y-4*k,11*k,1.56*k,1.31*k,.94*k,deep,10)
     for(let i=-3;i<=3;i++){
       const u=x+10*k+i*.89
       b.rings([[u,y+7*k,3+i*.96,2.05],[u-1,y+17*k,3+i*1.1,2.12],[u-4,y+30*k,4+i*.68,1.83],
               [u-7,y+(36+i*.81)*k,4+i*.34,.21]],i%2?honey:umber,6)
     }
   }
   if(stripe)head(48,53,1)
   else head(42,65,1.21)
   // Select just the people visible from this side; the partly hidden
   // players behind them are deliberately left in silhouette.
   const line=(a,d,r,c)=>b.branch(a,d,r,c,r*.88,8)
   function musician(x,y,z,k,robe,style,turn,hat){
     const p=(a,h,d)=>[x+k*turn*a,y+k*h,z+k*d]
     const dot=(a,h,d,r,t,w,c,tilt=0)=>b.oval(...p(a,h,d),r*k,t*k,w*k,c,10,turn*tilt)
     const rod=(a,d,r,c)=>line(p(...a),p(...d),r*k,c)
     b.rings([[0,5,4],[0,8,9],[0,13,10],[-1,22,8],[0,28,10],[0,32,13],[0,35,11]]
       .map(([a,h,r])=>[...p(a,h,0),r*k,.72*r*k]),robe,12)
     dot(0,0,0,6.3,7.7,6,cream)
     const side=style==='stand'&&stripe
     if(side){
       dot(-4,3,2,3.1,4.3,4,cream)
       dot(-5,6,2.8,2.6,5.1,3.3,umber,.41)
     }
     dot(0,-4.8,-1.5,6,3.85,5.9,hat)
     dot(-2,-9.15,-1,3.1,3.1,3,hat)
     dot(side?-5.7:0,1.5,side?2:5.3,1.55,1.64,1.4,sand)
     rod([-6,6,4],[3,14,7.4],.74,ochre)
     rod([6,6,4],[-7,17,6.2],.77,cream)
     dot(0,23,0,8.81,1.05,6.52,spruce)
     dot(0,4.4,4.83,1.93,.35,.44,umber)
     for(const s of [-1,1]){
       if(!side||s<0)dot(s*2.67,-.12,5.36,1.2,.42,.41,umber,s*.27)
       rod([s*1,-2.3,5.7],[s*4.7,-2.06,3.7],.44,umber)
       rod([s*8,12,0],[s*11,21,2],4.1,robe)
       if(style==='stand'){
         rod([s*11,21,2],[-4,19+s*4,9],3.3,robe)
         dot(-4,19+s*4,9,2,2.7,1.8,cream)
       }else{
         dot(s*7,33,4,9,4.5,5.5,robe,-.27*s)
         if(stripe&&z>0&&s===(style==='pipe'?-1:1)){
           // A leg hanging over the front edge of the blanket.
           const foot=style==='pipe'?green:cobalt
           rod([s*7,32,4],[s*8,35,19.6],4,foot)
           rod([s*8,35,19.6],[s*8,48,21],3.56,foot)
           rod([s*8,48,21],[s*7,53,21],2.45,umber)
           dot(s*7,53,22,2.2,2.3,4.1,deep)
         }
         const h=style==='pipe'?8:style==='lute'?16+6*s:19
         rod([s*11,21,2],[s*4,h,11],3.1,robe)
         dot(s*4,h,11,2.13,2.43,2.14,cream)
         dot(s*6,h+1,10,1.24,3.1,2.58,ochre,s*.24)
       }
     }
     if(style==='stand'){
       b.rings([[...p(0,24,0),9*k,6*k],[...p(1,34,0),10*k,7*k],[...p(-1,43,0),11*k,7*k],[...p(-2,stripe?55:49,0),13*k,8*k]],robe,14)
     }else if(style==='lute'){
       dot(4,23,11,6.17,8.32,2.94,cream,-.77)
       rod([-6,8,11],[3,22,12],1.7,ochre)
       rod([-7,6,12],[-9,3,12],1.72,umber)
       dot(4,23,14,1.7,1.32,.52,honey)
     }else if(style==='pipe')rod([-12,7,10],[12,9,11],.99,honey)
     else rod([-7,19,11],[8,19,11],1.3,sand)
   }
   if(stripe){
     b.oval(110,106,0,55,11,24,ochre,20,.021)
     b.oval(111,99,0,50,9.7,22,spruce,20)
     musician(109,18,-5,1.44,green,'stand',1,0x92623f)
     musician(137,55,-3,.99,umber,'pipe',-1,sand)
     musician(86,56,9,1.31,cobalt,'lute',1,0x714534)
     musician(128,62,13,1.18,green,'pipe',-1,0x69432d)
   }else{
     b.oval(134,104,1,68,18,27,honey,22,-.04)
     b.oval(138,98,0,62,11,26,0xa96127,22,-.043)
     musician(129,18,-3,1.59,ochre,'stand',1,umber)
     musician(94,49,-1,1.19,honey,'lute',1,umber)
     musician(176,43,-2,1.21,sand,'none',-1,umber)
     musician(111,56,15,1.16,green,'none',1,umber)
     musician(151,53,18,1.23,0xb47839,'pipe',-1,umber)
   }
   const w=stripe?64:110,h=stripe?75:83,centerX=stripe?99:139
   // The folds carry through to the glaze. The selvedge is rolled
   // twice at the ends; shallow ridges separate threads in the fringe.
   function drape(u,v){
     const a=u-.5,curve=1-4*a*a
     const ripple=sin(15*u+v*.8)+.54*sin(33*u-.68*v)+.24*cos(45*u)
     const x=centerX+(stripe?7*(1-v):0)+w*a*(.89+.133*v)+ripple*.44
     const y=(stripe?102:99)+h*v+(stripe?3:-5)*a+curve*(stripe?1:2)+.82*ripple
     const z=(stripe?20:25)+curve*(stripe?8:12)+2.1*ripple+1.7*sin(PI*v)
     return [x,y,z]
   }
   // Carry the two sides up and over the seat. The underside is clay,
   // not a second invented pattern on the reverse of the object.
   b.cloth(44,8,(u,v)=>{
     const [x,y,z]=drape(u,0)
     return [x,y-5*sin(v*PI/2),z*(1-v)]
   },stripe?green:ochre)
   b.cloth(44,20,(u,v)=>{
     const [x,y,z]=drape(u,v)
     return [x,y,z-1.6]
   },umber,1,true)
   b.cloth(44,1,(u,v)=>{
     const [x,y,z]=drape(u,1)
     return [x,y,z-1.6*v]
   },umber)
   for(const s of [0,1]){
     b.cord(Array.from({length:21},(_,i)=>drape(s,i/20)),2.63, stripe?green:umber,1.82,7)
     for(let i=0;i<33;i++){
       const [x,y,z]=drape(s,i/32)
       line([x-2,y-1,z+1],[x+2,y+1,z+1],.64,i%2?ochre:cream)
     }
   }
   for(let i=0;i<=56;i++){
     const u=i/56,[x,y,z]=drape(u,1)
     line([x,y-1,z],[x+1.1*sin(i),y+4.1+1.46*sin(i*31),z-.82],.78,i%2?ochre:sand)
   }
   const warp=batch(),n=48,m=22,uv=[]
   warp.cloth(n,m,(u,v)=>{uv.push(u,v);return drape(u,v)},cream)
   finish(work,b)
   finish(work,warp,true).geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 }
 model('stripeCamel');model('lozengeCamel')
 const ray=new T.Raycaster()
 const find=id=>frames.find(f=>f.id===id)
 return {
   bare:id=>!!find(id)?.bare,
   toggle(id){
     const piece=find(id)
     if(piece)piece.bare=!piece.bare
   },
   hit(camera,u,v){
     root.updateWorldMatrix(true,true)
     ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
     return ray.intersectObjects(blocks,false)[0]?.object.userData.place
   },
   update(dt,hush){
     for(const f of frames){
       const d=Number(f.bare)-f.amount.value
       if(Math.abs(d)>.0001)f.amount.value+=d*(hush||Math.abs(d)<.004?1:1-Math.exp(-Math.min(dt,.1)*9))
     }
   }
 }
}
// A study table in the gap between the eaves and the existing lane.
// No patch of terrain is laid on top of the lane.
window.ShanGlazeYard=function(T,root){
 'use strict'
 const display=new T.Group()
 display.name='渭城东邻的陶案';display.visible=false
 root.add(display)
 let studies
 function update(t,dt,local,camera,hush,ride,view){
   const gap=Math.hypot(view.x-root.position.x,view.z-root.position.z)
   display.visible=local&&view.span<36&&gap<Math.min(28,7+view.span)
   if(!display.visible)return
   if(!studies){
     ShanGlazeBench(T,display)
     studies=ShanGlazeStudies(T,display)
   }
   studies.update(dt,hush)
 }
 return {update,blocks:[[-1.19,1.19,-.43,.43]],
   pick:(...args)=>display.visible?studies?.hit(...args):null,
   toggle:id=>studies?.toggle(id),bare:id=>!!studies?.bare(id)}
}
