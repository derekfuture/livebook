// node tests/timber-house.cjs — inspect the built model without the DOM.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const ctx=vm.createContext({})
ctx.window=ctx
for(const name of ['vendor/lake-three','expanse/rail','expanse/places','expanse/timber-house','expanse/beiping']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8'),ctx,{filename:name})
}
const {THREE:T,ShanPlaces}=ctx,root=new T.Group()
root.position.set(1522,4.5,-56)
const yard=ctx.ShanBeiping(T,root),camera=new T.PerspectiveCamera(55,1.69,.01,120)
function step(id,houseMask=0){
  const view=ShanPlaces.pose(ShanPlaces.lookup[id].view)
  yard.update(1,1/60,true,camera,false,null,{...view,houseMask})
  root.updateMatrixWorld(true)
}
step('beiping')
assert(!root.getObjectByName('木案与台基'),'do not build models over distant roofs')
step('timberHouse')
const table=root.getObjectByName('木案与台基'),stand=table.parent
const beams=root.getObjectByName('四榀梁架与檩枋'),walls=root.getObjectByName('围护与门窗'),roof=root.getObjectByName('两坡瓦顶')
const box=new T.Box3().setFromObject(table)
assert(box.min.y<=4.50001&&box.min.y>4.495,'feet should meet or bed slightly into the street')
assert(box.max.x<1522&&box.min.x>1516.45&&box.min.z>-50.55,'check west wall and side buildings')
assert(yard.blocks.some(([l,r,b,f])=>l<=-4.3&&r>=-2.26&&b<6&&f>7))
assert(!yard.blocks.some(([l,r,b,f])=>l<1.9&&r>1.9&&b<6&&f>5.2),'gate blocked')
const point=(x,y,z)=>stand.localToWorld(new T.Vector3(x,y,z))
const hits=(mesh,p,d)=>new T.Raycaster(point(...p),new T.Vector3(...d)).intersectObject(mesh,false)
// A horizontal ray must meet four supporting posts in each row. The
// curved surface of each post may contribute two hits on each side.
for(const z of [-.441,-.294,.294,.441]){
  const edges=hits(beams,[-1,1,z],[1,0,0]).map(h=>h.distance)
  const unique=edges.filter((x,i)=>!i||x-edges[i-1]>.0001)
  assert.equal(unique.length,8)
  for(const [i,x] of [-.825,-.3,.3,.825].entries())
    assert(Math.abs((unique[i*2]+unique[i*2+1])/2-1-x)<.001)
}
// All seven purlins cross the central bay. The wall heads meet the lintels.
for(const z of [-.441,-.294,-.147,0,.147,.294,.441])
  assert(hits(beams,[.1,2,z],[0,-1,0]).length)
for(const z of [-.294,.294]){
  const top=hits(walls,[.1,2,z],[0,-1,0])[0].point.y
  const lintel=hits(beams,[.1,1,z],[0,1,0])[0].point.y
  assert(top>=lintel-.001)
}
for(const mask of [0,2,3,1,0]){
  step('timberHouse',mask)
  assert.equal(roof.visible,!(mask&1))
  assert.equal(walls.visible,!(mask&2))
  assert(beams.visible&&table.visible)
  assert.equal(stand.children.length,5)
}
step('timberSide',3)
assert(!roof.visible&&!walls.visible&&stand.visible)
step('beiping')
assert(!stand.visible)
const triangles=stand.children.reduce((n,o)=>n+o.geometry.index.count/3,0)
console.log('Four frames, three bays, four enclosure states, free gate, local draws and triangles:',stand.children.length,triangles)
