// node scroll/tests/outer-court.cjs — test the shipped geometry and walking code, offline.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const f of ['vendor/lake-three','expanse/brush','expanse/foot','expanse/palace-hall','expanse/palace-gate','expanse/outer-court']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),env,{filename:f+'.js'})
}
const {THREE:T,ShanPalace,ShanFoot}=env
const root=new T.Group(),court=ShanPalace(T,root),scale=.21
root.position.y=7.6
const V=(...p)=>new T.Vector3(...p)
function view(span,z=0){
 court.update(0,1/60,span<128,null,false,null,{x:0,z:z*scale,span})
 root.updateMatrixWorld(true)
 const meshes=[]
 root.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
 return meshes
}
const faces=m=>m.geometry.index.count/3
const distant=view(400)
assert.equal(distant.length,1)
assert(faces(distant[0])<500&&!root.getObjectByName('五凤楼'),'远眺时不应预建城楼')
const middle=view(110)
assert(faces(middle.find(o=>o.name==='五凤楼'))<3000)
function halls(meshes){
 for(const [name,z,h] of [['太和殿',-97,26.92],['中和殿',-164,19],['保和殿',-224,21.37]]){
   const visible=meshes.filter(o=>o.name===name)
   assert.equal(visible.length,1,name)
   const box=new T.Box3().setFromObject(visible[0]),center=box.getCenter(V())
   assert(Math.hypot(center.x,center.z-z*scale)<.05,name+' 偏离中轴')
   assert(Math.abs(box.min.y-root.position.y-8.13*scale)<.05,name+' 基座悬空')
   assert(Math.abs(box.getSize(V()).y-h*scale)<.12,name+' 脊高')
 }
}
halls(middle)
halls(view(4,-164))

// Mirror world.blocks' margin. ShanFoot.move subdivides each leg into
// ordinary walking steps, independently of the rays through the visible mesh.
const ground=(x,z)=>root.position.y+court.floor(x,z)
const blocked=(x,z)=>court.blocks.some(([l,r,a,b])=>x>l-.18&&x<r+.18&&z>a-.18&&z<b+.18)
const foot=ShanFoot({blocks:blocked,ground,frame:a=>({eyeX:a.x,eyeZ:a.z,reach:0})})
assert(blocked(7*scale,191*scale)&&blocked(8*scale,132*scale),'墩台和桥间水面须阻挡步行')
function walk(...points){
 const pos={yaw:0},eye=.37
 let last
 for(const [u,v,h=0] of points){
   const x=u*scale,z=v*scale,y=ground(x,z),p=V(x,y+eye,z),here=[u,v].join(',')
   const meshes=view(3.5,v)
   assert(!blocked(x,z)&&Math.abs(y-root.position.y-h*scale)<.01,'脚下高度 '+here)
   const hit=new T.Raycaster(p,V(0,-1,0),0,eye+.06).intersectObjects(meshes,false)[0]
   assert(hit&&Math.abs(hit.distance-eye)<.055,'实景缺少落脚面 '+here)
   if(last){
     foot.move(pos,x,z)
     assert(Math.hypot(pos.x-x,pos.z-z)<.001,'无法步行至 '+here)
     const ray=new T.Raycaster(last,p.clone().sub(last).normalize(),0,last.distanceTo(p))
     assert(!ray.intersectObjects(meshes,false).length,'视线被挡 '+here)
   }else Object.assign(pos,{x,z})
   last=p
 }
}
// Keep the two elbows of the posterns and the five bridge crowns on the path.
for(const s of [-1,1]){
 walk([s*27,215],[s*48,215],[s*48,160],[s*42,144],[s*42,128.67,1.19],[s*42,111])
 walk([s*14,286],[s*14,157],[s*16,148],[s*16,131.52,1.19],[s*16,114])
}
walk([0,298],[0,191],[0,145],[0,132,1.19],[0,119],[0,94.5],[0,87,3.9],[0,57,3.9],[0,49.5],
     [0,-61],[0,-67,2.71],[0,-69,5.42],[0,-71,8.13],[0,-76,8.13])
const ids=meshes=>meshes.map(m=>m.id)
assert.deepEqual(ids(view(400)),ids(distant))
assert.deepEqual(ids(view(110)),ids(middle))
console.log('午门五道门、内金水五桥、太和门至太和殿台阶、三大殿位置及远近景切换通过')
