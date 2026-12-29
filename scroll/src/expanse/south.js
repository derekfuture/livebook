// Four independent readings of the same countryside. Only an explicit
// journey leaves the current place. A comparison never advances on its own.
window.ShanSouth=(()=>{
 'use strict'
 const pages={
   harvest:['农桑',`
     <small>《史记》货殖列传 · 说楚越</small>
     <blockquote>饭稻羹鱼，或火耕而水耨……<em>无积聚</em>而多贫。</blockquote>
     <small>《宋书》卷五十四 · 说江南</small>
     <blockquote>一岁或稔，则<em>数郡忘饥</em>。……丝绵布帛之饶，覆衣天下。</blockquote>
     <p>两处都能种稻。哪一处讲到有余粮？“稔”是庄稼成熟，留意前面的“或”字。</p>
     <p>孙吴时江南已有开发。后来，南迁的农民和当地人一起开荒、兴修水利，改进犁耕，育秧移栽。桑叶养蚕，蚕茧缫丝，织成的绸帛又能运到外地。</p>
     <p>两段话写的地方、年代不尽相同。丝帛多，能说明家家都穿得暖吗？</p>
   `,[[5,'两段原文 · 106 页'],[4,'农桑与手工业 · 105 页']]],
   river:['渡江',`
     <figure>
       <svg viewBox="0 0 320 116" role="img" aria-label="西晋末避乱南迁与东晋初祖逖北伐，渡江方向相反。只示方向，不表示路线或疆界。">
         <path d="M1 53Q39 77 91 55T189 51T319 47L319 65Q264 97 194 70T99 72T1 66Z" fill="#9ecacb" opacity=".28"/>
         <g stroke="#a0c8c7" stroke-width="1.1" fill="none">
           <path d="M3 54Q45 77 95 54T190 51T317 48M16 70Q58 88 105 70T192 70T316 64M19 65Q46 74 64 69M83 64L110 54M273 69Q293 65 304 58"/>
         </g>
         <g fill="#ffcf83"><path d="M64 6Q36 40 57 92L48 90L65 106L66 81L61 91Q41 42 64 6"/>
           <path d="M266 107Q292 49 260 21L270 20L248 12L253 34L257 24Q285 48 266 107"/></g>
         <g text-anchor="middle" fill="#fbeaca" font-size="14">
           <text x="160" y="17">江北</text><text x="160" y="59">长江</text><text x="160" y="108">江南</text>
           <text x="95" y="37">避乱</text><text x="222" y="91">北伐</text>
         </g>
       </svg>
       <figcaption>渡江方向示意 · 不标路线和疆界</figcaption>
     </figure>
     <p>西晋末年，许多人为避战乱渡江南下，带来劳动力、农具和技术。谢灵运在《山居赋》里写到江南的粟、梨、枣。原来多种在北方的作物，怎样到了南方？</p>
     <p>祖逖也曾南下避乱。东晋初年，他却带兵渡江向北，收复了一些失地。朝廷对将领多有猜忌，几次北伐终未收复中原。</p>
     <p>书上的形势图画的是 382 年，已经晚于祖逖北伐。可以找建康，不能照它画出当年行军的路线。</p>
   `,[[2,'祖逖与形势图 · 103 页'],[5,'《山居赋》里的作物 · 106 页']]],
   court:['建康',`
     <small>同一座都城 · 建康（今南京）</small>
     <div class="jian-kang" aria-label="317 年东晋建立。420 年至 589 年，南朝依次为宋、齐、梁、陈。">
       <span>317 年</span><span>420 年至 589 年 · 南朝</span>
       <span>东晋</span><span>宋　齐　梁　陈</span>
     </div>
     <p>司马睿在建康重建晋朝，政事倚重王导，军事倚重王敦。人们说“王与马，共天下”。王氏之后，庾、桓、谢等大族仍与皇帝分享权力，这就是门阀政治。</p>
     <p>东晋挡住了来自北方的军事威胁，江南一度相对安定。东晋末年，武将掌权。420 年，东晋灭亡。</p>
     <p>南朝宋初，百姓的徭役和赋税减轻。江南的农桑、织造和制瓷业逐渐兴盛，带动了商贸往来。建康也成了繁华的商业都市。</p>
     <p>南齐末年，萧衍从地方起兵，后来建立梁朝。他在位后期，百姓受到权贵盘剥。叛乱久未平息，建康陷落，江东遭到破坏。南朝此后在南北对峙中落了下风。</p>
   `,[[1,'王与马 · 102 页'],[3,'南朝的政治 · 104 页'],[4,'瓷壶与莲花尊 · 105 页']]],
   peach:['桃源',`
     <small>《桃花源诗》节选 · 陶渊明</small>
     <blockquote>春蚕收长丝，秋熟<em>靡王税</em>。</blockquote>
     <small>七上历史 · 南朝宋初</small>
     <blockquote>轻徭<em>薄赋</em></blockquote>
     <p>“靡”是没有，“薄”是少。同样是秋收，农家要不要交税？</p>
     <p>《桃花源记》里，村里人的先辈为躲避秦时战乱而来。史书写的南迁，发生在西晋末年以后。把两段话放在一起读，能看出陶渊明向往怎样的生活。</p>
   `,[['tao.2','《桃花源诗》节选 · 65 页'],[3,'南朝宋初 · 104 页']]]
 }
 function mount(body,mark){
   return ShanHistoryLeaves(body,mark,'south','对读江南',pages)
 }
 return {mount}
})()
