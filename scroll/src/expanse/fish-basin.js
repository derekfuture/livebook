// 三下美术第 8 页。照正面图版取宽沿、直腹、斜收的比例。
// 背部如何相接、鱼形与几何纹怎样互读，均为课堂示意。
window.ShanFishBasin=(()=>{
 'use strict'
 const profile=[
   [.006,0,0,.48],[0,.205,86,.52],[.013,.274,103,.63],[.042,.387,131,.74],
   [.096,.534,167,.78],[.16,.681,202,.82],[.223,.798,245,.89],
   [.271,.866,270,.94],[.309,.923,304],[.335,.955,322],[.372,.965,344],
   [.515,.967,426],[.676,.964,518],[.7,.968,535],[.724,.992,551],
   [.74,1.002,564],[.754,.998,577],[.77,.983,593],[.771,.965,606],
   [.762,.941,624],[.741,.929,641],[.689,.919,683,.94],
   [.39,.92,849,.89],[.355,.914,871,.87],[.316,.869,899,.84],
   [.269,.782,945,.8],[.198,.641,1008,.77],[.125,.474,1093,.76],
   [.083,.335,1164,.79],[.064,.212,1237,.84],[.062,.09,1294,.89],[.062,0,1344,.9]
 ]
 // Both readings share the same surface and abrasion. Switching readings
 // changes a uniform only, even in a fold with two different orientations.
 function slip(T){
   const page=document.createElement('canvas'),w=1536,h=672
   page.width=w;page.height=2*h
   const g=page.getContext('2d')
   let seed=5731
   const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const wash=g.createLinearGradient(0,0,0,h)
   for(const [y,c] of [[0,'#7a3425'],[137,'#b85d37'],[168,'#cc7741'],[187,'#e39656'],
      [259,'#e59e63'],[276,'#bd653d'],[303,'#edab72'],[337,'#bc6438'],[453,'#b05b37'],[672,'#d48a50']])
     wash.addColorStop(y/h,c)
   g.fillStyle=wash;g.fillRect(0,0,w,h)
   for(let i=0;i<230;i++){
     const x=rand()*w,y=rand()*h,r=rand()*116+13
     for(const u of [x,x<w/2?x+w:x-w]){
       if(u+r<0||u-r>w)continue
       const glaze=g.createRadialGradient(u,y,0,u,y,r)
       glaze.addColorStop(0,i%3?'#ffcd8035':'#64322e50');glaze.addColorStop(1,'#71373200')
       g.fillStyle=glaze;g.fillRect(u-r,y-r,2*r,2*r)
     }
   }
   const ink='#322128'
   g.fillStyle=g.strokeStyle=ink
   for(const [y,b] of [[164,4],[265,4],[283,6],[299,2]]){
     g.beginPath()
     for(const sign of [-1,1])for(let j=0;j<=384;j++){
       const u=sign<0?j:384-j,a=u*Math.PI/192
       g.lineTo(u*4,y+Math.sin(4*a+y)+.55*Math.cos(13*a)+sign*b*(.52+rand()*.20))
     }
     g.fill()
   }
   g.drawImage(page,0,0,w,h,0,h,w,h)
   const fill=d=>g.fill(new Path2D(d))
   function line(d,b){g.lineWidth=b;g.stroke(new Path2D(d))}
   // Pairs of eyes flank the crossing strokes. The eye, tail and lateral
   // strokes stay registered while a curved outline gives way to triangles.
   for(let i=0;i<=3;i++)for(const side of [-1,1])for(const fish of [0,1]){
     g.save();g.translate(i*512,214+h*fish);g.scale(side,1)
     g.globalAlpha=.85+.1*rand()
     if(fish){
       line('M-2 0 Q43 -40 102 -36 Q179 -31 226 0 Q166 26 110 31 Q40 36 -2 0Z',4)
       fill('M226 0 Q242 -9 255 -29 Q249 -3 256 27 Z M94 -35 L140 -49 L149 -25 Z M110 30 L152 40 L143 25 Z')
       line('M74 -34 Q92 0 76 30 M97 -33 Q113 -4 98 30 M89 -4 Q150 -7 212 0 M92 4 Q155 2 201 7',3.5)
     }else{
       line('M81 -49 Q82 3 85 50',4)
       fill('M-3 -14 Q29 -14 80 -48 Q45 -14 16 -1 Q43 17 85 50 Q36 23 -4 11 Z')
       fill('M0 -44 Q48 -45 80 -48 Q9 -18 0 -28 Z M-1 48 Q39 48 85 50 Q23 27 -1 30 Z')
       fill('M82 -48 L236 -46 Q162 -36 82 -11 Z M84 49 L232 48 Q140 26 84 11 Z')
       line('M83 -10 Q160 2 255 -2 M84 0 Q168 8 243 4 M84 10 Q153 14 207 11',3.2)
       fill('M231 -46 Q245 -24 256 -18 L256 -48 Z M230 48 Q246 23 256 17 L256 48 Z')
     }
     g.beginPath();g.ellipse(54,-1,10,11,-.22,0,Math.PI*2);g.lineWidth=5;g.stroke()
     g.beginPath();g.arc(53,-1,2.8,0,2*Math.PI);g.fill()
     g.restore()
   }
   for(let i=0;i<7600;i++){
     const x=rand()*w,y=rand()*h,l=rand()*49
     g.globalAlpha=.05+rand()*.19;g.strokeStyle=i%4?'#ffe5af':'#682615'
     g.lineWidth=.35+rand()
     g.beginPath()
     for(const d of [0,h]){g.moveTo(x,y+d);g.lineTo(x+l,y+d-.024*l)}
     g.stroke()
   }
   const pixels=g.getImageData(0,0,w,2*h),bytes=pixels.data
   for(let j=0;j<w*h*4;j+=4){
     const grain=(rand()-.5)*34+(rand()<.021?49:0)
     for(let k=0;k<3;k++){bytes[j+k]+=grain;bytes[j+k+w*h*4]+=grain}
   }
   g.putImageData(pixels,0,0)
   const texture=new T.CanvasTexture(page)
   texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;texture.anisotropy=4
   return texture
 }
 function build(T,root,vessel){
   const item=new T.Group(),yaw=.22
   item.name='半坡 · 变体鱼纹盆习作';item.userData.access='fishPot'
   item.position.set(-6.55,.035,9.61);item.scale.setScalar(.237);root.add(item)
   const center=item.position.clone().add(root.position),direction=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))
   const amount={value:0}
   const matte=new T.MeshPhongMaterial({color:0xb76e44,vertexColors:true,specular:0x341f15,shininess:23})
   const far=vessel(T,24,profile),body=new T.Mesh(far,matte)
   body.castShadow=body.receiveShadow=true;item.add(body)
   let near
   function arrange(a,camera){
     const piece=a?.piece?.fish!=null?a.piece:null
     const close=!!piece||camera?.position.distanceToSquared(center)<4.8**2
     if(close&&!near){
       near=vessel(T,144,profile)
       matte.color.set(0xffffff);matte.map=slip(T)
       matte.onBeforeCompile=shader=>{
         shader.uniforms.toFish=amount
         shader.fragmentShader='uniform float toFish;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
           vec2 wall=vec2(vMapUv.x,vMapUv.y*.5);
           diffuseColor*=mix(texture2D(map,wall+vec2(0.,.5)),texture2D(map,wall),toFish);
         `)
       }
       matte.needsUpdate=true
     }
     body.geometry=close?near:far
     item.rotation.y=yaw-.331+(piece?piece.spin*a.grasp:0)
     amount.value=piece?piece.fish*a.grasp:0
   }
   function pick(camera,u,v){
     const ray=new T.Raycaster()
     ray.setFromCamera({x:2*u-1,y:1-2*v},camera)
     return ray.intersectObject(body,false)[0]
   }
   return {center,direction,item,arrange,pick}
 }
 return {build}
})()
