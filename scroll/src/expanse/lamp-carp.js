// 《观灯》里的鲤鱼灯。村中手作的想象式样，局部以毫米计。
window.ShanLampCarp=function(T,parent){
 'use strict'
 const {batch,group,rand,mix,light}=window.ShanBrush(T,parent,571109)
 const {PI,sin,cos,abs,min,max,floor,sqrt}=Math,tau=PI*2,both=[-1,1]
 const ink=0x311623,rouge=0xa22322,red=0xe43d26,reed=0xb95729,
   rice=0xffdda0,jade=0x277166,tea=0x703026,apricot=0xf79546
 const rig=group(parent,'横竹下的提绳'),fish=group(rig,'纸扎鱼身',0,-460,0)
 rig.scale.setScalar(.001)
 const paper=batch(),frame=batch(),silk=batch(),uv=[]
 // 每道竹圈的轴位、上下偏心、两条半径、侧偏。鱼尾略向外摆。
 const bones=[
   [-348,16,21,32,0],[-340,15,32,45,0],[-326,14,48,54,0],[-307,13,69,66,0],
   [-285,11,90,78,0],[-262,9,110,89,0],[-236,7,126,100,0],[-207,6,139,109,0],
   [-174,5,149,116,0],[-139,4,155,121,-1],[-104,3,157,122,-3],[-69,2,155,120,-5],
   [-34,0,149,114,-6],[0,-3,139,105,-6],[32,-7,126,94,-3],[62,-12,108,81,1],
   [88,-18,88,68,6],[111,-22,69,56,12],[131,-23,53,45,19],[150,-21,43,36,24],
   [168,-17,36,29,27],[182,-12,31,24,29],[194,-8,24,18,30],[201,-6,0,0,30]
 ]
 function skin(x,a,s=1,lift=0){
   let i=1
   while(i<bones.length-1&&x>bones[i][0])i++
   const p=bones[i-1],q=bones[i],t=(x-p[0])/(q[0]-p[0]),r=j=>mix(p[j],q[j],t)
   return [x,r(1)+(r(2)+lift)*sin(a),r(4)+s*(r(3)+lift)*cos(a)]
 }
 const gill=a=>-221+60*cos(1.44*a-.26)
 // 背上朱砂，腹下杏黄。相邻两行的鳞心错半格，向尾部逐渐收小。
 // 同幅纸样下段裁鱼身，上段裁折扇状的鳍。纸纤维随折痕一起弯。
 function dye(){
   const w=512,h=512,split=320,data=new Uint8ClampedArray(w*h*4)
   for(let j=0;j<h;j++){
     const a=(j/(split-1)-.5)*PI,y=sin(a),v=(j-split)/(h-split-1)
     const cheek=gill(a),row=j*7/(split-1),pleat=abs(v*6-Math.round(v*6))
     for(let i=0;i<w;i++){
       const k=4*(j*w+i),u=i/(w-1),x=-348+549*u
       let r=252,g=143-65*y,b=53-12*y
       if(j<split){
         const pale=max(0,-y-.42)
         g+=pale*63-45*y*y;b+=pale*89
         if(x>cheek){
           const f=(x+228)/42+.83*u*u+.16*y+.014*sin(x*.16+a*5)
           // 只取最前面的一笔，鳞缘相接处无重复的墨点。
           for(let n=floor(f)-1;n<=floor(f)+1;n++){
             const d=row+n*.5+.015*sin(.09*x+n)
             const m=d-Math.round(d),l=f-n
             const q=l*l*.72+4*m*m
             if(q>1)continue
             const press=.025*sin(n+row*4)
             if(q>.85+press){r=186;g=59-18*y;b=30}
             else if(q>.73+press){r=255;g=196-20*y;b=99}
             else if(q>.47&&q<.53&&abs(m)<.22){r=255;g=216;b=132}
             else{g+=q*27+9*cos(n*6.8+d*2);b+=q*24}
             break
           }
         }else{
           // 鳃前留一片透亮的素纸，眼下轻扫一抹胭脂。
           const blush=max(0,1-((x+231)/64)**2-((y+.22)/.45)**2)
           g-=53*blush+44*y*y;b+=9*blush
         }
       }else{
         const t=u+.037*sin(v*PI)+.05*pleat
         r=244-44*u;g=59+91*sin(PI*u);b=37+13*sin(PI*u)
         if(t<.21){r=154;g=42;b=31}
         else if(t<.29){r=45;g=120;b=98}
         else if(t<.31||t>.89&&t<.92){r=255;g=191;b=98}
         if(pleat<.037||t>.99||v<.018||v>.982){r=150;g=37;b=34}
         else if(pleat<.081&&t<.9){r=255;g=186;b=85}
         else if(abs(pleat-.5)<.11*sin((u-.35)*6)&&u<.81){r=255;g=203;b=111}
       }
       const grain=rand(-10,10)+2.7*sin(i*.6+j*.04)
       data[k]=r+grain;data[k+1]=g+grain;data[k+2]=b+grain;data[k+3]=255
     }
   }
   for(let j=0;j<4300;j++){
     const x=rand(8,w-8),y=rand(8,h-8),a=rand(-PI,PI),l=rand(2,8),c=rand(-19,18)
     for(let i=0;i<l;i++){
       const k=4*(floor(x+i*cos(a))+w*floor(y+i*sin(a)))
       data[k]+=c;data[k+1]+=c;data[k+2]+=c
     }
   }
   const map=new T.DataTexture(new Uint8Array(data.buffer),w,h)
   map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true
   map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
   map.anisotropy=4;map.needsUpdate=true
   return map
 }
 const angle=v=>(v-.5)*PI
 for(const s of both){
   paper.cloth(bones.length-1,16,(u,v,i)=>{
     const x=bones[i][0]
     uv.push((.5+511*(x+348)/549)/512,(.5+319*v)/512)
     return skin(x,angle(v),s)
   },0xffffff,(u,v,i,j)=>{
     const hot=max(0,1-((bones[i][0]+68)/302)**2)
     return (.43+.58*hot)*(.62+.38*sin(v*PI))*(j%4===0?.91:1)
   })
   // 蒙纸外的压条。中段留出鳞纹，纵篾沿脊与腹行走。
   for(const i of [2,6,9,12,15,17,20,22]){
     const x=bones[i][0],w=i===9||i===17?4:2.6
     frame.cloth(4,16,(u,v)=>skin(x+(u-.5)*w,angle(v),s,.55+1.45*sin(PI*u)),
       u=>u===.25?0xe1813d:u===.5?reed:rouge,.91)
   }
   for(const a of [-1.32,1.32]){
     frame.cloth(bones.length-2,1,(u,v,i)=>skin(bones[i][0],a+(v-.5)*.036,s,1.35),reed)
   }
 }
 // 一夹两面。鳍的篾梗从根部放射出去，纸在两根梗之间起伏。
 function fan(n,point,depth=1){
   for(const side of both){
     paper.cloth(n,24,(u,v)=>{
       const p=point(u,v),wave=sin(PI*u)
       p[2]+=depth*(side*7*wave*sin(v*PI)-4.5*cos(12*PI*v)*wave)
       uv.push((.5+511*u)/512,(320.5+191*v)/512)
       return p
     },0xffffff,(u,v)=>.76-.12*cos(12*PI*v)+.16*sin(PI*u))
   }
 }
 function bend(t,a,b,c,d){
   const q=1-t
   return q*q*(a*q+3*b*t)+t*t*(3*c*q+d*t)
 }
 for(const s of both){
   // 分叉的两叶尾鳍共用中缝，上叶翻远，下叶向看灯人抽近。
   fan(10,(u,v)=>{
     const span=1-v,L=s>0?163:121,h=s>0?176:193
     return [
       bend(u,153+17*v,217+14*v,262-6*span,278+L*(1-v**1.7)),
       bend(u,-16+s*25*span,-7+s*27*span,16+s*201*span,
         21+s*(h*span+24*sin(v*PI)+3*sin(12*PI*v))),
       bend(u,26,38,63-s*37*span,56-s*92*span)
     ]
   },1.45)
   // 两侧胸鳍从鳃后掀起，越过鱼腹，下缘向里回卷。
   fan(7,(u,v)=>{
     const root=skin(-150+16*v,-.19-.38*v,s,-5)
     return [
       bend(u,root[0],-87,-28,23-80*v-8*v*v+13*sin(PI*v)),
       bend(u,root[1],root[1]-7,-45-86*v,-77-91*v-10*sin(v*PI)-1.5*sin(v*12*PI)),
       bend(u,root[2],s*158,s*195,s*(166-46*v))
     ]
   },.76)
   fan(5,(u,v)=>[
     bend(u,15+44*v,50+20*v,68+43*v,110+19*v+14*sin(PI*v)),
     bend(u,-91+20*v,-145+54*v,-148+42*v,-183+53*v+6*sin(PI*v)),
     s*(35+u*(39-26*v))
   ],.45)
 }
 fan(6,(u,v)=>{
   const x=-112+244*v,base=skin(x,PI/2)
   return [mix(x,-100+247*v,u),mix(base[1]-12,bend(v,176,294,101,35)+4*sin(12*PI*v),u),
     base[2]+u*(6*sin(tau*v)+2)]
 })
 for(const s of both){
   // 鳃盖上的两笔水纹、朱线和留白。
   for(const [offset,w,c] of [[3,4,rouge],[-4,5,rice],[-14,11,jade],[-23,3,tea]]){
     frame.cloth(22,1,(u,v)=>{
       const a=mix(-1.23,1.26,u),weight=.2+.8*sin(PI*u)
       return skin(gill(a)+(offset+w*(v-.5))*weight,a,s,2.4)
     },c)
   }
   for(let j=0;j<3;j++){
     frame.cloth(12,2,(u,v)=>{
       const a=-.8+.8*u+.14*j
       return skin(-256+33*cos(a*2.2)+j*10+(v-.5)*5*sin(PI*u),a,s,2.7)
     },j===1?rice:rouge)
   }
   // 眼圈顺着脸颊贴合。墨瞳稍向前，外圈留一弯月白。
   const eye=(x,y,h)=>{
     const p=skin(-275+x,.35+y/107,s)
     p[2]+=s*h
     return p
   }
   const rings=[
     [38,1,0,tea],[36,4,0,rouge],[34,6,0,rice],[32,6,0,rice],
     [31,7,0,ink],[29,7,0,ink],[28,8,0,0xffe9be],[21,9,-4,rice],
     [20,10,-4,ink],[18,10,-4,jade],[15,11,-4,jade],[14,11,-4,ink],[0,13,-4,ink]
   ]
   frame.cloth(24,rings.length-1,(u,v,i,j)=>{
     const [r,h,x]=rings[j]
     return eye(x+r*cos(tau*u),r*sin(tau*u),h)
   },(u,v,i,j)=>rings[j][3])
   frame.oval(...eye(-11,6,13),3.4,3.5,2.2,rice,8)
   frame.cloth(18,2,(u,v)=>{
     const a=2.97-2.82*u,r=41+v*6*sin(u*PI)
     return eye(r*cos(a)+14*u*u,r*sin(a),4)
   },rouge)
   // 两根弯须顺嘴角挑起，在脸颊下方兜回来。
   const curl=[]
   for(let i=0;i<=18;i++){
     const t=i/18
     curl.push([bend(t,-352,-448,-402,-306),bend(t,19,45,-140,-82),
       s*bend(t,30,59,112,111)])
   }
   frame.cord(curl,3.3,apricot,1.45,5)
   frame.oval(...curl.at(-1),4,3.3,3,red,7)
 }
 const lips=[[0,0,-348,ink],[10,19,-351,ink],[13,22,-362,tea],[16,26,-363,apricot],
   [21,34,-357,red],[22,34,-351,rouge],[21,32,-348,tea]]
 frame.cloth(32,lips.length-1,(u,v,i,j)=>{
   const [h,d,x]=lips[j]
   return [x,16+h*sin(u*tau),d*cos(u*tau)]
 },(u,v,i,j)=>lips[j][3])
 // 横竹下共用一个转心，提线系在两道竹圈的两侧。
 const joint=[0,313,0]
 frame.branch([0,460,0],joint,2.9,reed)
 for(const s of both){
   for(const x of [-139,111]){
     const p=skin(x,1.02,s,1)
     frame.branch(joint,p,1.75,0xc48a54,1.35,4)
     frame.oval(...p,5,4,5,rouge,8)
   }
 }
 frame.oval(...joint,7,9,7,rouge,8)
 frame.branch([0,318,0],[0,325,0],4.8,apricot)
 const fringe=group(fish,'穗子',-34,-148,-6)
 silk.branch([0,3,0],[0,-97,0],2.6,red)
 for(const s of both){
   silk.cord([[0,-21,0],[s*16,-42,s*2],[0,-62,0]],2.1,reed)
 }
 silk.oval(0,-42,0,10,13,10,jade,10)
 silk.oval(-4,-39,8.7,1.7,2,1.7,rice,6)
 silk.rings([[0,-70,0,4],[0,-76,0,11],[0,-89,0,12],[0,-102,0,17]],rouge,12)
 silk.branch([0,-85,0],[0,-92,0],14,apricot,14,12)
 // 穗头以下留出散线，内束较暗。
 silk.rings([[0,-92,0,9],[1,-112,0,15],[4,-213,2,17],[10,-296,4,20]],0x891a22,12)
 for(let i=0;i<26;i++){
   const a=tau*i/26,c=[rouge,0xd92d20,0xb52221,0xe34928,0xa62326][i%5]
   const r=rand(23,36),x=cos(a),z=sin(a),end=rand(-335,-294)
   silk.cord([[10*x,-94,10*z],[1+16*x,-119,15*z],[4+19*x,-212,2+18*z],
     [11+r*x,end,5+r*z]],3.45,c,1.25,4)
 }
 const face=paper.finish('彩绘纸面',fish,new T.MeshBasicMaterial({
   side:T.DoubleSide,vertexColors:true,map:dye()
 }))
 face.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 frame.finish('篾圈、提线与贴花',fish,light)
 silk.finish('结与垂丝',fringe,light)
 return {update(t){
   const lean=.017*sin(t*1.27)+.006*sin(t*.68)
   rig.rotation.set(.022*sin(.97*t),.068*sin(t*.62),lean)
   fringe.rotation.z=.021*sin(1.27*t-.64)-lean
 }}
}
