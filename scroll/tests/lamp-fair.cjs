// node scroll/tests/lamp-fair.cjs — the sheet, its five hinges and the open top.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const name of ['vendor/lake-three','expanse/brush','expanse/places',
                   'expanse/lamp-stall','expanse/lamp-carp','expanse/lamp-paper','expanse/lamp-fair']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8'),env,{filename:name+'.js'})
}
const {THREE:T,ShanPlaces,ShanLampFair}=env
const root=new T.Group()
root.position.set(1727.75,21.5,-101.55)
const model=ShanLampFair(T,root)
const near=ShanPlaces.pose(ShanPlaces.lookup.lampStar.view)
function tick(t,view=near){
 model.update(t,1/60,true,null,false,null,view)
 root.updateMatrixWorld(true)
}
const find=name=>root.getObjectByName(name)
tick(0,{...near,span:240})
assert(!find('无骨花灯'))
tick(.1)
const sheet=find('一张五边形'),bulb=find('无骨花灯')
const corners=sheet.children.filter(a=>a.name==='折角')
assert.equal(corners.length,5)
const tip=a=>sheet.worldToLocal(a.getObjectByName('角尖').localToWorld(
 new T.Vector3().fromBufferAttribute(a.getObjectByName('角尖').geometry.attributes.position,2)))
const original=corners.map(tip)
for(const [i,a] of original.entries()){
 assert(Math.abs(a.distanceTo(original[(i+1)%5])-.10)<1e-7)
 assert(Math.abs(a.y)<1e-7)
}
const hold=model.hold('lampLeaf',{clientY:200},810,()=>.5,false)
hold.drag({clientY:120});tick(.2)
assert(corners.every(a=>tip(a).y>.029))
hold.drag({clientY:25});hold.release(false);tick(.3)
assert(model.state('lampLeaf'))
for(const [i,a] of corners.entries()){
 const p=tip(a),start=original[(i+1)%5],end=original[(i+4)%5]
 assert(p.y>=0&&p.y<.002)
 p.y=0
 assert(p.distanceTo(new T.Line3(start,end).closestPointToPoint(p,true,new T.Vector3()))<.00005)
}
model.toggle('lampLeaf',.4,true)
tick(.4)
assert(!model.state('lampLeaf'))
// Check the shared edges before separating the two rings and the base.
// 25 seams have two mating pieces. Five outer edges border the top opening.
const seams=new Map()
for(const g of bulb.children){
 const v=g.children[0].geometry.attributes.position
 const key=i=>new T.Vector3().fromBufferAttribute(v,i).toArray().map(x=>Math.round(x*1e6)).join(',')
 let k=0
 for(let face=0;face<(g.name==='灯底'?1:5);face++){
   const centre=key(k)
   for(let side=0;side<5;side++){
     assert.equal(key(k),centre)
     const edge=[key(k+1),key(k+5)].sort().join('/')
     seams.set(edge,(seams.get(edge)||0)+1)
     k+=9
     if(k<v.count&&key(k)!==centre&&key(k)===key(k-3))k+=3
   }
 }
 assert.equal(k,v.count)
}
assert.equal([...seams.values()].filter(n=>n===2).length,25)
assert.equal([...seams.values()].filter(n=>n===1).length,5)
const cell=find('无骨花灯'),lens=cell.children[0].children[0].material
assert(lens.color.r>.9)
model.toggle('lit',1);tick(1.4)
assert(lens.color.r<.5)
model.toggle('lampStar',1.4)
tick(2.6)
assert.equal(model.spread(),1)
const boxes=cell.children.map(o=>new T.Box3().setFromObject(o,true))
assert(boxes[0].max.y<boxes[1].min.y&&boxes[1].max.y<boxes[2].min.y)
model.hold('lampStar',{clientY:20},844,()=>2.8,true).release(true)
tick(2.9)
assert.equal(model.spread(),0)
const count=()=>{let calls=0,triangles=0
 root.traverseVisible(o=>{
   if(!o.isMesh)return
   calls++;triangles+=(o.geometry.index||o.geometry.attributes.position).count/3
 })
 return {calls,triangles}
}
const cost=count()
assert(cost.calls<30&&cost.triangles<28000)
tick(3,{...near,x:1600})
assert.equal(count().calls,0)
tick(3.1)
assert.deepEqual(count(),cost)
console.log('10 cm sheet, five folds, 11 panels, 25 seams, open rim, light and re-entry OK',cost)
