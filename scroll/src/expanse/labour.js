// Reading at the Han plough. The other tools remain at their own dates and sites.
window.ShanLabour=(()=>{
 'use strict'
 const pages={
   farm:['农具',`
     <small>战国铁犁铧　与　东汉牛耕画像石</small>
     <p>走到扶犁人身旁，看犁尖切进土里。牛牵着犁向前，人控制入土的深浅。若把牛和犁都换成一把锄，哪一步得靠人出力？</p>
     <div data-plate="0"></div>
     <p>早期耕地有刀耕、锄耕、犁耕。石器可以打制、磨制，青铜也曾用来做农具。战国时铁农具逐渐推广，<em>用犁</em>比普遍使用铁犁早得多。</p>
     <p>课本把河姆渡的石器、殷墟的铜铲和乌尔的铜斧放在一起。比较刃部时，先核对出土地。三处相隔很远。</p>
     <details><summary>田外的工具　·　捕鱼</summary><p>七上半坡遗址器具图里，中间那件骨渔叉两侧长着倒刺。刺入后，鱼为什么不容易脱开？回看陶盆上的鱼纹，哪件实物更能说明捕鱼的方法？</p>
       <div class="south-pages"><button data-shan="entry:banpo.0">七上 · 骨渔叉</button><button data-shan="witness:fishPot">看盆上的鱼</button><button data-shan="entry:labour.13">渔具 · 24 页</button></div>
     </details>`,[[1,'三处农具 · 19 页'],[2,'冶铁 · 20 页'],[3,'耕作方式 · 20 页'],['oxPlough.1','牛耕图全幅 · 5 页']]],
   craft:['手艺',`
     <small>让经线分开　·　让器壁收圆</small>
     <p>把经线分成上下两层，梭子才有路可走。经线一换位，上一趟的纬线就留在布上。织户家能试的是平纹。要按花样提起不同的经线，再看老官山汉墓出土的提花机模型。</p>
     <div data-plate="5"></div>
     <p>纺线先把纤维捻成线，织布再让经纬相交。另一种转动藏在坯车上。手工盘筑时泥条一圈圈垒高，坯车转起来，双手可以在一处连续修整器壁。</p>
     <p>烧制时，匣钵挡住烟尘等杂质，支钉把坯件隔开，防止粘连。哪两件工具是在做完泥坯后才用到的？</p>
     `,[['weave.0','提花机 · 21 页'],['coilPot.3','盘筑与制坯 · 21 页'],[6,'匣钵与支钉 · 21 页'],[7,'锻打与铸造 · 22 页']]],
   water:['水轮',`
     <small>东汉南阳的水排　与　唐代的筒车</small>
     <div data-drive></div>
     <p>同样借水力转动，筒车把河水提到高岸，水排却带动皮橐一张一合。杜诗在南阳用水排鼓风，送进冶铁炉的是<em>空气</em>。</p>
     <div data-plate="8"></div>
     <p>沿河上溯，什么时候已经有了借杠杆提水的工具？再读陈廷章《水轮赋》里的“升降”，找一找水从哪里离开竹筒。</p>
     `,[[4,'灌溉与畜牧 · 20 页'],['noria.1','灌溉工具 · 20 页'],['noria.2','《水轮赋》· 20 页']]],
   work:['劳作',`
     <small>一家一户　·　庄园　·　作坊</small>
     <p>画上能看出两头牛合力拉犁。单凭这幅图，能断定这块地是谁家的吗？</p>
     <blockquote>民有二男以上不分异者，倍其赋。</blockquote>
     <p>《史记·商君列传》记载了鼓励分户的规定。铁犁牛耕使一家人有能力耕作，赋税的规定又影响人们是否分户。工具和法令各能解释一件事。</p>
     <p>农户耕织，满足一家所需，也承担赋税和徭役。庄园往往把劳动力集中在大片土地上。古罗马的奴隶和中古西欧的农奴，身份和负担也有区别。</p>
     <div data-plate="11"></div>
     <p>有的家庭专门制作手工业品。再看殷墟制骨作坊出土的大量加工过的兽骨。能据此判断生产规模，能知道每个工匠具体做哪一步吗？</p>
     `,[[9,'分户 · 22 页'],['weave.1','男耕女织 · 23 页'],[10,'庄园与作坊 · 23 页']]],
   iron:['铁器',`
     <small>从造工具的人，看到用工具的人</small>
     <p>锤子能把金属锻打成形。铸造则要熔化金属，让金属液在范中成形。看战国双镰铁范，两道弯曲的凹槽各会留下什么形状？</p>
     <div data-plate="7"></div>
     <blockquote>一女必有一针一刀……耕者必有一耒一耜一铫……</blockquote>
     <p>《管子·海王》还列出斤、锯、锥、凿。针、耜、锯各由谁来用？除了田里的农人，哪些人也少不了铁器？</p>
     <p>文献列出各行要用的工具，铁范留下铸镰的痕迹。若要知道铁器当时普及到哪里，还需要看各地的出土记录。</p>
     `,[[12,'《管子》· 24 页'],[0,'铁犁铧 · 19 页'],[2,'铁农具的推广 · 20 页']]]
 }
 const places={
   farm:[['ploughHand','到犁边'],['ploughTeam','看牛肩']],craft:[['loom','到织机旁'],['coilRim','试盘筑']],
   water:[['noriaLip','去唐代看筒口']],work:[['ploughBank','回到田边'],['loom','看织户的梭子']],
   iron:[['ploughHand','看犁破土']]
 }
 function mount(body,mark){
   return ShanHistoryLeaves(body,mark,'labour','工具与劳作',pages,(leaf,id)=>{
     const go=document.createElement('div')
     go.className='south-pages'
     for(const [site,label] of places[id]){
       const b=document.createElement('button')
       b.dataset.shan='witness:'+site;b.textContent=label;go.append(b)
     }
     leaf.querySelector('small').after(go)
     if(id==='farm'){
       const fishing=leaf.querySelector('details')
       go.after(fishing)
       fishing.open=mark?.passage==='fishing'||!!mark?.fishing
     }
     const slot=leaf.querySelector('[data-plate]')
     if(slot){
       const n=Number(slot.dataset.plate),ref=BOOKS.labour[n]
       const plate=ShanWitness.plate('labour',n,ref.area,ref.title.split(' · ').at(-1)+' · '+ref.page+' 页')
       plate.classList.add('shan-source-color')
       slot.replaceWith(plate)
     }
     if(id==='water')leaf.querySelector('[data-drive]').replaceWith(ShanWaterDrive.create(mark?.drive))
   })
 }
 return {mount}
})()
