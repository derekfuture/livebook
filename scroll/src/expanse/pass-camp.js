// 王翰《凉州词》。关内偏离车辙的一处临时歇脚地。案上器物与系马均为拟景。
window.ShanPassCamp=function(T,root,land){
 'use strict'
 const brush=ShanBrush(T,root,69474)
 const {batch,group}=brush,{hypot,sin}=Math
 const floor=(x,z)=>land.ground(root.position.x+x,root.position.z+z)-root.position.y
 const detail=group(root,'关下歇马')
 const flame=new T.PointLight(0xff9844,1.2,3.2,1.72)
 flame.position.set(.77,1.075,-.44)
 detail.add(flame)
 let cups,horse,wick
 const reed=0xb79261,wood=0x6b3721,ebony=0x391e1c,clay=0x87502f
 function prepare(){
   const b=batch(),shadeGround=batch(),alpha=[]
   function shadow(cx,cz,rx,rz,level,angle=0){
     const c=Math.cos(angle),s=sin(angle)
     shadeGround.cloth(20,5,(u,v)=>{
       const a=u*2*Math.PI,m=v*rx*Math.cos(a),n=v*rz*sin(a)
       const x=cx+m*c+n*s,z=cz+n*c-m*s
       alpha.push(level*(1-v*v)**2)
       return [x,floor(x,z)+.009,z]
     },0x100b17)
   }
   const peg=[-.24,1.27,-2.22]
   const [px,py,pz]=peg
   b.branch([px,floor(px,pz)-.06,pz],[px,py+.235,pz],.079,wood,.058,8)
   b.branch([px-.15,py+.14,pz],[px+.15,py+.14,pz],.029,wood)
   for(let i=-2;i<=2;i++)b.branch([px,py+i*.022,pz],[px,py+i*.022+.017,pz],.078,reed,.078,10)
   const frame=group(detail,'鞍马',-2,floor(-2,-3.04),-3.04)
   frame.rotation.y=-.28
   horse=ShanWeicheng.tether(T,frame,peg,brush)
   // The four hooves stand on a continuous slope. Follow the sand at
   // each contact and ease the offset to zero below the knee.
   frame.updateMatrix()
   const leg=frame.getObjectByName('鞍与鞯').geometry
   const pos=leg.attributes.position,v=new T.Vector3()
   for(let i=0;i<pos.count;i++){
     v.fromBufferAttribute(pos,i)
     if(v.y>.46)continue
     v.applyMatrix4(frame.matrix)
     const rise=floor(v.x,v.z)-frame.position.y
     pos.setY(i,pos.getY(i)+(rise-.004)*(1-pos.getY(i)/.46))
   }
   leg.computeVertexNormals()
   shadow(-2.14,-3.06,1.52,.62,.64,frame.rotation.y)
   const feet=[]
   for(let i=0;i<pos.count;i++){
     v.fromBufferAttribute(pos,i).applyMatrix4(frame.matrix)
     if(v.y>floor(v.x,v.z)+.015||feet.some(p=>p.distanceTo(v)<.17))continue
     feet.push(v.clone())
     shadow(v.x-.055,v.z,.21,.13,.88,frame.rotation.y)
   }
   shadow(px,pz,.21,.15,.64)
   // A low square lantern on a staff. The light and its reflection breathe together.
   const x=.77,z=-.44
   b.branch([x,floor(x,z)-.07,z],[x,.98,z],.031,ebony,.023,9)
   const shade=batch()
   for(const y of [.915,1.219]){
     b.box(x,y,z,.251,.028,.251,wood)
     b.box(x,y-.02,z,.215,.015,.215,ebony)
   }
   for(const a of [-.104,.104])for(const d of [-.104,.104])b.box(x+a,1.067,z+d,.014,.291,.014,ebony)
   for(const y of [.966,1.174])b.box(x,y,z,.219,.011,.219,wood)
   for(let j=0;j<12;j++){
     const y=.935+.022*j
     shade.box(x,y+.011,z,.205,.0221,.205,j<2||j>9?0xf08734:j<4||j>7?0xffb755:0xfff5b5)
   }
   wick=shade.finish('灯纱',detail,brush.light.clone())
   b.finish('系马桩与灯架',detail)
   const table=group(detail,'行案',0,.633,0)
   table.rotation.y=.56;table.updateMatrix()
   const tray=batch()
   shadow(x,z,.19,.19,.66)
   shadow(-.06,.05,.99,.64,.69,table.rotation.y)
   for(const u of [-.47,.47])for(const w of [-.242,.242]){
     v.set(u,0,w).applyMatrix4(table.matrix)
     shadow(v.x,v.z,.12,.08,.91,table.rotation.y)
     const foot=floor(v.x,v.z)-table.position.y-.025
     tray.branch([u,foot,w],[u,-.045,w],.026,wood,.04,8)
     tray.branch([u,-.128,w],[u,-.115,w],.044,ebony,.043,8)
     tray.branch([u,-.102,w],[u,-.095,w],.043,clay,.043,8)
   }
   tray.box(0,-.043,0,1.16,.058,.686,wood)
   tray.box(0,-.067,0,1.175,.014,.704,ebony)
   for(const s of [-1,1]){
     tray.box(0,-.111,s*.242,.942,.054,.042,wood)
     tray.box(s*.47,-.111,0,.039,.054,.48,wood)
     tray.box(0,-.014,s*.33,1.164,.014,.031,clay)
     tray.box(s*.565,-.014,0,.03,.014,.66,clay)
   }
   tray.box(0,-.008,0,1.096,.016,.628,0x622b23)
   // Threads in the border are set into the cloth, leaving the cups unobscured.
   for(const s of [-1,1]){
     for(const k of [.27,.2719,.294,.302])tray.box(0,.00019,s*k,1.076,.00035,.0025,reed)
     for(let j=-26;j<=26;j++){
       const x=.02*j,z=s*.283
       tray.plane([x-.008,.00034,z],[x,.00034,z+.007],[x+.008,.00034,z],[x,.00034,z-.007],j%2?0xb28450:0x7e8772)
     }
   }
   tray.finish('案与织物',table)
   cups=ShanPassCups(T,table)
   const ink=brush.light.clone()
   ink.transparent=true;ink.depthWrite=false;ink.side=T.FrontSide
   const geo=shadeGround.finish('沙地上的影子',detail,ink).geometry
   const rgb=geo.attributes.color,rgba=[]
   for(let i=0;i<rgb.count;i++)rgba.push(rgb.getX(i),rgb.getY(i),rgb.getZ(i),alpha[i])
   geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 }
 detail.visible=false
 function update(t,dt,local,camera,hush,ride,view){
   detail.visible=local&&view.span<72&&hypot(view.x-root.position.x,view.z-root.position.z)<43
   if(!detail.visible)return
   if(!horse)prepare()
   horse(t);cups.update(t)
   const k=.95+.046*sin(t*5.6)+.035*sin(t*8.23)
   wick.material.color.setScalar(k)
   flame.intensity=1.85*k
 }
 return {update,blocks:[[-.7,.7,-.61,.61],[-3.13,-.54,-3.68,-2.34],[.63,.91,-.58,-.31],[-.34,-.14,-2.32,-2.12]]}
}
