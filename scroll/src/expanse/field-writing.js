// Field drawing. The four functions below are the survey of the real plots
// used by habitat.strips, including their bends and terrain heights. Neither
// a tiled texture nor a reconstruction of land division in the Shang period.
window.ShanFieldWriting=function(T,root,plots){
 'use strict'
 const {sin,cos,hypot,min,max}=Math
 const ramp=(x,a,b)=>min(1,max(0,(x-a)/(b-a)))
 let brush,heads,hits,last=0
 const time={value:0},rise={value:1}
 function mesh(name,vertices,colors,index,material){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,4))
   g.setIndex(index)
   const obj=new T.Mesh(g,material)
   obj.name=name
   obj.visible=false
   root.add(obj)
   return obj
 }
 // Every bank has one polyline, including the shared boundaries. A side
 // belongs to one or two fields. No double thickness at their common edge.
 function banks(){
   const vertices=[],colors=[],index=[],sides=[]
   function stroke(mask,point){
     const begin=vertices.length/3,n=36,seed=begin*.345
     for(let k=0;k<=n;k++){
       const u=k/n
       const [x,y,z]=point(u),[a,,b]=point(u+.003),[c,,d]=point(u-.003)
       const len=hypot(a-c,b-d),nx=(b-d)/len,nz=(c-a)/len
       const jitter=.023*sin(51*u+seed)+.018*cos(122*u)
       const width=(.435+.058*sin(5*u+seed)+.044*sin(31*u))*(.62+.38*min(1,k*.32,(n-k)*.43))
       for(const [i,w] of [-1.6,-.88,-.62,.15,.64,.91,1.48].entries()){
         const delta=w*width+jitter+.021*sin(78*u+i*7)
         const X=x+nx*delta,Z=z+nz*delta
         vertices.push(X,y,Z)
         const wet=[0,.33,.92,.99,.9,.39,0][i]
         const grain=.77+.18*cos(seed+45*u+i)+.05*sin(k*49)
         colors.push(.046*grain,.042*grain,.024*grain,wet)
         if(k&&i){
           const j=vertices.length/3-1
           index.push(j-8,j-7,j,j,j-1,j-8)
         }
       }
     }
     sides.push({mask,begin,end:vertices.length/3})
   }
   for(let i=0;i<4;i++){
     const pt=plots[i],bit=1<<i
     stroke(bit|(i>1?bit>>2:0),u=>pt(u,.02,.31))
     stroke(bit|(i%2?bit>>1:0),u=>pt(.02,u,.31))
     if(i>1)stroke(bit,u=>pt(u,1.02,.31))
     if(i%2)stroke(bit,u=>pt(1.02,u,.31))
   }
   const pen=mesh('沿田埂着墨',vertices,colors,index,new T.MeshBasicMaterial({
     side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,forceSinglePass:true
   }))
   const tint=pen.geometry.attributes.color
   pen.mask=bits=>{
     for(const s of sides)for(let j=s.begin;j<s.end;j++)
       tint.setW(j,(bits&s.mask)?colors[j*4+3]:0)
     tint.needsUpdate=true
   }
   return pen
 }
 // A few rows of ears nearest the path. Only build them at walking height.
 function ears(){
   const vertices=[],colors=[],index=[]
   let seed=8921
   const random=()=>((seed=seed*48271%2147483647)/2147483647)
   // The head bends beyond the straw carrying it. These profiles run
   // from the buried base to a pointed leaf or a sunlit tip.
   const leafShape=[
       [0,.006,0,.042,.032,.004],[.51,.052,.17,.21,.16,.026],
       [.68,.03,.35,.37,.32,.089],[.64,0,.52,.55,.45,.136]
   ],headShape=[
       [0,.014,0,.068,.044,.012],[.74,.009,.08,.36,.205,.046],
       [.80,.03,.114,.46,.246,.058],[.91,.036,.167,.74,.431,.127],
       [.97,.016,.219,.85,.57,.22],[1,0,.29,.94,.78,.4]
   ]
   function blade(x,y,z,h,angle,lean,size,gold,leaf){
     const dx=cos(angle),dz=sin(angle),shape=leaf?leafShape:headShape
     for(let k=0;k<shape.length;k++){
       const [t,w,bend,r,g,b]=shape[k]
       for(let s=-1;s<=1;s+=2){
         const side=s*w*size,light=gold*(s>0?1.07:.68)
         vertices.push(x+dx*lean*bend+side*dz,y+h*t,z+dz*lean*bend-side*dx)
         colors.push(r*light,g*light,b*light,t)
       }
       const q=vertices.length/3-1
       if(k)index.push(q-3,q-2,q,q,q-1,q-3)
     }
   }
   for(const [i,pt] of plots.entries()){
     for(let j=0;j<14;j++)for(let k=0;k<57;k++){
       const u=.069+.888*(k+.95*random())/57,v=.074+.85*(j+.87*random())/14
       const [x,y,z]=pt(u,v,.065)
       const d=hypot(x+1195,z+20.2)
       if(d>10.7||random()<.085)continue
       const h=(.44+.33*random()+.1*sin(x*2+z))*ramp(d,10.7,8.6)
       const angle=.28+random()*2.9,lean=.48+random()*.85
       const gold=(i===1?.81:1)*(.63+.46*random())
       blade(x,y,z,h,angle,lean,1,gold,false)
       if(d<7.6){
         blade(x,y,z,h,angle+2.6,.48+random()*.49,1,gold,true)
         blade(x,y,z,h*.89,angle+1.21,1,.79,gold*.84,false)
       }
     }
   }
   const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   mat.onBeforeCompile=shader=>{
     shader.uniforms.fieldTime=time
     shader.uniforms.grainRise=rise
     shader.vertexShader='uniform float fieldTime,grainRise;\n'+shader.vertexShader
       .replace('#include <begin_vertex>',`#include <begin_vertex>
         float ripple=sin(position.x*1.18+position.z*.66+fieldTime*1.8);
         transformed.y-=color.a*(1.-grainRise)*1.1;
         transformed.x+=grainRise*color.a*color.a*(.093*ripple+.04*sin(position.z*3.-fieldTime*2.4));
         vColor.a=1.;
       `)
   }
   return mesh('田间 · 风过谷穗',vertices,colors,index,mat)
 }
 function pick(camera,u,v){
   // Subdivide before projecting so the touch boundary follows both curved
   // paths, even if the view has been moved or rotated after arriving.
   if(!hits)hits=plots.map(pt=>{
     const verts=[]
     for(let j=0;j<=6;j++)for(let i=0;i<=8;i++)
       verts.push(new T.Vector3(...pt(i/8,j/6,.26)))
     return verts
   })
   const ray=new T.Raycaster(),target=new T.Vector3()
   camera.updateMatrixWorld()
   ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
   for(const [i,a] of hits.entries())for(let j=0;j<6;j++)for(let k=0;k<8;k++){
     const q=9*j+k
     if(ray.ray.intersectTriangle(a[q],a[q+1],a[q+9],false,target)||
        ray.ray.intersectTriangle(a[q+1],a[q+10],a[q+9],false,target))return 1<<i
   }
   return 0
 }
 function update(t,{span,x,z,survey=0,fieldMask}){
   if(brush)brush.visible=false
   if(heads)heads.visible=false
   if(span>=89||Math.abs(x+1195)>52||Math.abs(z+20.2)>52)return
   const d=hypot(x+1195,z+20.2)
   if(fieldMask&&survey>.01){
     brush??=banks()
     if(last!==fieldMask){brush.mask(fieldMask);last=fieldMask}
     brush.material.opacity=survey
     brush.visible=true
   }
   rise.value=ramp(d,18,9)*ramp(span,20,10)*(1-ramp(survey,0,.14))
   if(rise.value>0){
     heads??=ears()
     time.value=t
     heads.visible=true
   }
 }
 return {pick,update}
}
