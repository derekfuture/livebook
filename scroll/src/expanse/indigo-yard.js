// 蓝印花布。南岸一处今天的小作坊，院落与器具尺度为拟景。
window.ShanIndigoYard=function(T,root,land){
 'use strict'
 const {group,batch,rand,any,mix,tween}=window.ShanBrush(T,root,8912)
 const {sin,cos,PI,abs,min,max,sqrt}=Math,tau=2*PI
 const yard=group(root,'蓝白雅韵',0,2.15,0),shell=batch(),work=batch(),fine=batch(),green=batch()
 const ink=0x344045,tile=0x526064,wall=0xf4efdf,wood=0x674335,dark=0x463431,oak=0xa67349
 const cotton=0xf2ebd6,blue=0x193762,bamboo=0xba9357,stone=0x99988b
 const blocks=[[-6.65,7.15,6.18,10.7],[1.56,4.44,-.63,.63]]
 const stop=(x,z,r)=>blocks.push([x-r,x+r,z-r,z+r])
 // The side walls follow the tile bed into the ridge. The little
 // gallery on the west end is open to the air on three sides.
 const ridge=8.44,eaves=3.08
 function roof(x,w,h,fall,depth){
   for(const s of [-1,1]){
     const p=(u,v,dy=0)=>[x+(u-.5)*w,h+fall*(1-v)**1.37+.12*v*v*(2*u-1)**6+dy,ridge+s*v*depth]
     shell.cloth(16,6,(u,v)=>p(u,v),tile,(u,v)=>.78+.22*v)
     shell.cloth(16,4,(u,v)=>p(u,v,-.114),dark)
     shell.cloth(16,1,(u,v)=>p(u,1,-v*.115),ink)
     for(const end of [0,1]){
       shell.cloth(1,6,(u,v)=>p(end,v,-u*.115),ink)
       shell.cord(Array.from({length:7},(_,i)=>p(end,i/6,.02)),.078,ink)
     }
     const rows=Math.round(w/.187)
     for(let j=0;j<rows;j++){
       const c=any([0x647076,0x606f73,0x566467,0x667071])
       fine.cloth(3,6,(u,v)=>p((j+.22+.56*u)/rows,v,.048*sin(PI*u)+.009),c)
     }
     for(let j=0;j<rows;j+=2){
       const u=(j+.5)/rows
       fine.branch(p(u,.58,-.14),p(u,1,-.132),.052,wood)
     }
   }
   shell.box(x,h+fall+.04,ridge,w+.22,.17,.27,ink)
   shell.box(x,h+fall+.137,ridge,w+.38,.055,.315,tile)
 }
 roof(.25,14.48,eaves,1.57,3.26)
 roof(-8.6,3.9,2.53,.87,2.61)
 for(const s of [-1,1]){
   const x=.25+s*6.78
   shell.box(x,1.58,ridge,.24,3.29,4.52,wall)
   shell.box(x,.19,ridge,.29,.49,4.56,stone)
   shell.cloth(1,12,(u,v)=>[x+s*.12,3.225+u*(-.156+1.53*(1-abs(v*2-1)*.69)**1.37),ridge+(v-.5)*4.52],wall)
 }
 shell.box(.25,1.638,10.58,13.36,3.414,.23,wall)
 shell.box(.25,.19,10.61,13.67,.49,.24,stone)
 shell.box(.25,3.88,ridge,13.47,1.32,.18,dark)
 shell.box(.25,3.16,6.31,13.67,.412,.21,wall)
 shell.box(.25,2.93,6.12,13.86,.29,.21,dark)
 shell.box(.25,2.71,6.1,13.86,.063,.26,oak)
 for(const x of [-6.33,-1.14,1.72,6.84]){
   shell.box(x,1.49,6.12,.188,2.98,.21,wood)
   shell.box(x,.18,6.12,.24,.39,.256,stone)
 }
 // Cool glass and shallow timber reveals set back into whitewash.
 for(const x of [-3.74,4.28]){
   shell.box(x,1.62,6.34,5.06,3.36,.24,wall)
   shell.box(x,.198,6.32,5.06,.48,.288,stone)
   shell.box(x,1.67,6.178,2.79,1.64,.12,wood)
   shell.box(x,.825,6.1,2.96,.1,.26,dark)
   for(let j=0;j<4;j++){
     const a=x+(j-1.5)*.663
     shell.box(a,1.67,6.111,.598,1.456,.04,0x638684)
     for(let i=-1;i<=1;i++)fine.box(a+i*.151,1.676,6.074,.026,1.47,.036,wood)
     for(const y of [1.19,1.42,2.02,2.23])fine.box(a,y,6.069,.61,.027,.041,wood)
   }
 }
 // A pair of part-open doors. Look past the jamb into the roll shelves.
 shell.box(.29,.036,6.62,2.86,.125,1.53,stone)
 shell.box(.29,1.64,7.61,2.86,3.3,.16,0x282929)
 for(const s of [-1,1]){
   const x=.29+s*.992
   work.box(x,1.226,7.17,.085,2.29,.738,wood)
   shell.box(x,1.38,6.22,.82,2.61,.12,dark)
   for(let j=-2;j<=2;j++)fine.box(x+j*.152,1.39,6.145,.141,2.5,.07,wood)
   for(const y of [.28,.92,2.47])fine.box(x,y,6.088,.81,.091,.07,dark)
   fine.oval(x-s*.247,1.13,6.069,.048,.048,.037,0xaa8850,8)
 }
 for(const y of [.39,1.07,1.75]){
   work.box(.29,y,7.17,2,.057,.69,wood)
   for(let i=0;i<5;i++){
     const x=.29+(i-2)*.317,z=rand(6.8,6.97),c=any([blue,0xd3c7ab,0x78959c])
     fine.branch([x,y+.18,7.48],[x,y+.18,z],.149,c,.149,14)
     fine.cloth(14,1,(u,v)=>[x+.149*v*cos(tau*u),y+.18+.149*v*sin(tau*u),z],c)
   }
 }
 for(const z of [6.4,10.48]){
   shell.box(-8.48,2.318,z,3.67,.22,.21,wood)
   shell.box(-10.04,1.31,z,.17,2.62,.17,dark)
   stop(-10.04,z,.11)
 }
 // Split stone paving. Keep broken edges, weed-filled joints and the
 // open patches of ground between the lengths of the two paths.
 function slab(x,z,w,d,a){
   const c=any([0xb5b4a5,0xb9b39f,0xb0ac9c,0xafad9f,0xc9c1ae]),h=rand(.017,.037)
   const points=[]
   for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
     const r=rand(.025,.102)
     for(const i of [u===v,u!==v]){
       const dx=u*(w*.5-(i?r:0)),dz=v*(d*.5-(i?0:r))
       points.push([x+dx*cos(a)-dz*sin(a),h,z+dx*sin(a)+dz*cos(a)])
     }
   }
   for(let i=0;i<8;i++){
     const A=points[i],B=points[(i+1)%8]
     work.plane(A,B,[B[0],-.06,B[2]],[A[0],-.06,A[2]],stone)
     if(i>0&&i<7&&i%2)work.plane(points[0],A,B,points[i+2],c)
   }
 }
 for(let j=-12;j<=8;j++){
   const z=j*.655,x=.18+.53*sin(.44*z)-.11*z
   slab(x,z,rand(1.33,1.67),rand(.576,.615),rand(-.023,.023))
   if(j< -4||j>5)continue
   for(const s of [-1,1]){
     let end=x+.94*s
     const rows=(s<0?5:6)-max(0,abs(j)-2)-(j===-4?2:0)
     for(let i=0;i<rows;i++){
       const w=rand(1.03,1.43)
       slab(end+s*w/2,z,w-.036,rand(.589,.621),rand(-.016,.016))
       end+=w
     }
   }
 }
 // A long bench pegged through two short trestles. The white ground
 // continues down over the near arris and peeks through the stencil.
 for(const s of [-1,1]){
   const x=3+1.195*s
   for(const i of [-1,1]){
     work.box(x,.425,i*.465,.117,.874,.125,wood)
     work.box(x,.295,i*.465,.14,.103,.14,oak)
     fine.branch([x,.462,i*.471],[x-s*.398,.823,i*.471],.043,wood)
   }
   work.box(x,.295,0,.082,.088,1.164,wood)
   work.box(x,.794,0,.158,.127,1.18,dark)
   work.box(3,.748,.468*s,2.62,.165,.081,wood)
 }
 work.box(3,.288,0,2.51,.089,.091,wood)
 for(let j=-2;j<=2;j++){
   const z=j*.252
   work.box(3,.884,z,2.88,.1,.251,any([oak,0x986a4a,0x9c6d4d]))
   for(let i=0;i<22;i++){
     const x=rand(1.59,4.1),w=rand(.11,min(.76,4.42-x))
     fine.box(x+w*.5,.9345,z+rand(-.119,.119),w,.001,rand(.001,.005),any([0xa77852,0x875b42]))
   }
 }
 const linen=0xd4cebd
 work.box(3,.938,0,1.009,.006,1.268,linen)
 work.cloth(18,10,(u,v)=>[3+(u-.5)*1.009,.941-(.41+.018*sin(12*u))*v,
   -.634-.04*v-.032*sin(18*u+v)*v-.02*v*sin(36*u-v)],linen)
 // The blade rests clear of the pattern, with its straight working edge
 // facing the unprinted cloth. The pale reserve paste stays at this end.
 const blade=(x,z)=>[3.87+.95*x+.312*z,.939,-.047+.95*z-.312*x]
 fine.plane(blade(-.162,-.268),blade(-.162,.268),blade(.081,.268),blade(.081,-.268),0xabb2ae)
 fine.plane(blade(-.18,-.268),blade(-.18,.268),blade(-.162,.268),blade(-.162,-.268),0xdee2d9)
 const handle=(z,y)=>{const p=blade(.051,z);p[1]=y;return p}
 for(const z of [-.175,.175])fine.branch(handle(z,.94),handle(z,1.016),.021,dark)
 fine.branch(handle(-.245,1.016),handle(.245,1.016),.043,wood,.043,14)
 for(const z of [-.246,.246])fine.oval(...handle(z,1.016),.042,.043,.029,oak,10)
 function vessel(x,y,z,r,h,glaze,liquid,n){
   const line=[[.61,0],[.66,.06],[.675,.12],[.83,.36],[1,.8],[.986,.93],[1.032,.958],[1.02,1],[.928,.995],[.89,.946],[.895,.74]]
   work.cloth(n,line.length-1,(u,v,i,j)=>{
     const [a,b]=line[j]
     return [x+cos(tau*u)*r*a,y+h*b,z+sin(tau*u)*r*a]
   },glaze,(u,v,i,j)=>[.37,.54,.64,.9,1.14,.76,1.26,1.54,1,.73,.5][j]*(1+.061*sin(21*tau*u)),true)
   work.rings([[x,y+h*.814,z,r*.902],[x,y+h*.814,z,0]],liquid,n)
 }
 vessel(2.01,.934,.17,.215,.218,0x8a6544,0xe7dbba,24)
 for(let j=0;j<14;j++)fine.oval(2.01+rand(-.102,.102),1.107,.17+rand(-.083,.083),rand(.019,.064),rand(.006,.022),.051,0xe7dbba,8)
 // Fired jars with deep indigo liquor, a paddle and flecks of blue froth.
 for(const [x,z,r,h] of [[6.13,1.52,.647,.91],[7.54,1.17,.594,.83],[6.8,2.81,.743,1.019]]){
   stop(x,z,r)
   vessel(x,0,z,r,h,0x544b3c,0x142e47,32)
   for(let j=0;j<30;j++){
     const a=rand(0,tau),b=r*rand(.69,.868)
     fine.oval(x+cos(a)*b,.004+.814*h,z+sin(a)*b,rand(.011,.025),.006,.018,any([0x457786,0x5c8297,0x769a9a]),5)
   }
 }
 work.branch([6.797,.716,2.56],[7.81,1.99,3.26],.039,bamboo,.036,9)
 function basket(x,z,r,h){
   stop(x,z,r)
   work.rings([[x,.015,z,r*.68],[x,h,z,r],[x,h,z,r*.938],[x,.134,z,r*.72],[x,.134,z,0]],0xb28b56,18)
   for(let j=1;j<=9;j++){
     const w=r*(.68+.32*j/9)
     fine.rings([[x,j*h/9,z,w*1.025],[x,j*h/9+.016,z,w*1.025]],0x87633c,18)
   }
   for(let j=0;j<12;j++){
     const a=j*tau/12
     fine.branch([x+r*.68*cos(a),.015,z+r*.68*sin(a)],[x+r*cos(a),h,z+r*sin(a)],.015,0xd1ad6b)
   }
   for(let j=0;j<4;j++)work.oval(x+rand(-.11,.11),h*.64+.052*j,z+rand(-.08,.08),r*.71,.122,r*.62,j===3?cotton:blue,10,rand(-.21,.22))
 }
 basket(4.65,1.47,.413,.48)
 basket(-8.82,6.96,.555,.634)
 // Tie the horizontal pole between braced legs. The long end of each
 // length hangs towards the water, and the shorter return behind it.
 const line=x=>.85-.25*x
 const pole=(x,y=3.4,d=0)=>[x+.24254*d,y,line(x)+.97014*d]
 shell.branch(pole(-8.85),pole(-.44),.067,bamboo,.054,12)
 for(let j=0;j<19;j++){
   const x=-8.79+j*.458
   fine.branch(pole(x),pole(x+.018),.07,0x846638,.07,10)
 }
 for(const x of [-8.44,-.826]){
   const z=line(x)
   for(const s of [-1,1]){
     const a=pole(x,0,.808*s),b=pole(x,3.66,-.197*s)
     shell.branch(a,b,.074,bamboo,.056,10)
     for(let i=1;i<8;i++)fine.branch(tween(a,b,i/8),tween(a,b,i/8+.005),.074,0x8b653a,.074,8)
   }
   for(let i=0;i<5;i++)fine.rings([[x,2.84+i*.044,z,.078,.105],[x,2.87+i*.044,z,.078,.105]],wood,10)
   blocks.push([x-.23,x+.23,z-.812,z+.812])
 }
 // Each printed face has its own selvages. Only the nearest hanging and
 // the loose stencil on the bench are re-inked when a bridge is cut.
 const papers=[],fabric=[],print=window.ShanIndigoStencil
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
 function texture(sheet){
   const map=new T.CanvasTexture(sheet)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
 }
 function stripe(sheet,square,n){
   const p=sheet.getContext('2d'),w=sheet.width,h=sheet.height
   p.fillStyle='#193762';p.fillRect(0,0,w,h)
   const d=(w*.89)/n
   const rows=Math.floor((h-.11*w)/d)
   for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
     p.drawImage(square,.055*w+d*j,(h-rows*d)*.5+i*d,d,d)
   }
   p.fillStyle='#eeeada'
   for(const r of [.02,.035,.96,.975])p.fillRect(w*r,0,w*.005,h)
   for(const s of [-1,1]){
     const y=h*.5+s*(rows*d*.5+.025*w)
     p.fillRect(0,y,w,.008*w)
     for(let j=0;j<24;j++)p.fillRect((j+.32)*w/24,y+s*.036*w,.014*w,.014*w)
   }
 }
 let applied
 function refresh(){
   const ties=window.ShanIndigoStudy?.ties??4
   if(applied===ties||!papers.length)return
   const [paper,sample,motif]=papers
   print(paper.image,{mode:'paper',ties})
   print(motif,{mode:'cloth',ties})
   stripe(sample.image,motif,1)
   paper.needsUpdate=sample.needsUpdate=true
   applied=ties
 }
 if(typeof document!=='undefined'&&print){
   const motif=canvas(384,384)
   papers.push(texture(canvas(512,512)),texture(canvas(384,1152)),motif)
   print(motif,{mode:'cloth',ties:4})
   for(const n of [1,2]){
     const cloth=canvas(256,n===1?1096:768)
     stripe(cloth,motif,n)
     fabric.push(texture(cloth))
   }
   refresh()
 }
 const paper=new T.Mesh(new T.PlaneGeometry(.829,.829),new T.MeshLambertMaterial({
   side:T.DoubleSide,map:papers[0]||null,color:papers.length?0xffffff:0xad764b,alphaTest:.53}))
 paper.name='白布上 · 镂空纸版'
 paper.position.set(3,.949,-.062);paper.rotation.order='YXZ';paper.rotation.set(-PI/2,PI,0)
 paper.receiveShadow=true;yard.add(paper)
 const hems=[]
 function hanging(x,w,h,map,c,j){
   const strip=batch(),uv=[],modes=[[],[]],n=20,m=19,arc=6,phase=j*2.41
   // Parameterise continuously over the pole, winding the two tails in
   // opposite directions. Both respond to the same travelling gust.
   strip.cloth(n,2*m+arc,(u,v,i,k)=>{
     const dx=(u-.5)*w,a=PI*min(1,max(0,(k-m)/arc))
     const t=max(0,k-m-arc,m-k)/m,front=k>=m+arc
     const fall=(front?h:h-.477)*t,flex=fall/h
     const fold=.062*sin(15*u+phase+.574*flex)+.031*sin(28*u-.883*flex)
     const d=.083*cos(a)+flex*(fold-.092*flex-.1)
     const y=3.4+.083*sin(a)-fall+flex*(.038*sin(5*u+j)+.023*sin(17*u-phase))
     const p=pole(x+.97*dx+flex*.028*cos(6*u+j),y,d)
     uv.push(1-u,1-flex)
     for(let q=0;q<2;q++){
       const lag=1.5*flex+.47*x-q*PI/2
       const sway=flex*flex*(.099*sin(lag)+.021*sin(lag*2+5*u))
       modes[q].push(.071*flex*flex*cos(lag),-.146*sway,.243*flex*flex*sin(lag)+sway)
     }
     return p
   },c,(u,v)=>.95+.072*cos(15*u+phase)+.048*sin(35*u+phase))
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:map||null})
   const cloth=strip.finish(j?'竹竿上 · 晾布':'竹竿上 · 试印样',yard,mat)
   const geo=cloth.geometry
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.morphTargetsRelative=true
   geo.morphAttributes.position=modes.map(points=>new T.Float32BufferAttribute(points,3))
   geo.computeBoundingSphere()
   cloth.updateMorphTargets()
   cloth.receiveShadow=cloth.castShadow=true
   hems.push(cloth)
   blocks.push([x-w*.5,x+w*.5,line(x)-.47,line(x)+.25])
 }
 hanging(-1.72,1.072,3.012,papers[1],papers.length?0xffffff:blue,0)
 hanging(-2.96,.947,2.66,null,cotton,1)
 hanging(-4.03,.722,2.928,fabric[0],fabric.length?0xe5efff:blue,2)
 hanging(-5.125,1.012,3.111,fabric[1],fabric.length?0xffffff:blue,3)
 hanging(-6.41,1.02,2.794,null,0xf2f1df,4)
 hanging(-7.53,.769,3.058,null,0x214671,5)
 // Two uneven crowns frame the view from the bend. Scatter leaf
 // clusters on crossing planes, all sharing a single small ink wash.
 const leaves=[0x618341,0x838e43,0x628552,0x9ca246,0x73974a],uv=[]
 function spray(p,r,a,c){
   const dx=r*cos(a),dz=r*sin(a),lift=r*rand(.72,1.14),lean=rand(-.54,.54)
   green.cloth(1,1,(u,v)=>{
     uv.push(u,v)
     return [p[0]+dx*(2*u-1)-dz*v*lean,p[1]+lift*v,p[2]+dz*(2*u-1)+dx*v*lean]
   },c,(u,v)=>.69+.52*v)
 }
 function tree(x,z,size,s){
   const trunk=[[0,-.09,0],[.22,1.12,.07],[.05,2.2,.08],[-.25,3.29,-.26],[.16,4.27,-.42],[.4,5.51,-.36]]
     .map(([a,h,b])=>[x+a*s*size,h*size,z+b*size])
   shell.cord(trunk,.271*size,0x544935,.059*size,8)
   stop(x,z,.33*size)
   for(let i=0;i<13;i++){
     const a=i*2.399+s*.47,l=size*rand(2.32,3.26)*(1-.046*i)
     const start=trunk[2+Math.floor(i/4)],end=[x+l*cos(a),size*(3.09+i*.208+rand(-.14,.32)),z+l*sin(a)]
     const elbow=tween(start,end,.45)
     elbow[0]-=.36*size*sin(a);elbow[1]-=.19*size
     shell.cord([start,elbow,end],size*(.132-.005*i),0x594d38,.027,6)
     for(let k=-1;k<=1;k++){
       const p=tween(elbow,end,k?rand(.19,.82):1),b=a+k*.99
       const q=[p[0]+.912*size*cos(b),p[1]+rand(.45,.98)*size,p[2]+.912*size*sin(b)]
       shell.branch(p,q,.039*size,0x66583a,.017,4)
       for(let j=0;j<3;j++)spray(tween(p,q,j*.49),rand(.78,1.43)*size,b+j*2.2,any(leaves))
     }
   }
 }
 tree(9.43,3.7,1.1,-1)
 tree(-10.66,1.16,.833,1)
 tree(-11.63,4.9,.966,-1)
 for(const [x,z,w] of [[-10.72,1.45,2.52],[-9.79,5.07,1.76],[9.47,3.4,1.81],[8.65,5.7,2.12],
     [6.18,5.58,.8],[2.01,5.66,.64],[-3.38,5.68,1.7],[8.87,-1.69,1.18],[-8.33,-2.16,1.57]]){
   for(let i=0;i<14*w;i++){
     const a=i*2.399,r=rand(0,w),p=[x+cos(a)*r,.002,z+sin(a)*r*.53]
     const d=rand(.43,.94)*(1-.51*r/w)
     spray(p,d,a,any(leaves))
     if(i%5===0)work.oval(p[0],.04,p[2],d*.51,d*.32,d*.39,any([0x858571,0x676956,0x898874]),7,a*.111)
   }
 }
 let map=null
 if(typeof document!=='undefined'){
   const wash=canvas(256,256),pen=wash.getContext('2d')
   for(let i=0;i<29;i++){
     const a=rand(0,tau),r=sqrt(rand()),x=128+cos(a)*101*r,y=115+sin(a)*91*r
     pen.strokeStyle='#897f5d';pen.lineWidth=1.4
     pen.beginPath();pen.moveTo(128,256);pen.quadraticCurveTo(105,y+51,x,y);pen.stroke()
     for(let j=0;j<31;j++){
       const u=rand(0,tau),d=rand(1,29),k=rand(154,256)|0
       pen.fillStyle='rgb('+k+','+k+','+k+')'
       pen.beginPath();pen.ellipse(x+d*cos(u),y+d*sin(u),rand(4,11),rand(2.4,5.3),u*.8,0,tau);pen.fill()
     }
   }
   map=texture(wash)
 }
 const canopy=green.finish('染坊 · 树荫',yard,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map,alphaTest:.31}))
 canopy.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 canopy.castShadow=true
 // Continue the paving down the actual bank. Leave the lower stones
 // partly in the water; no terrace propped up over the sloping ground.
 const bank=(x,z)=>land.ground(root.position.x+x,root.position.z+z)-yard.position.y
 for(let j=0;j<15;j++){
   const z=-8.5-.54*j,x=1.25+.57*sin(j*.32)
   const y=bank(x,z+.26)
   work.box(x,y-.195,z,rand(1.4,1.73),.46,.556,any([0xa49f89,0x989380,0xb0a997]),rand(-.035,.035))
 }
 for(let i=0;i<142;i++){
   const side=i%2?1:-1,k=rand(),x=1.4+side*(2.05+rand(0,10.6))
   const z=i<96?-16-1.4*sin(x*.28)+3.4*k:-8.8+4.4*sin(x*.8)+2*side*k
   const y=bank(x,z)
   if(y< -2.39||z> -3.1)continue
   const n=rand(.16,.54)
   if(i%3===0)work.oval(x,y-.046,z,n,.52*n,.85*n,any([0x878778,0x696b61,0x7d8074]),6,rand(-.33,.33))
   for(let j=0;j<8;j++){
     const a=rand()*tau,b=rand(.14,.52),h=n*rand(.63,1.81)
     const dx=cos(a),dz=sin(a),u=x+b*dx*.38,v=z+b*dz*.38
     const c=any([0x76874f,0x536c46,0x495f41,0x959653])
     const p=[u+b*dx*.44,y+h*.8,v+b*dz*.44]
     fine.plane([u-.041*dz,y-.12,v+.041*dx],[u+.041*dz,y-.12,v-.041*dx],p,[u+b*dx,y+h,v+b*dz],c)
   }
 }
 shell.finish('染坊 · 粉墙黛瓦',yard)
 const tools=work.finish('染坊 · 刮浆案与染缸',yard)
 const detail=fine.finish('染坊 · 木作与瓦垄',yard)
 const ray=new T.Raycaster()
 return {blocks,
   hit(camera,u,v){
     paper.updateWorldMatrix(true,true)
     ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
     return ray.intersectObject(paper,false).length>0
   },
   update(t,dt,near,camera,hush,ride,view){
     const span=view?.span??1
     tools.visible=span<245
     detail.visible=near&&span<72
     paper.visible=tools.visible
     if(!near)return
     refresh()
     const wind=hush?0:.62+.28*sin(.79*t)
     for(const cloth of hems){
       cloth.morphTargetInfluences[0]=wind*cos(t*1.73)
       cloth.morphTargetInfluences[1]=wind*sin(t*1.73)
     }
   }
 }
}
