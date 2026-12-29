// The board keeps its normal tuning. A reference tone belongs to the paper,
// never to one of the seven vibrating wires or to a historical recording.
window.ShanFive=(()=>{
 'use strict'
 const steps=[0,2,4,7,9]
 const titles=['宫','商','角','徵','羽'],songs=['do','re','mi','sol','la']
 const keys='C C♯ D D♯ E F F♯ G G♯ A A♯ B C'.split(' ')
 const names=['宫','商','角 jué','徵 zhǐ','羽']
 const syllable=i=>names[i]+' '+songs[i]
 function reference(step){
   if(!Number.isInteger(step)||step<0||step>12)return
   return {kind:'qin',i:step,f:440*2**((step-9)/12),mode:'open',multiple:1,stop:0,name:keys[step]+(step===12?5:4)}
 }
 function mount(fret,mode){
   const el=document.createElement('div')
   el.className='five-tones'
   const trying=mode==='try',qin=mode==='qin'
   el.dataset.part=mode
   const hints=trying?'相邻两音差一个半音，试试自己找到的音阶':qin?'三弦作宫 · 拨三至七弦，听哪两弦隔得远':'C 作宫 · 点字听音，和琴上比一比'
   const picks=(trying?keys:steps).map((_,i)=>{
     const n=trying?i:steps[i],wire=qin&&ShanStrings.note('qin',i+2)
     const label=trying?reference(n).name:qin?wire.label+' '+wire.name:reference(n).name
     const tag=trying?label.replace(/4$/,''):titles[i]
     const sub=qin?wire.label:'12356'[i]+' '+songs[i]
     return '<button data-shan="pitch:'+i+'" aria-label="'+(trying?'':syllable(i)+' ')+label+'"><span>'+tag+'</span>'+(trying?'':'<small>'+sub+'</small>')+'</button>'
   }).join('')
   el.innerHTML='<div class="five-keys">'+picks+'</div><output aria-live="polite">'+hints+'</output>'+
     '<div class="five-menu">'+[['book','课本 · C'],['qin','琴上 · F'],['try','试音']].map(([key,name])=>'<button data-shan="five:'+key+'" aria-pressed="'+(key===mode)+'">'+name+'</button>').join('')+
     '<button data-shan="five:off">收起</button></div>'
   fret.el.append(el)
   const status=el.querySelector('output'),dots=el.querySelector('.five-keys').children
   let last=null,voice
   function light(key,midi,description){
     for(let i=0;i<dots.length;i++)dots[i].classList.toggle('ringing',i===key)
     const delta=Math.abs(last-midi)
     const gap=last==null||!delta?'':delta===1?'　相差 1 个半音（小二度）':'　相差 '+delta+' 个半音'
     status.textContent=description+gap
     last=midi
   }
   return {el,
     damp(){voice?.damp();voice=null},
     wire(n){
       this.damp()
       const i=n.i-2
       const name=qin&&i>=0?syllable(i)+'　':''
       if(!qin)last=null
       light(qin?i:-1,ShanStrings.tunings.qin[n.i],name+n.label+' '+n.name+' · 合成')
       if(!qin)last=null
     },
     strike(i,out,pluck){
       if(!Number.isInteger(i)||!dots[i])return
       if(qin)return pluck(i+2)
       if(window.Listening?.isPlaying())Listening.close()
       this.damp()
       const at=trying?i:steps[i],n=reference(at)
       voice=out?.play(n,.8,.75,0,undefined,'五声听辨')
       light(i,60+at,(trying?'':syllable(i)+'　')+n.name+' · 合成')
     }
   }
 }
 return {reference,mount}
})()
