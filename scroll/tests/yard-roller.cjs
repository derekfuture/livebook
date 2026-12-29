// node tests/yard-roller.cjs — pure geometry, no WebGL or browser.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const assert=require('node:assert/strict')
const ctx=vm.createContext({})
ctx.window=ctx
for(const file of ['vendor/lake-three','expanse/rail','expanse/yard-roller']){
  const name=path.resolve(__dirname,'../src',file+'.js')
  vm.runInContext(fs.readFileSync(name,'utf8'),ctx,{filename:name})
}
const T=ctx.THREE,root=new T.Group(),{pose}=ctx.ShanYardRoller.make(T,root)
const frame=root.getObjectByName('磙框绕立轴'),axle=root.getObjectByName('碾磙绕横轴')
const disk=root.getObjectByName('石砌碾台 · 碾盘与立轴')
const drum=root.getObjectByName('碾磙 · 小头朝内')
const pole=root.getObjectByName('木框 · 横轴与碾杆')
const p=new T.Vector3(),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
function place(a){
  pose(a);root.updateMatrixWorld(true)
}
place(0)
let calls=0,triangles=0,reach=0
const buffers=[]
root.traverse(o=>{
  if(!o.isMesh)return
  calls++;triangles+=o.geometry.index.count/3
  const {position,uv}=o.geometry.attributes
  buffers.push([o,o.geometry,position])
  assert.equal(position.count,uv.count)
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
    assert.ok(p.y>=-1e-7&&p.y<1.18)
    if(o===pole)reach=Math.max(reach,Math.hypot(p.x,p.z))
  }
})
assert.ok(reach>2&&reach<2.05)
assert.ok(calls<=5&&triangles<18000)
const tip=new T.Vector3(2.016,.915,-.315)
const staticMatrix=disk.matrixWorld.clone()
const d=drum.geometry.attributes.position
// Check the profile against a ray through the actual immobile bed.
const surface=(x,z)=>{
  ray.set(p.set(x,1.6,z),down)
  return ray.intersectObject(disk,false)[0].point.y
}
const h0=surface(.18,0),h1=surface(.68,0)
assert.ok(h0>h1)
close(h0,.69-.03*.18/.85)
close(h1,.69-.03*.68/.85)
const end=new T.Box3().setFromObject(drum,true)
close(end.max.x-end.min.x,.51)
const local=new T.Vector3()
for(const a of [0,.7,Math.PI/2,Math.PI,2*Math.PI,4.8,-.6,0]){
  place(a)
  assert.ok(disk.matrixWorld.equals(staticMatrix))
  const hand=tip.clone().applyMatrix4(frame.matrixWorld)
  close(hand.x,tip.x*Math.cos(a)+tip.z*Math.sin(a))
  close(hand.z,-tip.x*Math.sin(a)+tip.z*Math.cos(a))
  close(hand.y,.915)
  close(axle.rotation.x,-a*.425/.24)
  close(axle.position.y,.915)
  close(axle.position.x,.425)
  let clearance=Infinity
  for(let i=0;i<d.count;i++){
    local.fromBufferAttribute(d,i).applyMatrix4(drum.matrixWorld)
    const gap=local.y-(.69-.030*Math.hypot(local.x,local.z)/.85)
    clearance=Math.min(clearance,gap)
  }
  assert.ok(clearance>-.00005&&clearance<.00045,'contact '+clearance)
}
// For an infinitesimal forward push, the bottom midpoint has zero
// tangential velocity, the top moves with twice the centre's speed.
function trace(theta,y){
  place(theta)
  return new T.Vector3(0,y,0).applyMatrix4(axle.matrixWorld)
}
const tiny=.00001
close(trace(tiny,-.24).z/tiny,0)
close(trace(tiny,0).z/tiny,-.425)
close(trace(tiny,.24).z/tiny,-.85)
for(const [mesh,geo,pos] of buffers){
  assert.equal(mesh.geometry,geo);assert.equal(geo.attributes.position,pos)
}
console.log({calls,triangles,sweepRadius:+reach.toFixed(4)})
