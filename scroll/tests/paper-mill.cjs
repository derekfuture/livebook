// node scroll/tests/paper-mill.cjs — one screen across the two leaves.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const f of ['vendor/lake-three','expanse/land','expanse/brush','expanse/places',
                'expanse/paper-court','expanse/paper-sieve','expanse/paper-mill']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),env,{filename:f+'.js'})
}
const {THREE:T,ShanLand,ShanPaperMill,ShanPlaces}=env
const scene=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera()
const land=ShanLand(T,scene,{}),V=(...p)=>new T.Vector3(...p)
root.position.set(-759.375,.49,125)
scene.add(root)
const model=ShanPaperMill(T,root,land),vat=root.getObjectByName('抄纸槽')
const near=ShanPlaces.pose(ShanPlaces.lookup.paperDip.view)
const far={...near,span:360}
function tick(t,view=near){
 model.update(t,1/24,view===near,camera,false,null,view)
 root.updateMatrixWorld(true)
}
function stats(){
 let draws=0,faces=0
 root.traverseVisible(o=>{
   if(!o.isMesh||!o.material.visible)return
   const g=o.geometry
   for(const attr of Object.values(g.attributes)){
     assert(attr.array.every(Number.isFinite),o.name+' attributes')
     assert.equal(attr.count,g.attributes.position.count,o.name+' length')
   }
   faces+=(g.index?.count||g.attributes.position.count)/3
   draws++
 })
 return {draws,faces}
}
for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++)
 assert(Math.abs(land.height(root.position.x+x,root.position.z+z)-.49)<1e-5,'yard floor')
tick(0,far)
assert.equal(vat.children.length,0)
const distant=stats()
assert(distant.draws<=1&&distant.faces<2500)
tick(0)
const count=vat.children.length
assert(count>0)
camera.position.copy(root.position).add(V(0,2,1.52))
camera.lookAt(root.position.clone().add(V(0,.87,0)))
camera.updateMatrixWorld(true)
let beats=[]
const hear=i=>beats.push(i)
model.dip(0,hear)
let draws=0,faces=0
for(let i=1;i<=96;i++){
 const t=i/24
 tick(t)
 assert(model.hit(camera,.5,.5),'screen missed at '+t)
 if(i%8===0){
   const a=stats()
   draws=Math.max(draws,a.draws)
   faces=Math.max(faces,a.faces)
 }
 tick(t,far)
}
assert.deepEqual(beats,[0,1,2])
assert.equal(model.progress(),1)
assert(draws<=12&&faces<50000)
assert.deepEqual(stats(),distant)
assert.equal(vat.children.length,count)
tick(4)
model.dip(4,hear)
tick(4.4);tick(4.8)
const at=model.progress()
model.dip(4.8,hear)
function waterVersions(){
 const versions=[]
 vat.traverse(o=>{if(o.isInstancedMesh)versions.push(o.instanceMatrix.version)})
 return versions
}
const paused=waterVersions()
assert(paused.length)
tick(5.3)
assert.equal(model.progress(),at)
assert.deepEqual(waterVersions(),paused)
model.dip(5.3,hear)
for(let i=1;i<=14;i++)tick(5.3+i/4)
assert.equal(model.progress(),1)
assert.deepEqual(beats,[0,1,2,0,1,2])
beats=[]
const hand=model.hold(220,600,()=>9,hear)
hand.drag({clientY:344})
assert.equal(model.progress(),.4)
hand.drag({clientY:210})
hand.release(false)
assert.equal(model.progress(),1)
assert.deepEqual(beats,[0,1,2])
const short=model.hold(200,600,()=>9)
short.drag({clientY:284})
const dipped=model.progress()
assert(dipped>.285&&dipped<.4)
short.drag({clientY:264})
assert(model.progress()>dipped)
short.drag({clientY:160});short.release(false)
assert.equal(model.progress(),1)
model.dip(8.8,hear)
tick(9)
tick(10,far)
tick(13)
assert(model.progress()<.17)
assert.deepEqual(beats,[0,1,2])
console.log('PASS paper mill',{distant,draws,faces})
