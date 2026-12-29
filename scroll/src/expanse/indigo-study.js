// 同一方无网衬纸版，按原位比对漏下的浆和染后的白。
window.ShanIndigoStudy=function study(sheet,sound){
 'use strict'
 const root=document.createElement('div')
 root.className='shan-indigo'
 root.innerHTML=`<div class="indigo-table">
   <div class="indigo-leaf">
     <button type="button" data-paper>
       <canvas></canvas>
       <canvas class="indigo-lens" width="400" height="400" hidden></canvas>
     </button>
     <div class="indigo-line"><span>花版</span>
       <button data-ties="4">留四处</button><button data-ties="2">留两处</button><button data-ties="0">刻通</button>
     </div>
   </div>
   <div class="indigo-leaf">
     <button type="button" data-sample>
       <canvas data-cloth></canvas>
       <canvas data-paste></canvas>
       <canvas class="indigo-lens" width="400" height="400" hidden></canvas>
     </button>
     <div class="indigo-line"><span>布样</span>
       <button data-mode="paste">刮浆后</button><button data-mode="cloth">染成后</button>
     </div>
   </div>
   <div class="indigo-note"><span></span><span aria-live="polite"></span></div>
 </div>`
 sheet.append(root)
 const find=s=>root.querySelector(s),paper=find('[data-paper]'),sample=find('[data-sample]')
 const views={paper:paper.querySelector('canvas'),cloth:find('[data-cloth]'),paste:find('[data-paste]')}
 const side=Math.max(512,Math.min(864,16*Math.ceil(paper.clientWidth/7)))
 for(const canvas of Object.values(views))canvas.width=canvas.height=side
 const lenses=root.querySelectorAll('.indigo-lens')
 let ties=study.ties,mode='cloth',chip,hand,timer
 function describe(){
   root.dataset.ties=ties
   root.dataset.mode=mode
   for(const b of root.querySelectorAll('.indigo-line button')){
     b.setAttribute('aria-pressed',b.dataset.mode?b.dataset.mode===mode:+b.dataset.ties===ties)
   }
   const action=ties===4?'刻开左右两处':ties===2?'刻开上下两处':'另取一张花版'
   paper.setAttribute('aria-label','透光花版，'+action)
   sample.setAttribute('aria-label',mode==='cloth'?'染成的蓝印花布，点按看刮浆后的布样':'刮浆后的布样，点按看染成的蓝印花布')
   find('.indigo-note span').textContent=ties?'点花版试刻，按住放大对照。':'点花版另取一张，按住放大对照。'
   find('[aria-live]').textContent=ties===0?
     (mode==='paste'?'这张纸版没有衬网，纸心一掉，整片沾浆。':'纸心脱落，整片沾了防染浆，染后就留白。'):
     mode==='paste'?'浆从镂空处漏到布上，染时挡住蓝靛。':
     ties===4?'布上的一圈白线，为什么断了四处？':'上下两处还牵着纸心，布上也断了两处。'
 }
 function draw(){
   for(const mode in views)window.ShanIndigoStencil(views[mode],{mode,ties})
   describe()
 }
 function cut(next){
   if(ties===next)return
   chip?.remove()
   if(!next&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     // The inside edge of the cut is at r=.36. Drop just this piece of paper.
     const disc=views.paper.cloneNode()
     disc.getContext('2d').drawImage(views.paper,0,0)
     disc.className='indigo-disc'
     paper.append(disc)
     disc.onanimationend=()=>disc.remove()
     chip=disc
   }
   sound?.(next<ties?'snip':'paper')
   study.ties=ties=next
   draw()
 }
 function compare(next){
   if(mode!==next)sound?.('lift')
   mode=next
   describe()
 }
 root.onclick=e=>{
   const b=e.target.closest('button')
   if(!b||hand)return
   if(b.dataset.ties)cut(+b.dataset.ties)
   if(b.dataset.mode)compare(b.dataset.mode)
   // Keyboard and assistive clicks. Pointer gestures are handled on release.
   if(!e.detail&&b===paper)cut(ties?ties-2:4)
   if(!e.detail&&b===sample)compare(mode==='cloth'?'paste':'cloth')
 }
 // Both lenses sample the same coordinates, including at the paper bridges.
 function inspect(x,y){
   const clamp=(p,margin)=>Math.min(1-margin,Math.max(margin,p))
   hand.magnified=true
   lenses.forEach((lens,i)=>{
     const src=i?views[mode]:views.paper,w=src.width,g=lens.getContext('2d')
     g.clearRect(0,0,lens.width,lens.height)
     g.drawImage(src,(clamp(x,.08)-.08)*w,(clamp(y,.08)-.08)*w,.16*w,.16*w,0,0,lens.width,lens.height)
     lens.style.left=100*clamp(x,.195)+'%'
     lens.style.top=100*clamp(y,.195)+'%'
     lens.hidden=false
   })
 }
 function start(e){
   if(hand||!e.isPrimary||e.button!==0)return
   const b=e.currentTarget,r=b.getBoundingClientRect()
   b.setPointerCapture(e.pointerId)
   const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
   hand={id:e.pointerId,r,x,y}
   if(b===paper)timer=setTimeout(()=>inspect(x,y),300)
 }
 function move(e){
   if(e.pointerId!==hand?.id)return
   const {r}=hand,x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
   if(!hand.magnified&&!hand.sliding&&Math.hypot(x-hand.x,y-hand.y)*r.width<7)return
   if(e.currentTarget===paper){
     clearTimeout(timer)
     inspect(x,y)
   }else{
     // Start from either edge. The two pieces always remain in register.
     if(!hand.sliding){
       hand.sliding=true
       hand.fromLeft=(x>hand.x)===(mode==='cloth')
       sample.dataset.slide=''
       sample.dataset.edge=hand.fromLeft?'left':'right'
     }
     hand.share=Math.max(0,Math.min(1,hand.fromLeft?x:1-x))
     sample.style.setProperty('--reveal',100*hand.share+'%')
   }
 }
 function release(e){
   if(e.pointerId!==hand?.id)return
   const {magnified,sliding,share}=hand
   clearTimeout(timer)
   for(const lens of lenses)lens.hidden=true
   delete sample.dataset.slide
   sample.style.removeProperty('--reveal')
   hand=null
   if(e.type!=='pointerup'||magnified)return
   if(e.currentTarget===paper)cut(ties?ties-2:4)
   else compare((sliding?share>.5:mode==='cloth')?'paste':'cloth')
 }
 for(const b of [paper,sample]){
   b.onpointerdown=start
   b.onpointermove=move
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=release
 }
 draw()
 return ()=>{clearTimeout(timer);root.remove()}
}
window.ShanIndigoStudy.ties=4
