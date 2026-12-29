// Keep each window in the coordinates of its own scan, including inscriptions.
// The second scan is requested only when the reader chooses to compare works.
window.ShanLandscapes=(()=>{
 'use strict'
 const works={
   fuchun:{title:'富春山居图 · 无用师卷',by:'元 · 黄公望',medium:'纸本水墨',home:.683,other:.81,
     question:'一段山紧，一段水宽。你想在哪一段靠岸？',
     note:'黄公望重回富春山居，和无用师同行。他平日游山常带着纸笔，落到长卷上，山水又有了新的安排。他在卷末记下，画了三四年，仍想再添几笔。'},
   qianli:{title:'千里江山图',by:'北宋 · 王希孟',medium:'绢本设色',home:.399,other:.721,
     question:'沿着山脚找水路。峰峦挤在一起时，目光从哪里穿过去？',
     note:'据卷后蔡京题跋，希孟曾在画学读书，受过宋徽宗指授。画成后，徽宗把它赐给蔡京。'}
 }
 const clamp=(x,l,r)=>Math.max(l,Math.min(r,x))
 const view=x=>({x,y:.5,z:1})
 function frame(panel){
   const field=panel.querySelector('.land-view'),strip=panel.querySelector('.land-strip')
   const paper=field.querySelector('canvas'),mini=strip.querySelector('canvas'),aperture=strip.querySelector('i')
   const hands=new Map()
   let picture,state,raf,geo
   function render(){
     raf=0
     if(!picture)return
     const w=field.clientWidth,h=field.clientHeight
     if(!w||!h)return
     const W=picture.naturalWidth,H=picture.naturalHeight
     const dw=w/h*H/(W*state.z),dh=1/state.z
     state.x=clamp(state.x,dw/2,1-dw/2)
     state.y=clamp(state.y,dh/2,1-dh/2)
     const x=state.x-dw/2,y=state.y-dh/2,d=Math.min(2,devicePixelRatio||1)
     const pw=Math.ceil(d*w),ph=Math.ceil(d*h)
     if(paper.width!==pw||paper.height!==ph){paper.width=pw;paper.height=ph}
     paper.getContext('2d').drawImage(picture,x*W,y*H,dw*W,dh*H,0,0,pw,ph)
     const width=Math.ceil(strip.clientWidth*d)
     if(mini.width!==width){
       mini.width=width;mini.height=Math.ceil(width*H/W)
       mini.getContext('2d').drawImage(picture,0,0,width,mini.height)
     }
     Object.assign(aperture.style,{left:x*100+'%',width:dw*100+'%',top:y*100+'%',height:dh*100+'%'})
     geo={w,h,aspect:w*H/(h*W)}
     strip.setAttribute('aria-valuenow',Math.round(state.x*100))
     strip.setAttribute('aria-valuetext','从左起 '+Math.round(state.x*100)+'%，放大 '+state.z.toFixed(1)+' 倍')
   }
   function queue(){if(!raf)raf=requestAnimationFrame(render)}
   const watch=new ResizeObserver(queue)
   watch.observe(field)
   function shift(dx,dy,k=1,u=.5,v=.5){
     if(!geo)return
     const z=clamp(state.z*k,1,5),f=1-state.z/z
     // Several wheel / pinch events can arrive before the next paint.
     state.x+=geo.aspect/state.z*((u-.5)*f-dx/geo.w)
     state.y+=((v-.5)*f-dy/geo.h)/state.z
     state.z=z;queue()
   }
   function span(){
     const [a,b=a]=hands.values()
     return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))}
   }
   field.onpointerdown=e=>{
     if(!geo||e.button!==0||hands.size>=2)return
     field.setPointerCapture(e.pointerId)
     hands.set(e.pointerId,{x:e.clientX,y:e.clientY})
   }
   field.onpointermove=e=>{
     if(!hands.has(e.pointerId))return
     const a=span()
     hands.set(e.pointerId,{x:e.clientX,y:e.clientY})
     const b=span(),r=field.getBoundingClientRect()
     shift(b.x-a.x,b.y-a.y,b.d/a.d,(b.x-r.left)/r.width,(b.y-r.top)/r.height)
   }
   field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>hands.delete(e.pointerId)
   field.addEventListener('wheel',e=>{
     if(!geo)return
     e.preventDefault()
     const r=field.getBoundingClientRect(),unit=e.deltaMode===1?16:1
     if(Math.abs(e.deltaX)>Math.abs(e.deltaY))shift(-e.deltaX*unit,0)
     else shift(0,0,Math.exp(clamp(-e.deltaY*unit*.002,-.4,.4)),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
   },{passive:false})
   function locate(e){
     if(!geo)return
     const r=strip.getBoundingClientRect()
     state.x=(e.clientX-r.left)/r.width
     queue()
   }
   strip.onpointerdown=e=>{
     if(e.button!==0)return
     strip.setPointerCapture(e.pointerId);locate(e)
   }
   strip.onpointermove=e=>{if(strip.hasPointerCapture(e.pointerId))locate(e)}
   strip.onkeydown=field.onkeydown=e=>{
     if(!geo||e.altKey||e.metaKey||e.ctrlKey)return
     switch(e.key){
       case 'ArrowLeft':shift(geo.w*.23,0);break
       case 'ArrowRight':shift(-geo.w*.23,0);break
       case 'ArrowUp':shift(0,geo.h*.22);break
       case 'ArrowDown':shift(0,-geo.h*.22);break
       case '+':case '=':shift(0,0,1.4);break
       case '-':shift(0,0,1/1.4);break
       case 'Home':state.x=0;queue();break
       case 'End':state.x=1;queue();break
       case '0':state.z=1;queue();break
       default:return
     }
     e.preventDefault()
   }
   field.ondblclick=()=>{if(state){state.z=1;queue()}}
   function show(id,image,position){
     const work=works[id]
     panel.dataset.work=id
     panel.querySelector('b').textContent=work.title
     panel.querySelector('small').textContent=work.by+'　'+work.medium
     field.setAttribute('aria-label',work.title+'，拖动取景，滚轮或双指缩放')
     strip.setAttribute('aria-label',work.title+'，在全卷定位')
     hands.clear();picture=image;state=position;geo=null
     field.hidden=strip.hidden=!image
     if(image){mini.width=0;render()}
   }
   return {show,stop(){watch.disconnect();cancelAnimationFrame(raf);picture=null;hands.clear()}}
 }
 function create(){
   let dismiss
   function close(){dismiss?.()}
   function open(image,scene,mode){
     close()
     const id=scene.id,other=id==='fuchun'?'qianli':'fuchun',first=works[id]
     const top=view(scene.x),same=view(Math.abs(scene.x-first.home)<.07?first.other:first.home)
     top.z=clamp(scene.zoom,1,5);top.y=scene.y
     const pair=view(works[other].home)
     const paper=document.createElement('dialog')
     paper.className='shan-landscapes';paper.setAttribute('aria-label','象外之境 · 山水对读')
     paper.innerHTML='<header><strong>象外之境</strong><nav aria-label="选择画卷"><button data-pick="same">同卷两处</button><button data-pick="pair">两卷对读</button></nav><button data-return autofocus>回画中</button></header>'+
       '<div class="land-sheets">'+('<section><div class="land-title"><b></b><small></small></div>'+
       '<div class="land-view" tabindex="0" role="img"><canvas></canvas></div>'+
       '<div class="land-strip" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100"><div><canvas></canvas><i></i></div></div></section>').repeat(2)+'</div>'+
       '<footer><span>两段画可分别拖动、放大</span><button data-read aria-expanded="false">画外的故事</button></footer>'+
       '<div class="land-note" hidden><b></b><p></p><p></p><p></p></div>'
     const $=q=>paper.querySelector(q),rows=paper.querySelectorAll('section')
     const upper=frame(rows[0]),lower=frame(rows[1])
     const pending=document.createElement('button')
     pending.className='land-pending';rows[1].append(pending)
     const note=$('.land-note'),read=$('[data-read]')
     let second
     function choose(value){
       const twin=value==='pair'
       paper.dataset.mode=value
       for(const b of paper.querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',b.dataset.pick===value)
       lower.show(twin?other:id,twin?(second?.naturalWidth?second:null):image,twin?pair:same)
       pending.hidden=!twin||!!second?.naturalWidth
       note.querySelector('b').textContent=twin?'同是隔水望山，哪一处让你觉得山更远？':first.question
       const [a,b,c]=note.querySelectorAll('p')
       a.textContent=first.note
       b.textContent=twin?works[other].note:''
       b.hidden=!twin
       c.textContent=twin?'找一处远山和一片近岸。王希孟把最亮的青绿用在了哪里？黄公望又怎样用墨的浓淡画出远近？':
         id==='fuchun'?'读吴均的“从流飘荡，任意东西”，再顺着江岸移一段。沿江而行，哪一处像船刚转过山脚？六朝的书信和元代的画，各有各的富春江。':'苏轼写庐山，“远近高低各不同”。从一段山脚移向另一段山顶，画家像是一直站在同一个地方吗？'
       if(twin&&!second)load()
     }
     function load(){
       pending.disabled=true;pending.textContent='展卷中…'
       second=new Image()
       second.decoding='async'
       second.onload=()=>{if(paper.dataset.mode==='pair')choose('pair')}
       second.onerror=()=>{second=null;pending.disabled=false;pending.textContent='未能展开，点此重试'}
       second.src='art/'+other+'.jpg'
     }
     pending.onclick=load
     dismiss=()=>{
       paper.onclose=null;dismiss=null;upper.stop();lower.stop()
       if(second)second.onload=second.onerror=null
       if(paper.open)paper.close()
       paper.remove()
     }
     paper.onclose=dismiss
     paper.onkeydown=e=>e.stopPropagation()
     $('[data-return]').onclick=close
     for(const b of paper.querySelectorAll('[data-pick]'))b.onclick=()=>choose(b.dataset.pick)
     read.onclick=()=>{
       note.hidden=!note.hidden
       read.setAttribute('aria-expanded',String(!note.hidden))
       read.textContent=note.hidden?'画外的故事':'收起'
       if(!note.hidden)note.scrollIntoView({block:'nearest'})
     }
     document.body.append(paper);paper.showModal()
     upper.show(id,image,top)
     choose(mode)
   }
   return {open,close}
 }
 return {create}
})()
