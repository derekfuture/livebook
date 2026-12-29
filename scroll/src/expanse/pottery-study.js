/* Original studies of details on pp. 7–9, 人教版《艺术·美术》三下.
   The sheets contain no textbook images or external resources. */
window.ShanPotteryStudy=(()=>{
 'use strict'
 // https://www.chnmuseum.cn/zp/zpml/kgfjp/202008/t20200824_247232.shtml
 // Share the outlines so the two layers register even on small screens.
 function paint(el,layer){
   const fish='M147 35Q154 44 153 60L149 84L155 99L147 97L139 99L144 84Q134 54 147 35Z'
   const axe='M222 41Q214 41 214 35Q214 28 222 27L271 25Q284 25 285 35Q285 46 267 45L222 41Z'
   const haft='M225 26Q218 9 233 10Q243 10 241 24L239 124L243 124L242 145L218 145L218 125L221 125Z'
   el.innerHTML=`<svg viewBox="0 0 306 158" role="img" stroke-linejoin="round" stroke-linecap="round">
     <path d="M5 5Q151 -3 301 6L304 151Q156 158 3 151Z" fill="#b97651"/>
     <path d="M5 5Q151 -3 301 6L302 18Q164 8 4 17ZM3 136Q150 146 304 139L304 151Q156 158 3 151Z" fill="#783521" opacity=".18"/>
     <path d="M9 22Q83 14 174 19M189 18L259 20M147 147L296 144" fill="none" stroke="#f9cb8d" opacity=".35"/>
     <g fill="#fff3d8" class="pottery-white">
       <path d="M22 104C35 96 27 69 54 57Q63 52 78 52Q88 51 84 35C75 25 85 15 95 15Q106 15 110 24L151 35L110 33C117 63 105 89 88 96L102 131L114 133L104 135L110 143L101 137L97 143L97 134L77 101L68 103L80 132L90 135L81 136L86 144L78 138L72 144L74 134L57 104Q41 107 22 104Z"/>
       <path d="${fish} ${axe} ${haft}"/>
     </g>
     <g fill="#261b16" stroke="#261b16" class="pottery-ink" stroke-width="3">
       <path fill="none" d="${fish} ${axe} ${haft}"/>
       <ellipse fill="none" cx="95" cy="27" rx="7.2" ry="7.6"/>
       <circle cx="95" cy="27" r="1.25"/><circle cx="147" cy="45" r=".65"/>
       <path d="M141 53Q147 55 153 53M141 57L136 70L141 67M153 58L158 70L153 66M144 84L149 84L154 98L147 96L140 98Z" stroke-width="2"/>
       <path fill="none" d="M225 27L241 26M224 34L240 33M224 41L240 41M224 48L240 48M228 55L236 64M235 55L227 64M222 88L239 87M221 125L239 124"/>
       <circle cx="245" cy="36" r="2.1"/>
       <path d="M229 30h.1M236 30h.1M228 45h.1M235 45h.1M221 120L239 106M221 113L239 99M222 105L239 92M222 98L235 88M225 124L239 114M222 92L239 104M222 99L239 111M222 107L239 119M221 114L235 124M228 88L239 96" stroke-width="1.65"/>
     </g>
   </svg>
   <div role="group" aria-label="分开看两种画法">
     <button type="button" data-layer="white">白色块</button>
     <button type="button" data-layer="ink">黑线条</button>
     <button type="button" data-layer="both">合起来看</button>
   </div>
   <figcaption>鹳鱼石斧图彩绘陶缸 · 画法示意<output></output></figcaption>`
   const observations={
     white:'白鹳的长嘴、细腿和挺起的胸脯，光靠白色块就能看清。',
     ink:'黑线勾出鱼和石斧。斧柄下端，细线交错，像缠上了一圈圈绳子。',
     both:'白鹳衔着一条鱼。鱼身也涂了白色，边上还勾了一圈黑线。'
   }
   const buttons=el.querySelectorAll('button')
   function show(layer){
     el.dataset.view=layer
     for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.layer===layer))
     el.querySelector('svg').setAttribute('aria-label','鹳鱼石斧图画法示意。'+observations[layer])
     el.querySelector('output').textContent=observations[layer]
   }
   for(const b of buttons)b.onclick=()=>show(b.dataset.layer)
   show(['white','ink'].includes(layer)?layer:'both')
 }

 function repeat(el){
   // Curved bands on the jar and paired strokes on the bottle.
   const whirl='M48 51C48 47 42 47 42 51C42 58 53 59 53 51C53 40 36 39 36 51C36 66 60 67 60 51C60 31 29 29 29 51C29 76 67 75 67 51C67 21 23 20 22 51C21 84 74 85 74 51C74 16 28 12 6 41M6 52Q12 39 26 33M6 64Q13 47 22 43M7 74Q12 60 22 54M14 76L22 62M21 76L26 69'
   const branches=Array.from({length:6},(_,i)=>{
     const y=21+i*11
     return `<path d="M236 ${y}l-27 -15l1 5l26 14ZM241 ${y}l27 -15l-1 5l-26 14Z"/>`
   }).join('')
   el.innerHTML=`<svg viewBox="0 0 314 94" role="img" aria-label="左边是陶罐上盘旋的涡纹，右边是陶瓶上沿中线向两侧斜伸的枝叶形纹样。">
     <path fill="#37221c" d="M4 6Q78 15 150 6L152 88Q78 98 2 88Z"/>
     <g fill="none" stroke="#e6ae69" stroke-width="3" stroke-linecap="round">
       <path d="M6 10Q76 20 148 10M6 16Q76 26 148 16M5 79Q76 89 149 79M5 85Q76 96 149 85"/>
       <path d="${whirl}"/><path d="${whirl}" transform="rotate(180 77 50.5)"/>
     </g>
     <path fill="#bc613b" d="M166 8Q240 -2 309 8L312 86Q237 95 164 86Z"/>
     <path d="M205 5L206 89M272 4L271 89" stroke="#e3985e" stroke-width="2"/>
     <g fill="#3b221e">
       <path d="M237 4L240 3L239 90L236 90ZM180 9H202V86H180ZM276 6H296V87H276Z"/>
       ${branches}
       <path fill="#e5a269" d="${[183,279].map(x=>Array.from({length:6},(_,j)=>`M${x} ${11+12*j}h14l-7 5l7 5h-14l7-5Z`).join('')).join('')}"/>
     </g>
   </svg>
   <div class="pottery-pair"><span>甘肃<br>涡纹四系彩陶罐</span><span>秘鲁 · 印加文化<br>尖底陶瓶</span></div>
   <figcaption>第 8、9 页 · 纹样局部示意
     <span>左边的曲线绕着一个个中心打转。右边的斜线像枝叶，一对接一对。用手指沿着纹样走一走，方向有什么不同？</span>
   </figcaption>`
 }

 // One A4 page, with matching fields so two objects can be compared.
 function sheet(){
   const entry=y=>`<g transform="translate(15 ${y})">
     <text x="0" y="6">名称</text>
     <path d="M14 7H180M0 11H180V108H0ZM81 11V108M81 35H180M81 59H180M81 83H180" fill="none" stroke="#a38d78" stroke-width=".32"/>
     <text x="4" y="18">外形</text>
     ${['造型特点','用途联想','纹样特点','感受'].map((label,i)=>`<text x="85" y="${18+i*24}">${label}</text>`).join('')}
   </g>`
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm" xml:lang="zh-CN">
     <title>陶器欣赏笺</title>
     <g font-family="Songti SC,STSong,SimSun,serif" fill="#432e26" font-size="4.4" letter-spacing=".45">
       <text x="15" y="22" font-size="8" letter-spacing="1.3">陶器欣赏笺</text>
       <text x="195" y="22" text-anchor="end">山河人间　·　陶器上的纹样</text>
       <path d="M15 27H195" stroke="#984722" stroke-width=".6"/>
       ${entry(33)}${entry(153)}
       <text x="15" y="279">记录人</text><path d="M34 280H87M156 280H195" stroke="#a38d78" stroke-width=".3"/>
       <text x="142" y="279">日期</text>
     </g>
   </svg>`
 }
 function printSheet(svg){
   const id='shan-pottery-print'
   document.getElementById(id)?.remove()
   const page=document.createElement('div')
   page.id=id
   page.innerHTML=`<style>
     #${id}{display:none}
     @media print{
       @page{size:A4 portrait;margin:0}
       html,body{height:auto!important;overflow:visible!important;background:white!important;margin:0!important;padding:0!important}
       body>*:not(#${id}),body:before,body:after{display:none!important}
       #${id}{display:block}
       #${id} svg{display:block;width:100%;height:auto;max-height:296mm;break-inside:avoid}
     }
   </style>`+svg
   document.body.append(page)
   window.addEventListener('afterprint',()=>page.remove(),{once:true})
   window.print()
 }
 function note(el){
   const svg=sheet()
   el.innerHTML='<span>陶器欣赏笺</span><a download="陶器欣赏笺.svg" aria-label="下载空白陶器欣赏笺 SVG">下载 SVG</a><button type="button" aria-label="打印空白陶器欣赏笺，A4 一页">打印</button>'
   el.querySelector('a').href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
   el.querySelector('button').onclick=()=>printSheet(svg)
 }
 function plate(kind,layer){
   const el=document.createElement(kind==='note'?'div':'figure')
   el.className='shan-pottery-study'
   el.dataset.pottery=kind
   if(kind==='paint')paint(el,layer)
   if(kind==='repeat')repeat(el)
   if(kind==='note')note(el)
   if(kind==='harpoon')el.innerHTML=`<svg viewBox="0 0 310 82" role="img" aria-label="半坡骨渔叉示意。尖端向左，靠近尖端两侧各有一枚向后突出的倒刺。">
     <path fill="#dca276" stroke="#ffd299" d="M47 41Q82 34 138 33L132 19L167 30Q197 31 245 36L262 41Q247 50 181 52L169 51L137 63L141 49Q88 48 47 41Z"/>
     <path fill="#7f3d23" opacity=".6" d="M62 41L146 38L137 24L154 38Q213 34 247 42Q211 41 170 46L145 57L151 45L61 41Z"/>
     <path d="M95 38L134 36M178 36L222 38M144 44L152 44" stroke="#ffdc9e" fill="none"/>
     </svg><figcaption>半坡出土的骨渔叉 · 形状示意
       <span>尖头两侧，各有一个向后伸的倒刺。鱼纹里找不到的捕鱼办法，骨渔叉留下了线索。</span>
     </figcaption>`
   return el
 }
 return {plate}
})()
