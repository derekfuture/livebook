// Check that a turn reveals the next group of ears without losing an
// in-frame root or refilling either GPU buffer when only the wind moves.
'use strict'
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const assert=require('node:assert/strict'),env=vm.createContext({})
env.window=env
for(const file of ['vendor/lake-three','expanse/rail','expanse/rice-hill','expanse/rice-field']){
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../src',file+'.js'),'utf8'),env,{filename:file})
}
const T=env.THREE,root=new T.Group()
root.position.set(1671.875,12,303.125)
const field=env.ShanRiceField.make(T,root,{ground:()=>12})
const layers=root.children.filter(m=>m.isInstancedMesh)
assert.equal(layers.length,2)
const roots=o=>Array.from({length:o.count},(_,i)=>{
 const a=o.instanceMatrix.array,m=i*16
 return new T.Vector3(a[m+12],a[m+13]+.8,a[m+14]).add(root.position)
})
const key=v=>[v.x,v.z].join(',')
const planted=layers.map(roots),v={x:root.position.x,z:root.position.z,span:1.2}
const total=layers.reduce((n,m)=>n+m.count,0),clip=new T.Frustum()
const camera=new T.PerspectiveCamera(55,1.6,.046,610)
camera.zoom=1.67
camera.updateProjectionMatrix()
const counts=[]
for(let k=0;k<16;k++){
 const a=k*Math.PI/8
 camera.position.set(v.x+1.15*Math.sin(a),12.89,v.z+1.15*Math.cos(a))
 camera.rotation.set(.062,a,0,'YXZ')
 camera.updateMatrixWorld()
 clip.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 field.update(k,0,true,camera,false,null,v)
 counts.push(layers.reduce((n,m)=>n+m.count,0))
 for(const [j,m] of layers.entries()){
   const shown=new Set(roots(m).map(key))
   for(const r of planted[j])if(clip.containsPoint(r))assert(shown.has(key(r)))
 }
 const versions=layers.map(o=>o.instanceMatrix.version)
 field.update(k+.5,0,true,camera,false,null,v)
 assert.deepEqual(layers.map(o=>o.instanceMatrix.version),versions)
}
assert(Math.max(...counts)<total*.6)
field.update(20,0,false,camera,false,null,{...v,span:220})
assert(layers.every(m=>!m.visible))
console.log({all:total,near:[Math.min(...counts),Math.max(...counts)],headings:counts.length})
