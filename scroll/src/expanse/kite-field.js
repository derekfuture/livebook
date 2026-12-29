// 高鼎《村居》。孩子、纸鸢和柳叶在同一个时刻受风。
// A fixed-length flying line ends at the three bridles, not at the centre
// of the painting. The small changes in heading and pitch are illustrative.
window.ShanKiteField=function(T,root,land){
 'use strict'
 const {batch,group}=ShanBrush(T,root,92722)
 const {PI,sin,cos,atan2,asin}=Math
 const bank=ShanKiteBank(T,root,land)
 const play=group(root,'散学归来'),fly=group(play,'风里的沙燕')
 play.visible=false
 const V=(...a)=>new T.Vector3(...a)
 const neutral=V(-5.5,7.9,-6),tip=V(),offset=V()
 let children,knot,thread,length,yaw,pitch,oriole

 function build(){
   children=ShanKiteChildren(T,play)
   knot=ShanKiteSwallow(T,fly).knot
   const {hand}=children
   fly.rotation.set(.49,.755,0,'YXZ')
   tip.copy(knot).applyQuaternion(fly.quaternion).add(neutral).sub(hand)
   length=tip.length()
   yaw=atan2(-tip.x,-tip.z)
   pitch=asin(tip.y/length)
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(25*3),3))
   // The ink wash samples depth. A transparent line without depth would
   // be painted over by the sky, leaving the children holding empty air.
   thread=new T.Line(geometry,new T.LineBasicMaterial({color:0x82745d}))
   thread.name='牵线';thread.frustumCulled=false;thread.userData.noTouch=true;play.add(thread)
   oriole=bird()
 }
 function rise(t){
   const hand=children.hand
   const gust=.56*sin(.92*t)+.31*sin(1.77*t+.65)+.13*sin(3.24*t)
   const a=yaw+.025*sin(.78*t+.2)+.008*sin(1.43*t)
   const b=pitch+.034*gust
   tip.set(-sin(a)*cos(b),sin(b),-cos(a)*cos(b)).multiplyScalar(length).add(hand)
   fly.rotation.set(.49+.047*gust+.018*sin(3.24*t),a+.075*sin(1.06*t),.092*sin(1.2*t)+.035*sin(3.85*t),'YXZ')
   offset.copy(knot).applyQuaternion(fly.quaternion)
   fly.position.copy(tip).sub(offset)
   const line=thread.geometry.attributes.position
   for(let i=0;i<=24;i++){
     const u=i/24,v=1-u,k=u*v
     line.setXYZ(i,hand.x*v+tip.x*u-.065*k,hand.y*v+tip.y*u-(.24-.074*gust)*k,hand.z*v+tip.z*u)
   }
   line.needsUpdate=true
 }
 // The oriole dips towards the grassy bank and flies back into the willow.
 function bird(){
   const bird=group(play,'柳间黄莺'),body=batch()
   body.oval(0,.006,0,.082,.037,.035,0xdb9a23)
   body.oval(.058,.035,0,.036,.032,.029,0xf4cb49)
   body.branch([.08,.035,0],[.117,.03,0],.009,0xa46337,.0006)
   body.branch([-.05,0,0],[-.151,.009,0],.023,0x3a3128,.013)
   for(const s of [-1,1]){
     body.branch([.07,.04,.024*s],[.035,.04,.021*s],.006,0x221d19,.01)
   }
   body.finish('黄莺',bird)
   const wings=[-1,1].map(s=>{
     const wing=group(bird,'飞羽',0,.02,0),plume=batch()
     for(let i=0;i<6;i++){
       const z=s*(.132-i*.011),x=.009-i*.021
       plume.plane([.027,.004,.02*s],[-.05,0,.016*s],[x-.024,.017,z-.006*s],[x,.018,z],i===5?0xf1bc48:0x3f372c)
     }
     plume.oval(0,0,.046*s,.048,.013,.042,0xc59229)
     plume.finish('翅',wing);return wing
   })
   return t=>{
     const a=t*.64
     const x=1.1+5.33*cos(a),z=-4.5+1.96*sin(a)
     const y=2.46+1.63*cos(a+.61)+.17*sin(5*a)
     bird.position.set(x,y,z)
     bird.rotation.set(.4,atan2(-1.96*cos(a),-5.33*sin(a)),-.28*sin(a+.61),'YZX')
     const stroke=.09+(.21+.72*Math.max(0,cos(a*6)))*sin(t*39)
     wings[0].rotation.x=stroke;wings[1].rotation.x=-stroke
   }
 }
 function update(t,dt,local,camera,hush,ride,view){
   const close=local&&view.span<78&&Math.hypot(view.x-root.position.x,view.z-root.position.z)<55
   bank.update(t,close)
   play.visible=close
   if(!close)return
   if(!children)build()
   children.update(t)
   rise(t)
   oriole(t)
 }
 return {update,blocks:[[.9,1.4,.5,.9],[2.38,2.78,1.27,1.66],[5.51,6.09,-3.3,-2.7]]}
}
