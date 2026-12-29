// node tests/han-eave.cjs — exercise the actual geometry with the shipped THREE.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const ctx=vm.createContext({console})
ctx.window=ctx
for(const f of ['vendor/lake-three.js','expanse/han-eave.js']){
 const file=path.resolve(__dirname,'../src',f)
 vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file})
}
const T=ctx.THREE,v=(...a)=>new T.Vector3(...a)
const site={x:-731.08,y:4.17,z:-88.42},origin=v(site.x,site.y,site.z)
const parent=new T.Group()
parent.position.set(-735,4,-90)
const eave=ctx.ShanHanEave.make(T,parent,site),other=ctx.ShanHanEave.make(T,parent,site)
const obj=name=>eave.group.getObjectByName(name)
const beam=obj('衬木'),pans=obj('四片板瓦'),tile=obj('汉并天下 · 带当筒瓦'),sides=obj('两侧卷云纹筒瓦')
const slope=tile.parent,axis=v(1,0,0),angle=Math.PI*16/180,up=v(0,1,0).applyAxisAngle(axis,angle)
const point=(x,y,z)=>v(x,y,z).applyAxisAngle(axis,angle).add(origin)
const near=(a,b,label)=>assert(Math.abs(a-b)<1e-6,label+' '+a+' / '+b)
const meshes=[beam,pans,tile,sides]
let triangles=0
for(const mesh of meshes){
 const g=mesh.geometry
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),mesh.name)
 assert(g.index.array.every(i=>i<g.attributes.position.count))
 triangles+=g.index.count/3
}
assert(triangles<20000)
near(slope.rotation.x,angle,'pitch')
near(eave.group.getWorldPosition(v()).distanceTo(origin),0,'translated parent')
parent.updateMatrixWorld(true)
// Check each independent horizontal bearing and all four pan/board contacts.
const roots=beam.geometry.attributes.position
for(const z of [-.110,-.465])for(const x of [-.613,.613])for(const dz of [-.028,.028]){
 const corner=v(x,-.105,z+dz)
 assert(roots.array.some((_,i)=>i%3===0&&v().fromBufferAttribute(roots,i/3).distanceTo(corner)<1e-6),'bearing')
}
function hit(mesh,x,z){
 const cast=new T.Raycaster(point(x,.45,z),up.clone().negate())
 return cast.intersectObject(mesh,false).map(h=>.45-h.distance)
}
for(const x of [-.465,-.155,.155,.465])for(const z of [-.12,-.25,-.45]){
 const y=hit(pans,x,z)
 assert(y.length>=2)
 near(y.at(-1),hit(beam,x,z)[0],'pan on board')
 near(y[0]-y.at(-1),.016,'pan wall')
}
for(const x of [-.310,0,.310])assert.equal(hit(pans,x,-.25).length,0,'separate pans')
// The pan cross-section is extruded along the entire rake. Build its actual
// linear envelope from vertices. For each cover triangle the minimum gap
// occurs at a corner or where an edge passes a break in the envelope.
const profile=new Map(),p=pans.geometry.attributes.position
for(let i=0;i<p.count;i++){
 const x=p.getX(i)
 profile.set(x,Math.max(profile.get(x)??-Infinity,p.getY(i)))
}
const knots=[...profile.keys()].sort((a,b)=>a-b)
function bed(x){
 const i=knots.findIndex(k=>k>=x)
 assert(i>0,'cover outside pan bed')
 const a=knots[i-1],b=knots[i]
 return profile.get(a)+(profile.get(b)-profile.get(a))*(x-a)/(b-a)
}
for(const mesh of [tile,sides]){
 const g=mesh.geometry,coords=g.attributes.position
 const contact=new Set()
 for(let i=0;i<g.index.count;i+=3){
   const face=[0,1,2].map(j=>v().fromBufferAttribute(coords,g.index.getX(i+j)))
   // The projecting disc is in front of the pans and clears their front edge.
   if(face.every(a=>a.z>-.039+1e-6))continue
   for(let j=0;j<3;j++){
     const a=face[j],b=face[(j+1)%3],gap=a.y-bed(a.x)
     assert(gap>=-1e-6,'tile through pan')
     if(Math.abs(gap)<1e-6)contact.add(a.x)
     if(a.x===b.x)continue
     for(const x of knots){
       const t=(x-a.x)/(b.x-a.x)
       if(t>0&&t<1)assert(a.y+(b.y-a.y)*t>=profile.get(x)-1e-6,'cover edge through pan')
     }
   }
 }
 assert.equal(contact.size,mesh===tile?2:4,mesh.name+' two feet per cover')
}
const front=tile.geometry.attributes.position
const ring=[]
for(let i=0;i<front.count;i++)if(front.getZ(i)>-.0321)ring.push(v().fromBufferAttribute(front,i))
near(Math.max(...ring.map(v=>Math.hypot(v.x,v.y))),.085,'17 cm face')
assert(ring.some(v=>v.length()>.025&&v.length()<.06&&v.z>-.003),'raised lettering')
const eye=new T.PerspectiveCamera(42,1,.005,6)
function sight(focus){
 eye.position.copy(focus).add(v(0,0,.8));eye.lookAt(focus);eye.updateMatrixWorld()
 return eave.pick(eye,.5,.5)
}
const closed=tile.getWorldPosition(v()),before=pans.geometry.attributes.color.array.slice()
const travel=Array.from({length:156},(_,i)=>i)
for(const i of travel.concat([...travel].reverse())){
 eave.show(i/155)
 const actual=tile.getWorldPosition(v()),expected=closed.clone().addScaledVector(up,i/1000)
 near(actual.distanceTo(expected),0,'straight lift')
 near(sides.getWorldPosition(v()).distanceTo(origin),0,'still neighbours')
 near(other.group.getObjectByName(tile.name).position.y,0,'independent pane')
 if(i%31===0){
   assert(sight(expected),'hit face')
   assert(!sight(origin.clone().add(v(.310,0,0))),'adjacent face')
   parent.updateMatrixWorld(true)
   for(const x of [-.064,.064])for(const z of [-.10,-.25,-.40]){
     near(hit(tile,x,z).at(-1),hit(pans,x,z)[0]+i/1000,'foot clearance')
   }
 }
 if(i===155){
   assert(!sight(origin),'open seam')
   assert(pans.geometry.attributes.color.array.some((a,j)=>a>before[j]),'released contact shade')
   const bounds=new T.Box3().setFromObject(eave.group,true)
   near(bounds.min.y-origin.y,-.105,'rack level')
   assert(bounds.max.y-origin.y<.35&&bounds.max.z-origin.z<.066)
 }
}
assert.deepEqual(pans.geometry.attributes.color.array,before,'closed shade')
console.log('han-eave',{meshes:meshes.length,triangles,positions:2*travel.length,bearing:'two feet per cover'})
