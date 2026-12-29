// 《凉州词》诗意拟景。依课本“美玉制成的酒杯”取材，壶盏形制出自想象。
// 剖面由器底绕过口沿折回内壁，尺寸以毫米计。案面为父坐标 y=0。
window.ShanPassCups=function(T,parent){
 'use strict'
 const {batch,group,light}=window.ShanBrush(T,parent)
 const {sin,cos,PI,max,pow}=Math,tau=2*PI
 const set=group(parent,'关月下的陶壶与玉盏')
 set.scale.setScalar(.001)
 const shadow=batch(),alpha=[]
 function foot(x,z,r){
   // 圈足下浓，向前渐散。共用一个带顶点透明度的网格。
   const edge=[0,.78,1,1.15,1.47,1.95],density=[.72,.71,.62,.35,.13,0]
   shadow.cloth(28,edge.length-1,(u,v,i,j)=>{
     const d=r*edge[j]
     alpha.push(density[j])
     return [x+d*cos(u*tau)+r*.11*v,.35,z+d*sin(u*tau)+r*.36*v*v]
   },0x150e17)
 }
 const crest=(a,p,n)=>pow(max(0,cos(a-p)),n)
 function wheel(mesh,rows,n,shade){
   mesh.cloth(n,rows.length-1,(u,v,i,j)=>{
     const [r,y]=rows[j],a=u*tau
     return [r*cos(a),y,r*sin(a)]
   },(u,v,i,j)=>rows[j][2],(u,v,i,j)=>shade(rows[j][0]?tau*u:0,rows[j],j),true)
 }

 // 月和案右的灯只在对向的弧面上留光，转身时随视线滑过杯沿。
 const polished=light.clone()
 polished.customProgramCacheKey=()=>'shanPassJade'
 polished.onBeforeCompile=shader=>{
   const vary='varying vec3 jadeNormal, jadeEye;\n'
   shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     jadeNormal=normalMatrix*normal;
     jadeEye=-(modelViewMatrix*vec4(position,1.)).xyz;
   `)
   shader.fragmentShader=vary+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 N=jadeNormal*inversesqrt(max(.001,dot(jadeNormal,jadeNormal)));
     vec3 E=normalize(jadeEye);
     vec3 R=inverseTransformDirection(reflect(-E,N),viewMatrix);
     float moonRay=max(0.,dot(R,normalize(vec3(-.143,.347,-1.))));
     float lampRay=max(0.,dot(R,normalize(vec3(.81,.46,-.43))));
     float soft=pow(max(0.,1.-abs(dot(E,N))),3.)*smoothstep(-.28,.46,R.y);
     outgoingLight=mix(outgoingLight,vec3(.56,.72,.74),.18*soft+.35*pow(moonRay,56.));
     outgoingLight=mix(outgoingLight,vec3(.89,.53,.25),.19*pow(lampRay,24.)+.31*pow(lampRay,128.));
     #include <opaque_fragment>
   `)
 }

 function cup(x,z,s,full){
   const place=group(set,full?'葡萄美酒夜光杯':'空盏',x,0,z)
   place.scale.setScalar(s)
   foot(x,z,33*s)
   // 玉料厚处沉青，薄处透月色。近酒处只染一线浅绛。
   const jade=batch(),n=full?64:44,section=[
     [0,6,0x304244],[25,6,0x374942],[28,4.4,0x394e4a],[28.6,0,0x283533],
     [32.6,0,0x38423b],[33.4,1.1,0x879586],[33.2,2.6,0x87998e],
     [32,7.4,0x516a61],[33.6,9.1,0x465e57],[41,12,0x536e62],
     [48,15.6,0x648479],[55,20.4,0x7b9e8c],[61.2,26,0x8aa997],
     [66.3,32,0x9ebca6],[70.5,38.4,0xa5c3ae],[73.6,45,0x9ebeb0],
     [76.5,53,0xaccabb],[77,54.6,0x91ac9e],[76.7,55.5,0xc1d6c9],
     [75.6,56,0xe4ebd8],[74.5,55.8,0xd5e3d3],[73.7,55,0xacc5b7],
     [72.1,50,0x81a39d],[69.3,42.7,0x729691],[66.1,36.8,full?0x998b83:0x668784],
     [63.2,32.7,full?0x965961:0x5b7a77],[57,26,0x56716b],[49,21.6,0x536d65],
     [39,18.2,0x597469],[26,16.7,0x658175],[0,16.3,0x748e7f]
   ]
   wheel(jade,section,n,(a,[r,y],j)=>{
     const edge=j>=17&&j<=21,inside=j>21
     const x=r*cos(a),z=r*sin(a)
     const vein=sin(.19*x+.34*y+.048*z+1.1*sin(.19*z+.06*y))
     const cloud=sin(.089*x-.12*y+.078*z+.53*vein)
     const sky=crest(a,inside?1.35:3.74,4)
     const glint=crest(a,edge?4.16:2.65+.007*y,edge?9:63)
     const value=.60+.29*sky+.19*crest(a,.17,9)+.23*glint
     return (full?1:.55)*(value+(edge?.072:.057*cloud+.026*vein))
   })
   const geo=jade.finish(full?'青白玉薄沿圈足盏':'背月的玉盏',place,polished).geometry
   // 同一圈的首尾顶点由布面各写一次，磨平接缝处的法线。
   const normals=geo.attributes.normal
   for(let j=0;j<section.length;j++){
     const i=j*(n+1)
     const a=new T.Vector3().fromBufferAttribute(normals,i)
     const b=new T.Vector3().fromBufferAttribute(normals,i+n)
     a.add(b).normalize()
     normals.setXYZ(i,a.x,a.y,a.z)
     normals.setXYZ(i+n,a.x,a.y,a.z)
   }
   return place
 }
 const bowl=cup(0,110,1,true)
 cup(256,-84,.91,false)

 // 酒只覆盏心。液面贴壁略上引，月弧直接落在酒面上，避免悬起的亮片。
 const wine=batch()
 wheel(wine,[
   [0,31.5,0x501529],[28,31.5,0x5f172b],[49,31.5,0x7d2033],
   [58,31.5,0x921f32],[60.8,31.6,0x631424],[61.8,31.9,0x401425],
   [63.45,32.9,0x9c5855]
 ],64,(a,[r])=>.8+.2*crest(a,1.13,5)*r/63)
 const surface=light.clone(),time={value:0}
 surface.customProgramCacheKey=()=>'shanPassWine'
 surface.onBeforeCompile=shader=>{
   shader.uniforms.wineTime=time
   shader.vertexShader='varying vec2 winePoint;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\nwinePoint=position.xz;')
   shader.fragmentShader='varying vec2 winePoint; uniform float wineTime;\n'+shader.fragmentShader
     .replace('#include <opaque_fragment>',`
       vec2 p=winePoint;
       float wave=.46*sin(.42*p.y+wineTime*1.44)+.31*sin(.61*p.y+.09*p.x-wineTime*.76);
       vec2 q=(p+vec2(-12.,19.)+vec2(wave,.52*wave))*vec2(.066,.082);
       float cut=length(q-vec2(.25,-.29));
       float aa=clamp(fwidth(q.x)+fwidth(q.y),.04,.55)*.56;
       float crescent=(1.-smoothstep(1.-aa,1.+aa,length(q)))*smoothstep(1.02-aa,1.02+aa,cut);
       float arc=abs(length(p)-62.35);
       float wet=(1.-smoothstep(.05,.87+fwidth(arc),arc))*smoothstep(.66,1.,dot(p,vec2(.4,-.916))/62.);
       float haze=.082*exp(-.57*dot(q,q));
       outgoingLight=mix(outgoingLight,vec3(.75,.86,.85),haze+.70*crescent+.39*wet);
       #include <opaque_fragment>
     `)
 }
 wine.finish('浅酒映月',bowl,surface)

 // 陶胎从足下露出。深栗釉留一层冷天光，肩颈上收两道弦纹。
 const pot=group(set,'陶执壶',-274,0,-79),clay=batch()
 pot.rotation.y=-.34
 foot(-274,-79,56)
 const umber=0x694237,glaze=0x80523c,lip=0xac7852,deep=0x381e20
 wheel(clay,[
   [0,4,deep],[45,4,deep],[47,0,deep],[55,0,0x452c27],[56,2,0x8c5941],
   [55,9,0x824d36],[56,10,0x4a302a],[61,14,0x513328],[69,26,0x65372a],
   [78,47,umber],[86,73,0x754334],[90,95,0x784532],[90,113,glaze],
   [86,130,0x8a563e],[79,145,0x8e5d43],[70,156,0x90664b],[60,164,0x88644c],
   [49,172,glaze],[40,180,umber],[35.5,187,0x56362b],[34.5,192,umber],
   [36,193,0x9d684b],[36,195,lip],[34,196,0x412426],[34,199,umber],
   [35.4,200,0xa77958],[35.4,202,0x926242],[34,203,0x52322a],
   [34,215,umber],[35,221,glaze],[40,229,glaze],[41,232,lip],
   [40,234,0xb98e65],[36.5,234.5,0xa47855],[35,233,0x643f30],
   [30,221,deep],[29,205,0x251723],[30,188,0x150f18],[0,179,0x100e17]
 ],44,(a,[r,y])=>{
   const streak=.038*sin(13*a+y*.031)+.022*cos(8*a-y*.017)
   const gloss=crest(a,2.52+.001*y,53)*max(0,1-((y-147)/50)**2)
   return .39+.49*crest(a,3.8,3)+.36*crest(a,.56,7)+.47*gloss+streak
 })
 // 同一纵剖面上，后有扁鋬，前有短流。两端都收进肩颈。
 const handle=[
   [-31,207],[-40,214],[-53,221],[-69,225],[-86,225],[-102,220],
   [-115,211],[-124,199],[-129,184],[-129,169],[-125,155],[-118,143],
   [-108,133],[-97,126],[-86,121],[-79,117]
 ]
 clay.cloth(14,handle.length-1,(u,v,i,j)=>{
   const [x,y]=handle[j],a=handle[max(0,j-1)],b=handle[j+1]||handle[j]
   if(j===0)return [x,y-9*cos(tau*u),11*sin(tau*u)]
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
   const w=(7+3*pow(2*v-1,4))*cos(tau*u)
   return [x-w*sin(angle),y+w*cos(angle),12*sin(tau*u)]
 },umber,(u,v)=>.48+.24*sin(PI*v)+.28*crest(tau*u,3.66,4))
 const flow=[
   [64,134,26,.86,umber],[78,149,24,.8,umber],[91,164,20,.76,glaze],
   [102,181,17,.67,glaze],[112,199,15,.60,glaze],[122,216,14.5,.45,glaze],
   [126,222,15.7,.34,lip],[127,224,15.7,.34,0xb7875d],[127,224,11.6,.34,lip],
   [126,222,11,.34,umber],[122,216,10.5,.45,deep],[112,199,10.5,.60,0x21141a],
   [102,181,11,.67,0x120c12],[102,181,0,.67,0x120c12]
 ]
 clay.cloth(24,flow.length-1,(u,v,i,j)=>{
   const [x,y,r,a]=flow[j],w=r*cos(tau*u)
   return [x+w*cos(a),y-w*sin(a),r*sin(tau*u)]
 },(u,v,i,j)=>flow[j][4],u=>.48+.47*crest(tau*u,3.5,4)+.15*sin(tau*u),true)
 clay.finish('栗釉陶壶、短流与扁鋬',pot,light)
 const shade=light.clone()
 shade.transparent=true;shade.depthWrite=false;shade.side=T.FrontSide
 const geo=shadow.finish('案上的落影',set,shade).geometry
 const rgb=geo.attributes.color,rgba=[]
 for(let i=0;i<rgb.count;i++)rgba.push(rgb.getX(i),rgb.getY(i),rgb.getZ(i),alpha[i])
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 return {update(t){time.value=t}}
}
