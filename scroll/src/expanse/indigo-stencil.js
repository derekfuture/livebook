// 双鱼戏莲。三种材料共用一张无衬花版，以下每笔都是漏浆的孔。
window.ShanIndigoStencil=function(canvas,{mode='cloth',ties=4}={}){
 const w=canvas.width,h=canvas.height
 function layer(width,height){
   const c=document.createElement('canvas')
   c.width=width;c.height=height
   return c.getContext('2d',{willReadFrequently:true})
 }
 const g=layer(w,h)
 let seed=3852
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 g.scale(w/1000,h/1000)
 g.translate(500,500)
 g.fillStyle='#fff'
 function cut(path){g.fill(new Path2D(path))}
 function dot(x,y,r){
   g.beginPath()
   g.arc(x,y,r,0,2*Math.PI)
   g.fill()
 }

 function carp(){
   // 额、眼圈、鳃盖、下颌各自收刀，瞳孔从右侧连回花版。
   cut('M-242 -38 C-269 -100 -223 -178 -189 -199 L-183 -183 Q-215 -148 -203 -124 C-245 -132 -262 -75 -222 -58 Z')
   cut('M-224 -114 C-195 -126 -182 -93 -198 -79 Q-198 -101 -211 -100 Q-225 -100 -219 -88 Q-216 -82 -206 -84 C-220 -61 -251 -98 -224 -114 Z')
   cut('M-210 -56 Q-183 -64 -180 -98 L-142 -75 Q-165 -48 -210 -33 Z')
   cut('M-183 -145 Q-197 -89 -123 -91 Q-175 -113 -172 -147 Z')
   cut('M-176 -193 Q-122 -176 -107 -118 Q-140 -136 -176 -193 Z')
   cut('M-158 -148 Q-142 -128 -126 -108 Q-155 -114 -158 -148 Z')
   cut('M-241 -24 Q-236 -1 -210 -13 L-202 -21 Q-228 -18 -229 -29 Z')
   dot(-186,-161,4)
   dot(-159,-44,5)
   // 背鳍及两排脊线。
   cut('M-135 -268 Q-94 -297 -26 -336 Q-49 -317 -65 -297 L-116 -277 Z')
   cut('M-50 -297 Q-28 -333 8 -338 Q-11 -318 -12 -300 Z')
   cut('M0 -298 Q17 -336 46 -334 L31 -299 Z')
   cut('M44 -296 Q58 -330 82 -323 L73 -292 Z')
   cut('M86 -287 Q98 -321 137 -305 Q116 -297 106 -280 Z')
   cut('M-166 -226 Q-106 -296 9 -288 L-7 -275 Q-101 -275 -156 -218 Z')
   cut('M18 -287 Q113 -284 159 -210 L143 -219 Q83 -274 11 -275 Z')
   // 鳞随鱼背转，行间错半鳞，月牙均向头侧开口。
   for(const [r,a,n] of [[245,-.53,7],[208,-.48,6],[171,-.47,5]]){
     for(let i=0;i<n;i++){
       g.save()
       g.rotate(a+i*41/r)
       g.translate(0,-r)
       cut('M-17 -12 Q9 -18 18 -1 Q10 17 -17 13 Q12 0 -17 -12 Z')
       g.restore()
     }
   }
   // 胸鳍、腹线。
   cut('M-117 -83 Q-72 -90 -51 -119 L-97 -102 Z')
   cut('M-107 -72 Q-55 -68 -14 -124 Q-61 -86 -107 -72 Z')
   cut('M-89 -115 Q-61 -146 3 -144 L-14 -133 Q-51 -133 -89 -115 Z')
   cut('M16 -143 Q55 -125 78 -132 Q56 -119 5 -128 Z')
   cut('M73 -108 Q101 -119 121 -139 Q110 -108 73 -108 Z')
   // 尾柄收束后分成两绺飘尾。
   cut('M129 -159 C153 -178 151 -184 165 -199 Q189 -146 190 -117 Q170 -145 129 -159 Z')
   cut('M184 -190 Q221 -169 211 -130 L201 -114 Q205 -149 184 -190 Z')
   cut('M210 -103 C237 -204 294 -143 333 -81 Q284 -126 254 -120 Z')
   cut('M226 -91 Q266 -135 318 -76 Q288 -96 255 -85 Z')
   cut('M234 -76 Q273 -81 323 -42 Q270 -66 234 -76 Z')
   cut('M186 -106 C162 -122 122 -126 125 -29 Q145 -81 186 -106 Z')
   cut('M138 -40 Q188 -117 190 -86 L157 -32 Q163 -59 138 -40 Z')
   cut('M201 -85 Q187 -62 184 -23 Q210 -59 201 -85 Z')
   // 水珠与回波。
   for(const [x,y,r] of [[-270,-14,10],[-297,8,7],[-275,24,5],[-128,3,6]])dot(x,y,r)
   cut('M-325 -31 Q-284 -46 -281 -126 Q-270 -48 -325 -31 Z')
   cut('M-335 -50 Q-306 -67 -294 -140 Q-285 -78 -335 -50 Z')
   cut('M-302 -160 Q-285 -205 -229 -235 Q-275 -191 -302 -160 Z')
 }

 function lotus(){
   cut('M0 -89 C-9 -68 -37 -38 0 -10 C36 -30 13 -66 0 -89 Z')
   cut('M0 6 Q-40 40 0 76 Q42 49 0 6 Z')
   for(let i=0;i<2;i++){
     g.scale(-1,1)
     cut('M-72 -57 C-67 -13 -43 4 -9 -2 Q-32 -22 -33 -40 Z')
     cut('M-113 -12 Q-73 -10 -46 11 L-31 13 Q-63 42 -113 -12 Z')
     cut('M-114 29 Q-75 40 -25 22 Q-42 71 -114 29 Z')
     cut('M-79 62 Q-46 65 -32 49 L-17 74 Q-46 83 -79 62 Z')
     dot(-68,86,4)
   }
   cut('M-39 99 Q-1 80 32 93 Q6 99 -39 99 Z')
 }

 function corner(){
   // 团花配卷叶，每角的两枝沿对角线展开。
   g.save()
   g.translate(-379,-379)
   dot(0,0,15)
   for(let i=0;i<8;i++){
     g.rotate(Math.PI/4)
     cut('M-4 -26 Q-24 -63 0 -80 C23 -69 15 -47 4 -26 Z')
     dot(27,-67,6)
   }
   g.restore()
   cut('M-312 -312 Q-289 -313 -289 -289 Q-313 -289 -312 -312 Z')
   for(let i=0;i<2;i++){
     g.transform(0,1,1,0,0,0)
     cut('M-306 -329 Q-285 -342 -262 -330 Q-285 -314 -306 -329 Z')
     cut('M-276 -301 Q-246 -317 -204 -353 Q-218 -323 -276 -301 Z')
     cut('M-195 -369 Q-149 -366 -111 -399 Q-169 -385 -195 -369 Z')
     cut('M-296 -354 Q-249 -403 -173 -397 Q-207 -373 -296 -354 Z')
     cut('M-252 -403 Q-213 -435 -172 -409 Q-212 -414 -252 -403 Z')
     cut('M-293 -392 Q-280 -443 -213 -445 Q-264 -423 -293 -392 Z')
     cut('M-303 -438 Q-263 -475 -208 -457 Q-259 -456 -303 -438 Z')
     cut('M-168 -453 Q-102 -476 -31 -455 Q-76 -439 -168 -453 Z')
     cut('M-151 -438 Q-110 -403 -46 -424 Q-82 -419 -151 -438 Z')
     for(const [x,y,r] of [[-451,-469,7],[-415,-471,5],[-331,-468,7],[-193,-441,9],[-166,-423,6]])dot(x,y,r)
   }
   cut('M-31 -435 L0 -462 L32 -435 L1 -406 Z')
 }

 // 外圈最后落刀。没有纸桥时连同花心一起取走。
 if(ties===0)dot(0,0,390)
 else{
   lotus()
   for(let i=0;i<2;i++){carp();g.rotate(Math.PI)}
   for(let i=0;i<ties;i++){
     const a=-Math.PI/2+i*2*Math.PI/ties,b=a+2*Math.PI/ties
     g.beginPath()
     g.arc(0,0,390,a+Math.asin(25/390),b-Math.asin(25/390))
     g.arc(0,0,360,b-Math.asin(25/360),a+Math.asin(25/360),true)
     g.closePath()
     g.fill()
   }
 }
 for(let i=0;i<4;i++){corner();g.rotate(Math.PI/2)}
 // 只在原来上过浆的白花上留下几缕不规则的渗蓝。
 if(mode==='cloth'){
   g.globalCompositeOperation='source-atop'
   g.strokeStyle='#000'
   function fissure(x,y,a,n){
     g.beginPath()
     g.moveTo(x,y)
     g.lineWidth=.65+random()*1.3
     g.globalAlpha=.14+random()*.34
     for(let k=0;k<n;k++){
       const b=a+random()*1.6-.8,s=2+random()*8
       x+=s*Math.cos(b)
       y+=s*Math.sin(b)
       if(k===3)g.lineTo(x-3*Math.sin(b),y+5*Math.cos(b))
       g.lineTo(x,y)
     }
     g.stroke()
   }
   for(let i=0;i<85;i++){
     const a=random()*Math.PI*2,r=i<30?338+random()*30:150+random()*360
     fissure(r*Math.cos(a),r*Math.sin(a),a+random()-.5,5+random()*12)
   }
 }

 // 叠几层由粗到细的色斑，另两通道扰动刀边；三种材料的孔位始终对齐。
 const pixels=g.getImageData(0,0,w,h),data=pixels.data
 const tile=layer(192,192),grain=tile.createImageData(192,192)
 seed=1611
 for(let i=0;i<grain.data.length;i+=4){
   grain.data[i]=random()*255
   grain.data[i+1]=random()*255
   grain.data[i+2]=random()*255
   grain.data[i+3]=255
 }
 tile.putImageData(grain,0,0)
 g.resetTransform()
 g.globalCompositeOperation='source-over'
 for(const [s,opacity] of [[9,1],[29,.46],[73,.36],[192,.34]]){
   g.globalAlpha=opacity
   g.drawImage(tile.canvas,0,0,s,s,0,0,w,h)
 }
 const cloud=g.getImageData(0,0,w,h).data
 const paper=mode==='paper',paste=mode==='paste',scale=Math.min(w,h)/1000
 const mask=new Uint8Array(w*h)
 for(let j=0;j<mask.length;j++)mask[j]=data[j*4+3]

 // 经纬棉线有粗细差和交替的浮沉。花版纤维更散，浆层盖住一部分布纹。
 function threads(n){
   const light=new Float32Array(n)
   let phase=0
   for(let i=0;i<n;i++){
     phase+=1.8+random()*.5
     light[i]=Math.sin(phase)*7+(random()-.5)*10
   }
   return light
 }
 const warp=threads(w),weft=threads(h)
 const out=canvas.getContext('2d')
 const base=paper?[176,120,73]:paste?[239,233,214]:[25,55,98]
 const flower=paste?[175,166,149]:[239,237,222]
 for(let y=0,j=0;y<h;y++){
   for(let x=0;x<w;x++,j++){
     const i=4*j,v=mask[j],m=cloud[i]-128
     const k=4*((x+197*y)%(grain.width*grain.height)),noise=grain.data[k]-128
     const dx=cloud[i+1]-128+noise*.21,dy=cloud[i+2]-128+(grain.data[k+1]-128)*.21
     const u=mask[j+(dx>0?1:-1)]||0,t=mask[j+(dy>0?w:-w)]||0
     const shift=((u-v)*Math.abs(dx)+(t-v)*Math.abs(dy))*.01
     let a=(v+scale*Math.min(94,Math.max(-94,shift)))/255
     // 缩略时给细纸筋多留一点覆盖率，避免两孔合成一孔。
     if(scale<.24)a*=1-8*(.24-scale)*(1-a)
     const tooth=(v-(mask[j-w]||0))/255
     let light=m*.2+noise*.095
     if(paper){
       light+=m*.08-tooth*39+weft[y]*.28
       data[i+3]=255*(1-a)
       a=0
     }else{
       const weave=warp[x]+weft[y]+(((x^y)&2)?5:-5)
       if(paste)light+=(1-.72*a)*weave+tooth*33
       else{
         light+=weave
         a*=.95+.00019*grain.data[k+2]
         if(v)a*=data[i]/255
       }
       data[i+3]=255
     }
     data[i]=base[0]+a*(flower[0]-base[0])+light
     data[i+1]=base[1]+a*(flower[1]-base[1])+light
     data[i+2]=base[2]+a*(flower[2]-base[2])+light
   }
 }
 out.putImageData(pixels,0,0)
 if(paper){
   out.save()
   out.setTransform(w/1000,0,0,h/1000,0,0)
   out.globalCompositeOperation='source-atop'
   out.lineWidth=.9
   for(const color of ['#592a1650','#ffe2a64a']){
     const fibres=new Path2D()
     for(let i=0;i<2400;i++){
       const x=random()*1000,y=random()*1000
       const dx=(random()-.5)*27,dy=(random()-.5)*18
       fibres.moveTo(x,y)
       fibres.quadraticCurveTo(x+dx*.4,y+dy*.5+1.7,x+dx,y+dy)
     }
     out.strokeStyle=color
     out.stroke(fibres)
   }
   out.restore()
 }
 return canvas
}
