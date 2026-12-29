// 案头习作。构件关系参照高中《美术鉴赏》第 55 页，三间的尺度、
// 色彩与门窗另设。四榀同向，横向以枋和檩相连。与院内建筑不共用尺度。
window.ShanTimberHouse=function(T,root,batch,light){
 'use strict'
 const desk=batch(),beam=batch(),skin=batch(),cover=batch()
 const wash=batch(),alpha=[]
 function shade(x,y,z,w,d,weight){
   wash.grid(4,18,(r,t,j)=>{
     const a=Math.PI*2*t
     wash.point([x+w*r*Math.cos(a),y,z+d*r*Math.sin(a)],0x211711)
     alpha.push(weight*[1,.89,.58,.23,0][j])
   })
 }
 const ink=0x293339,oak=0x723921,elm=0xbb7441,pine=0xdb9f5f,red=0x943d23
 const slate=0x495256,sill=0x676660,lime=0xe2d3b5,lattice=0x6d351e
 const sides=[-1,1],frames=[-.825,-.3,.3,.825]
 const depth=[-.441,-.294,-.147,0,.147,.294,.441]
 const level=[1.201,1.283,1.381,1.503,1.381,1.283,1.201]
 // Straight-edged trestle table. The stone footings sit on a raised dais.
 shade(0,.004,0,1.53,.83,.38)
 shade(0,.847,0,1.145,.54,.27)
 for(const s of sides){
   for(const t of sides){
     shade(s*.9,.005,t*.525,.15,.105,.49)
     desk.box(s*.9,.374,t*.525,.073,.754,.073,oak)
     desk.box(s*.9,.041,t*.525,.078,.082,.078,ink)
     const edge=(u,v)=>[s*(.662+u*.208),.65+v*.009-.11*u**3,t*.529]
     for(let i=0;i<6;i++){
       const a=i/6,b=(i+1)/6
       desk.panel(edge(a,0),edge(b,0),[s*(.662+b*.208),.662,t*.529],[s*(.662+a*.208),.662,t*.529],oak)
     }
   }
   desk.box(s*.9,.267,0,.04,.055,1.054,oak)
   desk.box(s*.9,.696,0,.043,.108,1.076,oak)
   desk.box(0,.696,s*.525,1.83,.108,.056,oak)
   desk.box(0,.664,s*.553,1.79,.009,.007,elm)
 }
 desk.box(0,.763,0,2.04,.045,1.292,0x573223)
 for(let i=-4;i<=4;i++)desk.box(0,.788,i*.143,2.032,.009,.142,i%2?0x865332:0x915d3a)
 desk.box(0,.812,0,1.864,.041,1.014,sill)
 desk.box(0,.838,0,1.89,.015,1.033,0xc1b496)
 for(let i=0;i<3;i++)desk.box(0,.8+i*.015,.573-i*.022,.593,.015,.146-i*.044,sill)
 // Separate plinths, tapering round posts and lintels. The lower of
 // the two ties at the ends passes through the inner post.
 for(const x of frames){
   for(const s of sides){
     for(const j of [2,3]){
       const z=s*.147*j,top=j===2?1.226:1.155
       shade(x,.849,z,.102,.077,.44)
       beam.box(x,.854,z,.076,.018,.076,sill)
       beam.spar([x,.862,z],[x,.875,z],.034,0xaea594,.028,12)
       beam.spar([x,.874,z],[x,top,z],.0235,red,.021,12)
     }
     beam.box(x,1.101,s*.356,.026,.022,.188,elm)
     beam.box(x,1.178,s*.368,.041,.046,.192,elm)
     beam.box(x,1.301,s*.147,.038,.052,.038,red)
   }
   beam.box(x,1.21,0,.031,.026,.584,oak)
   beam.box(x,1.253,0,.053,.06,.639,elm)
   beam.box(x,1.354,0,.043,.054,.338,elm)
   beam.box(x,1.442,0,.038,.122,.038,red)
 }
 // Continuous round purlins, with a small end-grain cap on either end.
 for(let i=0;i<depth.length;i++){
   const z=depth[i],h=level[i]
   beam.box(0,h-.017,z,1.65,.036,.026,oak)
   beam.spar([-.85,h+.018,z],[.85,h+.018,z],.018,pine,.018,12)
   for(const s of sides)beam.oval(s*.85,h+.018,z,.002,.018,.018,elm,10)
 }
 // Keep a few rafters in section on the far bay so their direction can
 // be compared with the ridge even when the tiles are removed.
 for(let i=0;i<6;i++){
   const z=depth[i],y=level[i],dz=depth[i+1]-z,dy=level[i+1]-y
   const pt=(x,t,r=0)=>[x,y+.046+t*dy+r,z+t*dz]
   const a=i===0?-.47:0,b=i===5?1.47:1
   for(let j=0;j<=32;j++){
     const x=(j-16)*.05
     const bundle=j<6?beam:cover
     bundle.spar(pt(x,a),pt(x,b),.009,pine,.009,6)
   }
   // Sheathing sits on the rafters. Keep the underside with the tile layer.
   cover.panel(pt(-.846,a,.009),pt(.846,a,.009),pt(.846,b,.009),pt(-.846,b,.009),elm)
   cover.panel(pt(-.846,a,.017),pt(-.846,b,.017),pt(.846,b,.017),pt(.846,a,.017),slate,[.88,.99,.93,.85])
   for(let j=-22;j<=22;j++){
     const x=j*.038
     cover.spar(pt(x,a,.017),pt(x,b,.017),.009,j%3?0x536165:0x647074,.009,6)
     if(i===0||i===5){
       const [u,h,v]=pt(x,i?b:a,.017)
       cover.oval(u,h,v,.01,.011,.004,0x727978,6)
     }
   }
   for(const s of sides){
     const x=s*.862
     skin.panel([x,1.112,z],pt(x,0,.011),pt(x,1,.011),[x,1.112,z+dz],lime)
     skin.spar(pt(x,0,.014),pt(x,1,.014),.018,slate,.018,6)
   }
 }
 cover.box(0,1.581,0,1.734,.038,.041,slate)
 for(const s of sides)cover.box(s*.855,1.596,0,.036,.064,.052,slate)
 cover.box(0,1.604,0,1.75,.013,.053,ink)
 for(const s of sides){
   cover.box(0,1.211,s*.51,1.71,.026,.027,ink)
   skin.box(s*.861,.981,0,.02,.272,.882,lime)
   skin.box(s*.861,.883,0,.03,.073,.895,sill)
   skin.box(s*.861,.921,0,.035,.011,.899,slate)
 }
 // The front wall sits back from the eave pillars, leaving a porch.
 skin.box(0,1.048,-.296,1.65,.404,.023,lime)
 skin.box(0,1.206,.294,1.65,.09,.027,oak)
 skin.box(0,.884,-.296,1.65,.076,.029,sill)
 for(let k=0;k<3;k++){
   const x=(frames[k]+frames[k+1])/2,w=frames[k+1]-frames[k]-.026
   const centre=k===1
   skin.box(x,1.006,.292,w,.317,.018,centre?lattice:lime)
   if(!centre)skin.box(x,.905,.297,w,.117,.035,sill)
   for(let j=0;j<4;j++){
     const mid=x+w*(j/4-.375)
     skin.box(mid,1.064,.306,w/4-.012,.185,.012,0xf3d7a2)
     for(let n=-1;n<=1;n++)skin.box(mid+n*w/16,1.065,.316,.006,.187,.006,lattice)
     for(const t of sides)skin.box(mid+t*w/8,1.061,.314,.011,.201,.016,lattice)
     if(centre)skin.box(mid,.914,.303,w/4-.018,.101,.014,0x92452c)
   }
   for(let j=0;j<=5;j++)skin.box(x,.968+j*.038,.316,w,.006,.009,lattice)
   for(const y of [.963,1.161])skin.box(x,y,.312,w,.015,.017,oak)
 }
 const shadeInk=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide})
 const shadow=wash.build('柱脚淡影',root,shadeInk)
 shadow.castShadow=shadow.receiveShadow=false
 shadow.userData.noTouch=true
 const rgb=shadow.geometry.attributes.color,rgba=[]
 for(let i=0;i<rgb.count;i++)rgba.push(rgb.getX(i),rgb.getY(i),rgb.getZ(i),alpha[i])
 shadow.geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 const table=desk.build('木案与台基',root,light),frame=beam.build('四榀梁架与檩枋',root,light)
 const walls=skin.build('围护与门窗',root,light),roof=cover.build('两坡瓦顶',root,light)
 // Warm end grain helps the nearer frame read against the cool alley.
 for(const piece of [frame,walls,roof]){
   const {position,color}=piece.geometry.attributes
   for(let i=0;i<position.count;i++){
     const end=Math.max(0,Math.min(1,(position.getX(i)-.62)/.18))
     const gain=piece===frame?1.39+.49*end:1.16
     color.setXYZ(i,color.getX(i)*gain,color.getY(i)*gain,color.getZ(i)*gain)
   }
 }
 const ray=new T.Raycaster()
 function show(mask){
   roof.visible=!(mask&1)
   walls.visible=!(mask&2)
 }
 return {show,pick(camera,u,v,mask){
   root.updateWorldMatrix(true,true)
   ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
   const hit=ray.intersectObjects([frame,table,...(mask&1?[]:[roof]),...(mask&2?[]:[walls])],false)[0]
   if(hit?.object===roof)return 1
   if(hit?.object===walls)return 2
   return 0
 }}
}
