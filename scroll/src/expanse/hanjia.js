// 含嘉仓 · 案头剖面。按国博对仓窖的概述示意一般铺垫，非某号窖的实测图。
// The front half is cut away. Successive layers stop short of the cut so
// the same material can be followed across the section and into the bowl.
window.ShanGranary=function(shapes){
 'use strict'
 const {quad,box,poly,rod,finish}=shapes
 const {sin,cos,PI,sqrt,min,max}=Math
 let seed=1997
 const rand=()=>((seed=seed*48271%2147483647)/2147483647)
 const N=40,cut=.28,foot=.802,ash=.878,boards=.96,reed=1.021,bed=1.047,rim=1.59
 const arc=(i,r,y)=>[-r*cos(PI*i/N),y,cut-r*sin(PI*i/N)]
 const grain=(a,b)=>a+(b-a)*rand()
 const wood=0x96613b,straw=0xcd9a51
 // Narrow bands along the cut recall the variations in packed earth.
 const levels=[foot,ash,boards,reed,bed,1.14,1.26,1.36,1.49,rim]
 const radii=[.49,.56,.605,.622,.627,.69,.736,.762,.77,.75]
 const inner=(i,j,d=0)=>arc(i,radii[j]-d,levels[j])
 const outer=(i,j)=>arc(i,.90+.008*sin(2.6*i)+.006*cos(i*1.4+j*.5)+.017*(j-4)/9,
   levels[j]+(j===0?0:.006*sin(i*1.9+.8*j)))
 for(let i=0;i<N;i++){
   for(let j=0;j<9;j++){
     quad(outer(i,j),outer(i,j+1),outer(i+1,j+1),outer(i+1,j),0x9d613d,grain(.72,.9))
     quad(inner(i,j),inner(i+1,j),inner(i+1,j+1),inner(i,j+1),0xc58b51,.69+.02*j)
   }
   quad(outer(i,9),inner(i,9),inner(i+1,9),outer(i+1,9),0xd89c60,grain(.86,1.08))
   // Barrel-shaped sides. On the right, the mat and a few staves have
   // been left off to expose the joins and the earth behind them.
   if(i>=36)continue
   const stave=i%3?wood:0x7b492d
   for(let j=2;j<9;j++){
     const a=i+.028,b=i+.972
     quad(inner(a,j,.033),inner(b,j,.033),inner(b,j+1,.033),inner(a,j+1,.033),stave,.66+.045*j)
     quad(inner(a,j,.033),inner(a,j+1,.033),inner(a,j+1),inner(a,j),0x553420)
     if(j===8)quad(inner(a,9),inner(a,9,.033),inner(b,9,.033),inner(b,9),0xb6844d)
     if(i===35)quad(inner(b,j),inner(b,j+1),inner(b,j+1,.033),inner(b,j,.033),wood)
     if(i>=29||j<4)continue
     const point=(k,t,d)=>{
       const r=radii[j]+t*(radii[j+1]-radii[j])
       return arc(k,r-d,levels[j]+t*(levels[j+1]-levels[j]))
     }
     for(let s=0;s<8;s++){
       const t=s/8,u=t+.125
       quad(point(i,t,.047),point(i+1,t,.047),point(i+1,u,.047),point(i,u,.047),
         straw,grain(.70,.93)*(s%2?.87:1.12))
     }
     for(const offset of [.25,.75])rod(point(i+offset,0,.049),point(i+offset,1,.049),.0023,0x8a5c29)
   }
 }
 for(const i of [0,N]){
   for(let j=0;j<9;j++){
     const line=(t,k)=>{
       const a=inner(i,k),b=outer(i,k)
       return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])+.009*sin(t*8+k)*t*(1-t),cut]
     }
     for(let s=0;s<5;s++){
       const a=s/5,b=a+.2
       const p=[line(a,j),line(b,j),line(b,j+1),line(a,j+1)]
       quad(...(i?p:p.reverse()),0xbd7646,grain(.92,1.03)*(j%2?.94:1))
     }
   }
 }
 // The bottom is a stack of half discs, each with a visible front edge.
 function layer(y,h,r,col){
   for(let i=0;i<N;i++)poly([[0,y+h,cut],arc(i+1,r,y+h),arc(i,r,y+h)],col)
   quad([-r,y,cut],[r,y,cut],[r,y+h,cut],[-r,y+h,cut],col)
 }
 layer(foot,ash-foot,.56,0xb66d3e)
 finish('夯土与窖壁')
 layer(ash,boards-ash,.605,0x524138)
 for(let i=0;i<158;i++){
   const x=grain(-.55,.55),y=grain(ash+.011,boards-.015),s=grain(.004,.019)
   const tint=[0x904634,0x2f2a29,0xb9633d,0x786355][i%4]
   const z=cut+.001+rand()*.002
   quad([x-s,y,z],[x,y-s*.46,z],[x+s,y+s*.2,z],[x-s*.19,y+s*.63,z],tint)
 }
 finish('碎烧土与黑灰')
 for(let i=-5;i<=5;i++){
   const a=i*.102-.05,b=a+.1,y=boards,z=cut-.056
   const back=x=>cut-sqrt(.566**2-x*x)
   const top=reed-.002*rand()
   const tint=i%2?0xba8050:0x926039
   quad([a,y,z],[b,y,z],[b,top,z],[a,top,z],tint,.83)
   quad([a,top,z],[b,top,z],[b,top,back(b)],[a,top,back(a)],tint,1.12)
   for(let j=0;j<3;j++){
     const v=grain(y+.006,top-.006)
     rod([a+.008,v,z+.001],[b-.006,v+.002,z+.001],.001,wood)
   }
 }
 finish('木板')
 const front=cut-.154
 for(let i=0;i<48;i++){
   const a=front-.0083*i,b=a-.0083
   const w=z=>sqrt(.569**2-(cut-z)**2)
   quad([-w(a),bed,a],[w(a),bed,a],[w(b),bed,b],[-w(b),bed,b],straw,grain(.76,1.17))
 }
 for(let i=-23;i<=23;i++){
   const x=i*.023,z=max(front-.4,cut-sqrt(.569**2-x*x))
   rod([x,bed+.001,z],[x,bed+.001,front],.0018,wood)
 }
 box(0,reed-.003,front-.012,1.089,bed-reed+.002,.024,0xa56e37)
 // The cut ends of the rushes are bound together along the exposed edge.
 for(let i=-21;i<=21;i++)rod([i*.024,reed,front+.002],[i*.024,bed,front+.002],.002,0x77512c)
 // A loose sample on the mat. Stop above the front edge so the wood
 // and woven strands remain visible even from the lower sightline.
 const pile=(x,z)=>max(0,.166-.62*Math.hypot(x+.244,(z+.063)*1.73)+.007*sin(x*37+z*15)+.003*cos(x*25-z*55))
 const sample=(x,z)=>[x,bed+pile(x,z),z]
 const height=(x,z)=>pile(x,z)>.0001
 for(let i=0;i<38;i++){
   const a=-.54+i*.018,b=a+.018
   for(let j=0;j<26;j++){
     const z=.113-j*.016,w=z-.016
     if(!height(a,z)&&!height(b,z)&&!height(a,w)&&!height(b,w))continue
     quad(sample(a,z),sample(b,z),sample(b,w),sample(a,w),0xc58532,grain(.75,1.09))
   }
 }
 // Low, almond-shaped grains catch the side light. Fixed seed, no per-frame work.
 for(let i=0;i<2100;i++){
   const x=grain(-.55,.149),v=grain(-.269,.115)
   if(x*x+(cut-v)**2>.55**2||(!height(x,v)&&rand()>.094))continue
   const a=rand()*PI,s=grain(.004,.011)
   const pt=(u,w)=>{
     const xx=x+s*(u*cos(a)-w*sin(a)),z=v+s*(w*cos(a)+u*sin(a))
     return [xx,bed+.002+pile(xx,z),z]
   }
   const p=pt(-1,0),q=pt(1,0),t=pt(0,.36),b=pt(0,-.36),m=pt(.05,0)
   m[1]+=s*.47
   const tint=[0xffcf65,0xad6824,0xe7ae49,0xf6bf60][i%4]
   poly([p,t,m],tint,.85);poly([t,q,m],tint)
   poly([q,b,m],tint,1.08);poly([b,p,m],tint,1.17)
 }
 finish('草席与谷物')
}
