// node scroll/tests/water-village.cjs — the shipped terrain, boats and two rides, offline.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({reduce:false})
env.window=env
for(const f of ['vendor/lake-three','expanse/brush','expanse/places','expanse/land','expanse/motion',
                'expanse/white-boat','expanse/water-stage','expanse/water-village']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),env,{filename:f+'.js'})
}
const {THREE:T,ShanPlaces,ShanLand,ShanOpera,ShanMotion}=env
const scene=new T.Scene(),root=new T.Group(),land=ShanLand(T,scene,{})
const V=(...p)=>new T.Vector3(...p),find=name=>root.getObjectByName(name)
const view=id=>ShanPlaces.pose(ShanPlaces.lookup[id].view)
const [x,,z]=ShanPlaces.lookup.operaStage.pin
root.position.set(x,0,z);scene.add(root)
const model=ShanOpera.build(T,root,land),dt=1/24
function tick(t,ride,state){
 model.update(t,dt,state.span<128,null,false,ride,state)
 root.updateMatrixWorld(true)
}
function meshes(span){
 tick(0,null,{...view('operaStage'),span})
 const ids=[]
 root.traverseVisible(o=>{if(o.isMesh)ids.push(o.id)})
 return ids
}
const far=meshes(520)
assert(far.length&&!find('白篷航船'))
for(const id of ['beiping','switchback','commute','gusu']){
 tick(0,null,view(id))
 assert(!find('白篷航船'),id+' should not construct the actors and boats')
}
const near=meshes(8)
assert(!near.some(id=>far.includes(id)))
const ship=find('白篷航船'),hull=find('白篷航船 · 舱板与同伴'),bank=find('岸边树影与看戏人')
const blades=ship.getObjectsByProperty('name','橹叶')
assert.equal(blades.length,2)
hull.geometry.computeBoundingBox()
const size=hull.geometry.boundingBox.getSize(V())
assert(Math.abs(size.z-8.4)<.1&&Math.abs(size.x-2.4)<.1)

// Project actual vertices on horizontal axes. A positive gap on any axis
// separates the two silhouettes, including the blade's changing inclination.
const axes=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)])
const v=V(),minima={船底:Infinity,橹叶:Infinity,船间投影:Infinity,码头:Infinity}
function survey(mesh,key,project=true,filter=()=>true){
 const points=mesh.geometry.attributes.position,limits=axes.map(()=>[Infinity,-Infinity])
 let gap=Infinity,low=Infinity
 for(let i=0;i<points.count;i++){
   v.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld)
   if(!filter(v))continue
   low=Math.min(low,v.y)
   if(key)gap=Math.min(gap,v.y-land.ground(v.x,v.z))
   if(project)for(let j=0;j<axes.length;j++){
     const a=axes[j],d=v.x*a[0]+v.z*a[1],l=limits[j]
     if(d<l[0])l[0]=d
     if(d>l[1])l[1]=d
   }
 }
 if(key){
   assert(low<0&&gap>0,mesh.name+' 出水或触底 '+gap)
   minima[key]=Math.min(minima[key],gap)
 }
 return limits
}
function separate(a,b,key){
 const gap=Math.max(...a.map(([lo,hi],i)=>Math.max(lo-b[i][1],b[i][0]-hi)))
 assert(gap>0,key+' 间隙 '+gap)
 minima[key]=Math.min(minima[key],gap)
}
const dark=root.getObjectsByProperty('name','乌篷船'),fish=root.getObjectsByProperty('name','渔舟')
assert.equal(dark.length,11)
const dock=survey(bank,null,true,p=>p.x<1460)
assert.equal(fish.length,3)
const boats=[...dark,...fish],fixed=boats.map(g=>survey(g.children[0],'船底'))
for(let i=0;i<boats.length;i++)for(let j=0;j<i;j++)separate(fixed[i],fixed[j],'船间投影')
// Locate each lamp on the actual mesh. Check the projecting arm and
// that its post starts in the foredeck, not in the water beside the boat.
const lamps=fish.map(g=>{
 const box=new T.Box3(),bow=g.children[0].geometry.boundingBox.max.z
 const anchor=g.localToWorld(V(0,0,bow))
 survey(find('灯下'),null,false,p=>{
   if(Math.hypot(p.x-anchor.x,p.z-anchor.z)<.52)box.expandByPoint(p)
 })
 assert(!box.isEmpty(),'渔船缺灯')
 const lamp=box.getCenter(V()),base=g.localToWorld(V(0,0,bow*.8))
 assert(lamp.y>.7&&lamp.y<1.5)
 const deck=new T.Raycaster(base.clone().setY(1),V(0,-1,0),0,1).intersectObject(g.children[0])[0]
 assert(deck,'杆脚下无船板')
 const post=new T.Box3()
 survey(bank,null,false,p=>{
   if(Math.hypot(p.x-base.x,p.z-base.z)<.04)post.expandByPoint(p)
 })
 assert(post.min.y<=deck.point.y&&post.min.y>0&&post.max.y>box.max.y,'挑杆未落在船板上')
 const arm=new T.Raycaster(lamp,V(0,1,0),0,.45).intersectObject(bank)[0]
 assert(arm&&arm.point.y>=box.max.y,'灯上缺横杆')
 return lamp
})
const glints=find('渔火碎影'),ripples=glints.geometry.attributes.position
assert(glints.material.depthTest&&!glints.material.depthWrite&&glints.userData.noTouch)
function strokes(){
 const pts=[]
 for(let i=0;i<ripples.count;i++){
   v.fromBufferAttribute(ripples,i).applyMatrix4(glints.matrixWorld)
   if(v.y>0&&v.y<.05)pts.push(v.clone())
 }
 return pts
}
tick(0,null,view('operaSail'))
const before=strokes()
tick(.41,null,view('operaSail'))
const after=strokes()
for(const lamp of lamps){
 const near=p=>Math.hypot(p.x-lamp.x,p.z-lamp.z)<5.8
 assert(before.filter(near).length>20&&before.some((p,i)=>near(p)&&p.distanceTo(after[i])>.02),'渔火没有随水破碎')
}
function visible(eye,aim){
 const ray=new T.Raycaster(eye,aim.clone().sub(eye).normalize(),0,eye.distanceTo(aim)-.04)
 return !ray.intersectObjects([land.terrain,bank,ship,...boats],true).length
}
// The carriage of the bow and the default viewing direction diverge
// briefly. Both signed hand offsets survive the glance, stopping and
// reopening the shared view (same yaw origin as waymark.js).
const facing=a=>V(-Math.sin(a.yaw),0,-Math.cos(a.yaw))
const seat=a=>V(a.x,a.deckY,a.z).addScaledVector(facing(a),-a.span*.959)
for(const offset of [-.87,.93]){
 const state=view('operaSail'),manual=view('operaSail')
 manual.yaw+=offset
 for(const m of [0,9,18,21,24,30,32,38,44,52,163]){
   const ride={id:'operaSail',m,still:true},p=ShanOpera.platform(m,0)
   ShanMotion.attach(ride,state,0)
   ShanMotion.attach(ride,manual,0)
   assert(Math.cos(manual.yaw-state.yaw-offset)>1-1e-12,'主动环顾丢失')
   const saved={...manual,operaYaw:ShanOpera.ride.platform(m,0).yaw}
   ShanMotion.attach(ride,saved,0)
   assert(Math.abs(saved.yaw-manual.yaw)<1e-7,'重进停舟视线漂移')
   assert(seat(manual).distanceTo(seat(state))<1e-6,'转头时眼睛离开甲板')
   tick(0,ride,manual)
   assert(Math.cos(ship.rotation.y-p.yaw)>1-1e-12,'手动转头不能改变船的朝向')
   assert(ship.getWorldPosition(V()).distanceTo(V(p.x,p.y,p.z))<.001,'手动转头不能改变船位')
   if(!m||m>=52)assert(Math.abs(state.operaYaw-p.yaw)<1e-7,'首尾没有回到原航向')
   if(offset<0&&m>0&&m<40){
     tick(0,ride,state)
     const eye=seat(state),forward=facing(state)
     const inFrame=lamps.filter(lamp=>forward.angleTo(lamp.clone().sub(eye))<.195&&visible(eye,lamp))
     assert(inFrame.length>0,'竖屏视野内无灯 '+m)
   }
 }
}
function voyage(id,track){
 const ride=ShanMotion.begin(id),state=view(id),target=V(x,3.4,z)
 assert.equal(ride.m,track.start)
 let last,steps=0
 for(;;){
   assert(++steps<60/dt,id+' 行舟超时')
   const t=steps*dt,p=track.platform(ride.m,t)
   ShanMotion.attach(ride,state,t)
   tick(t,ride,state)
   const pos=ship.getWorldPosition(V())
   assert(ship.visible&&pos.distanceTo(V(p.x,p.y,p.z))<.001)
   if(last){
     const delta=pos.clone().sub(last)
     assert(delta.length()<.3&&delta.dot(ship.getWorldDirection(V()))>0,id+' 航向或步长 '+ride.m)
   }
   last=pos
   const close=boats.map((g,i)=>pos.distanceTo(g.getWorldPosition(V()))<12?i:-1).filter(i=>i>=0)
   for(const mesh of [hull,...blades]){
     const shape=survey(mesh,mesh===hull?'船底':'橹叶',close.length||p.x<1466)
     if(p.x<1466)separate(shape,dock,'码头')
     for(const i of close)separate(shape,fixed[i],'船间投影')
   }
   if(id==='operaSail'&&(steps===6/dt||steps===20/dt)){
     const forward=facing(state),eye=seat(state)
     if(steps===6/dt){
       assert(visible(eye,lamps[0])&&!visible(eye,target),'接近渔船时尚未绕过松柏林')
       assert(eye.distanceTo(lamps[0])<16)
     }else{
       assert(visible(eye,target)&&forward.angleTo(target.clone().sub(eye))<.16,'转过弯才看见台口')
     }
   }
   if(steps===1||ride.still){
     const forward=facing(state),eye=seat(state)
     if(ride.m===0){
       assert(!visible(eye,target),'起行山嘴应遮住戏台')
       const angles=lamps.map(lamp=>{
         assert(visible(eye,lamp),'起行有灯被遮挡')
         const dir=lamp.clone().sub(eye)
         assert(forward.angleTo(dir)<.2,'灯超出船头视线')
         return Math.atan2(dir.z,dir.x)
       }).sort((a,b)=>a-b)
       assert(angles.slice(1).every((a,i)=>a-angles[i]>.02),'渔火重叠')
     }else{
       assert(visible(eye,target)&&forward.angleTo(target.clone().sub(eye))<.25,id+' 回望台口')
     }
   }
   if(ride.still)break
   ShanMotion.next(ride,dt)
 }
 assert.equal(ride.m,track.end)
}
voyage('operaSail',ShanOpera.ride)
voyage('operaWake',ShanOpera.back)
for(let i=0;i<=90;i++){
 tick(i/24,{id:'operaWake',m:ShanOpera.back.start,still:true},{...view('operaWake'),turnBoat:i/90})
 for(const mesh of [hull,...blades]){
   const shape=survey(mesh,mesh===hull?'船底':'橹叶')
   for(const other of fixed)separate(shape,other,'船间投影')
 }
}
// A pause changes the phase of the stroke over the shoal.
for(const [id,m] of [['operaSail',115],['operaWake',104]]){
 const swing=blades.map(()=>new T.Box3())
 for(let i=0;i<=24;i++){
   tick(i/12,{id,m},{...ShanOpera.platform(m,0),span:2})
   blades.forEach((o,j)=>{
     survey(o,'橹叶',false)
     const p=o.geometry.attributes.position
     swing[j].expandByPoint(o.localToWorld(V().fromBufferAttribute(p,p.count-1)))
   })
 }
 for(const b of swing)assert(b.getSize(V()).length()>.6,'橹叶没有划动')
}
for(let i=0;i<2;i++){
 assert.deepEqual(meshes(520),far)
 assert.deepEqual(meshes(8),near)
}
console.log('社戏 · 往返行舟、两橹、船群、渔灯承托与碎影、转头与视线及远近切换通过，最小间隙（米）',minima)
