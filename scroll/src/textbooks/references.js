// One work may appear in several subjects. Keep page addresses separate from
// the interpretive lines in Weave. A lesson that uses a work is not proof
// that its opening page reproduces that work.
window.TextbookNotes=(()=>{
 'use strict'
 const cache=new Map(),whole=new Map(),marks=new WeakMap()
 const readings={
   bower:['pipa:0'],lake:['snow:0','snow:1'],zhiyin:['boya:0','boya:1','boya:2','boya:4'],
   tingqin:['qin:1','boya:3','boya:5','qinPoem:0'],xunyang:['pipa:5','pipa:0'],
   chibi:['nut:1','red:1','red:3','red:0'],lute:['pipa:3','pipa:2','banquet:1']
 }
 const notes={
   'bells:1':'礼乐背景','bells:2':'同类乐器',
   'danceBasin:2':'人面鱼纹','danceBasin:3':'船形网纹壶','danceBasin:4':'二方连续','danceBasin:5':'侧看与俯看','danceBasin:6':'器形与用途',
   'fuchun:4':'对读 · 青卞隐居图','fuchun:5':'对读 · 溪山行旅图','fuchun:6':'对读 · 六君子图','fuchun:7':'两卷对读',
   'fuchun:1':'同卷对读','guanJu:1':'同集对读','fangsheng:2':'同类器物','nut:3':'另件核雕',
   'moon:1':'同名古曲','pond:1':'同名乐曲','haichao:3':'对读','haichao:4':'对读',
   'duRed:1':'历史背景','pipa:1':'时代背景','drinking:1':'对读',
   'qin:2':'五声 · 简谱','qin:3':'五声 · 五线谱',
   'south:0':'人口南迁','south:1':'门阀政治','south:2':'东晋形势图','south:3':'南朝的政治','south:4':'农桑与手工业','south:5':'两部史书中的江南',
   'tao:2':'《桃花源诗》节选',
   'fishBasin:0':'变体鱼纹','fishBasin:1':'鹳、鱼与石斧','fishBasin:2':'排列与欣赏','banpo:3':'鱼形与几何纹',
   'coilPot:0':'泥条盘筑','coilPot:1':'红船的船底','coilPot:2':'水罐、盆与壶','coilPot:3':'盘筑与轮制',
   'paperCut:0':'剪窗花','paperCut:1':'窑洞窗花','paperCut:2':'窗头春意浓','paperCut:3':'四地剪纸','paperCut:4':'剪出眼睛',
   'riceField:0':'从采访到往事','riceField:1':'1961 年的发现','riceField:2':'人物扫描','riceField:3':'大事年表','riceField:4':'1964 年的观察',
   'loessCourt:0':'李家山村窑洞','loessCourt:1':'剪纸《乾坤湾》','loessCourt:2':'石碾与窑洞','loessCourt:3':'脑畔上的脚步',
   'canal:0':'运河与两仓','canal:1':'含嘉仓与粮窖','canal:2':'隋末饥荒',
   'yuanWater:0':'运河与海运','yuanWater:1':'元大都平面图','yuanWater:2':'京杭大运河','yuanWater:3':'大运河资料卡',
   'labour:0':'战国铁犁铧','labour:1':'石器与铜器','labour:2':'铁农具','labour:3':'耕作方式','labour:4':'灌溉与畜牧','labour:5':'纺织与《机妇赋》','labour:6':'匣钵与支钉',
   'labour:7':'双镰铁范','labour:8':'杜诗与水排','labour:9':'分户','labour:10':'家庭与庄园','labour:11':'作坊遗址','labour:12':'《管子》','labour:13':'渔具',
   'seedDrill:0':'耧车模型','seedDrill:1':'开沟、播种、掩土','seedDrill:2':'桃花与播种',
   'oxPlough:0':'牛耕图局部','oxPlough:1':'画像石全幅','oxPlough:2':'杏花与耕地',
   'hanTile:0':'两块文字瓦当','hanTile:1':'徽章设计','hanTile:2':'四象瓦当',
   'moonMold:0':'反描图案','moonMold:1':'木模凹纹','moonMold:2':'压实与出模','moonMold:3':'传统节日',
   'tenon:0':'离骚（节选）','tenon:1':'方圜与周','tenon:2':'榫和卯',
   'luban:0':'六根木条的开槽图','luban:1':'三组相互制约','luban:2':'木料尺寸','luban:3':'明式家具','luban:4':'应县木塔',
   'woodFrame:0':'中国建筑的特征','woodFrame:1':'框架式木结构','woodFrame:2':'硬山式木构架','woodFrame:3':'中国民居','woodFrame:4':'唐会要',
   'indigo:0':'花版透光','indigo:1':'灰缬与冰纹','indigo:2':'民间印染','indigo:3':'当代印染','indigo:4':'织布图与印染业','indigo:5':'染工与织工',
   'garden:0':'亭廊布局','garden:1':'花墙和廊子','garden:2':'拙政园平面图','garden:3':'自选观赏路线','garden:4':'静观与动观','garden:5':'园林花窗',
   'oracle:0':'甲骨文举例','oracle:1':'商代甲骨','oracle:2':'日月山川','oracle:3':'甲骨文联想','oracle:4':'田野欢歌',
   'noria:0':'筒车图','noria:1':'翻车与筒车','noria:2':'水轮赋','noria:3':'乘水车看丽江',
   'sancai:0':'唐代制陶','sancai:1':'丝路的故事','sancai:2':'菱格毯 · 全貌','sancai:3':'竖纹毯 · 造型',
   'sancai:4':'忆唐乐 · 简谱','sancai:5':'忆唐乐 · 五线谱','sancai:6':'敦煌舞 · 简谱','sancai:7':'敦煌舞 · 五线谱',
   'liangzhou:0':'全诗','liangzhou:1':'词句注释','liangzhou:2':'乐器史料 · 简谱','liangzhou:3':'乐器史料 · 五线谱',
   'songTrade:0':'耕获图','songTrade:1':'稻麦复种','songTrade:2':'纺织','songTrade:3':'南北瓷器',
   'songTrade:4':'商业与纸币','songTrade:5':'宋代经济图','songTrade:6':'仰给东南','songTrade:7':'课后活动',
   'silk:0':'遗址与壁画','silk:1':'丝路示意图','silk:4':'初使路线','silk:5':'史记 · 凿空',
   'silk:6':'铜马与锦袜','silk:7':'东西往来','silk:8':'海路','silk:9':'汉朝管理西域','silk:10':'课后活动',
   'silk:2':'壁画 · 简谱','silk:3':'壁画 · 五线谱',
   'paperLamp:0':'灯彩','paperLamp:1':'折角','paperLamp:2':'拼合','paperLamp:3':'透光',
   'paperLamp:4':'元宵节','paperLamp:5':'灯笼','paperLamp:6':'观灯 · 简谱','paperLamp:7':'观灯 · 五线谱',
   'cunju:0':'全诗','cunju:1':'想象画面','cunju:2':'沙燕','cunju:3':'竹骨','cunju:4':'绑扎','cunju:5':'提线',
   'linan:1':'诗句','linan:2':'引诗',
   'paperMill:0':'原料','paperMill:1':'竹帘','paperMill:2':'西汉纸地图','paperMill:3':'工艺想象图',
   'paperMill:4':'制浆','paperMill:5':'湿纸','paperMill:6':'晾晒',
   'qingming:6':'桥市左幅','qingming:7':'桥市右幅',
   'sun:2':'中国音乐故事','sun:3':'中国音乐故事','west:3':'送别图','west:4':'送别图',
   'opera:0':'月夜行船','opera:1':'叉港','opera:2':'船头','opera:3':'回望','opera:4':'横笛',
   'stonePool:0':'闻水与观鱼','stonePool:1':'望溪与离潭','stonePool:2':'虚谷笔下的鱼','stonePool:3':'给鱼添同伴',
   'palace:0':'课文','palace:1':'午门与太和门','palace:2':'三大殿','palace:3':'全图','palace:4':'五座桥','palace:5':'屋顶','palace:6':'太和殿广场','palace:7':'北京城图',
   'weave:0':'提花机模型','weave:1':'家庭劳作','weave:2':'经纬图','weave:3':'引纬','weave:4':'北朝织物',
   'weave:5':'工具与线材','weave:6':'打结收边','weave:7':'窗边设想','weave:8':'绕经',
   'huoban:3':'印版','huoban:4':'印刷图示','huoban:5':'活字史料','huoban:6':'雕版书影',
   'huoban:7':'古今对照','huoban:8':'书衣展开图','huoban:9':'版画做法','huoban:10':'选取形象','huoban:11':'学生作品'
 }
 // These pages have independent evidence. Never inherit the bone flute's
 // crop or the numbered edition's layout for a different instrument/score.
 // See art/音乐考古.md and expanse/music-room.js.
 function add(id,key,source,page,pdf,title,caption,kind='整页'){
   const {file,book,subject}=source
   const b={file,book,subject,page,pdf,title,caption,kind,id,entry:key,whole:true,label:'回看'+DB[id].name}
   whole.set(id+':'+key,b)
   return b
 }
 function extras(id){
   const out=[]
   if(id==='bells'){
     for(const [i,edition] of [[2,'jian'],[3,'staff']]){
       const book=BOOKS.jiahu[i]
       out.push(add(id,edition+'48',book,48,53,'曾侯乙编钟与贾湖骨笛','看中间一行，左边是贾湖骨笛，右边是曾侯乙编钟。两件乐器各怎样改变音高？','同页对照'))
       out.push(add(id,edition+'46',book,46,51,'《楚商》与编钟','从《楚商》听编钟。此处提供课堂对读，乐曲录音需自备。','乐曲'))
     }
   }
   const museum={
     qin:[48,53,'九霄环佩琴','在乐器图版中找古琴，和卷中的七弦琴对照。'],
     sun:[50,55,'阳关三叠','对读琴歌与送别诗，卷中听例为当代演奏。'],
     west:[51,56,'送元二使安西','对读王维的诗与戴敦邦的画。']
   }[id]
   if(museum)out.push(add(id,'staff'+museum[0],BOOKS.jiahu[3],...museum))
   return out
 }
 function collect(id){
   if(cache.has(id))return cache.get(id)
   if(!Object.hasOwn(DB,id))return []
   const list=[],seen=new Set()
   function take(key,kind){
     if(seen.has(key))return
     const [owner,n]=key.split(':'),entry=Number(n),b=BOOKS[owner]?.[entry]
     if(!b)return
     list.push({...b,id:owner,entry,kind:kind||notes[key]||''});seen.add(key)
   }
   if(id==='weave')take('mulan:0','拓展对读')
   if(readings[id])for(const key of readings[id])take(key,'拓展对读')
   else BOOKS[id]?.forEach((_,i)=>take(id+':'+i))
   for(const [owner,rows] of Object.entries(BOOKS))rows.forEach((b,i)=>{
     if(b.target===id)take(owner+':'+i,'对读')
   })
   if(id==='bells')take('fangsheng:4')
   if(id==='stonePool')take('letter:0','对读 · 游鱼细石')
   if(id==='mulan'){
     take('weave:2','织造图解')
     take('weave:4','北朝织物')
   }
   if(id==='langtaosha'){
     take('haichao:3','《观潮》')
     take('haichao:4','《观潮》')
   }
   list.push(...extras(id))
   if(id==='moon'){
     const b=BOOKS.moon[1],file=b.file.replace('（简谱）','（五线谱）')
     const book=Textbooks.books.find(v=>v.file===file)
     if(book)list.push({...b,file,id,entry:1,staff:book.key,book:b.book.replace('简谱','五线谱'),kind:'同名古曲'})
   }
   // In a few editions only the course is indexed. The route deliberately
   // opens the course start, with no crop and no invented print page number.
   for(const v of Textbooks.books){
     if(list.some(b=>b.file===v.file))continue
     for(const r of v.rows){
       if(!r.works.includes(id)||!r.pdf)continue
       const edition=v.edition.match(/（(?:简谱|五线谱)）/)?.[0]||''
       const source={file:v.file,subject:v.subject,book:v.stage+v.title+edition}
       list.push(add(id,'lesson-'+v.key+'-'+r.pdf,source,r.page,r.pdf,r.title,
         '这里标的是相关课目的起页。'+(r.note||'可与卷中作品对读。'),'课目起页'))
     }
   }
   cache.set(id,list)
   return list
 }
 const page=(id,entry)=>{
   if(typeof entry==='number')return booksFor(id)[entry]
   const list=collect(id)
   // Preserve the old whole-page bookmarks after a lesson gets a precise crop.
   const match=/^lesson-([a-f0-9]+)-(\d+)$/.exec(entry)
   if(match&&!whole.has(id+':'+entry)){
     const file=Textbooks.books.find(v=>v.key===match[1])?.file
     const mapped=list.find(b=>b.id===id&&b.file===file&&b.pdf===+match[2]&&b.unnumbered)
     if(mapped)return mapped
   }
   return whole.get(id+':'+entry)
 }
 function short(b){
   const grade=b.book.match(/(.)年级(.)册/)
   return grade?grade[1]+grade[2]:'高中'
 }
 function group(list,key){
   const groups=new Map()
   for(const b of list){
     const k=b[key]
     if(!groups.has(k))groups.set(k,[])
     groups.get(k).push(b)
   }
   return groups
 }
 const rank=b=>{const grade=short(b);return grade==='高中'?99:'一二三四五六七八九'.indexOf(grade[0])*2+Number(grade[1]==='下')}
 const print=b=>b.page?'第 '+b.page+' 页':'PDF '+b.pdf
 function summary(id,compact){
   const list=collect(id)
   return [...group(list,'subject')].map(([name,items])=>{
     const volumes=[...new Set(items.sort((a,b)=>rank(a)-rank(b)).map(short))]
     const grade=volumes.join('、')
     return '<span>'+escapeHTML(name)+(compact?'':'<em>'+escapeHTML(grade)+'</em>')+'</span>'
   }).join('')
 }
 function leaf(b,alone){
   const href=BookGuide.destination+'#book/'+b.id+'/'+b.entry+(b.staff?'?score=staff':'')
   const a=make(alone?'a':'button','ref-page','<span>'+(b.kind?'<em>'+escapeHTML(b.kind)+'</em>':'')+
     escapeHTML(b.title)+'</span><strong>'+print(b)+'</strong>')
   a.setAttribute('aria-label',[b.subject,b.book,b.kind,b.title,print(b)].filter(Boolean).join(' · '))
   if(alone){a.href=href;a.target='_blank';a.rel='noopener'}
   else{
     a.type='button'
     if(!b.staff&&!b.whole)a.dataset.do='page:'+b.id+':'+b.entry
     else a.onclick=()=>visit({type:'page',id:b.id,entry:b.entry,title:'课本原页',state:b.staff?{bookKey:b.staff}:{}})
   }
   return a
 }
 function fill(box,id,alone){
   const list=collect(id)
   box.replaceChildren()
   // Give each subject its first volume before filling in further editions.
   // A long series of music scores must not bury the only art reference.
   const subjects=[...group(list,'subject').values()].map(rows=>
     [...group(rows.sort((a,b)=>rank(a)-rank(b)),'file').values()])
   for(let i=0;subjects.some(v=>v[i]);i++)for(const volumes of subjects){
     const rows=volumes[i]
     if(!rows)continue
     const b=rows[0]
     const part=make('div','ref-subject')
     part.append(make('strong','ref-discipline',escapeHTML(b.subject)))
     part.append(make('div','ref-volume',escapeHTML(b.book.replace(/^(小学|初中)/,''))))
     for(const row of rows.sort((a,b)=>Number(!!a.kind)-Number(!!b.kind)||a.pdf-b.pdf))
       part.append(leaf(row,alone))
     box.append(part)
   }
 }
 let serial=0
 function mount(parent,id,{panel,alone=false,after}={}){
   const list=collect(id)
   if(!list.length)return
   const compact=!!panel,box=panel||make('div','ref-leaves')
   const wrap=make('div','work-refs'),single=list.length===1&&!list[0].kind&&list[0].id===id
   const title='<span class="ref-label">'+icon('book',17)+'关联课本</span>'
   const trigger=single?leaf(list[0],alone):make('button')
   trigger.className='ref-turn'
   trigger.innerHTML=title+'<span class="ref-summary">'+summary(id,compact&&!single)+(single?'<em>'+print(list[0])+'</em>':'')+'</span>'
   trigger.setAttribute('aria-label',DB[id].name+' · 关联课本 · '+(single?trigger.getAttribute('aria-label'):[...trigger.querySelector('.ref-summary').children].map(el=>el.textContent).join('、')))
   if(trigger.tagName==='BUTTON')trigger.type='button'
   if(list.length>1&&trigger.querySelector('.ref-summary').textContent.length>13)wrap.classList.add('ref-many')
   wrap.dataset.cites=id
   wrap.append(trigger)
   if(after)after.after(wrap)
   else parent.append(wrap)
   if(single)return
   if(!panel)wrap.append(box)
   if(!box.id)box.id='ref-pages-'+(++serial)
   box.hidden=true
   trigger.setAttribute('aria-expanded','false')
   trigger.setAttribute('aria-controls',box.id)
   const text=wrap.closest('.shan-scroll')?.querySelector('.shan-fragments')
   function close(){
     box.hidden=true
     trigger.setAttribute('aria-expanded','false')
     box.replaceChildren()
     box.dismiss=null
     if(text&&marks.has(text)){
       const mark=marks.get(text)
       marks.delete(text)
       ShanRead.restore(text,mark)
     }
   }
   trigger.onclick=()=>{
     const open=trigger.getAttribute('aria-expanded')==='true'
     box.dismiss?.()
     if(open)return
     box.dismiss=close
     if(text)marks.set(text,ShanRead.bookmark(text))
     const name=DB[id].name+' · 关联课本'
     box.setAttribute('role','region')
     box.setAttribute('aria-label',name)
     fill(box,id,alone)
     if(compact)box.prepend(make('div','ref-running',escapeHTML(name)))
     trigger.setAttribute('aria-expanded','true')
     box.hidden=false
     box.scrollTop=0;box.onkeydown=dismiss
   }
   const dismiss=e=>{
     if(e.key!=='Escape'||!box.dismiss)return
     e.preventDefault();e.stopPropagation()
     box.dismiss();trigger.focus({preventScroll:true})
   }
   trigger.onkeydown=dismiss
 }
 // Only keep the open margin in the in-session return trail. Shared links
 // remain links to the work or page, never to the visitor's private book.
 function remember(){
   const key=(document.querySelector('#cover:not([hidden]) .thread-folio.open')||document).querySelector('.work-refs [aria-expanded=true]')
   if(!key||!key.getClientRects().length)return
   const box=document.getElementById(key.getAttribute('aria-controls'))
   return {id:key.parentElement.dataset.cites,top:box.scrollTop,side:key.closest('.thread-end')?.querySelector('.south')?'south':'north'}
 }
 function resume(mark){
   if(!mark)return
   const scope=document.querySelector('.thread-folio.open .'+mark.side)?.parentElement||document
   const key=scope.querySelector('.work-refs[data-cites="'+mark.id+'"] [aria-expanded=false]')
   if(!key)return
   key.click()
   document.getElementById(key.getAttribute('aria-controls')).scrollTop=mark.top
 }
 return {mount,fill,collect,page,remember,resume,readingMark:body=>marks.get(body)}
})()
