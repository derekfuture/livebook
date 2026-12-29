// node scroll/tests/weaving.cjs — two picks through the shed, then a full hare run.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const f of ['vendor/lake-three','expanse/land','expanse/brush','expanse/places',
                'expanse/loom','expanse/hares','expanse/weaving']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),env,{filename:f+'.js'})
}
const {THREE:T,ShanLand,ShanWeaving,ShanPlaces}=env
const scene=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera()
const land=ShanLand(T,scene,{}),V=(...p)=>new T.Vector3(...p)
root.position.set(-337.5,5.38,-90.625)
scene.add(root)
const model=ShanWeaving(T,root,land)
const loom=ShanPlaces.pose(ShanPlaces.lookup.loom.view),track=ShanPlaces.pose(ShanPlaces.lookup.twoHares.view)
const distant={...loom,span:520}
function tick(t,view=loom){
 model.update(t,1/60,view.span<128,camera,false,null,view)
 root.updateMatrixWorld(true)
}
function budget(){
 let draws=0,triangles=0
 root.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry
   for(const a of Object.values(g.attributes)){
     assert(a.array.every(Number.isFinite),o.name+' attributes')
     assert.equal(a.count,g.attributes.position.count,o.name+' length')
   }
   draws++;triangles+=g.index.count/3
 })
 return {draws,triangles}
}
const find=name=>root.getObjectByName(name),box=o=>new T.Box3().setFromObject(o,true)
tick(0,distant)
const far=budget()
assert(far.draws>0&&far.draws<=2&&far.triangles<2500)
assert(!find('两综一梭')&&!find('双兔')&&!model.throwShuttle(0))
tick(1)
const near=budget()
assert(near.draws<=44&&near.triangles<100000)
const warp=find('经线 · 分穿两综'),shuttle=find('木梭与纬管'),reed=find('筘齿'),weft=find('纬线')
const cloth=find('靛青平纹 · 米白与绛色布边'),fell=box(warp).max.z
const {x,z}=root.position,beam=new T.Raycaster(V(x,box(cloth).max.y+.001,z-.2),V(0,0,1))
const depth=o=>beam.intersectObject(o,false)[0]?.point.z
// Sample the two adjacent threads straddling the centre tooth. The upper
// thread must swap sides before the shuttle can travel in the other direction.
function height(side){
 const ray=new T.Raycaster(V(x+side*.0039,8,z+shuttle.position.z),V(0,-1,0))
 return ray.intersectObject(warp,false)[0]?.point.y
}
function pick(t,dir){
 const beats=[],before=cloth.material.map.offset.y
 let open=false,crossed=false,packed=false
 assert(model.throwShuttle(t,b=>beats.push(b))&&model.busy)
 assert(!model.throwShuttle(t),'Overlapping throw')
 for(let i=1;i<=180&&model.busy;i++){
   tick(t+i/60)
   const u=dir*shuttle.position.x
   if(u<-.6&&!open)open=height(dir)-height(-dir)>.055
   if(Math.abs(u)<.06){
     const hull=box(shuttle)
     assert(open&&height(dir)>hull.max.y&&height(-dir)<hull.min.y,'Shuttle caught in warp')
     crossed=true
   }
   if(Math.abs(depth(reed)-fell)<.006){
     assert(crossed&&u>.6,'Beating before the shuttle is clear')
     packed ||= Math.abs(depth(weft)-fell)<.004
   }
 }
 assert(packed&&!model.busy&&dir*shuttle.position.x>.6&&depth(reed)<fell-.3,'Incomplete pick')
 assert.equal(Math.abs(cloth.material.map.offset.y-before),.5)
 assert.deepEqual(beats,[0,1,2,3])
}
pick(1,1)
pick(4,-1)

const hares=['灰褐野兔','深褐野兔'].map(find)
const runs=hares.map(o=>({feet:o.getObjectByName('前掌与后足'),path:new T.Box3(),low:Infinity,high:0}))
for(let i=0;i<=810;i++){
 tick(7+i/30,track)
 assert(find('双兔').visible&&hares[0].position.distanceTo(hares[1].position)>.25)
 hares.forEach((o,j)=>{
   const r=runs[j],p=o.getWorldPosition(V()),gap=box(r.feet).min.y-land.ground(p.x,p.z)
   r.path.expandByPoint(p)
   r.low=Math.min(r.low,gap);r.high=Math.max(r.high,gap)
 })
}
for(const r of runs){
 assert(r.path.getSize(V()).x>3,'Hare did not run')
 assert(Math.abs(r.low)<.003&&r.high>.02&&r.high<.08,'Foot clearance '+[r.low,r.high])
}
tick(35,distant)
assert.deepEqual(budget(),far)
tick(36)
assert.deepEqual(budget(),near)
console.log('木兰诗 · 双综换口、往返过梭、打纬与双兔起落通过',{far,near})
