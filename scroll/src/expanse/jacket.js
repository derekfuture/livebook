// A modern wraparound book cover. Coordinates are always on the printed sheet.
// The block reverses the whole composition so the student's cut meets its print.
window.ShanJacket=(()=>{
 'use strict'
 const W=1200,H=752,spine=54,fold=(W-spine)/2
 const colors=['#143942','#aa432c','#497979','#faf2da']
 const model={title:'江雪',pos:[1056,146],ink:1,wide:false,sketch:true,strokes:[]}
 const actions=[]
 function blank(){
   const c=document.createElement('canvas');c.width=W;c.height=H
   return c.getContext('2d')
 }
 function pull(g,color,d){
   g.fillStyle=color;g.fill(new Path2D(d))
 }
 // The two leaves share a descending bank. Narrow, broken gouge marks
 // define the cliff planes and the reflection under the solitary ferry.
 function winter(g){
   let seed=597
   const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const [ink,red,jade,white]=colors
   const fill=(c,d)=>pull(g,c,d)
   const cut=(c,x,y,w,h,dy=0)=>{
     g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.68,y+dy*.7-h*.35)
     g.lineTo(x+w,y+dy);g.lineTo(x+w*.22,y+dy*.23+h*.73);g.fill()
   }
   const wash=g.createLinearGradient(0,0,0,700)
   wash.addColorStop(0,'#86a69c');wash.addColorStop(.48,'#e0dbc1');wash.addColorStop(.85,'#d3d5ba')
   g.fillStyle=wash;g.fillRect(0,0,W,H)
   fill('#ad432d','M797 187a41 41 0 1 0 82 0a41 41 0 1 0-82 0')
   function range(points,c,hatch){
     const p=new Path2D()
     p.moveTo(points[0],H)
     for(let j=2;j<points.length;j+=2){
       const [x,y,x2,y2]=points.slice(j-2,j+2)
       for(let f=0;f<1;f+=.053)p.lineTo(x+f*(x2-x),y+f*(y2-y)+(r()-.5)*5)
     }
     p.lineTo(W,H);p.closePath()
     g.fillStyle=c;g.fill(p)
     g.save();g.clip(p)
     for(let i=0;i<1950;i++){
       const x=W*r(),y=H*r(),len=6+r()*98
       g.globalAlpha=r()*.42
       cut(hatch,x,y,-len,1+r()*8,len*(.5+r()*.6))
     }
     g.restore()
   }
   range([0,102,186,124,265,215,351,125,398,182,433,156,542,258,679,209,763,292,818,236,857,247,914,218,1039,336,1119,283,1200,315],'#e9e4cd','#86a399')
   range([0,105,195,258,252,231,396,300,437,278,526,344,655,235,706,283,735,276,773,325,797,310,884,374,987,356,1131,403,1200,365],'#7b9e98','#d6dcc6')
   range([0,176,121,257,175,219,246,303,313,285,460,373,566,309,687,381,729,358,831,420,960,435,1116,375,1200,395],'#406963','#afbfab')
   fill('#ede9d5','M0 330Q421 460 607 433Q720 414 900 438L1200 402V752H0Z')
   fill('#b6c8b8','M0 468L756 434L557 448L1200 436V752H0Z')
   for(let i=0;i<980;i++){
     const x=r()*W,y=444+r()*314
     cut(i%3?'#e6e3ce':'#70968d',x,y,r()**2*128+3,r()*2.6, -r()*1.2)
   }
   fill(ink,'M0 236L82 277L127 322L149 315L242 400L380 435L330 439L395 453L452 473L597 489L448 493L0 491Z')
   fill(white,'M0 222L82 270L145 307L151 305L247 391L390 432L326 437L411 461L471 472L333 453L193 398L175 391L117 364L136 363L68 307L75 316L0 269Z')
   fill(ink,'M1200 336L1144 365L1107 405L1055 424L1087 424L1066 438L956 457L1200 455Z')
   fill(white,'M1200 300L1123 381L1049 425L1118 402L1175 350L1200 355Z')
   // Snow on the right bank. A narrow dark rim carries through the fold.
   fill('#325859','M0 635Q200 660 330 680T805 682Q1092 636 1200 561V752H0Z')
   fill(white,'M0 644Q330 692 394 699T812 698Q1118 646 1200 572V752H0Z')
   for(let i=0;i<96;i++)cut(i%5?'#b2c4b7':jade,740+r()*470,696+r()*57,10+80*r(),1+2*r(),-r()*8)
   function pine(x,y,h){
     g.save();g.translate(x,y);g.scale(h/100,h/100)
     fill(ink,'M-2 0L2 -44L-5 -69L1 -96L-2 -69L5 -46L2 0Z')
     for(let i=0;i<9;i++){
       const b=-96+8*i,s=(i%2?1:-1),w=8+1.5*i+r()*7
       cut(ink,0,b+8,s*w,2,-9)
       for(let j=0;j<30;j++){
         let u=r()
         cut(ink,s*w*u,b+7-10*u,s*(4+r()*8),1+r()*3,2-8*r())
       }
       cut(white,s*w*.42,b-2,s*w*.74,3,-4)
     }
     g.restore()
   }
   for(let i=0;i<61;i++){
     const x=r()*320
     pine(x,275+x*.53,25+r()*63)
   }
   for(let i=0;i<17;i++)pine(1116+r()*100,411-r()*15,18+r()*50)
   pine(92,345,257);pine(148,375,158);pine(57,361,175)
   for(let i=0;i<52;i++)cut('#44635e',r()*388,493+65*r(),r()*106,1+r()*4)
   // A hand, a bent rod and an empty stretch of water.
   g.save();g.translate(870,548)
   for(let i=0;i<39;i++)cut(ink,r()*142-89,r()**2*37,r()*36,1+r()*2)
   fill(ink,'M-91 -18Q-28 -5 68 -16L91 -23L71 -3L-63 0Z')
   fill(white,'M-87 -20Q-35 -11 84 -20L55 -14L-58 -13Z')
   fill(ink,'M10 -15L17 -35L31 -45L29 -52L42 -55L39 -39L50 -32L44 -29L56 -21L55 -13Z')
   fill(red,'M15 -46L33 -62L53 -51Z')
   for(let i=0;i<9;i++)cut('#bfaa78',14+2*i,-16,-2+6*r(),2,-12-r()*9)
   g.beginPath();g.moveTo(43,-29);g.quadraticCurveTo(132,-76,157,6);g.lineWidth=1.75;g.strokeStyle=ink;g.stroke()
   g.restore()
   for(let i=0;i<883;i++){
     const x=W*r(),y=r()*503
     g.fillStyle=white;g.beginPath();g.arc(x,y,.35+r()**3*2.75,0,Math.PI*2);g.fill()
   }
 }
 // Paper flecks are generated once when opened, never in the scroll render loop.
 function paper(g){
   let seed=0x6d2a
   const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const p=g.createImageData(W,H),a=p.data
   for(let i=0;i<a.length;i+=4){
     const n=r(),v=n>.43?255:31
     a[i]=v;a[i+1]=v;a[i+2]=v;a[i+3]=n>.982?106:Math.abs(n-.4)*68
   }
   g.putImageData(p,0,0)
   for(let i=0;i<8000;i++){
     g.fillStyle=r()>.5?'#fffbdf60':'#37291621'
     g.fillRect(W*r(),H*r(),.7+r()*6,.3+r()*.85)
   }
 }
 function lettering(g){
   const {pos,title}=model,chars=Array.from(title.trim())
   if(!chars.length)return
   function type(x,y,size,face,color){
     g.fillStyle=color;g.font=size+'px '+face
     g.textAlign='center';g.textBaseline='middle'
     for(let i=0;i<chars.length;i++)g.fillText(chars[i],x,y+size*i*1.08,size)
   }
   const size=Math.min(106,520/chars.length)
   type(...pos,size,'Jiang,Brush,"Kaiti SC",serif','#142e33')
   if(model.sketch&&title==='江雪'){
     const x=pos[0]+size*.02,y=pos[1]+size*1.78
     g.fillStyle=colors[1];g.fillRect(x-18,y,36,38)
     g.fillStyle=colors[3];g.font='17px "Songti SC",serif'
     Array.from('宗唐元柳').forEach((c,i)=>g.fillText(c,x+(i%2?8:-8),y+(i<2?10:27)))
   }
   type(W/2,83,27,'"Songti SC",serif','#fcf2db')
 }
 function stroke(g,s){
   const [x,y]=s.d[0]
   g.strokeStyle=colors[s.ink];g.lineWidth=s.width
   g.lineJoin='round';g.lineCap='round';g.beginPath();g.moveTo(x-.1,y)
   for(const p of s.d)g.lineTo(...p)
   g.stroke()
 }
 function mount(host,sound){
   const root=document.createElement('section')
   root.className='shan-jacket'
   root.innerHTML=`
    <div class="jacket-board">
     <div class="jacket-views" data-faces><button data-view="back">封底</button><button data-view="spread">展开书衣</button><button data-view="front">封面</button></div>
     <div class="jacket-views" data-plates hidden><button data-plate="2">青绿版</button><button data-plate="0">黛墨版</button><button data-plate="1">朱砂版</button></div>
     <div class="jacket-fit"><canvas data-print aria-label="在书衣上添画、刻出留白或移动书名"></canvas></div>
     <div class="jacket-hint" aria-live="polite"></div>
    </div>
    <div class="jacket-tools">
     <label>书名<input data-title type="text" aria-label="书名" autocomplete="off" maxlength="10" placeholder="写下书名"></label>
     <div class="jacket-inks">${['黛墨','朱砂','青绿','留白'].map((label,i)=>'<button data-ink="'+i+'" style="--color:'+colors[i]+'">'+label+'</button>').join('')}</div>
     <div class="jacket-row"><button data-width="8">细笔</button><button data-width="28">粗笔</button><button data-move>移书名</button></div>
     <div class="jacket-row"><button data-undo>撤回</button><button data-empty>从空白画</button></div>
     <button class="jacket-reverse" data-block>分色看印版</button>
    </div>`
   host.append(root)
   const $=s=>root.querySelector(s),canvas=$('canvas'),input=$('input'),hint=$('.jacket-hint')
   input.value=model.title
   const sample=blank(),grain=blank(),base=blank(),g=canvas.getContext('2d')
   winter(sample);paper(grain)
   let plate=0,plates,stage=0,timer
   let view='spread',reverse=false,moving=false,drag=null,frame=0,alive=true
   const bounds=()=>view==='spread'?[0,W]:view==='front'?[fold,W-fold]:[0,W-fold]
   function fit(){
     const a=canvas.parentElement
     const ratio=Math.min(1,a.clientWidth/canvas.width,a.clientHeight/H)
     canvas.style.width=canvas.width*ratio+'px'
     canvas.style.height=H*ratio+'px'
   }
   function reposition(x,y){
     const n=Array.from(model.title.trim()).length||1,size=Math.min(106,520/n)
     const seal=model.title==='江雪'&&model.sketch?size*.8+25:0
     model.pos=[Math.max(W-fold+size*.6,Math.min(W-size*.6,x)),
       Math.max(size*.65,Math.min(H-size*(1.08*(n-1)+.56)-seal,y))]
   }
   function background(){
     base.fillStyle=colors[3];base.fillRect(0,0,W,H)
     if(model.sketch)base.drawImage(sample.canvas,0,0)
     for(const s of model.strokes)stroke(base,s)
     base.fillStyle=colors[0];base.fillRect(fold,0,spine,H)
     const edge=base.createLinearGradient(fold-14,0,W-fold+14,0)
     for(const [at,c] of [[0,'#10170f00'],[.16,'#21190e44'],[.2,'#fff7d234'],[.5,'#fff7d208'],[.8,'#33261736'],[.84,'#fffadc58'],[1,'#f2e9c800']])edge.addColorStop(at,c)
     base.fillStyle=edge;base.fillRect(fold-14,0,spine+28,H)
   }
   // Separate the completed drawing before the paper grain is applied.
   // Keep local tones of the sample. This illustrates registration, not ink mixing.
   function separate(){
     const sheet=blank()
     sheet.drawImage(base.canvas,0,0);lettering(sheet)
     const pixels=sheet.getImageData(0,0,W,H).data
     const layers=[0,1,2].map(()=>sheet.createImageData(W,H))
     for(let i=0;i<pixels.length;i+=4){
       const r=pixels[i],green=pixels[i+1],b=pixels[i+2]
       if(r>225&&green>217&&b>184)continue
       const which=r>green+25?1:green<88?0:2
       const out=layers[which].data
       out[i]=r;out[i+1]=green;out[i+2]=b;out[i+3]=255
     }
     return layers.map(data=>{const layer=blank();layer.putImageData(data,0,0);return layer.canvas})
   }
   function print(){
     // One registered impression at a time, then return to the editable print.
     stage=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1
     const advance=()=>{
       if(!alive)return
       if(stage&&stage<3){stage++;draw();timer=setTimeout(advance,275)}
       else{stage=0;plates=null;draw()}
     }
     if(stage)timer=setTimeout(advance,275)
     else plates=null
   }
   function settle(){
     if(!stage)return
     clearTimeout(timer);stage=0;plates=null;draw()
   }
   function draw(){
     const [left,width]=bounds()
     if(canvas.width!==width){canvas.width=width;canvas.height=H;fit()}
     g.save()
     if(reverse){g.translate(width,0);g.scale(-1,1)}
     g.translate(-left,0)
     if(reverse||stage){
       g.fillStyle=colors[3];g.fillRect(0,0,W,H)
       const sheets=reverse?[plate]:[2,0,1].slice(0,stage)
       for(const i of sheets)g.drawImage(plates[i],0,0)
     }else{
       g.drawImage(base.canvas,0,0)
       if(drag?.stroke)stroke(g,drag.stroke)
       lettering(g)
     }
     g.drawImage(grain.canvas,0,0)
     g.restore()
   }
   function redraw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
   function status(){
     root.dataset.plate=reverse?String(plate):''
     $('[data-faces]').hidden=reverse;$('[data-plates]').hidden=!reverse
     input.disabled=reverse
     root.querySelectorAll('.jacket-inks button,.jacket-row button').forEach(b=>b.disabled=reverse)
     root.dataset.view=view;root.dataset.strokes=model.strokes.length
     for(const b of root.querySelectorAll('button')){
       const d=b.dataset
       const active='plate' in d?+d.plate===plate:'view' in d?view===d.view:'ink' in d?!moving&&model.ink===+d.ink:
         'width' in d?!moving&&+d.width===(model.wide?28:8):'move' in d?moving:null
       if(active!==null)b.setAttribute('aria-pressed',active)
     }
     $('[data-undo]').disabled=reverse||!actions.length
     $('[data-move]').disabled=reverse||!model.title.trim()
     $('[data-empty]').textContent=model.sketch?'从空白画':'用江雪图'
     $('[data-block]').textContent=reverse?'三版套印':'分色看印版'
     canvas.style.cursor=reverse?'default':moving?'move':'crosshair'
     hint.textContent=moving?'在封面拖动，换个位置放书名。':reverse?
       ['看看版上的反字。印到纸上会朝哪边？','朱砂版上只留下红色的部分。','先印这一版，哪里还得留给另外两种颜色？'][plate]:
       model.ink===3?'在色块上划一道线，试试刻去的地方怎样留白。':
       view==='spread'?'左边是封底，右边是封面。选一种颜色，直接在纸上画。':
       view==='front'?'哪一处最能让人想起书里的故事？':'翻到背面，还能看出和封面是同一本书吗？'
     draw()
   }
   const remember=state=>{actions.push(state);if(actions.length>48)actions.shift()}
   function point(e){
     const r=canvas.getBoundingClientRect(),[l,w]=bounds()
     let t=(e.clientX-r.left)/r.width
     return [l+(reverse?1-t:t)*w,(e.clientY-r.top)*H/r.height]
   }
   canvas.onpointerdown=e=>{
     if(reverse)return
     settle()
     if(drag||!e.isPrimary||e.button!==0)return
     const p=point(e)
     if(!moving&&Math.abs(p[0]-W/2)<spine/2)return
     canvas.setPointerCapture(e.pointerId)
     drag={pointer:e.pointerId}
     if(moving){drag.pos=model.pos;reposition(...p)}
     else drag.stroke={ink:model.ink,width:model.wide?28:8,d:[p]}
     redraw()
   }
   canvas.onpointermove=e=>{
     if(drag?.pointer!==e.pointerId)return
     const p=point(e)
     if(drag.pos)reposition(...p)
     else drag.stroke.d.push(p)
     redraw()
   }
   canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
     if(drag?.pointer!==e.pointerId)return
     if(e.type==='pointerup'){
       if(drag.pos)remember({pos:drag.pos})
       else{remember({strokes:model.strokes});model.strokes=model.strokes.concat(drag.stroke)}
       sound(drag.pos?'pick':'paper')
     }else if(drag.pos)model.pos=drag.pos
     drag=null;background();status()
   }
   input.oninput=()=>{
     settle()
     model.title=input.value
     if(!model.title.trim())moving=false
     reposition(...model.pos);status()
   }
   root.onclick=e=>{
     const b=e.target.closest('button')
     if(!b||drag)return
     settle()
     const d=b.dataset
     if('plate' in d){plate=+d.plate;sound('pick')}
     if(d.view){view=d.view;moving=false;sound('paper')}
     if('move' in d){moving=!moving;if(moving&&view==='back')view='front'}
     if('ink' in d){moving=false;model.ink=+d.ink}
     if('width' in d){moving=false;model.wide=+d.width===28}
     if('empty' in d){
       remember({sketch:model.sketch,strokes:model.strokes,pos:model.pos})
       model.sketch=!model.sketch;model.strokes=[];model.pos=[1056,146];reposition(...model.pos)
       moving=false;view='spread';reverse=false
     }
     if('undo' in d&&actions.length){Object.assign(model,actions.pop());reposition(...model.pos)}
     if('block' in d){
       reverse=!reverse;moving=false;view='spread'
       if(reverse){plate=0;plates=separate()}else print()
       sound(reverse?'pick':'rub')
     }
     background();status()
   }
   const resize=new ResizeObserver(fit)
   resize.observe(canvas.parentElement)
   background();status()
   document.fonts.ready.then(()=>{if(alive)draw()})
   return ()=>{alive=false;clearTimeout(timer);resize.disconnect();cancelAnimationFrame(frame)}
 }
 return mount
})()
