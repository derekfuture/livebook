// Contemporary frame-loom study. Each entry is one full-width pick, starting at the bottom.
window.ShanWeftStudy=(()=>{
 'use strict'
 const yarn=[
   ['绛红','#a22c40','#ed7480','#611826'],['姜黄','#d88a20','#ffda71','#935128'],
   ['孔雀蓝','#146667','#56b3a9','#103b41'],['月白','#eedfc2','#fffcea','#ac9374']
 ]
 const sample=[2,2,2,1,2,3,0,0,0,3,2,1,1,1,1,2,3,0,0,0,3,2]
 const size=36,step=10,edge=80,base=438
 let rows=sample.slice(),colour=1
 function tile(w,h){
   const c=document.createElement('canvas')
   c.width=w*2;c.height=h*2
   const g=c.getContext('2d')
   g.scale(2,2)
   return g
 }
 function grad(g,x,y,u,v,...inks){
   const a=g.createLinearGradient(x,y,u,v)
   inks.forEach((col,i)=>a.addColorStop(i/(inks.length-1),col))
   return a
 }
 function line(g,ink,r,...pt){
   g.beginPath();g.strokeStyle=ink;g.lineWidth=r;g.moveTo(pt[0],pt[1])
   for(let i=2;i<pt.length;i+=2)g.lineTo(pt[i],pt[i+1])
   g.stroke()
 }
 function ball(el,k){
   const g=el.getContext('2d'),[,mid,light,dark]=yarn[k]
   g.setTransform(2,0,0,2,94,85)
   g.lineCap='round'
   g.shadowBlur=10;g.shadowOffsetY=7;g.shadowColor='#75411866'
   g.fillStyle=dark;g.beginPath();g.ellipse(0,0,35,32,.15,0,7);g.fill()
   g.shadowColor='transparent'
   g.beginPath();g.moveTo(-14,24);g.bezierCurveTo(12,49,24,19,46,34)
   g.strokeStyle=mid;g.lineWidth=3;g.stroke()
   g.rotate(k*.93)
   for(let a=0;a<5;a++){
     g.rotate(1.57)
     for(let y=-31;y<(a<3?31:7);y+=3){
       const x=Math.sqrt(32*32-y*y)
       for(const [tone,w,off] of [[dark,4,0],[mid,3.25,0],[light,.8,-1]]){
         g.beginPath();g.moveTo(-x,y+off);g.quadraticCurveTo(-5,y-10+off,x,y+off)
         g.strokeStyle=tone;g.lineWidth=w;g.stroke()
       }
     }
   }
   g.setTransform(2,0,0,2,94,85)
   const shade=g.createRadialGradient(-13,-16,2,-6,-7,42)
   shade.addColorStop(0,'#ffeeb844');shade.addColorStop(.58,'#45191000');shade.addColorStop(1,'#2b100980')
   g.fillStyle=shade;g.beginPath();g.arc(0,0,34,0,7);g.fill()
 }
 // Cache both phases. Pale warp is visible above the coloured weft at alternate crossings.
 function stripe(k,parity){
   const g=tile(360,10),[,mid,light,dark]=yarn[k]
   g.fillStyle=grad(g,0,0,0,10,dark,light,mid,mid,dark)
   g.fillRect(0,0,360,10)
   for(let x=0;x<360;x+=3)line(g,'#fff4d336',.7,x,2,x+3.5,8)
   for(let x=parity*10;x<360;x+=20){
     g.fillStyle=grad(g,x,0,x+10,0,'#260e0aa6','#b79370','#ffedc2','#d5b489','#6d392790','#240e0855')
     g.fillRect(x,0,10,10)
     for(let y=0;y<10;y+=3)line(g,'#8a4f302e',.8,x+2,y+3,x+7,y)
     g.fillStyle=grad(g,0,0,0,10,'#4721108a','#62311100','#ffd59f11','#53261588')
     g.fillRect(x,0,10,10)
   }
   return g.canvas
 }
 function wood(){
   const g=tile(520,520)
   let seed=29
   const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
   function bar(x,y,len,w,vertical){
     g.save();g.translate(x,y)
     if(vertical)g.rotate(Math.PI/2)
     g.shadowColor='#66350f61';g.shadowOffsetX=7;g.shadowOffsetY=12;g.shadowBlur=15
     g.fillStyle=grad(g,0,0,0,w,'#996139','#eac18b','#dba366','#bf814c','#a96c3c','#754223')
     g.beginPath();g.roundRect(0,0,len,w,4);g.fill();g.clip()
     g.shadowColor='transparent'
     for(let i=0;i<95;i++){
       const p=rnd()*len-45,q=rnd()*w
       g.beginPath();g.moveTo(p,q);g.quadraticCurveTo(p+90,q+rnd()*4-2,p+200,q)
       g.lineWidth=rnd()*1.1;g.strokeStyle=i%2?'#6b35132b':'#fff1c430';g.stroke()
     }
     line(g,'#ffdfa4ba',1.4,0,3,len,3)
     line(g,'#7d412780',1,0,w-4,len,w-4)
     g.restore()
   }
   for(const x of [49,501])bar(x,21,476,37,true)
   for(const y of [20,448]){
     bar(12,y,489,45,false)
     for(const x of [31,482]){
       g.fillStyle=grad(g,x-6,y+17,x+6,y+27,'#633f2b','#ffe4aa','#b39161','#462d21')
       g.beginPath();g.arc(x,y+22,6,0,7);g.fill()
       line(g,'#66482c',1.4,x-3,y+24,x+3,y+20)
     }
   }
   for(let i=0;i<size;i++){
     const x=edge+i*step+5
     for(const y of [47,466]){
       line(g,'#74402177',3,x,y,x,y+(y===47?18:-18))
       g.fillStyle='#482b1c';g.beginPath();g.arc(x,y,2.8,0,7);g.fill()
     }
     line(g,'#5a301942',4,x+2,47,x+2,466)
     line(g,grad(g,x-2,0,x+2,0,'#916745','#ffe8bb','#ab7e56'),4,x,47,x,466)
     // The turns alternate at opposite rails, forming a continuous S-shaped warp.
     if(i%2===0)line(g,'#f5d6a5',2.8,x,47,x+1,43,x+9,43,x+10,47)
     else if(i<size-1)line(g,'#eed0a2',2.8,x,466,x+1,470,x+9,470,x+10,466)
     if(i===0||i===size-1){
       const dir=i===0?-1:1
       line(g,'#eed0a2',3,x,466,x+dir*3,470,x-dir,471,x+dir*11,476)
     }
   }
   return g.canvas
 }
 function windowSeat(g,w,h){
   g.fillStyle=grad(g,0,0,0,h,'#a5bec2','#f6eada','#eac289','#985737')
   g.fillRect(0,0,w,h)
   const sun=g.createRadialGradient(w*.7,h*.1,0,w*.7,h*.1,w*.36)
   sun.addColorStop(0,'#fff8d5');sun.addColorStop(1,'#fbefca00')
   g.fillStyle=sun;g.fillRect(0,0,w,h*.45)
   let seed=371
   const rand=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=0;i<3;i++){
     g.fillStyle=grad(g,0,h*.08,0,h*.45,['#839fa0ba','#688986d0','#43615de6'][i],'#d9dfd3ad')
     g.beginPath();g.moveTo(0,h*.46)
     for(let x=0;x<w+3;x+=2){
       const v=x/w
       g.lineTo(x,h*(.16+i*.07+.07*Math.sin(v*6+4*i)+.02*Math.cos(v*17+3*i)+.007*Math.sin(v*47)+.005*Math.cos(v*82)+rand()*.012))
     }
     g.lineTo(w,h*.46);g.fill()
   }
   // Snow caught on bare twigs beyond the glass.
   function twig(x,y,angle,len,depth){
     const dx=x+len*Math.cos(angle),dy=y+len*Math.sin(angle)
     line(g,'#4e463dcb',depth*.95,x,y,dx,dy)
     if(depth>2)line(g,'#fff8e0d9',depth*.44,x,y-depth*.42,dx,dy-depth*.42)
     if(depth>1){
       twig(dx,dy,angle+rand()*.52-.22,len*.78,depth-1)
       twig(dx,dy,angle+(.28+rand()*.71)*(rand()<.5?-1:1),len*.65,depth-1)
     }else if(rand()>.29){
       g.fillStyle=rand()<.42?'#b85332':'#8c341b'
       g.beginPath();g.arc(dx,dy,rand()*1.7+1,0,7);g.fill()
     }
   }
   twig(-5,h*.32,-.64,w*.126,6)
   twig(-7,h*.3,-.1,w*.105,5)
   for(let i=1;i<130;i++){
     g.fillStyle='#fffdf2bc';g.beginPath();g.arc(w*rand(),h*.405*rand(),.4+i%3*.45,0,7);g.fill()
   }
   for(const x of [w*.14,w*.78]){
     g.fillStyle=grad(g,x,0,x+18,0,'#775335','#d8a972','#926033','#58351c')
     g.fillRect(x,0,18,h*.45)
   }
   g.fillStyle=grad(g,0,h*.405,0,h*.46,'#855635','#edc389','#825028')
   g.fillRect(0,h*.405,w,h*.055)
   g.fillStyle=grad(g,0,h*.46,0,h,'#c89a6a','#efd1a4','#f6d8ac','#c89161')
   g.fillRect(0,h*.46,w,h*.54)
   for(let j=0;j<150;j++){
     const y=h*(.46+.54*(j*.618%1)),x=(j*.754%1)*w
     line(g,j%2?'#78402419':'#fff0bf36',.85,x-120,y,x+84,y-1)
   }
   for(const x of [w*.14,w*.78]){
     g.fillStyle='#562a0f1c';g.beginPath();g.moveTo(x,h*.46);g.lineTo(x+18,h*.46)
     g.lineTo(x-74,h);g.lineTo(x-96,h);g.fill()
   }
 }
 return function(host,sound=()=>{}){
   const root=document.createElement('div')
   root.className='shan-weft'
   root.innerHTML=`<div class="weft-table">
     <canvas data-frame role="img" aria-label="平纹织框，横拖引纬，也可以点织一行"></canvas>
     <div class="weft-tools">
       <div class="weft-count" aria-live="polite"></div>
       <div class="weft-thread">${yarn.map(([name],i)=>`<button data-yarn="${i}"><canvas width="188" height="168" aria-hidden="true"></canvas>${name}</button>`).join('')}</div>
       <div class="weft-tip"></div>
       <div class="weft-actions"><button data-picks="1">织一行</button><button data-picks="4">连织四行</button><button data-undo>退一行</button></div>
       <div class="weft-actions"><button data-empty>从空框开始</button><button data-finish>收边看座垫</button><button data-edit>回织框改一改</button></div>
     </div></div>`
   host.append(root)
   const find=s=>root.querySelector(s),canvas=find('[data-frame]'),g=canvas.getContext('2d')
   const swatches=[...root.querySelectorAll('[data-yarn]')]
   swatches.forEach((b,i)=>ball(b.querySelector('canvas'),i))
   const frame=wood(),cloth=yarn.map((_,i)=>[stripe(i,0),stripe(i,1)])
   let finished=false,drag=null,anim=0,progress=0,before=null,pending=0
   function render(){
     const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,window.devicePixelRatio||1)
     if(!w||!h)return
     if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
       canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
     }
     g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
     const n=rows.length,y=base-step*n
     if(finished){
       windowSeat(g,w,h)
       const scale=Math.min(w/514,h/472)
       g.translate(w*.50,h*.707);g.transform(scale,-.06*scale,.34*scale,.55*scale,0,0)
       g.translate(-260,-base+n*step/2)
       g.shadowColor='#432510a3';g.shadowOffsetY=8;g.shadowBlur=12
       g.fillStyle='#69422b';g.fillRect(edge,y+5,360,n*step)
       g.shadowColor='transparent'
       for(const side of [-1,1])for(let i=0;i<size;i+=2){
         const x=edge+i*step+5,b=side===1?base:y
         for(let l=-1;l<2;l++)line(g,l?'#ab7b47':'#f0cca5',2.5,x+5,l+b+side*5,x+5+l*4,b+side*(15+i%5))
         line(g,'#fff0c6',3,x,b,x+5,b+side*6,x+10,b)
       }
     }else{
       const scale=Math.min(w,h)/520
       g.translate((w-520*scale)/2,(h-520*scale)/2)
       g.scale(scale,scale);g.drawImage(frame,0,0,520,520)
     }
     function row(k,j){
       const bottom=base-step*j
       g.drawImage(cloth[k][j%2],edge,bottom-step,360,step+.4)
       const x=j%2?edge:440
       if(rows[j+1]===k){
         g.beginPath();g.moveTo(x,bottom-4);g.quadraticCurveTo(x+(j%2?-6:6),bottom-10,x,bottom-16)
         g.lineWidth=4;g.strokeStyle=yarn[k][1];g.stroke()
       }
     }
     rows.forEach(row)
     if(finished||n>=size)return
     const dir=n%2?-1:1,from=dir>0?edge:440,to=from+dir*360*progress
     g.save();g.beginPath();g.rect(from,y-step,dir*360*progress,step+1);g.clip();row(colour,n);g.restore()
     g.translate(to,y-step/2);g.scale(dir,1)
     g.shadowColor='#53291666';g.shadowBlur=4;g.shadowOffsetY=2
     g.strokeStyle=yarn[colour][1];g.lineWidth=4
     g.beginPath();g.moveTo(-8,0)
     if(progress>0||rows[n-1]===colour)g.quadraticCurveTo(-16,6,-3,6)
     else g.bezierCurveTo(-57,-26,-24,38,-67,25)
     g.stroke()
     g.fillStyle=grad(g,0,-10,0,10,'#542612','#daa467','#8c4c24','#4a220f')
     g.beginPath();g.moveTo(-24,0);g.quadraticCurveTo(-4,-22,32,0);g.quadraticCurveTo(-4,22,-24,0);g.fill()
     g.shadowColor='transparent'
     for(let i=-11;i<15;i+=2)line(g,i%4===-1?yarn[colour][2]:yarn[colour][1],2.4,i,-6,i+2,6)
   }
   function update(){
     const n=rows.length,full=n===size
     root.dataset.rows=n
     root.dataset.finished=finished
     find('.weft-count').textContent=finished?'窗边展平 · '+n+' 行':(n===0?'绷好经线':full?'织到框顶':'平纹')+' · '+n+' / '+size+' 行'
     find('.weft-thread').hidden=finished
     find('.weft-tip').textContent=finished?
       (n<10?'这是一条窄样。想铺满窗台，再添些纬线。':'哪一条色带最显眼？换一换它的宽窄，再来看。'):
       full?'退一行可以换色，也可以收边取下。':
       (n>1&&rows[n-1]===colour&&rows[n-2]===colour?'同色连织，色带变宽。沿一根经线看，哪一行压在上面？':'竖着的是经线。选一团线，横拖木梭织入纬线。')
     find('[data-undo]').parentElement.hidden=finished
     find('[data-edit]').hidden=!finished
     find('[data-finish]').hidden=find('[data-empty]').hidden=finished
     find('[data-finish]').disabled=find('[data-undo]').disabled=!n
     find('[data-picks="1"]').disabled=full
     find('[data-picks="4"]').disabled=size-n<4
     find('[data-empty]').disabled=!n&&!before
     find('[data-empty]').textContent=!n&&before?'还原上一块':'从空框开始'
     swatches.forEach((b,i)=>b.setAttribute('aria-pressed',String(colour===i)))
     canvas.setAttribute('aria-label',finished?'窗边的平纹织样，'+n+' 行':'平纹织框，横拖引纬，也可以点织一行')
     render()
   }
   // A quick second press settles the previous throw before changing the yarn.
   function cancel(settle=false){
     cancelAnimationFrame(anim)
     anim=0;drag=null;progress=0
     if(settle&&pending){
       rows.push(...Array(pending).fill(colour))
       sound('beat');update()
     }
     pending=0
   }
   function weave(count){
     pending=count
     const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
     const k=colour,start=performance.now(),init=progress
     const duration=count===1?355:190
     sound('pick')
     function tick(now){
       const done=reduce?count:Math.max(init,(now-start)/duration+init)
       if(done>=1){
         rows.push(k);pending--;progress=0;anim=0
         sound('beat');update()
         if(count>1)weave(count-1)
       }else{
         progress=done;render()
         anim=requestAnimationFrame(tick)
       }
     }
     anim=requestAnimationFrame(tick)
   }
   function action(e){
     const button=e.target.closest('button')
     if(!button||button.disabled)return
     const d=button.dataset
     cancel(true)
     if(d.picks){
       if(rows.length+Number(d.picks)<=size)weave(Number(d.picks))
       return
     }
     if(d.yarn!=null){colour=Number(d.yarn);sound('lift')}
     if(d.undo!=null){rows.pop();sound('lift')}
     if(d.empty!=null){
       if(rows.length){before=rows;rows=[]}
       else if(before){rows=before;before=null}
       sound('lift')
     }
     if(d.finish!=null||d.edit!=null){finished=!finished;sound('lift')}
     update()
     if(d.finish!=null)find('[data-edit]').focus({preventScroll:true})
     if(d.edit!=null)swatches[colour].focus({preventScroll:true})
   }
   function down(e){
     if(finished||drag||e.button!==0)return
     cancel(true)
     if(rows.length===size)return
     canvas.setPointerCapture(e.pointerId)
     drag={x:e.clientX,id:e.pointerId}
   }
   function move(e){
     if(e.pointerId!==drag?.id)return
     const width=Math.min(canvas.clientWidth,canvas.clientHeight)*360/520
     progress=Math.max(0,Math.min(1,(e.clientX-drag.x)*(rows.length%2?-1:1)/width))
     render()
   }
   function release(e){
     if(e.pointerId!==drag?.id)return
     const tap=Math.abs(e.clientX-drag.x)<7
     drag=null
     if(e.type==='pointerup'&&(tap||progress>.24))weave(1)
     else{progress=0;render()}
   }
   canvas.addEventListener('pointerdown',down)
   canvas.addEventListener('pointermove',move)
   for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,release)
   root.addEventListener('click',action)
   const resize=new ResizeObserver(render)
   resize.observe(canvas)
   update()
   return ()=>{cancel();resize.disconnect();root.remove()}
 }
})()
