// node tests/rice-hill.cjs — inspect the skinned geometry, no WebGL needed.
'use strict'
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm')
const assert=require('node:assert/strict')
const ctx=vm.createContext({})
ctx.window=ctx
for(const name of ['vendor/lake-three','expanse/rice-hill']){
  const file=path.resolve(__dirname,'../src',name+'.js')
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file})
}
const T=ctx.THREE,{root,update}=ctx.ShanRiceHill.make(T)
const surfaces=[]
root.traverse(m=>{if(m.isMesh)surfaces.push(m)})
assert.equal(surfaces.length,1)
const [mesh]=surfaces,{geometry:g,skeleton}=mesh,{position,color,skinWeight,skinIndex}=g.attributes
const triangles=g.index.count/3
assert.ok(triangles<40000)
const heads=new Map(),feet=[],ties=[],tint=new T.Color()
for(const b of skeleton.bones)if(b.name.startsWith('穗颈'))heads.set(b,[])
assert.ok(heads.size>10&&heads.size<20)
for(let i=0;i<position.count;i++){
  const bone=skeleton.bones[skinIndex.getX(i)]
  const second=skeleton.bones[skinIndex.getY(i)]
  assert.ok(bone&&second&&Math.abs(skinWeight.getX(i)+skinWeight.getY(i)-1)<1e-6)
  if(bone.name==='根际')feet.push(i)
  if(second.name==='布尾')ties.push(i)
  // The two base corners of each pedicel precede the husk base.
  if(heads.has(bone)&&tint.fromBufferAttribute(color,i).getHex()===0x9b9a44){
    const kernel=i+2,next=kernel+1
    const p=new T.Vector3().fromBufferAttribute(position,kernel)
    // Opposite sides follow the two rings of either the near or far grain.
    const d6=p.distanceTo(new T.Vector3().fromBufferAttribute(position,next+6))
    const tip=d6>=.008?next+6:next+8
    const length=p.distanceTo(new T.Vector3().fromBufferAttribute(position,tip))
    assert.ok(length>=.008&&length<=.0101,'husk length')
    heads.get(bone).push(kernel)
  }
}
assert.equal(feet.length,heads.size*6)
assert.ok(ties.length>60)
const counts=Array.from(heads.values(),q=>q.length)
assert.ok(counts.every(n=>n>=160&&n<=170))
const V=()=>new T.Vector3(),point=i=>mesh.getVertexPosition(i,V())
const base=feet.map(i=>V().fromBufferAttribute(position,i))
function pose(t){
  update(t)
  root.updateMatrixWorld(true)
  assert.equal(g,mesh.geometry)
  for(let i=0;i<feet.length;i++){
    const p=point(feet[i])
    assert.ok(p.distanceTo(base[i])<1e-6&&Math.abs(p.y)<1e-6,'wind lifted base')
    assert.ok(Math.hypot(p.x,p.z)<.05,'loose stems')
  }
}
pose(0)
const save=Array.from(heads.values(),v=>point(v[0]))
const bounds=new T.Box3().setFromObject(root,true)
assert.ok(bounds.max.y>1.1&&bounds.max.y<1.3)
const clothBox=new T.Box3().setFromPoints(ties.map(point))
assert.ok(clothBox.max.y<.8&&clothBox.min.y>.59&&clothBox.min.z>.08)
root.position.set(1671.5,12,304)
let movement=0
for(const t of [.5,1,2.1,4.53,9.1,27.2,0]){
  pose(t)
  let j=0
  for(const grains of heads.values()){
    const crown=new T.Box3().setFromPoints(grains.map(point))
    const delta=point(grains[0]).distanceTo(save[j++])
    if(!t)assert.ok(delta<1e-6,'wind time is not repeatable')
    movement=Math.max(movement,delta)
    assert.ok(crown.max.y-crown.min.y>.07,'weak droop')
    assert.ok(point(grains.at(-1)).y<crown.max.y-.066,'tip above crown')
    assert.ok(crown.max.y<1.3&&crown.min.y>.7)
  }
}
assert.ok(movement>.012&&movement<.125)
console.log({heads:heads.size,triangles,height:+bounds.max.y.toFixed(3),drift:+movement.toFixed(3)})
