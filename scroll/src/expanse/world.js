// The synchronous entry remains useful to the model studies. The reader
// advances the same sequence in small batches, in the same seed order.
window.ShanWorld=function ShanWorld(canvas,prepared){
 if(prepared)return prepared
 const build=ShanWorld.steps(canvas)
 let item
 do{item=build.next()}while(!item.done)
 return item.value
}
window.ShanWorld.steps=function*(canvas,opening){
'use strict'
const T=window.THREE,vision=ShanVision(T,canvas)
const {scene,camera,uniforms}=vision
const {scroll}=ShanPlaces
yield
const land=ShanLand.steps?yield* ShanLand.steps(T,scene,uniforms):ShanLand(T,scene,uniforms)
yield
const horizon=ShanHorizon(T,scene,land)
const {max,sin,cos,abs,hypot,PI}=Math
const {height,ramp,effect}=land
const V=(...a)=>new T.Vector3(...a),zones=[]
// Keep one shader family across every span. Lamps are authored alongside
// the humans who tend them. Moving a lantern or looking over another bank
// only updates the uniforms of the closest lights, never the program count.
const glow=Array.from({length:5},()=>{
 const bulb=new T.PointLight(0xffd3ad,0,4.6)
 scene.add(bulb);return bulb
})
// These two materials are used from the first frame at every distance.
// Queue them with the final light count while foliage is being made.
vision.prepare(vision.river)
vision.prepare(land.terrain.children[0])
const lamps=[]
function lightNearEye(){
 const candidates=[]
 for(const light of lamps){
   let parent=light
   while(parent?.visible)parent=parent.parent
   if(parent)continue
   light.getWorldPosition(probe)
   candidates.push([light,probe.distanceToSquared(camera.position)])
 }
 candidates.sort((a,b)=>a[1]-b[1])
 for(let k=0;k<glow.length;k++){
   const target=glow[k],source=candidates[k]?.[0]
   target.intensity=source?.intensity||0
   if(!source)continue
   target.color.copy(source.color)
   target.distance=source.distance;target.decay=source.decay
   source.getWorldPosition(target.position)
 }
}
// Distant architecture uses small solid meshes derived from the same local
// models. Towers still occlude ships, cast a shadow and accept ray hits.
// Only the selected shoulder of the river needs working hands and interiors.
const sketchMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
function unpack(encoded,stride=1){
 // Decode only when the landmark first enters the view. The old layouts
 // remain readable while a local editor is regenerating a single model.
 let len,next
 if(encoded[0]==='!'){
   // Small deltas occupy one digit. Each dot consumes the next entry
   // from three trailing planes without allocating an intermediate mesh.
   const start=encoded.indexOf('!',1)+1
   len=Number(encoded.slice(1,start-1))
   let tail=start+len
   const wide=(encoded.length-tail)/3
   if(!start||!Number.isInteger(len/stride)||len<=0||!Number.isInteger(wide)||wide<0||wide>len)
     throw Error('Invalid relief planes')
   const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.'
   const values=new Uint8Array(128)
   for(let i=0;i<alphabet.length;i++)values[alphabet.charCodeAt(i)]=i
   const digit=at=>values[encoded.charCodeAt(at)]
   next=j=>{
     const code=digit(start+j)
     if(code!==64)return code
     const at=tail++
     return digit(at)|(digit(at+wide)<<6)|(digit(at+2*wide)<<12)
   }
 }else if(encoded[0]==='~'){
   const s=atob(encoded.slice(1))
   len=s.length/2
   next=j=>s.charCodeAt(j)|(s.charCodeAt(j+len)<<8)
 }else{
   const s=atob(encoded),a=new Uint8Array(s.length)
   for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i)
   return new Uint16Array(a.buffer)
 }
 const a=new Uint16Array(len)
 let j=0
 for(let k=0;k<stride;k++){
   let prev=0
   for(let i=k;i<len;i+=stride){
     const code=next(j++)
     prev=(prev+((code>>>1)^-(code&1)))&65535
     a[i]=prev
   }
 }
 return a
}
// In the short overlap between scales, a ray belongs to one model only.
// Project both buildings onto a plane through the settlement's centre.
// Coordinates are measured in world units on this plane. Roofs, moving
// figures and their distant shapes therefore share the very same seam,
// even with an off-axis lens. No extra colour or depth pass is needed.
function register(material,field,near){
 const hook=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+(near?'|detail':'|relief')
 material.onBeforeCompile=function(shader,renderer){
   hook.call(this,shader,renderer)
   shader.uniforms.villageField=field
   shader.vertexShader='uniform vec4 villageField; varying vec3 groundRay;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec4 town=projectionMatrix*viewMatrix*vec4(villageField.xyz,1.);
     groundRay=vec3((gl_Position.xy*town.w-town.xy*gl_Position.w)
       /vec2(projectionMatrix[0].x,projectionMatrix[1].y),gl_Position.w);`)
   shader.fragmentShader=`
     uniform vec4 villageField;
     varying vec3 groundRay;
     float fieldHash(vec2 xy){
       vec3 q=fract(vec3(xy.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
     }
     float fieldBrush(vec2 p){
       vec2 i=floor(p),u=fract(p);
       u=u*u*(3.-2.*u);
       return mix(mix(fieldHash(i),fieldHash(i+vec2(1.,0.)),u.x),
         mix(fieldHash(i+vec2(0.,1.)),fieldHash(i+1.),u.x),u.y);
     }
   `+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(villageField.w${near?'<1.':'>0.'}){
       vec2 uv=groundRay.xy/groundRay.z;
       float yard=fieldBrush(uv*vec2(.112,.184));
       float eave=fieldBrush(uv*vec2(.235,.52)+.66*yard);
       float steppe=.59*yard+.41*eave;
       if(steppe${near?'>=':'<'}villageField.w)discard;
     }`)
 }
 return material
}
// Factories can share a paint with other zones. Only substitute local
// variants while both meshes participate, leaving original paint hooks,
// uniforms, animation and native depth materials intact at either end.
function bindScale(zone,root,near){
 const paints=new Map(),draw=[]
 const depth=register(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),zone.field,near)
 function variant(m){
   if(!m||m.isShaderMaterial)return m
   if(!paints.has(m)){
     const ink=m.clone()
     ink.onBeforeCompile=m.onBeforeCompile
     ink.customProgramCacheKey=m.customProgramCacheKey.bind(m)
     paints.set(m,register(ink,zone.field,near))
   }
   return paints.get(m)
 }
 root.traverse(o=>{
   if(!o.isMesh||!o.material)return
   const original=o.material,shadow=o.customDepthMaterial
   const colour=Array.isArray(original)?original.map(variant):variant(original)
   draw.push({o,original,shadow,colour})
 })
 zone.layers.push(active=>{
   if(active)for(const [source,ink] of paints){
     ink.opacity=source.opacity;ink.visible=source.visible
     if(source.color)ink.color.copy(source.color)
     if(source.emissive)ink.emissive.copy(source.emissive)
   }
   for(const {o,original,shadow,colour} of draw){
     o.material=active?colour:original
     if(o.castShadow&&!shadow)o.customDepthMaterial=active?depth:shadow
   }
 })
}
function sketch(a){
 if(a.sketch)return a.sketch
 const [,v,i]=a.relief,src=unpack(v,4),count=src.length/4
 const points=new Float32Array(count*3),rgb=new Uint8Array(count*3)
 const g=new T.BufferGeometry(),tone=new T.Color()
 let last=-1,r,b,green
 for(let n=0;n<count;n++){
   const k=4*n,key=src[k+3]
   for(let j=0;j<3;j++)points[n*3+j]=(src[k+j]<<16>>16)/96
   if(key!==last){
     tone.setRGB((key>>11)/31,(key>>5&63)/63,(key&31)/31,T.SRGBColorSpace)
     r=Math.round(255*tone.r);green=Math.round(255*tone.g);b=Math.round(255*tone.b);last=key
   }
   rgb[n*3]=r;rgb[n*3+1]=green;rgb[n*3+2]=b
 }
 g.setAttribute('position',new T.BufferAttribute(points,3))
 g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
 g.setIndex(new T.BufferAttribute(unpack(i),1))
 const mesh=new T.Mesh(g,sketchMaterial)
 mesh.name=a.name+' · 远景';mesh.position.copy(a.root.position)
 mesh.castShadow=mesh.receiveShadow=true
 bindScale(a,mesh,false)
 scene.add(mesh)
 return a.sketch=mesh
}
function detail(a,x,z,span){
 if(!a.relief)return 1
 const distance=hypot(a.x-x,a.z-z)
 // Keep distant settlements in relief until they enter the central view.
 const limit=a.relief[0],reach=Math.max(38,span*.54)
 return ramp(limit*1.124,limit*.86,span)*ramp(reach*1.145,reach*.82,distance-a.range)
}
function create(name,x,y,z,range,factory){
 const root=new T.Group()
 root.position.set(x,y,z);scene.add(root)
 let steps
 const zone={x,y,z,range,name,root,relief:window.ShanReliefs?.[name],model:null,
   prepare(){
     if(zone.model||!factory.prepare)return
     steps??=factory.prepare(T,root,land)
     const next=steps.next()
     if(next.done)install(next.value)
   },
   build(){
     if(zone.model)return
     if(!factory)throw new Error(name+'缺少场景模型')
     if(steps){while(!zone.model)zone.prepare()}
     else install(factory(T,root,land))
   }
 }
 function install(model){
   if(zone.relief)bindScale(zone,root,true)
   zone.model=model
   steps=null
   root.traverse(o=>{
     if(o.isMesh&&!o.material?.transparent)o.receiveShadow=true
     if(o.isPointLight){o.layers.disableAll();lamps.push(o)}
   })
 }
 if(zone.relief){zone.field={value:new T.Vector4(x,y,z,0)};zone.layers=[]}
 if(!factory?.prepare)zone.prepare=null
 zones.push(zone);return zone
}
if(window.ShanPassCamp)create('关下',16.9,5.47,-231.15,5,ShanPassCamp)
if(window.ShanBorder)create('塞上',50,0,-225,109,ShanBorder.build)
const dyeYard=window.ShanIndigoYard&&create('蓝印花布',2056.25,0,165.625,35,ShanIndigoYard)
const pool=window.ShanStonePool&&create('小石潭',134.375,8.5,237.5,19,ShanStonePool)
const garden=window.ShanGarden&&create('苏州园林',1312.5,0,-46.875,96,ShanGarden)
const gusu=window.ShanGusu&&create('姑苏',1336,0,8,75,ShanGusu)
const ya=window.ShanYa&&create('崖画',-1312.5,5.6,-50,57,ShanYa)
const anji=window.ShanAnji&&create('洨河',-109.375,0,243.75,77,ShanAnji)
const hearth=create('火塘',-1455,2.1,12,64,window.ShanHearth)
create('蒹葭',-960,0,125,55,(T,r)=>ShanReedbank(T,r,land))
if(window.ShanStoneQin)create('石上知音',782,4,218,47,window.ShanStoneQin)
const headland=window.ShanHeadland&&create('碣石',-820,0,265,119,window.ShanHeadland)
const surf=window.ShanSurf&&create('海浪',-820,0,265,119,(T,r)=>ShanSurf(T,r,land,vision.river.material,headland?.model))
const rice=window.ShanRiceField&&create('早稻田',1671.875,12,303.125,39,ShanRiceField.make)
const loess=window.ShanLoess&&create('窑院',1581.25,38,-146.875,40,ShanLoess.make)
if(window.ShanOxPlough)create('牛耕',-650,3.625,25,23,ShanOxPlough.make)
create('莲塘',-638,0,107,55,window.ShanLotus)
create('富春',941,0,78,65,(T,r)=>ShanFuchun(T,r,land,vision.river.material))
create('驿站',803,2.7,0,80,window.ShanInn)
create('金石',-1080,3,0,65,window.ShanBronze)
const jiahu=window.ShanMarsh&&create('贾湖',-1524,0,143,44,ShanMarsh)
const grain=window.ShanQinMarket&&create('秦市',-868,3.6,-51,24,window.ShanQinMarket)
const hexi=create('河西',-735,4,-88,92,window.ShanPass)
if(window.ShanGorge)create('三峡',-112,0,-120,169,window.ShanGorge)
if(window.ShanTorrent)create('悬泉',-112,0,-120,182,(T,r)=>ShanTorrent(T,r,land,vision.river.material))
if(window.ShanChannel)create('轻舟',-112,0,-120,156,ShanChannel.stage)
if(window.ShanSwitchback)create('关沟',scroll.pass,10.8,-94,71,ShanSwitchback.create)
const lanternFair=window.ShanLampFair&&create('灯摊',1727.75,21.5,-101.55,4,ShanLampFair)
const theatre=window.ShanShadow&&create('影戏',1724,21.5,-117,31,ShanShadow.build)
const beiping=window.ShanBeiping&&create('北平',1522,4.5,-56,24,ShanBeiping)
if(window.ShanStreet)create('树荫街',scroll.street,4,-49,60,window.ShanStreet)
create('新桥',scroll.bridge,1.7,0,230,window.ShanRail)
const orchid=window.ShanOrchid&&create('兰亭',-302,0,139,46,ShanOrchid)
const opera=window.ShanOpera&&create('社戏',1543.75,0,153.125,167,ShanOpera.build)
const palace=window.ShanPalace&&create('外朝',1121.875,7.6,-243.75,78,ShanPalace)
const kites=window.ShanKiteField&&create('春堤',1225,.94,425,28,ShanKiteField)
const paperMill=window.ShanPaperMill&&create('纸坊',-759.375,.49,125,16,ShanPaperMill)
const weaving=window.ShanWeaving&&create('织户',-337.5,5.38,-90.625,33,ShanWeaving)
const grove=window.ShanOrchard&&create('橘林',1870,21,184,45,window.ShanOrchard)
create('观天台',scroll.sky,38.03,-224,54,window.ShanObservatory)
create('鹤楼',60,9,0,94,window.HeLou)
create('武陵',-385,1.55,0,98,window.WuLing)
create('浔阳',-58,0,110,24,window.XunBoat)
create('青绿',594,0,-65,104,(T,r)=>ShanBlueridge(T,r,land))
create('汴京',410,0,0,183,window.ShanPort)
const shop=window.ShanPrint&&create('印坊',382.263,1.15,30.64,22,window.ShanPrint)
create('春江',32,0,315,61,(T,r)=>ShanEstuary(T,r,land))
const glazeYard=window.ShanGlazeYard&&create('陶案',25.18,3.30,-81.62,2.4,ShanGlazeYard)
create('渭城',12,3.3,-82,52,(T,r)=>ShanWeicheng(T,r,land))
create('夜泊',184,0,130,60,window.ShanMaple)
if(window.ShanNightMusic)create('夜宴',218,5,6,26,(T,r)=>ShanNightMusic(T,r,land))
create('松下听琴',267,3.4,51,28,window.ShanPine)
create('寒江',302,0,153,37,window.ShanCold)
if(window.ShanWarmRiver)create('竹外春江',480,0,164,22,window.ShanWarmRiver)
create('夏湖',304,0,344,105,(T,r)=>ShanWestlake(T,r,land,vision.river.material))
const estuary=create('钱塘',410,0,286,185,(T,r)=>ShanQianchao(T,r,land,vision.river.material))
create('赤壁',585,0,107,57,(T,r)=>ShanCliff(T,r,land))
const studio=create('画舫',1285,0,69,43,ShanHold.build)
create('西湖',1170,0,0,58,(T,r)=>{
 const pavilion=makeSnowPavilion(T),boat=makeSnowBoat(T)
 r.add(pavilion,boat);boat.position.set(-2,0,17)
 return {update(t){pavilion.userData.tick(t);boat.userData.tick(t,0)},floor(x,z){
   if(abs(x)<5&&abs(z)<5)return 1.05
   return 0
 }}
})
yield '正在铺展人间'
const decor=window.ShanDecor?.steps?yield* ShanDecor.steps(T,scene,land,zones):window.ShanDecor?.(T,scene,land,zones)
yield
const habitat=window.ShanHabitat?.(T,scene,land,zones)
yield
const countryside=ShanCountryside(T,scene,land)
yield
const meadow=window.ShanMeadow?.(T,scene,land)
yield
const vessels=ShanWaterways(T,scene,land)
yield
const ferry=habitat?.eastLanding&&window.ShanFerry?.(T,scene,land,habitat.eastLanding)
const harbour=window.ShanHarbour?.build(T,scene,land,uniforms)
const playgoers=window.ShanShadow?.walkers?.(T,scene,land)
const geese=window.ShanGeese?.(T,scene,land)
// A flight can graze several settlements on the way to its destination.
// Keep their reliefs until the user actually steers towards them. Resume
// a suspended generator on a change of course, never drain it in render.
let traveller,building,budget
function advance(stage){
 if(stage.prepare){
   const deadline=performance.now()+budget
   do{stage.prepare()}while(!stage.model&&performance.now()<deadline)
 }else stage.build()
 if(stage.model&&!stage.root.visible){
   const ready=vision.prepare(stage.root,stage)
   if(!stage.relief||!ready)return
   stage.warming=true
   ready.then(()=>{
     stage.warming=false
     if(traveller&&detail(stage,traveller.x,traveller.z,traveller.span)>0)stage.arrived=performance.now()
   })
 }
}
function approach({x,z,span},current,dt=0){
 traveller=current
 // Leave headroom for drawing at 60 Hz. If frames are farther apart,
 // spend part of the longer interval on the same ordered construction.
 budget=Math.min(17,max(5.8,dt*1000-10))
 let stage,best=Infinity
 for(const a of zones){
   if(a.model||!a.relief||span>=a.relief[0]*1.124||!detail(a,x,z,span))continue
   const d=hypot(x-a.x,z-a.z)
   if(d<best){best=d;stage=a}
 }
 building=stage
 if(stage)advance(stage)
}
function ground(x,z,margin=0,below=false){
 for(const a of zones)if(abs(x-a.x)<a.range&&abs(z-a.z)<a.range){
   if(a===anji&&below&&abs(x-a.x)<15&&abs(z-a.z)<6)return 0
   const model=a.model
   if(margin&&model?.clearance){
     const deck=model.clearance(x-a.x,z-a.z,margin)
     if(deck!=null)return deck+a.y
   }
   const floor=model?.floor?.(x-a.x,z-a.z)
   if(floor!=null)return floor+a.y
 }
 return harbour?.floor(x,z)??vessels.floor?.(x,z)??habitat?.floor?.(x,z)??countryside.floor(x,z)??max(0,height(x,z))
}
function blocks(x,z){
 for(const a of zones)if(abs(x-a.x)<a.range&&abs(z-a.z)<a.range){
   const blocked=a.model?.blocks?.some(([l,r,f,b])=>x-a.x>l-.18&&x-a.x<r+.18&&z-a.z>f-.18&&z-a.z<b+.18)
   if(blocked)return true
 }
 return harbour?.blocks(x,z)||meadow?.blocks?.(x,z)||habitat?.blocks?.(x,z)||false
}
const origin={x:131,z:62,span:378,yaw:.009,pitch:.031,seat:0}
const focus=V(),probe=V()
// Only the small-scale court uses this eye height and walking speed.
// The transition ends in open country, well short of the other towns.
function courtAt(x,z){
 if(!palace||abs(x-palace.x)>=62||abs(z-palace.z)>=97)return 0
 return ramp(62,33,abs(x-palace.x))*ramp(97,65,abs(z-palace.z))
}
function frame(state){
 const {x,z,span,yaw,pitch}=state
 const air=ramp(12,270,span),far=ramp(150,1200,span)
 const near=1-ramp(4,34,span)
 const overhead=.52*effect(x,z,1407,-94,45,35)*ramp(13,28,span)*(1-ramp(32,54,span))
 const roofs=.59*effect(x,z,1522,-56,32,26)*ramp(7,29,span)*(1-ramp(37,80,span))
 // Clear the tree crowns at the top of the slope before settling on
 // the footpath. Both wide and narrow screens use the same rise.
 const orchard=effect(x,z,1870,183,35,27)*ramp(4.6,12,span)*(1-ramp(21,43,span))
 const court=courtAt(x,z)
 const axis=court*(1-ramp(105,155,span))*ramp(10,39,span)
 // The overhead study belongs to the chosen viewpoint. Panning through
 // these same plots from either neighbouring era keeps a normal horizon.
 const survey=state.survey?state.survey*ramp(50,13,hypot(x+1195,z+20.2))*ramp(8,26,span)*ramp(89,42,span):0
 const gate=effect(x,z,1312.5,-40.625,12,8)*ramp(6,15,span)*(1-ramp(20,36,span))
 const gardenRise=.55*effect(x,z,1312.5,-46.875,24,26)*ramp(4.6,14,span)*(1-ramp(35,69,span))+.55*gate
 const pondRise=.64*effect(x,z,1300.5,-88.875,61,48)*ramp(8,38,span)*(1-ramp(93,163,span))
 const slope=.055+gardenRise+pondRise+.595*axis+.225*orchard+roofs+.31*ramp(2,65,span)+.095*air+.117*far+overhead
 const angle=slope+(1.34-slope)*survey
 // Keep all three bands in view while the paper seams open.
 const spread=span<2.04&&abs(x-1727.98)<.58&&abs(z+101.539)<.37?
   (lanternFair?.model?.spread()||0)*ramp(2.04,1.18,span)*ramp(.37,.13,hypot(x-1727.98,z+101.539)):0
 const tilt=angle-pitch*(1-far)-.12*spread
 const fov=55-air*18-far*19
 const dist=span/(2*Math.tan(fov*PI/360))
 const dx=sin(yaw),dz=cos(yaw)
 // The bridge crown is a real discontinuity to a foot or a boat, but
 // not to a camera approaching over water. Smooth just the aim height
 // over its eaves. The underpass and the walking surface stay distinct.
 const bridge=abs(x-410)<12.5&&abs(z)<10
 const below=(state.seat||0)>.001
 // At panorama scale both ground terms in targetH are zero. Sampling
 // the aim point would build walkable terrain on every passing ridge.
 // Keep the separate clearance check under the camera at all scales.
 const g=span>=180?0:bridge?max(ground(x,z),ground(x,0)*(1-ramp(2.44,10,abs(z)))):ground(x,z,0,below)
 const standing=1.62-1.25*court*(1-ramp(4,12,span))
 const aim=g*near*orchard+court*ramp(5,10,span)*near*(g+.18*span)+(1-near)*(g*(1-ramp(40,180,span))+(.146-.108*far)*span+2.7*ramp(4,18,span))+(standing-dist*sin(angle))*near
 const targetH=aim+(g+.24-aim)*survey
 const bend=effect(x,z,-302,139,2.7,3.8)*(1-ramp(1.65,4.3,span))
 // At the drying mat, kneel and orbit the wet clay rather than the standing eye.
 const kiln=ShanPlaces.coil
 const kneel=span<2.85&&kiln.near(state,.73)?ramp(2.85,1.34,span)*ramp(.73,.15,hypot(x-kiln.x,z-kiln.z)):0
 // Small woodwork sits below eye level. Blend only in the last
 // handspan of the approach so the house and alley retain their lens.
 const {joint,benches}=ShanPlaces
 const studyKey=span<1.69&&benches&&Object.keys(benches).find(k=>ShanPlaces.nearBench(k,state,.55))
 const base=studyKey?benches[studyKey]:joint
 const bench=span<1.69?ramp(1.69,1.22,span)*ramp(.55,.12,hypot(x-base.x,z-base.z)):0
 const mill=span<6&&abs(x-1578.3)<2&&abs(z+143.525)<2?ramp(6,3.8,span)*ramp(2,.46,hypot(x-1578.3,z+143.525)):0
 // Lean over the water without pushing the eye out to the far bank.
 const lean=span<8&&abs(x-134.375)<6?ramp(8,4.9,span)*ramp(6,1.3,hypot(x-134.375,z-237.5))*ramp(.42,.74,-pitch):0
 const reach=dist*(cos(angle)+(kneel+bench+mill+lean)*(cos(tilt)-cos(angle)))*(1-.29*bend)
 const eyeX=x+dx*reach,eyeZ=z+dz*reach
 const parapet=state.overArch&&abs(eyeX-410)<18?(1-ramp(2.4,22,abs(eyeZ)))*
   (1-ramp(12,18,abs(eyeX-410)))*max((3.64+.61*ramp(5,13,span))*ramp(4.68,6.7,span),ground(eyeX,0))*state.overArch:0
 // A single overhanging floor. Looking out from the cave, the hilltop
 // is the ceiling, not the floor. Blend back before leaving its doorway.
 const room=abs(eyeX-1581.25)<1.7&&eyeZ<-146.875&&eyeZ>-153.3&&dz<-.82?
   ramp(1.66,1.23,abs(eyeX-1581.25))*ramp(-153.3,-152.84,eyeZ)*ramp(-146.875,-147.28,eyeZ)*ramp(6.5,5.3,span):0
 const above=max(targetH+dist*sin(angle),standing+parapet,standing+1.01*(state.rampDeck||0),standing+ground(eyeX,eyeZ,Math.min(2.3,.075+.312*span),below),standing+(estuary.model?.surface?.(eyeX,eyeZ)??0))
 // From the alley to a seat under the tree. Keep the shift local to the bench.
 const sit=effect(eyeX,eyeZ,1519.75,-51.89,2.4,1.94)*(1-ramp(4,7,span))
 // Lower the eye to a seated visitor looking down the running water.
 const camH=above-.43*sit-1.14*bend+((1.746-above)*ramp(0,.12,state.seat||0)*(1-ramp(1.3,4,span)))
 // The kite and the top of the waterwheel have elevated views.
 // Walkers and boats passing underneath retain their normal eye height.
 const loft=state.loft?max(ramp(10,2.6,hypot(x-1219.5,z-419))*ramp(9,2.7,span),
   ramp(8,2,hypot(x+74.75,z-24.98))*ramp(10,5,span)):0
 const deck=camH+((state.deckY??camH)-camH)*(state.onDeck||0)+kneel*(max(kiln.y+.105,kiln.y+.17+dist*sin(tilt))-camH)
 const focusY=studyKey==='tenon'?.062:studyKey==='moonMold'?.041:studyKey==='hanTile'?.071:0
 const deskEye=deck+bench*(max(base.y+.12,base.y+focusY+dist*sin(tilt))-deck)
 const vesselEye=loft?deck+loft*max(0,state.loft-dist*sin(pitch-angle)-deck):deskEye
 const underRoof=vesselEye+mill*(max(39.46,38.71+dist*sin(tilt))-vesselEye)+room*(39.62-vesselEye)
 // At close range the camera travels on the same high terrace as the
 // building. The normal river-level interpolation aims below the court.
 const slopeView=abs(x-1581.25)<32&&abs(z+150)<35?
   ramp(34,10,hypot(x-1581.25,z+150))*ramp(91,27,span)*ramp(5.12,7.7,span):0
 let eyeHeight=underRoof+slopeView*max(0,g+1.56+dist*sin(tilt)-underRoof)
 // Pass above the garden gate and the shop roofs before descending
 // to the window. The standing-eye calculation normally cancels pitch.
 if(gardenRise+pondRise>0)eyeHeight=max(eyeHeight,3.1+dist*sin(gardenRise+pondRise))
 // Enter this basin from its shoulder. Lower the eye only when right
 // beside the tied stem, with clearance for a free walk on the bund.
 if(abs(x-1671.875)<41&&abs(z-303.125)<44){
   const d=hypot(x-1671.875,z-303.125)
   eyeHeight+=ramp(39,10,d)*ramp(96,33,span)*ramp(5,12,span)*max(0,g+.83+dist*sin(tilt)-eyeHeight)
   eyeHeight+=ramp(2.78,1.24,span)*ramp(1.08,.23,d)*(12.931+dist*sin(tilt)-eyeHeight)
 }
 if(lean)eyeHeight+=lean*(8.19+dist*sin(tilt)-eyeHeight)
 if(abs(x-130)<6&&abs(z-242)<6&&span<10){
   const creek=ramp(5,1.3,hypot(x-129.95,z-241.9))*ramp(10,6,span)*ramp(.17,.38,-pitch)
   eyeHeight+=creek*max(0,8.49+reach*Math.tan(Math.min(1.03,tilt))-eyeHeight)
 }
 return {air,far,tilt,dist,fov,targetH,bend,spread,survey,kneel,bench,studyKey,eyeX,eyeY:eyeHeight+(state.lift||0)+4.53*(state.highWater||0),eyeZ,reach}
}
const lens=ShanFraming(ShanPlaces,frame,zones)
function pose(state,left,width,screenH,dpr=1,incline=0,aperture=1){
 const {x,z,span,yaw,pitch}=state
 // On a direct visit the local floor and instrument geometry must exist
 // before the first eye height and lens are calculated.
 if(span<200)for(const a of zones)if(!a.model&&hypot(x-a.x,z-a.z)<a.range&&detail(a,x,z,span)>0){
   if(state!==traveller||!a.relief||span<35)a.build()
 }
 const {air,far,tilt,dist,fov,targetH,bend,spread,survey,kneel,bench,studyKey,eyeX,eyeY,eyeZ}=frame(state)
 const {zoom,dx,dy}=lens(state.fieldAim||state,width/dpr,screenH*aperture/dpr)
 const study=bend*(orchid?.model?.close()||0)
 camera.zoom=zoom*(1+study*Math.min(2.83,2.26*width/(screenH*aperture)))
 // The table is lower than a standing eye. Focus on the cup without
 // forcing the camera down through the near edge of the table.
 if(span<2.34&&abs(x-16.96)<.8&&abs(z+231.06)<.8){
   const low=ramp(-.3,-.66,pitch)*ramp(2.34,1.18,span)*ramp(.8,.12,hypot(x-16.96,z+231.06))
   camera.zoom*=1+low*Math.min(3.45,3.26*width/(screenH*aperture))
 }
 // Give the clay study some room for the line of its head and feet.
 if(span<2.3&&Math.abs(x-25.18)<1.2&&abs(z+81.62)<1.1){
   const point=ramp(2.26,1.24,span)*ramp(.76,.17,hypot(abs(x-25.18)-.405,z+81.62))
   camera.zoom*=1+point*Math.min(.71,1.01*width/(screenH*aperture))
 }
 // Resolve a 10 cm paper fold without putting the eye through the table.
 if(span<2.04&&abs(x-1727.98)<1&&abs(z+101.75)<1){
   const approach=ramp(2.04,1.18,span)*ramp(.76,.31,hypot(x-1727.98,z+101.75))
   const leaf=ramp(.13,.37,abs(z+101.539))
   camera.zoom*=1+approach*Math.min(1.12+1.35*leaf-.71*spread,(1.88+2.65*leaf)*width/(screenH*aperture))
 }
 if(bench){
   const aspect=width/(screenH*aperture)
   const site=studyKey&&ShanPlaces.benches[studyKey]
   if(site){
     // The street lens has already widened for portrait. Fit the object
     // once, allowing space for both the withdrawn piece and its support.
     const face=studyKey==='hanTile'?ramp(.76,.15,abs(yaw)):0
     const close=Math.min(site.zoom+1.03*face,(site.fit+1.41*face)*aspect)
     camera.zoom+=bench*(close-camera.zoom)
   }else camera.zoom*=1+bench*Math.min(3.07,Math.max(.55,8.3*aspect-1))
 }
 if(span<2.1&&abs(x-1671.875)<1.08&&abs(z-303.125)<1.08){
   const k=ramp(2.1,1.21,span)*ramp(1.08,.23,hypot(x-1671.875,z-303.125))
   camera.zoom*=1+k*Math.min(.67,.7*width/(screenH*aperture))
 }
 if(kneel)camera.zoom*=1+.78*kneel
 camera.fov=fov
 camera.aspect=width/(screenH*aperture)
 camera.position.set(eyeX,eyeY,eyeZ)
 camera.rotation.order='YXZ';camera.rotation.set(-tilt,yaw,0,'YXZ')
 camera.near=max(.046,dist*.025,dist-2.18*span)
 camera.far=max(610,dist+max(680,span*3.3))
 camera.updateProjectionMatrix()
 // Shift the principal point, keeping both axes on the same optical scale.
 // Reflections, picking and labels all use this exact projection.
 camera.projectionMatrix.elements[8]=-2*dx
 camera.projectionMatrix.elements[9]=2*dy
 const rolled=ramp(480,1850,span),portrait=ramp(1.25,.48,width/screenH)
 const vertical=Math.min(1.894-.83*portrait,max(1.155,span/1300))
 camera.projectionMatrix.elements[5]*=1+(vertical-1-.28*incline)*rolled
 // On a panoramic display the whole scroll can be just a thousand
 // units high. Leave the same margin over the summit as a normal sheet.
 // Release the adjustment during approach, before walking in a valley.
 const format=width/screenH
 if(format>2.6){
   const open=ramp(330,max(590,scroll.width/format),span)
   camera.projectionMatrix.elements[5]*=1-open*(1-(2.6/format)**.82)
 }
 camera.projectionMatrix.elements[9]+=.283*incline
 // The second gaze occupies a continuously opening, off-axis frustum.
 if(aperture!==1){
   camera.projectionMatrix.elements[5]*=aperture
   camera.projectionMatrix.elements[9]=(camera.projectionMatrix.elements[9]+1)*aperture-1
 }
 camera.projectionMatrix.elements[0]*=1-(1-Math.min(1,.93*camera.aspect))*rolled
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 camera.updateMatrixWorld()
 if(state.hand&&state.contact){
   const id=ShanPlaying.seat(state)
   const stage=zones.find(a=>a.name===id.zone)
   if(stage?.model)ShanPlaying.frame(T,stage,camera,state.contact,state.hand,state.detail||0,screenH/dpr)
 }
 if(state.desk){
   const desk=state.deskName==='boneFlute'?jiahu:state.deskName==='grainMeasure'||(!state.deskName&&grain&&abs(state.x-grain.x)<grain.range)?grain:shop
   desk?.model?.lens(state,camera,width/dpr,screenH/dpr,state.desk)
 }
 if(state.grasp){
   const object=state.piece?.kind==='clay'?hearth:studio
   object.model?.lens?.(state,camera,width/dpr,screenH/dpr)
 }
 focus.set(x,targetH,z)
 const climate=ShanWeather.volume(x,z,span)
 climate.blueHour=harbour?.light(x,z,span)||0
 const night=max(climate.opera||0,.935*(climate.lantern||0),climate.passMoon*climate.border,climate.banquet,climate.springMoon,climate.cliff,climate.midnight,effect(x,z,-58,110,106,84)*(1-ramp(18,188,span)))
 // Keep the ridge, reflected sky, light and snowfall in the same winter.
 const snow=climate.pavilion
 return {left,width,height:screenH,aperture,travelling:state===traveller,hand:state.hand||null,contact:state.contact||0,highWater:(state.highWater||0)*climate.xiao,rise:state.rise||0,survey,chill:state.chill||0,clearStream:state.clearStream||0,swell:state.swell||0,cosmos:state.cosmos||0,wet:state.wet||0,setting:state.setting||0,piece:state.piece,grasp:state.grasp||0,x,z,span,yaw,pitch,air,night,snow,focus,...climate}
}
const shower=ShanWeather.shower(T,scene)
function surfSound(t,{x,z,swell,span}){
 if(!surf?.model?.breaker||Math.abs(x+820)>100||Math.abs(z-265)>120||span>142)return 0
 return surf.model.breaker(t,x,z,swell||0)
}
function waterSound(t,{x,z}){
 if(!estuary.model?.tide||Math.abs(x-estuary.x)>120||Math.abs(z-estuary.z)>104)return null
 return estuary.model.tide(t,x,z)
}
// At panorama height a portrait window often sees only half the scroll.
// Test the sides of the actual lens, including the reflected bank. Keep a
// generous envelope for enlarged landmarks and room to drag past the edge.
function inRange(a,view,distance,margin=.07){
 if(a===pool&&(view.span>190||distance>70+view.span*.8))return false
 if(a===garden&&(view.span>540||distance>120+view.span*.86&&hypot(view.x-1300.5,view.z+96)>99+view.span*.86))return false
 if(a===dyeYard&&(view.span>275||distance>74+view.span*.72))return false
 if(a===rice&&(view.span>240||distance>105+view.span*.49))return false
 if(a===loess&&(view.span>330||distance>165+view.span*.59))return false
 if(a===surf)return view.shore>.0001
 if(distance>=a.range+max(230,view.span*1.88))return false
 if(view.span<900||abs(view.yaw)>.01)return true
 const radius=max(135,2.5*a.range)+view.span*margin
 return edge(a,radius)<0
}
function edge(a,radius){
 const m=camera.projectionMatrix.elements
 probe.set(a.x,a.y,a.z).applyMatrix4(camera.matrixWorldInverse)
 const halfWidth=(-probe.z+radius+2*abs(a.y))*(1+abs(m[8]))/m[0]
 return abs(probe.x)-halfWidth-radius
}
function render(t,dt,view,opts){
 shower(t,view.lake*view.wet)
 horizon.update(t,view,camera)
 countryside.update(t,view,camera)
 meadow?.update(t,view,camera)
 const {x,z,span}=view
 // Neighbours without reliefs need the entire model before they reach
 // the lens. Work from the closest silhouette outwards, using the empty
 // margin between the conservative range check and the actual screen.
 const ahead=view.travelling&&span>=900&&abs(view.yaw)<=.01
 if(ahead&&!building){
   let next,best=Infinity
   for(const a of zones){
     if(a.model||a.sketch||!inRange(a,view,hypot(a.x-x,a.z-z),opts.moving?.19:.07))continue
     const gap=edge(a,1.15*a.range+16)
     if(gap<best){next=a;best=gap}
   }
   if(next?.relief)vision.prepare(sketch(next))
   else if(next)advance(next)
 }
 for(const a of zones){
   const distance=hypot(a.x-x,a.z-z)
   const show=inRange(a,view,distance)&&!(ahead&&!a.model&&!a.relief&&a.prepare&&edge(a,1.15*a.range+16)>0)
   let level=show?detail(a,x,z,span):0
   if(a.relief&&view.travelling){
     if(!a.model||a.warming&&span>=35)level=0
     // On a slow machine completion can fall inside the overlap. Start
     // at the current relief instead of replacing a whole town in a frame.
     else if(a.arrived&&span>=35)level=Math.min(level,ramp(0,180,performance.now()-a.arrived))
   }
   const full=level>0
   if(a.field)a.field.value.w=level
   a.root.visible=full
   if(a.sketch)a.sketch.visible=show&&level<1
   if(show){
     if(full&&!a.model)a.build()
     // Landmarks occupy a larger brush mark when the whole work is open.
     // Keep the railway at its surveyed endpoints. Enlarging it used to
     // shift the east tunnel and arriving trains across the harbour.
     const far=ramp(305,1420,span)
     const accent=({'影戏':2.8,'北平':2.25,'姑苏':1.41,'洨河':2.5,'火塘':3.19,'金石':6.94,'秦市':2.24,'河西':1.46,'驿站':2.39,'观天台':2.7,'西湖':5.15,'鹤楼':2.66,'浔阳':3.66,'莲塘':2.47,'武陵':1.58,'汴京':1.13})[a.name]||1
     const f=1+(accent-1)*far*.42
     if(full)a.root.scale.set(f,1+(f-1)*.942,1+(f-1)*.57)
     if(level<1)sketch(a).scale.set(f,1+(f-1)*.942,1+(f-1)*.57)
     if(full)a.model?.update?.(t,dt,distance<a.range+65&&span<135,camera,opts.hush,opts.ride,view)
   }
 }
 decor?.update(t,dt,view,camera)
 habitat?.update(t,dt,view,camera)
 vessels.update(t,dt,view,camera)
 ferry?.update(t,view,camera)
 harbour?.update(t,view)
 playgoers?.(t,view,camera)
 geese?.update(t,view)
 view.craft=vessels.fleet
 lightNearEye()
 const mixing=zones.filter(a=>a.root.visible&&a.sketch?.visible)
 try{
   for(const a of mixing)for(const apply of a.layers)apply(true)
   vision.draw(t,view,opts)
 }finally{
   for(const a of mixing)for(const apply of a.layers)apply(false)
 }
}
function pick(a,b){
 const ray=new T.Raycaster()
 ray.setFromCamera({x:a,y:b},camera)
 const targets=[land.terrain,vision.river]
 if(harbour?.root.visible)targets.push(harbour.root)
 for(const craft of vessels.fleet)if(craft.root.visible){
   targets.push(craft.hull)
   if(craft.landing)targets.push(craft.landing.root)
 }
 for(const zone of zones){
   if(zone.root.visible)targets.push(zone.root)
   else if(zone.sketch?.visible)targets.push(zone.sketch)
 }
 // Occluded levels of detail still participate in Three's generic
 // raycaster. Ignore entire hidden branches before testing triangles.
 const surfaces=[]
 for(const o of targets)o.traverseVisible(n=>{
   if(n.isMesh&&!n.userData.noTouch&&n.material?.visible!==false)surfaces.push(n)
 })
 const hits=ray.intersectObjects(surfaces,false)
 for(let group=hits[0]?.object;group;group=group.parent){
   const photo=group.userData.photoPoint?.(hits[0].point)
   if(photo)return {...hits[0].point,folio:photo.id,photo}
   const {access,folio}=group.userData
   if(access||folio)return {...hits[0].point,access,folio}
   if(group.userData.craftIndex!=null){
     const i=group.userData.craftIndex,a=vessels.fleet[i]
     return {x:a.root.position.x,z:a.root.position.z,craft:i}
   }
 }
 return hits[0]?.point
}
function project(x,y,z){
 probe.set(x,y,z).project(camera)
 const depth=camera.projectionMatrix.elements[14]/(probe.z+camera.projectionMatrix.elements[10])
 return {depth,u:(probe.x+1)/2,v:(1-probe.y)/2,visible:abs(probe.z)<1&&abs(probe.x)<1&&abs(probe.y)<1}
}
// Direct links also need floor geometry before pose() computes the eye.
// Run the same builders in batches so a close-up cannot bypass the loader.
function* buildZone(a){
 if(a.model)return
 if(a.prepare)while(!a.model){a.prepare();yield}
 else {a.build();yield}
}
let primed=false,reliefReady=false
for(const start of Array.isArray(opening)?opening:opening?[opening]:[]){
 const {x,z,span}=start
 if(span<200)for(const a of zones){
   if(hypot(x-a.x,z-a.z)<a.range&&detail(a,x,z,span)>0)yield* buildZone(a)
 }
 const view=pose(start,0,innerWidth,innerHeight)
 for(const a of zones){
   if(!inRange(a,view,hypot(a.x-x,a.z-z)))continue
   const level=detail(a,x,z,span)
   if(level>0){
     yield* buildZone(a)
     // Prime shared opaque stone and timber shaders once. Traversing
     // entire cities would compile invisible interiors on small screens.
     if(!primed){
       const mesh=a.root.getObjectByProperty('isMesh',true)
       if(mesh){vision.prepare(mesh);primed=true}
     }
   }
   if(level<1){
     const mark=sketch(a)
     if(!reliefReady){vision.prepare(mark);reliefReady=true}
     yield
   }
 }
}
return {vision,approach,dyeYard,loess,hexi,theatre,noria:habitat?.noria,fieldInk:habitat?.fieldInk,beiping,glazeYard,lanternFair,orchid,palace,courtAt,kites,paperMill,weaving,grove,vessels,geese,countryside,decor,studio,hearth,shop,grain,jiahu,surfSound,waterSound,origin,render,frame,pose,ground,blocks,pick,project,zones,land,canvas}
}
