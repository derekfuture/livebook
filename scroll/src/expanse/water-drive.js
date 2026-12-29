// 统编历史选择性必修 2 第 4 课，印 20、22 页 (PDF 25、27)。
// 同一位置画水轮，便于比较水力的用途。筒数、大小和转角为示意。
// 水排只画皮橐张合与送风，虚线略去传动结构。模型见课本原页。
window.ShanWaterDrive=(()=>{
 'use strict'
 const rad=Math.PI/180,turn=a=>(a%360+360)%360,tilt=3
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const frame=`<style>
   .shan-water-drive{position:relative;width:100%;max-width:450px;margin:.8em auto 1.2em;text-align:center;
     font-size:max(.92em,14px);line-height:1.5;color:#fff0cd;letter-spacing:.04em;user-select:none;-webkit-user-select:none}
   .shan-water-drive [role=group]{display:flex;align-items:center;justify-content:center;gap:1.2em}
   .shan-water-drive [role=group] button{appearance:none;border:0;background:none;color:#e2dbc6;
     cursor:pointer;min-height:44px;padding:0 .2em;font:inherit;letter-spacing:.06em}
   .shan-water-drive [role=group] button[aria-pressed=true]{color:#ffda8f;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.4em}
   .shan-water-drive .drive-plate{position:relative}
   .shan-water-drive svg{display:block;width:100%;height:auto;pointer-events:none}
   .shan-water-drive text{font-size:15px;letter-spacing:.06em;text-anchor:middle;stroke:none;fill:#ffebbf}
   .shan-water-drive [role=slider]{position:absolute;left:1.667%;top:4.762%;width:52.778%;height:90.476%;
     border-radius:50%;cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent}
   .shan-water-drive [role=slider]:active{cursor:grabbing}
   .shan-water-drive :is([role=slider],button):focus-visible{outline:1px solid #ffdb96;outline-offset:1px}
   .shan-water-drive figcaption{font-size:max(.88em,13px);color:#f0dfbe;line-height:1.6}
   .shan-water-drive[data-mode=noria] .drive-air,.shan-water-drive[data-mode=bellows] .drive-water{display:none}
 </style>
 <div role="group" aria-label="比较水力的用途">
   <button type="button" data-mode="noria">筒车汲水</button>
   <button type="button" data-mode="bellows">水排鼓风</button>
 </div>
 <div class="drive-plate">
  <svg viewBox="0 0 360 210" aria-hidden="true" fill="none" stroke="#d5ac73" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">
   <g stroke="#a59471" opacity=".75">
    <path d="M190 182Q217 164 226 150L252 145L275 132Q316 129 351 131M204 186L223 178L242 158L275 154M243 167L255 162L267 163M285 141L312 138M284 153L329 149M263 174L289 166L338 165M279 178L295 174" stroke-width=".9"/>
    <path d="M58 182L99 101H103L145 182H139L101 114L64 182ZM78 145H124V149H78Z" fill="#594733"/>
   </g>
   <g transform="translate(101 105)">
    <g class="drive-rotor">
     <circle r="70" stroke-width="3.5" stroke="#a47b4f"/>
     <circle r="72"/><circle r="62" opacity=".68"/>
     ${repeat(12,i=>`<g transform="rotate(${i*30})">
      <path d="M-1 8L-1 70H1L2 8M0 63L30 54" stroke-width="1" stroke="#c09d6c" fill="#926740"/>
      <path d="M-4 56L4 57L4 70L-4 69Z" fill="#8b653e"/><path d="M-1 58V68" stroke-width=".7"/>
      <g transform="translate(0 76) rotate(-${tilt})" class="drive-water">
       <path d="M-12 -5H11Q14 0 11 5H-12Z" fill="#59432d" stroke="#f1c17d"/>
       <rect class="drive-fill" x="-10" y="-3.6" width="20" height="7.2" fill="#81c7b8" stroke="none"/>
       <path d="M7 -5Q10 0 7 5M-8 -5Q-5 0 -8 5" stroke="#dcb475"/>
       <ellipse cx="-12" rx="2" ry="5" fill="#352f26" stroke="#efd29f"/>
       ${i===0?'<path d="M-2 -5V5M1 -5V5M-1 5L-6 11M0 5L3 12" stroke="#ff7054" stroke-width="3"/>':''}
      </g>
     </g>`)}
     <circle r="10" fill="#6c4f32" stroke="#dfb371"/><circle r="6" stroke="#d3a96b"/>
     <circle cx="-4" r="2.8" fill="#ffdfa2"/>
    </g>
    <path d="M-81 -40A90 90 0 0 1 -42 -80L-46 -74M-42 -80L-50 -80" stroke="#fae4b8" stroke-width="1.6"/>
   </g>
   <g stroke="#82bcb1">
    <path d="M6 167Q24 162 52 166T113 166T168 165T209 168L198 190Q147 199 100 194T9 188" fill="#448578" opacity=".38" stroke="none"/>
    <path d="M5 167Q21 164 39 165T72 167M84 165Q103 162 118 165T158 166M171 164L201 167M27 172L66 173M73 172H90M132 174L176 172M55 182L26 181L33 178M26 181L32 184M69 189H108M149 182H184M14 191L39 190M113 199L154 197"/>
   </g>
   <g class="drive-water">
    <path d="M205 169V70L179 64M209 166V70L238 66M206 100L229 73M206 99L185 68M254 144V72H258V142M257 94L276 77M257 94L239 75" stroke="#b08f5f" stroke-width="2"/>
    <path d="M89 48L284 66V77L89 59Z" fill="#695035"/>
    <path d="M90 49L283 67V71L91 53Z" stroke="none" fill="#79b6ae"/>
    <path d="M89 48L90 59L284 77M92 54L284 72" stroke="#e6be85"/>
    <path d="M117 52L276 67" stroke="#bbebd9" stroke-dasharray="16 24" class="drive-race"/>
    <g stroke="#a8dece">
     <path class="drive-pour" stroke-width="3"/>
     <path d="M283 68Q295 70 296 98M284 70Q293 75 292 100M286 101L300 100M289 103L303 102"/>
    </g>
    <path d="M277 102L351 99L337 125L262 129Z" fill="#5c9488" fill-opacity=".35" stroke="#8db3a0"/>
    <path d="M263 129L336 125L351 99M274 106L262 129L254 132M278 118L302 117M321 108L338 107" stroke="#dec58d"/>
    ${repeat(5,i=>`<path transform="translate(${[279,297,316,332,320][i]} ${[123,119,121,115,106][i]})" d="M-5 -10Q0 -6 0 0Q0 -9 5 -13M0 0L-1 -14" stroke="#c9ce88"/>`)}
    <text x="225" y="41">水槽</text><text x="317" y="83">稻田</text>
   </g>
   <g class="drive-air">
    <path d="M111 105H226" stroke="#0c2123" stroke-width="6"/>
    <path class="drive-link" d="M111 105H226" stroke="#f7d392" stroke-dasharray="3 5" stroke-width="2"/>
    <path d="M200 70H231L225 66M231 70L225 74M200 70L206 66M200 70L206 74" stroke="#e0bb7e"/>
    <path d="M274 99L315 101V109L274 111Z" fill="#463b2b"/>
    <path class="drive-hide" fill="#72513e" stroke="#edbd80" stroke-width="1.6"/>
    <path class="drive-fold" stroke="#efc897" opacity=".8"/>
    <path d="M273 98V112M277 99V111M281 99V111" stroke="#eac28a" stroke-width="1.8"/>
    <path d="M294 95L302 71H336L345 97L342 130H295V115L307 114V97Z" fill="#694134" stroke="#cc9370"/>
    <path d="M300 78H338M296 88H311M330 88H341M322 78V88M331 119H343M300 123H318M304 130H344"/>
    <path d="M308 115Q308 99 314 91Q326 94 330 115Z" fill="#412821" stroke="#8d5132"/>
    <g transform="translate(320 115)">
     <g class="drive-flame" stroke="none">
      <path d="M-6 0Q-16 -9 -8 -20L-6 -13Q3 -19 -2 -36Q11 -26 7 -14L12 -20Q16 -7 7 0Z" fill="#ed8352"/>
      <path d="M-4 0Q-9 -6 0 -16Q0 -9 5 -9L7 -14Q10 -4 4 0Z" fill="#ffe09a"/>
     </g>
    </g>
    <path class="drive-wind" d="M242 105H315M249 102L311 103M250 108L310 107" stroke="#caf1de" stroke-width="1.5" stroke-dasharray="9 6"/>
    <text class="drive-breath" x="231" y="47"></text><text x="320" y="47">冶铁炉</text>
   </g>
  </svg>
  <div role="slider" tabindex="0" aria-label="转动水轮，方向键前进或回看" aria-valuemin="0" aria-valuemax="360"></div>
 </div>
 <figcaption></figcaption>`

 function create(saved){
   const root=document.createElement('figure')
   root.className='shan-water-drive'
   root.innerHTML=frame
   const find=s=>root.querySelector(s)
   const dial=find('[role=slider]'),rotor=find('.drive-rotor'),caption=find('figcaption')
   const fills=root.querySelectorAll('.drive-fill'),buttons=root.querySelectorAll('button')
   const pour=find('.drive-pour'),race=find('.drive-race'),link=find('.drive-link')
   const hide=find('.drive-hide'),fold=find('.drive-fold'),wind=find('.drive-wind')
   const flame=find('.drive-flame'),breath=find('.drive-breath')
   let angle=saved?.angle??4,drag=null

   // Zero is the bottom. The red cord stays with one tube for the whole turn.
   function lift(){
     fills.forEach((fill,i)=>{
       const a=turn(angle+i*30)
       const level=a>=320?(a-320)/40:a<166?1:Math.max(0,(196-a)/30)
       fill.setAttribute('width',20*level)
       if(a<166||a>=196)return
       // Project the lip of this particular tilted tube onto the sloping race.
       const x=101-76*Math.sin(a*rad)-12*Math.cos((a-tilt)*rad)
       const y=105+76*Math.cos(a*rad)-12*Math.sin((a-tilt)*rad)
       const bottom=50+(x+6-89)*18/195
       pour.setAttribute('d',`M${x} ${y+3}Q${x+6} ${y+7} ${x+6} ${bottom}`)
       pour.setAttribute('stroke-width',3.5*Math.sin(level*Math.PI))
     })
     race.setAttribute('stroke-dashoffset',-angle)
     return angle>=320||angle<40?'从河里汲水':angle<166?'带水上升':angle<196?'在高处倾水入槽':'空筒回落'
   }

   // Conceptual cycle only. The dotted line conveys power, not an axle or pipe.
   function blow(){
     const a=(angle-68)*rad,force=Math.max(0,-Math.sin(a))
     const x=214+16*Math.cos(a),h=22-8*Math.cos(a),m=(x+274)/2
     link.setAttribute('d',`M111 105H${x}`)
     link.setAttribute('stroke-dashoffset',-angle/3)
     hide.setAttribute('d',`M274 99C${m} ${105-h*1.4} ${x} ${105-h*1.3} ${x} 105
       S${m} ${105+h*1.4} 274 111Z`)
     fold.setAttribute('d',`M${x+5} 102Q${m-10} ${105-h} 266 100M${x+6} 109Q${m} ${105+h} 266 110`)
     wind.setAttribute('opacity',force)
     wind.setAttribute('stroke-dashoffset',-angle)
     flame.setAttribute('transform',`scale(1 ${.48+force*.65})`)
     breath.textContent=force>0?'皮橐送风':'皮橐张开'
     return force>0?'皮橐把风送进冶铁炉':'皮橐张开吸气'
   }

   function draw(){
     rotor.setAttribute('transform',`rotate(${angle})`)
     const stage=root.dataset.mode==='noria'?'红绳竹筒'+lift():blow()
     dial.setAttribute('aria-valuenow',Math.round(angle))
     dial.setAttribute('aria-valuetext',Math.round(angle)+' 度，'+stage)
   }
   function select(mode){
     root.dataset.mode=mode
     for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.mode===mode)
     caption.textContent='原理示意 · 顺时针拨轮，'+(mode==='noria'?'跟着红绳看竹筒':'看皮橐一张一合')
     draw()
   }
   for(const b of buttons)b.onclick=()=>select(b.dataset.mode)
   select(saved?.mode==='bellows'?'bellows':'noria')

   function bearing(e){
     const r=dial.getBoundingClientRect()
     const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
     return Math.hypot(x,y)<r.width*.09?null:Math.atan2(y,x)/rad
   }
   function advance(step){
     angle=turn(angle+step)
     draw()
   }
   dial.onpointerdown=e=>{
     if(drag||e.button!==0)return
     e.stopPropagation()
     dial.setPointerCapture(e.pointerId)
     drag={id:e.pointerId,at:bearing(e),x:e.clientX,y:e.clientY,moved:false}
   }
   dial.onpointermove=e=>{
     if(drag?.id!==e.pointerId)return
     if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
     drag.moved=true
     const next=bearing(e)
     if(next!==null&&drag.at!==null)advance(turn(next-drag.at+180)-180)
     drag.at=next
   }
   dial.onpointerup=e=>{
     if(drag?.id!==e.pointerId)return
     if(!drag.moved)advance(15)
     drag=null
   }
   dial.onpointercancel=dial.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
   dial.onkeydown=e=>{
     if(e.ctrlKey||e.metaKey||e.altKey)return
     const steps={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,PageUp:45,PageDown:-45,' ':15,Enter:15}
     if(e.key==='Home'||e.key==='End'){
       angle=e.key==='Home'?0:360
       draw()
     }else if(Object.hasOwn(steps,e.key))advance(steps[e.key])
     else return
     e.preventDefault()
     e.stopPropagation()
   }
   return root
 }
 return {create}
})()
