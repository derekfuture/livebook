// 西厢纸窗。窗纸糊在外侧，屋里灯光透过原来那五根竖棂、三根横棂。
// 鸡形是本卷原创，一张纸剪成。眼睛与花纹都从红纸中镂空。
window.ShanWindowCut=function(T,root,x,y,z){
 'use strict'
 const sheet=document.createElement('canvas'),red=document.createElement('canvas')
 for(const c of [sheet,red]){c.width=660;c.height=620}
 const g=sheet.getContext('2d'),ink=red.getContext('2d')
 const base=document.createElement('canvas')
 base.width=660;base.height=620
 const c=base.getContext('2d')
 const light=c.createRadialGradient(324,357,0,330,305,455)
 light.addColorStop(0,'#ffdc91');light.addColorStop(.55,'#ffbf64');light.addColorStop(1,'#c17037')
 c.fillStyle=light;c.fillRect(0,0,660,620)
 // Diffused shadows, centred on the real lattice behind the paper.
 for(const vertical of [false,true]){
   const n=vertical?2:1
   for(let k=-n;k<=n;k++){
     const a=vertical?330+110*k:315+175*k
     const b=vertical?c.createLinearGradient(a-19,0,a+19,0):c.createLinearGradient(0,a-19,0,a+19)
     for(const [u,alpha] of [[0,0],[.26,.34],[.52,.46],[.76,.33],[1,0]])b.addColorStop(u,'rgba(70,33,21,'+alpha+')')
     c.fillStyle=b
     if(vertical)c.fillRect(a-19,0,38,620)
     else c.fillRect(0,a-19,660,38)
   }
 }
 let seed=2458
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function fibres(ctx,n){
   for(let k=0;k<n;k++){
     const x=rand()*660,y=rand()*620
     ctx.fillStyle=k&1?'rgba(79,29,13,.081)':'rgba(255,238,187,.122)'
     ctx.fillRect(x,y,1+rand()**3*9,.45+rand()*.82)
   }
 }
 fibres(c,17452)
 const hen=new Path2D(
  // 喙、冠、颈、背
  'M 94 197 L 144 173 C 150 154 157 147 167 141 '+
  'C 130 99 174 81 187 116 C 184 61 230 57 221 112 '+
  'C 247 68 286 102 246 136 Q 264 149 271 183 '+
  'Q 278 214 309 248 Q 361 253 407 224 '+
  // 三绺长尾，外沿和内弯各有起伏
  'C 465 157 558 176 552 251 C 534 207 479 217 460 254 '+
  'C 526 211 610 273 569 357 C 570 300 530 280 499 294 '+
  'C 563 314 570 400 493 418 Q 491 418 490 417 C 531 385 509 342 479 339 '+
  'Q 462 399 384 429 L 407 467 L 399 477 L 435 487 L 410 495 '+
  'L 394 510 L 380 495 L 353 498 L 376 479 L 349 442 Q 319 447 285 437 '+
  'L 263 479 L 282 490 L 251 493 L 228 508 L 226 492 L 191 496 L 238 471 L 248 423 '+
  'C 160 384 153 319 191 241 C 156 277 123 244 159 209 L 100 211 L 139 197 Z')
 const feathers=new Path2D(
  'M158 174 Q193 134 224 160 Q197 148 158 174 Z '+
  'M210 229 Q254 236 275 270 Q238 244 210 255 Z '+
  'M216 268 Q280 255 299 287 Q242 269 216 289 Z '+
  'M212 303 Q249 282 270 295 Q224 307 208 336 Z '+
  'M222 352 Q231 317 265 311 Q236 333 222 352 Z '+
  'M244 374 Q242 349 265 332 Q251 357 258 385 Z '+
  'M300 304 Q381 237 460 282 Q399 272 349 315 Z '+
  'M376 321 Q426 285 468 304 Q421 306 381 338 Z '+
  'M391 349 Q429 320 462 321 Q428 331 385 372 Z '+
  'M374 385 Q415 362 446 345 Q425 381 374 398 Z '+
  'M281 404 Q337 427 391 404 Q335 444 281 404 Z '+
  'M398 258 Q457 189 511 203 Q465 203 433 250 Z '+
  'M477 269 Q542 236 561 303 Q534 263 477 277 Z '+
  'M470 316 Q533 308 531 379 Q527 336 470 329 Z')
 const eye=new Path2D()
 eye.arc(197,188,14.5,0,Math.PI*2)
 function petal(f,x,y,r,a){
   const u=Math.cos(a),v=Math.sin(a)
   const to=(i,j)=>[x+r*(i*u-j*v),y+r*(i*v+j*u)]
   f.moveTo(...to(.29,0))
   f.bezierCurveTo(...to(1,-.58),...to(1.14,.51),...to(.29,0))
   f.closePath()
 }
 for(let j=0;j<6;j++)petal(feathers,322,356,59,.12+j*Math.PI/3)
 feathers.moveTo(331,356);feathers.arc(322,356,9,0,Math.PI*2)
 const colour=ink.createLinearGradient(124,110,472,465)
 colour.addColorStop(0,'#c73019');colour.addColorStop(.5,'#aa1b10');colour.addColorStop(1,'#7b140f')
 // Each fold may show a different cut. Bake only on first use, never on every frame.
 const samples=[]
 const pane=new T.Mesh(new T.PlaneGeometry(1.318,1.238),new T.MeshBasicMaterial())
 pane.rotation.y=Math.PI
 pane.position.set(x,y,z);pane.name='窗前 · 金鸡';root.add(pane)
 function draw(bits){
   ink.clearRect(0,0,660,620)
   ink.fillStyle=colour;ink.fill(hen)
   ink.globalCompositeOperation='destination-out'
   if(bits&1)ink.fill(eye)
   if(bits&2)ink.fill(feathers)
   ink.globalCompositeOperation='source-atop';seed=3512;fibres(ink,7811)
   ink.globalCompositeOperation='source-over'
   g.drawImage(base,0,0)
   g.save();g.shadowBlur=2.8;g.shadowOffsetY=1.5;g.shadowColor='#68231999'
   g.drawImage(red,0,0);g.restore()
   const face=sheet.cloneNode()
   face.getContext('2d').drawImage(sheet,0,0)
   const tex=new T.CanvasTexture(face)
   tex.colorSpace=T.SRGBColorSpace
   return tex
 }
 const ray=new T.Raycaster()
 function pick(camera,u,v){
   // The other half of a folded scroll may have hidden or rescaled the
   // shared courtyard. Intersect the true window plane in the tapped view.
   ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
   const {origin,direction}=ray.ray
   if(direction.z<=0)return
   const t=(root.position.z+z-origin.z)/direction.z
   if(t<=0||t>5)return
   const px=330+(root.position.x+x-origin.x-t*direction.x)*660/1.318
   const py=310+(root.position.y+y-origin.y-t*direction.y)*620/1.238
   if(px<0||px>660||py<0||py>620)return
   const bird=ink.isPointInPath(hen,px,py)
   if(Math.hypot(px-197,py-188)<70||bird&&px<270&&py<249)return 1
   return bird?2:0
 }
 return {pane,pick,update(bits){
   samples[bits]??=draw(bits)
   pane.material.map=samples[bits]
 }}
}
