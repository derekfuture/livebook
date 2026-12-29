// Local only. Check the actual cut, its hit plane and the sound, without loading a PDF.
'use strict'
const {chromium,webkit}=require('playwright')
const path=require('node:path')

async function check(engine){
 const b=await engine.launch()
 try{
   const p=await b.newPage()
   for(const file of ['vendor/lake-three','expanse/places','expanse/spacetime','expanse/weather','pass/pass-audio','expanse/soundscape','expanse/sound','expanse/window-cut']){
     await p.addScriptTag({path:path.resolve(__dirname,'../src',file+'.js')})
   }
   const report=await p.evaluate(async()=>{
     function verify(ok,what){if(!ok)throw Error(what)}
     const T=THREE,group=new T.Group(),camera=new T.PerspectiveCamera(55,1,.01,60)
     const [x,y,z]=ShanPlaces.lookup.cutBird.pin
     group.position.set(1724,21.5,-117)
     const cut=ShanWindowCut(T,group,x-1724,y-21.5,z+117)
     camera.position.set(x,y,z-1.45)
     camera.lookAt(x,y,z);camera.updateMatrixWorld()
     // After a wide panorama was drawn on the right, the folded left
     // pane still owns its camera and can still touch the paper.
     group.visible=false;group.scale.setScalar(1.75)
     cut.pane.visible=false;group.updateMatrixWorld(true)
     function pick(a,b){
       const v=new T.Vector3(x+(330-a)*1.318/660,y+(310-b)*1.238/620,z).project(camera)
       return cut.pick(camera,(1+v.x)/2,(1-v.y)/2)
     }
     verify(pick(197,188)===1&&pick(322,356)===2,'head or wing unreachable')
     verify(!pick(30,30)&&pick(-5,309)==null,'outside the paper')
     const areas=[],maps=[]
     for(const bits of [0,1,2,3]){
       cut.update(bits)
       const map=maps[bits]=cut.pane.material.map
       const {width:w,height:h}=map.image
       const data=map.image.getContext('2d').getImageData(0,0,w,h).data
       // The red silhouette must hang together after cutting the eye
       // and the six petals, including when both are open.
       const body=new Uint8Array(w*h)
       let area=0
       for(let j=0;j<body.length;j++){
         body[j]=+(data[j*4+1]<data[j*4]*.41)
         area+=body[j]
       }
       verify(body[188*w+197]===1-(bits&1)&&body[356*w+322]===1-(bits>>1),'wrong holes')
       let remains=area
       const stack=[body.indexOf(1)]
       while(stack.length){
         const j=stack.pop()
         if(!body[j])continue
         body[j]=0;remains--
         for(const k of [j+1,j-1,j+w,j-w])if(body[k])stack.push(k)
       }
       verify(area>65000&&remains<8,'separated paper '+remains)
       areas.push(area)
     }
     verify(areas[0]>areas[1]&&areas[1]>areas[2]&&areas[2]>areas[3],'cut areas')
     for(const i of [0,3,0,3]){cut.update(i);verify(cut.pane.material.map===maps[i],'rebaking a folded view')}
     async function peak(action,enabled){
       const ac=new OfflineAudioContext(1,12000,24000),ear=ShanEar(undefined,ac)
       ear.enable(enabled);ear.paper(action)
       const data=(await ac.startRendering()).getChannelData(0)
       return data.reduce((v,d)=>Math.max(v,Math.abs(d)),0)
     }
     for(const sound of ['snip','paper']){
       const level=await peak(sound,true)
       verify(level>.001&&level<.6&&await peak(sound,false)===0,'sound '+sound+' '+level)
     }
     return areas
   })
   console.log(engine.name(),report,'connected red paper, independent folded views and mute OK')
 }finally{await b.close()}
}
;(async()=>{await check(chromium);await check(webkit)})().catch(e=>{console.error(e);process.exitCode=1})
