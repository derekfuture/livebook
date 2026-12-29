// 渭城东邻的陶案为拟景。两件习作由上层分别安放，布面平处高 .795 米。
window.ShanGlazeBench=function(T,root){
 'use strict'
 const {batch,rand,any,light}=window.ShanBrush(T,root,7523)
 const {sin,cos,abs,PI}=Math,tau=2*PI,sides=[-1,1]
 const wood=batch(),cloth=batch(),clay=batch(),wash=batch(),alpha=[]
 const old=0x53382d,elm=0x814e35,bark=0x412d26,edge=0xa46a42
 const plank=.79,top=.795

 // 柔边的接触影。底座的影随四角收拢，案脚、陶器用圆笔。
 function shade(x,y,z,w,d,level,p=1,angle=0){
   const arc=t=>Math.sign(t)*abs(t)**p
   wash.cloth(24,4,(u,v,i,j)=>{
     const r=[0,.62,.79,.88,1][j],a=tau*u
     const dx=w*r*arc(cos(a)),dz=d*r*arc(sin(a))
     alpha.push(level*[1,.93,.74,.31,0][j])
     return [x+dx*cos(angle)+dz*sin(angle),y,z+dz*cos(angle)-dx*sin(angle)]
   },0x1a1214)
 }
 shade(0,.039,0,1.23,.49,.33,.64)
 for(const s of sides){
   shade(s*.405,top,0,.293,.167,.55,.29)
   wood.box(0,.676,s*.313,1.788,.115,.066,old)
   wood.box(0,.625,s*.313,1.79,.015,.071,elm)
   wood.box(s*.936,.676,0,.068,.115,.542,old)
   wood.box(s*.936,.221,0,.057,.058,.544,elm)
   for(const t of sides){
     const x=s*.936,z=t*.313
     wood.box(x,.391,z,.088,.688,.086,elm)
     wood.box(x,.051,z,.094,.059,.095,bark)
     wood.box(x,.086,z,.096,.014,.097,old)
     for(const y of [.221,.678])wood.box(x,y,z+t*.044,.031,.033,.006,old)
     // 牙板下的弧口，向腿内侧逐渐加深。
     const lip=u=>.625-.124*u**4
     const corner=(u,v,k)=>[s*(.65+.243*u),lip(u)+v*(.649-lip(u)),z+k*.026]
     for(const k of sides)wood.cloth(8,1,(u,v)=>corner(u,v,k),old)
     wood.cloth(8,1,(u,v)=>corner(u,0,2*v-1),elm)
     shade(x,.039,z,.139,.134,.53)
   }
 }
 wood.box(0,.221,-.313,1.79,.058,.052,old)
 wood.box(0,.742,0,2.209,.038,.801,bark)
 wood.box(0,.759,0,2.25,.023,.838,elm)
 for(let j=0;j<4;j++){
   const z=(j-1.5)*.21
   wood.box(0,.78,z,2.246,.02,.208,[0x955e40,0x8c593e,0x905d3d,0x986343][j])
   // 两端露出的板面，只在木纹转折处挑几笔。
   for(const s of sides)for(let k=0;k<8;k++){
     const x=s*rand(.89,.974),l=rand(.043,.137),a=z+rand(-.094,.094)
     const c=any([0x875739,0xa06c49,0x79492f])
     wood.plane([x-l,.7902,a],[x,.7902,a+.003],[x+l,.7902,a+.003],[x,.7902,a-.001],c)
   }
 }
 for(const s of sides)wood.box(0,.769,s*.418,2.247,.006,.004,edge)
 wood.finish('旧榆木陶案')

 // 布从平展的案面顺着前沿落下。色线织在布上，一起随褶皱弯转。
 const blue=0x52625f,deep=0x384846,flax=0xb59b70
 const hem=[deep,blue,flax,blue,deep,0x87543b,deep,blue]
 const xs=Array.from({length:49},(_,i)=>(i-24)*.029)
 for(const x of [.706,.71,.713,.717,.72,.729,.733,.743]){xs.push(x);xs.unshift(-x)}
 const rows=[
   [-.37,0],[-.365,0],[-.36,0],[-.35,0],[-.341,0],[-.33,0],
   [-.24,0],[-.14,0],[-.07,0],[0,0],[.09,0],[.18,0],[.24,0],[.32,0],[.4,0],
   [.417,0],[.423,.003],[.426,.009],[.427,.024],[.427,.053],[.427,.075],
   [.427,.085],[.427,.089],[.427,.093],[.427,.098],[.427,.11],[.427,.114],[.427,.12]
 ]
 const fall=(i,j)=>{
   const x=xs[i],[z,h]=rows[j],v=h/.12
   const fold=sin(26*x+.37)+.56*cos(43*x-.43)+.32*sin(72*x+1.17)
   return [x+v*.003*fold,top-h+v*(.012*sin(5.4*x)+.004*fold),z+v*(.014+.009*fold)]
 }
 cloth.cloth(xs.length-1,rows.length-1,(u,v,i,j)=>fall(i,j),(u,v,i,j)=>{
   const line=Math.min(i,xs.length-1-i)
   if(line<8)return hem[line]
   if(j<5)return hem[j]
   return j<20?blue:hem[rows.length-1-j]
 },(u,v,i,j)=>rand(.92,1.055)+.043*sin(xs[i]*20)-.052*(j<5),true)
 // 窄折边在侧面遮住木板和布之间的厚度。
 function seam(i,j,v){
   const [x,y,z]=fall(i,j)
   return j<16?[x,y-.005*v,z]:[x,y,z-.004*v]
 }
 for(const i of [0,xs.length-1])cloth.cloth(rows.length-1,1,(u,v,j)=>seam(i,j,v),deep)
 for(const j of [0,rows.length-1])cloth.cloth(xs.length-1,1,(u,v,i)=>seam(i,j,v),deep)
 cloth.finish('青灰布与赭色织边')

 // 素陶由圈足转过肩、唇口，一直收到内底。口沿略不齐，轮痕留在肩上。
 function vessel(x,y,z,rows,c,n=24){
   clay.cloth(n,rows.length-1,(u,v,i,j)=>{
     const [h,r]=rows[j],a=tau*u
     const R=r*(1+.008*sin(3*a+1.1)+.004*cos(7*a))
     return [x+R*cos(a),y+h*(r?1+.009*sin(2*a)+.005*cos(5*a):1),z+R*sin(a)]
   },c,(u,v,i,j)=>rows[j][2]*(1+.065*sin(tau*u*3+v)+.02*cos(tau*u*7)),true)
 }
 const buff=0xc49269
 vessel(-.937,plank,-.089,[
   [0,.057,.48],[.008,.058,.68],[.014,.056,.85],[.024,.075,.83],
   [.05,.093,.91],[.087,.103,.97],[.113,.101,1],[.122,.1,.85],[.125,.099,1.05],
   [.129,.098,.81],[.132,.097,1.08],[.151,.085,1],[.17,.062,.95],
   [.18,.058,.76],[.19,.067,.96],[.196,.067,1.09],[.198,.062,1.22],
   [.195,.057,.81],[.18,.051,.5],[.152,.075,.25],[.039,.063,.15],[.018,0,.14]
 ],buff,28)
 shade(-.937,plank,-.089,.115,.114,.55)
 vessel(-.884,plank,.136,[
   [0,.039,.62],[.009,.04,.72],[.013,.054,.83],[.032,.077,1],
   [.049,.087,.99],[.053,.086,1.17],[.053,.081,1.09],[.038,.072,.9],
   [.018,.047,.64],[.015,0,.68]
 ],0xad7152)
 shade(-.884,plank,.136,.078,.079,.47)
 // 右首留一团掐过的泥和两把削薄的竹片。竹片平放，宽头朝街。
 clay.cloth(22,8,(u,v)=>{
   const a=u*tau,r=(.78+.28*sin(v*PI)-.78*v**4)*(1+.094*sin(3*a)+.051*cos(5*a))
   const pinch=.026*sin(2*a+.5)+.017*cos(5*a)
   return [.941+.096*r*cos(a),plank+v*(.092+r*pinch),-.154+.073*r*sin(a)]
 },0xab7254,(u,v)=>.66+.26*v+.08*sin(u*tau*4+v),true)
 shade(.941,plank,-.154,.13,.1,.56)
 for(const [x,z,a,w,c] of [[.879,.133,-.31,.017,0xc69257],[.967,.115,-.166,.011,0xd4ac70]]){
   const cuts=[[-.148,0],[-.092,.39],[.05,.56],[.092,.95],[.12,1],[.153,0]]
   clay.cloth(8,cuts.length-1,(u,v,i,j)=>{
     const [l,k]=cuts[j],dx=w*k*cos(u*tau)
     return [x+l*sin(a)+dx*cos(a),plank+.004+.004*sin(u*tau)*Math.min(1,k*2),z+l*cos(a)-dx*sin(a)]
   },c,(u,v)=>v>.77?.81:1)
   shade(x,plank,z,w*1.67,.177,.47,1,a)
 }
 // 墙根的储泥瓮缩在后枨之前，留出案下的空处。
 vessel(-.569,.022,-.052,[
   [0,.129,.52],[.018,.135,.66],[.035,.138,.72],[.14,.187,.83],
   [.216,.198,.88],[.262,.19,.93],[.288,.175,.79],[.295,.174,.97],
   [.306,.161,.85],[.327,.128,.88],[.336,.124,.68],[.346,.138,.79],
   [.359,.138,.94],[.36,.124,.94],[.34,.113,.45],[.288,.154,.23],[.04,0,.19]
 ],0x815641)
 shade(-.569,.039,-.052,.232,.227,.64)
 clay.finish('陶瓮、素坯与修泥竹片')

 light.transparent=true
 light.depthWrite=false
 light.polygonOffset=true
 light.polygonOffsetFactor=-1
 light.polygonOffsetUnits=-1
 light.side=T.FrontSide
 const shadow=wash.finish('布面与湿地上的淡影',root,light)
 shadow.userData.noTouch=true
 const rgb=shadow.geometry.attributes.color,rgba=[]
 for(let i=0;i<rgb.count;i++)rgba.push(rgb.getX(i),rgb.getY(i),rgb.getZ(i),alpha[i])
 shadow.geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
}
