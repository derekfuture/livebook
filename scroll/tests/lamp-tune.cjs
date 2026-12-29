// Check the waveform produced by the actual ear. Offline evaluation only.
'use strict'
const {chromium,webkit}=require('playwright'),path=require('node:path')
;(async()=>{
 for(const engine of [chromium,webkit]){
   const b=await engine.launch()
   try{
     const p=await b.newPage()
     for(const name of ['expanse/places','expanse/spacetime','expanse/weather','pass/pass-audio','expanse/soundscape','expanse/sound'])
       await p.addScriptTag({path:path.resolve(__dirname,'../src',name+'.js')})
     console.log(engine.name(),await p.evaluate(async()=>{
       const rate=24000,beat=60/108,duration=2.5
       const ac=new OfflineAudioContext(1,rate*duration,rate)
       const ear=ShanEar(undefined,ac)
       ear.enable(true)
       ear.lampTune()
       const samples=(await ac.startRendering()).getChannelData(0)
       let peak=0,tail=0
       for(let i=0;i<samples.length;i++){
         const v=Math.abs(samples[i])
         peak=Math.max(v,peak)
         if(i>=2.3*rate)tail=Math.max(tail,v)
       }
       if(!(peak>.085&&peak<.35&&tail<1e-4))throw Error('level '+peak+'/'+tail)
       // Count positive crossings after the attack. Keep the window short
       // enough for the sixteenth note on the second tone of each pair.
       const hz=[]
       for(const i of [0,.75,1,2,2.75,3]){
         const t0=Math.round((.028+i*beat+.024)*rate),t1=t0+Math.round(rate*.083)
         let first,last,n=0
         for(let j=t0;j<t1;j++){
           if(samples[j]<=0&&samples[j+1]>0){
             const pos=j-samples[j]/(samples[j+1]-samples[j])
             first??=pos;last=pos;n++
           }
         }
         const pitch=(n-1)*rate/(last-first)
         if(!Number.isFinite(pitch)||Math.abs(pitch-[523.251,440,391.995][hz.length%3])>.5)throw Error('pitch '+pitch)
         hz.push(pitch.toFixed(2))
       }
       return {peak:peak.toFixed(3),tail,hz}
     }))
   }finally{await b.close()}
 }
})().catch(e=>{console.error(e.stack?.slice(0,460));process.exitCode=1})
