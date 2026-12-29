// A contemporary textile study. The museum vessel and its painted surface stay untouched.
window.ShanClayBand=(()=>{
 'use strict'
 const inks=['#382922','#a53f22']
 let paper,design=null,previous=[],density=1,mirror=false,ink=0,weight=7
 // An original two-colour sketch, expressed in the same 100-unit square as pen input.
 const sketch=[
   [1,5,[[0,85],[21,85],[44,14],[49,14],[71,85],[100,85]]],
   [0,6,[[30,85],[46,38],[61,85],[30,85]]],
   [0,4,[[0,62],[15,62],[30,15],[0,15]]],
   [0,4,[[64,15],[100,15]]],
   [1,6,[[71,29],[84,65],[98,29],[71,29]]],
   [1,8,[[9,33]]],[0,8,[[46,67]]]
 ]
 function open(){
   if(paper?.open)return
   const d=document.createElement('dialog')
   d.className='shan-band'
   d.setAttribute('aria-labelledby','band-title')
   d.innerHTML=`
    <header><strong id="band-title">从陶盆到衣带</strong><button data-back autofocus>回看陶盆</button></header>
    <div class="band-fabric"><canvas role="img" aria-label="依照下方纹样连续排列的衣带试样"></canvas></div>
    <div class="band-desk">
     <div class="band-pad"><canvas width="580" height="580" aria-label="在这里画一个纹样，衣带会跟着变"></canvas>
      <span aria-live="polite"></span></div>
     <div class="band-tools">
      <p>盆里的舞者手牵着手。取一个你喜欢的形状，画在方格里，看看它在衣带上怎么接起来。</p>
      <div><span>落笔</span><button data-ink="0">墨黑</button><button data-ink="1">赭红</button>
       <i></i><button data-step="3">细</button><button data-step="7">粗</button></div>
      <div><span>间隔</span><button data-space="0">相接</button><button data-space="1">稍开</button><button data-space="2">疏朗</button></div>
      <div><span>方向</span><button data-alt="0">同向</button><button data-alt="1">相向</button></div>
      <div class="band-redraw"><button data-undo>撤回</button><button data-clear>重画</button></div>
     </div>
    </div>
    <footer><b>二方连续</b>　让一个纹样沿着带子向两边不断重复，就能接成一条花边。</footer>`
   document.body.appendChild(d)
   paper=d
   const find=q=>d.querySelector(q),pad=find('.band-pad canvas'),band=find('.band-fabric canvas')
   const ctx=pad.getContext('2d'),loom=band.getContext('2d')
   const hint=find('.band-pad span')
   let pen=null,raf=0
   function draw([colour,width,points]){
     const first=points[0]
     ctx.strokeStyle=inks[colour];ctx.lineWidth=width
     ctx.beginPath();ctx.moveTo(...first)
     if(points.length===1)ctx.lineTo(first[0]+.01,first[1])
     for(let i=1;i<points.length;i++){
       const [x,y]=points[i],next=points[i+1]
       if(next)ctx.quadraticCurveTo(x,y,(x+next[0])/2,(y+next[1])/2)
       else ctx.lineTo(x,y)
     }
     ctx.stroke()
   }
   function weave(){
     raf=0
     const height=212,w=Math.round(height*band.clientWidth/Math.max(1,band.clientHeight))
     if(band.width!==w||band.height!==height){band.width=w;band.height=height}
     else loom.clearRect(0,0,w,height)
     const pitch=height*[1,1.18,1.6][density],centre=w/2-(mirror?pitch/2:0)
     const reach=Math.ceil(w/2/pitch)+1
     for(let i=-reach;i<=reach;i++){
       loom.save()
       loom.translate(centre+pitch*i,0)
       if(mirror&&i%2)loom.scale(-1,1)
       loom.drawImage(pad,-height/2,0,height,height)
       loom.restore()
     }
   }
   function refresh(){
     ctx.setTransform(pad.width/100,0,0,pad.height/100,0,0)
     ctx.clearRect(0,0,100,100);ctx.lineCap=ctx.lineJoin='round'
     for(const line of design||sketch)draw(line)
     weave()
   }
   function status(){
     for(const [key,val] of Object.entries({ink,step:weight,space:density,alt:+mirror})){
       for(const b of d.querySelectorAll('[data-'+key+']'))b.setAttribute('aria-pressed',+b.dataset[key]===val)
     }
     hint.textContent=design===null?'试样 · 落笔重画':design.length?'一个纹样':'在方格里落笔'
     find('[data-undo]').disabled=!previous.length
     find('[data-clear]').disabled=design?.length===0
   }
   function change(value){
     previous.push(design)
     if(previous.length>60)previous.shift()
     design=value
     status()
   }
   function add(e){
     const rect=pad.getBoundingClientRect()
     const at=(v,size)=>Math.min(100,Math.max(0,100*v/size))
     const point=[at(e.clientX-rect.left,rect.width),at(e.clientY-rect.top,rect.height)]
     const last=pen.points.at(-1)
     if(!last||Math.hypot(point[0]-last[0],point[1]-last[1])>.45)pen.points.push(point)
     if(!raf)raf=requestAnimationFrame(()=>{raf=0;refresh()})
   }
   pad.onpointerdown=e=>{
     if(pen||e.button!==0)return
     e.preventDefault()
     pad.setPointerCapture(e.pointerId)
     pen={id:e.pointerId,points:[]}
     change([...(design||[]),[ink,weight,pen.points]])
     add(e)
   }
   pad.onpointermove=e=>{if(pen?.id===e.pointerId)add(e)}
   pad.onpointerup=e=>{if(pen?.id===e.pointerId){add(e);pen=null}}
   pad.onlostpointercapture=pad.onpointercancel=e=>{if(pen?.id===e.pointerId)pen=null}
   d.onclick=e=>{
     const b=e.target.closest('button')
     if(!b)return
     const a=b.dataset
     if('back' in a){dismiss();return}
     if(pen)return
     if('ink' in a)ink=+a.ink
     if('step' in a)weight=+a.step
     if('space' in a)density=+a.space
     if('alt' in a)mirror=!!+a.alt
     if('clear' in a)change([])
     if('undo' in a&&previous.length)design=previous.pop()
     status();refresh()
   }
   d.onkeydown=d.onkeyup=e=>e.stopPropagation()
   d.oncancel=e=>{e.preventDefault();dismiss()}
   const observer=new ResizeObserver(weave)
   d.onclose=()=>{observer.disconnect();cancelAnimationFrame(raf);d.remove();if(paper===d)paper=null}
   d.showModal()
   status();refresh();observer.observe(band)
 }
 function dismiss(){if(paper?.open)paper.close()}
 return {open,dismiss}
})()
