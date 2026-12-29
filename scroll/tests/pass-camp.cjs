// node scroll/tests/pass-camp.cjs — ground contacts, reins and close-up cup.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const f of ['vendor/lake-three','expanse/border','expanse/land','expanse/brush','expanse/places',
                'expanse/weicheng','expanse/pass-cups','expanse/pass-camp']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),env,{filename:f+'.js'})
}
const {THREE:T,ShanLand,ShanPassCamp,ShanPlaces}=env
const scene=new T.Scene(),root=new T.Group(),land=ShanLand(T,scene,{})
root.position.set(16.9,5.47,-231.15)
scene.add(root)
const camp=ShanPassCamp(T,root,land)
const step=(name,t=0)=>{
 camp.update(t,1/60,true,null,false,null,ShanPlaces.pose(ShanPlaces.lookup[name].view))
 root.updateMatrixWorld(true)
}
const count=()=>{
 let draws=0,triangles=0
 root.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry
   assert(g.attributes.position.array.every(Number.isFinite),o.name)
   triangles+=(g.index?.count||g.attributes.position.count)/3
   draws++
 })
 return {draws,triangles}
}
const find=name=>{const o=root.getObjectByName(name);assert(o,name);return o}
step('desert')
assert.deepEqual(count(),{draws:0,triangles:0})
assert(!root.getObjectByName('鞍马'))
step('passFeast')
const near=count()
const v=new T.Vector3()
function points(name,fn){
 const o=find(name),pos=o.geometry.attributes.position
 for(let i=0;i<pos.count;i++)fn(v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld),i)
}
const feet=new Set()
points('鞍与鞯',(p,i)=>{
 const d=p.y-land.ground(p.x,p.z)
 assert(d>-.009,'hoof below ground')
 if(d<.012){
   const a=find('鞍马').worldToLocal(p)
   feet.add(Math.sign(a.x)+','+Math.sign(a.z))
 }
})
assert.equal(feet.size,4)
for(const name of ['青白玉薄沿圈足盏','背月的玉盏','栗釉陶壶、短流与扁鋬']){
 let y=Infinity
 points(name,p=>{y=Math.min(y,p.y)})
 assert(Math.abs(y-(root.position.y+.633))<.0001,name+' base '+y)
}
const peg=root.localToWorld(new T.Vector3(-.24,1.27,-2.22)),tips=[]
const rope=find('缰绳'),p=rope.geometry.attributes.position
for(const t of [0,.5,1.5,2,7,10,18]){
 step('passHorse',t)
 const end=v.fromBufferAttribute(p,p.count-1).applyMatrix4(rope.matrixWorld)
 assert(end.distanceTo(peg)<.009,'loose rein')
 tips.push(v.fromBufferAttribute(p,0).applyMatrix4(rope.matrixWorld).clone())
}
assert(tips.some(pt=>pt.distanceTo(tips[0])>.04),'horse should move')
step('desert')
assert.deepEqual(count(),{draws:0,triangles:0})
step('jadeCup')
assert.deepEqual(count(),near)
assert.equal(find('缰绳'),rope)
console.log('Pass camp contacts, motion, return OK',near)
