// node scroll/tests/glaze-studies.cjs
// Geometry and interaction in the lane. No source plates or PDF files.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const env=vm.createContext({})
env.window=env
for(const f of ['vendor/lake-three','expanse/border','expanse/land','expanse/brush',
                'expanse/places','expanse/glaze-bench','expanse/glaze-studies']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8'),env,{filename:f+'.js'})
}
const {THREE:T,ShanPlaces}=env
const scene=new T.Scene(),land=env.ShanLand(T,scene,{}),root=new T.Group()
root.position.set(25.18,3.3,-81.62)
scene.add(root)
const yard=env.ShanGlazeYard(T,root),camera=new T.PerspectiveCamera(55,1,.01,100)
const at=id=>ShanPlaces.pose(ShanPlaces.lookup[id].view)
function step(id,hush=false){
 yard.update(1,1/60,true,camera,hush,null,at(id))
 root.updateMatrixWorld(true)
}
function inspect(){
 let draws=0,triangles=0
 root.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name)
   triangles+=(g.index?.count||g.attributes.position.count)/3
   draws++
 })
 return {draws,triangles}
}
step('moonPass')
const empty={draws:0,triangles:0}
assert.deepEqual(inspect(),empty)
assert(!root.getObjectByName('承板'))
step('glazeYard')
const near=inspect(),ray=new T.Raycaster(),V=(...a)=>new T.Vector3(...a)
const table=root.children[0].children.filter(obj=>obj.isMesh)
const matches=[]
for(const [i,id] of ['stripeCamel','lozengeCamel'].entries()){
 const fig=root.getObjectByName(i?'菱格毯习作':'竖纹毯习作')
 assert(fig)
 const foot=fig.getObjectByName('承板'),model=fig.getObjectByName('驼与伎乐')
 const extent=o=>new T.Box3().setFromObject(o)
 const base=extent(foot),clay=extent(model)
 assert(Math.abs(base.min.y-3.3-.795)<1e-5)
 assert(Math.abs(clay.min.y-base.max.y)<1e-5)
 assert(clay.min.x>base.min.x&&clay.max.x<base.max.x)
 assert(clay.min.z>base.min.z&&clay.max.z<base.max.z)
 for(const x of [-.225,0,.225])for(const z of [-.12,0,.12]){
   const point=fig.localToWorld(V(x,1,z))
   assert(Math.abs(land.ground(point.x,point.z)-root.position.y)<.001)
   ray.set(point,V(0,-1,0))
   const support=ray.intersectObjects(table,false)[0]
   assert(support&&Math.abs(support.point.y-base.min.y)<1e-5,'unsupported base')
 }
 const p=at(id)
 camera.position.set(p.x,4.92,p.z+1.17)
 camera.lookAt(p.x,4.41,p.z)
 camera.updateMatrixWorld(true)
 assert.equal(yard.pick(camera,.5,.5),id)
 const m=model.children[0].material,shader={vertexShader:'',fragmentShader:'',uniforms:{}}
 m.onBeforeCompile(shader)
 matches.push(shader.uniforms.bodyOnly)
 assert.equal(yard.bare(id),false)
}
yard.toggle('stripeCamel')
step('stripeCamel')
assert(matches[0].value>0&&matches[0].value<1)
step('stripeCamel',true)
assert.deepEqual(matches.map(m=>m.value),[1,0])
yard.toggle('stripeCamel');yard.toggle('lozengeCamel')
step('lozengeCamel',true)
assert.deepEqual(matches.map(m=>m.value),[0,1])
step('desert')
assert.deepEqual(inspect(),empty)
assert(!yard.pick(camera,.5,.5))
step('glazeYard')
assert.deepEqual(inspect(),near)
assert(yard.bare('lozengeCamel'))
console.log('Glaze studies, surface contacts, ray hits and independent finishes OK',near)
