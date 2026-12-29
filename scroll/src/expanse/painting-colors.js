// Compare the visible picture with the proportion of each colour in a new motif.
// Work on a small sample only on request. Do not infer paints from a reproduction.
window.ShanPaintingColors=(()=>{
 'use strict'
 function crop(image,{W,H,w,h,left,top}){
   const x=Math.max(-left,0),y=Math.max(-top,0)
   const width=Math.min(w,W-left)-x,height=Math.min(h,H-top)-y
   const source=[x/w,y/h,width/w,height/h].map((v,i)=>v*(i%2?image.naturalHeight:image.naturalWidth))
   const canvas=document.createElement('canvas')
   const scale=Math.min(760/source[2],520/source[3],1)
   canvas.width=Math.max(1,Math.round(source[2]*scale))
   canvas.height=Math.max(1,Math.round(source[3]*scale))
   canvas.getContext('2d').drawImage(image,...source,0,0,canvas.width,canvas.height)
   canvas.setAttribute('aria-label','《千里江山图》眼前的画段')
   return {canvas,key:source.map(Math.round).join(',')}
 }
 const distance=(p,q)=>2*(p[0]-q[0])**2+4*(p[1]-q[1])**2+3*(p[2]-q[2])**2
 function sample(source){
   const small=document.createElement('canvas'),side=64
   small.width=small.height=side
   const ctx=small.getContext('2d')
   ctx.drawImage(source,0,0,side,side)
   const raw=ctx.getImageData(0,0,side,side).data
   const pixels=[]
   for(let i=0;i<raw.length;i+=4)pixels.push([raw[i],raw[i+1],raw[i+2]])
   // Start at the median lightness, then use distant samples so a small patch
   // of bright blue can survive among broad stretches of ochre.
   const light=([r,g,b])=>r*3+g*6+b
   pixels.sort((a,b)=>light(a)-light(b))
   let centers=[pixels[pixels.length/2]]
   const near=new Float32Array(pixels.length).fill(Infinity)
   while(centers.length<5){
     let far=0
     for(let i=0;i<pixels.length;i++){
       near[i]=Math.min(near[i],distance(pixels[i],centers.at(-1)))
       if(near[i]>near[far])far=i
     }
     if(!near[far])break
     centers.push(pixels[far])
   }
   let bins
   for(let step=0;step<10;step++){
     bins=centers.map(()=>({sum:[0,0,0],size:0}))
     for(const p of pixels){
       let best=Infinity,k=0
       for(let j=0;j<centers.length;j++){
         const d=distance(p,centers[j])
         if(d<best){best=d;k=j}
       }
       const bin=bins[k]
       bin.size++;for(let i=0;i<3;i++)bin.sum[i]+=p[i]
     }
     bins=bins.filter(b=>b.size)
     centers=bins.map(b=>b.sum.map(x=>x/b.size))
   }
   return centers.map((center,i)=>({
     center,color:'rgb('+center.map(Math.round).join(',')+')',share:bins[i].size/pixels.length
   })).sort((a,b)=>b.share-a.share)
 }
 // Count the actual painted areas, excluding whitespace between petals.
 let shares
 function weights(){
   if(shares)return shares
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=400
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   const areas=ShanFlower.map(({path,count})=>{
     ctx.clearRect(0,0,400,400)
     ctx.fill(new Path2D(path),'evenodd')
     const data=ctx.getImageData(0,0,400,400).data
     let area=0
     for(let i=3;i<data.length;i+=4)area+=data[i]
     return area*count
   })
   const total=areas.reduce((a,b)=>a+b)
   return shares=areas.map(n=>n/total)
 }
 function create(){
   let box
   const drafts=new Map()
   function close(){
     if(!box)return
     if(box.open)box.close()
     box.remove()
     box=null
   }
   function open(image,bounds){
     close()
     const {canvas,key}=crop(image,bounds)
     const paper=box=document.createElement('dialog')
     paper.className='shan-colors'
     paper.setAttribute('aria-label','国色之美 · 给团花配色')
     paper.addEventListener('close',()=>{if(box===paper)close()})
     paper.addEventListener('keydown',e=>e.stopPropagation())
     paper.innerHTML='<header><b>国色之美</b><span>美术　八上</span><button type="button" autofocus>回画中</button></header>'+
       '<div class="dye-table"><section><figure></figure><div class="dye-swatches"></div><p>点画面取色，点花瓣上色。再点一次留白。</p></section>'+
       '<section><svg class="dye-flower" viewBox="0 0 400 400" fill-rule="evenodd" aria-label="可填色的莲花纹样"></svg>'+
       '<div class="dye-tools"><div><div>画中<i></i></div><div>团花<i></i></div></div><button type="button">撤回</button></div></section></div>'+
       '<details><summary>颜色从哪里来</summary><p>从蓼蓝的叶子里可以提取靛，孔雀石能制成石绿。翻到美术课本第 3 页，看看一块青金石怎样变成群青。</p>'+
       '<p>用熟悉的水果汁在纸上试染，等它干了，再看看颜色有什么变化。</p>'+
       '<small>上方色条把这段数字图版里相近的颜色归在一起，显示各自所占的面积。下方色条按团花各部分的面积计算，空白处还可以填色。单凭图版的颜色，无法认定原作颜料。</small></details>'
     const $=q=>paper.querySelector(q)
     $('header button').onclick=close
     $('figure').append(canvas)
     canvas.style.aspectRatio=canvas.width+'/'+canvas.height
     canvas.style.maxWidth='calc(var(--dye-height) * '+canvas.width/canvas.height+')'
     const info=$('details')
     info.ontoggle=()=>{if(info.open)info.scrollIntoView({block:'nearest'})}
     const openPaper=()=>{document.body.append(paper);paper.showModal()}
     let palette
     try{palette=sample(canvas)}catch(e){
       if(e.name!=='SecurityError')throw e
       $('.dye-table').textContent='浏览器限制了本地图片取色。请用本机启动器或随身卷打开。'
       openPaper();return
     }
     const design=drafts.get(key)||{fill:ShanFlower.map(()=>-1),undo:[],ink:0}
     drafts.delete(key);drafts.set(key,design)
     if(drafts.size>6)drafts.delete(drafts.keys().next().value)
     const swatches=$('.dye-swatches'),undo=$('.dye-tools button')
     const [original,copy]=paper.querySelectorAll('.dye-tools i')
     function bands(bar,sizes){
       bar.replaceChildren(...palette.map(({color},i)=>{
         const b=document.createElement('span')
         b.style.width=(sizes[i]*100)+'%';b.style.background=color
         return b
       }))
     }
     bands(original,palette.map(s=>s.share))
     const pct=n=>n>0&&n<.005?'＜1%':Math.round(n*100)+'%'
     palette.forEach(({color,share},i)=>{
       const b=document.createElement('button')
       b.type='button'
       b.innerHTML='<i></i>'+pct(share)
       b.firstChild.style.background=color
       b.setAttribute('aria-label','第'+(i+1)+'色，画中约占'+pct(share))
       b.onclick=()=>{design.ink=i;refresh()}
       swatches.append(b)
     })
     canvas.onclick=e=>{
       // The source is fitted without cropping, including on a narrow phone.
       const r=canvas.getBoundingClientRect(),k=Math.min(r.width/canvas.width,r.height/canvas.height)
       const x=Math.floor((e.clientX-r.left-r.width/2)/k+canvas.width/2)
       const y=Math.floor((e.clientY-r.top-r.height/2)/k+canvas.height/2)
       if(x<0||x>=canvas.width||y<0||y>=canvas.height)return
       const pixel=canvas.getContext('2d').getImageData(x,y,1,1).data
       const ranks=palette.map(p=>distance(pixel,p.center))
       design.ink=ranks.indexOf(Math.min(...ranks));refresh()
     }
     const flower=$('.dye-flower')
     flower.innerHTML=ShanFlower.map(({path,count})=>'<g role="button" tabindex="0">'+
       Array.from({length:count},(_,i)=>'<path transform="rotate('+360*i/count+' 200 200)" d="'+path+'"/>').join('')+'</g>').join('')
     const groups=[...flower.children]
     const areas=weights()
     function refresh(){
       const sizes=palette.map(()=>0)
       for(const [i,b] of [...swatches.children].entries())b.setAttribute('aria-pressed',i===design.ink)
       groups.forEach((g,i)=>{
         const n=design.fill[i]
         g.style.fill=n<0?'#faf5e6':palette[n].color
         g.setAttribute('aria-label',ShanFlower[i].name+'，约占'+pct(areas[i])+'，'+(n<0?'留白':'第'+(n+1)+'色'))
         if(n>=0)sizes[n]+=areas[i]
       })
       bands(copy,sizes)
       undo.disabled=!design.undo.length
     }
     groups.forEach((g,i)=>{
       function paint(){
         design.undo.push([i,design.fill[i]])
         if(design.undo.length>80)design.undo.shift()
         design.fill[i]=design.ink===design.fill[i]?-1:design.ink
         refresh()
       }
       g.onclick=paint
       g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();paint()}}
     })
     undo.onclick=()=>{
       if(!design.undo.length)return
       const [i,n]=design.undo.pop()
       design.fill[i]=n;refresh()
     }
     refresh();openPaper()
   }
   return {open,close}
 }
 return {create}
})()
