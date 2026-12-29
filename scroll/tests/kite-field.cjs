// The four lines of 村居 and the two views of the kite share one scene.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const f of ['vendor/lake-three','expanse/land','expanse/brush','expanse/places',
                'expanse/kite-bank','expanse/kite-children','expanse/kite-swallow','expanse/kite-field']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),env,{filename:f+'.js'})
}
const {THREE:T,ShanLand,ShanPlaces,ShanKiteField,ShanKiteChildren,ShanKiteSwallow}=env
const scene=new T.Scene(),root=new T.Group()
const land=ShanLand(T,scene,{})
root.position.set(1225,.94,425)
scene.add(root)
let actors,swallow
env.ShanKiteChildren=(...a)=>actors=ShanKiteChildren(...a)
env.ShanKiteSwallow=(...a)=>swallow=ShanKiteSwallow(...a)
const field=ShanKiteField(T,root,land)
const near=ShanPlaces.pose(ShanPlaces.lookup.kiteFriends.view),far={...near,span:360}
const tick=(t,a=near)=>field.update(t,1/30,true,null,false,null,a)
for(const [x,z] of [[1.15,.7],[2.58,1.46],[5.8,-3]]){
 const y=land.ground(root.position.x+x,root.position.z+z)
 assert(Math.abs(y-root.position.y)<.01,'roots and feet on the bank at '+[x,z,y])
}
function cost(){
 let draws=0,faces=0
 root.traverseVisible(o=>{
   if(!o.isMesh&&!o.isLine)return
   draws++
   const g=o.geometry
   for(const attr of Object.values(g.attributes)){
     assert(attr.array.every(Number.isFinite),o.name+' finite attributes')
     assert.equal(attr.count,g.attributes.position.count,o.name+' attribute length')
   }
   if(o.isMesh)faces+=(g.index?.count||g.attributes.position.count)/3
 })
 return {draws,faces}
}
tick(0,far)
assert(!actors&&!swallow)
const distant=cost()
assert(distant.draws<=1&&distant.faces<2000)
tick(0)
const close=cost()
assert(close.draws<=14&&close.faces<55000)
const thread=root.getObjectByName('牵线').geometry.attributes.position
const fly=root.getObjectByName('风里的沙燕'),start=fly.position.clone()
const at=i=>new T.Vector3().fromBufferAttribute(thread,i)
let chord=0,travel=0
for(let k=0;k<1200;k++){
 tick(k/30)
 const tip=swallow.knot.clone().applyQuaternion(fly.quaternion).add(fly.position)
 assert(at(0).distanceTo(actors.hand)<1e-6)
 assert(at(thread.count-1).distanceTo(tip)<1e-6)
 const d=tip.distanceTo(actors.hand)
 if(!k)chord=d
 assert(Math.abs(d-chord)<1e-6)
 const p=fly.position.clone().add(root.position)
 assert(p.distanceTo(new T.Vector3(...ShanPlaces.lookup.kiteSky.pin))<.6)
 travel=Math.max(travel,fly.position.distanceTo(start))
}
assert(travel>.2)
tick(45,far)
assert.deepEqual(cost(),distant)
tick(0)
assert.deepEqual(cost(),close)
assert(fly.position.distanceTo(start)<1e-6)
console.log('Kite: bank, 1200 poses, return, flight stability.',{distant,close})
