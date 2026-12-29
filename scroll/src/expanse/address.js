// A book, a line of verse, a remembered passage, and the landscape refer
// to the same work. Only an explicit visit changes the observer's location.
window.ShanAddress=(()=>{
 'use strict'
 const {lookup,forWork,at,eras}=ShanPlaces
 const text=id=>POEMS[id]||DB[id]?.text||''
 function selection(id,options={}){
   const words=text(id),{anchor='',key,mark,span}=options
   const index=Number.isInteger(mark)&&mark>=0&&mark<words.length?mark:anchor?words.indexOf(anchor):-1
   const size=index>=0?Math.min(words.length-index,span>0?span:anchor.length):0
   const q=ShanRead.cues[id]||[]
   const exact=key&&q.find(c=>c.key===key)
   if(exact)return {cue:exact,anchor:exact.words}
   const cue=q.find(c=>{
     const start=words.indexOf(c.words)
     return index>=start&&index<start+c.words.length||index>=0&&index<=start&&index+size>start
   })
   return {cue,anchor:size?words.slice(index,index+size):''}
 }
 const studies=[
   ['dyeBoard','stencil','试刻花版','八下美术 · 透过花版看布上的白花','蓝白雅韵 蓝印花布 灰缬 刮浆 防染'],
   ['press','jacket','书籍印刷与设计','五上美术 · 取《江雪》里的景，印一张书衣','封面 装帧 书名 封底 版画 印书衣'],
   ['loom','weft','纺织工艺','高中美术 · 在小织框上换色织座垫','经纬 织座垫 靠垫 平纹 配色']
 ]
 const studyAt=(site,mode)=>!!mode&&studies.some(([s,m])=>s===site&&m===mode)
 function destination(id,options={}){
   if(!Object.hasOwn(DB,id))return null
   const work=DB[id],{cue,anchor}=selection(id,options)
   const lookupId={qin:'playQin',jiahu:'boneFlute',bower:'guest',lake:options.bank===4?'fire':'snowfall'}[id]
   const site=lookup[options.site]
   const place=lookup[cue?.place]||(site?.works?.includes(id)&&site)||lookup[lookupId]||forWork(id)
   if(!place)return null
   const s={focus:place.id}
   if(studyAt(place.id,options.study))return {...s,study:options.study}
   if(work.kind==='文'){
     const entry=cue||ShanRead.cues[id]?.find(c=>c.place===place.id)
     if(cue||!place.object&&entry)s.choice=entry
     if(options.reading!==false)s.reading=id
     if(anchor)s.anchor=anchor
   }
   if(options.site?.startsWith('chao'))s.listen='tide'
   if(id==='moon'&&options.cadence)s.cadence=true
   if(id==='danceBasin'&&options.band)s.band=true
   if(id==='qin'&&options.five)s.five='book'
   if(ShanWitness.current(id)&&options.reading!==false&&id!=='danceBasin'&&(id!=='fishBasin'||options.passage)&&place.id!=='grainMeasure'&&place.id!=='boneFlute')s.reading=id
   if(s.reading&&options.passage)s.mark={passage:options.passage}
   if(work.kind==='音')s.track=id
   if(ShanSilk.folios[id]){
     let [x,y,zoom]=ShanSilk.folios[id].home
     if(Number.isFinite(options.x)&&Number.isFinite(options.y)&&options.zoom>0){
       x=options.x;y=options.y;zoom=options.zoom
     }
     s.art={id,x,y,zoom,reveal:1,full:!!options.full}
     if(id==='qianli'&&options.tone)s.art.tone=true
     if((id==='qianli'||id==='fuchun')&&['same','pair'].includes(options.compare))s.art.compare=options.compare
   }
   return s
 }
 function open(id,options={}){
   const state=destination(id,options)
   if(!state)return false
   state.fromSource=route.type==='page'?'课本':route.type==='object'?'原文':overlay==='find'?'寻访':'原处'
   if(state.art&&route.type==='page'&&(state.art.tone||state.art.compare||ShanSilk.folios[id].inScene))state.art.book=true
   visit({type:'shan',state})
   return true
 }
 // A note identifies the relationship of a borrowed scene without
 // replacing the place-name on the landscape or dating it by the poem.
 const borrowed={
   letter:'六朝书信，借元人笔下的富春江共读',
   riverSnow:'唐诗，借南宋《寒江独钓图》画意',
   lamp:'清诗，借唐人枫桥的灯影',
   westSpring:'唐诗写早春，借宋时西湖看堤与水',
   cunju:'清 · 高鼎诗意拟景，纸鸢参考京式沙燕',
   langtaosha:'唐诗 · 借宋时钱塘江岸观潮，潮声为合成',
   mulan:'北朝民歌 · 借塞上景色遥想行军途中',
   nightMountain:'唐诗，借汉乐府中的莲塘',
   lotusTune:'唐诗，借汉乐府中的采莲人',
   pond:'唐诗，借汉乐府中的荷塘',
   duRed:'借北宋苏轼笔下的黄州江岸，读唐代杜牧的怀古诗',
   west:'此处是汉代河西，诗中送别在唐代渭城',
   pipa:'明人画舫，回读唐代浔阳之夜',
   nut:'从明代核舟，遥想北宋苏轼夜游',
   frontier:'唐诗，借汉代河西的关塞',
   fastPavilion:'太和快阁，借松下琴声读典故',
   ridge:'诗写庐山，借青绿山水观山势',
   bamboo:'唐诗写辋川，借宋画中的琴席听琴',
   boya:'先秦文献，借宋人琴席读知音',
   moon:'张若虚笔下的春江，借眼前江水遥想'
 }
 const inPlace={fastPavilion:false,ridge:false}
 // A scene keeps the date of its physical setting. When a different
 // voice is carried into it, put the date beside the voice itself.
 function signature(entry,spot){
   const work=DB[entry.id]
   if(window.ShanChannel?.sites.includes(spot?.id)&&entry.id==='whiteKing')return '唐 · '+entry.author
   const native=eras[work.period??work.era+1]
   if(!spot||!native||at(spot.pin[0])===native)return entry.author
   const tag=work.tag.split('·')[0].trim()
   const author=entry.author
   const when=tag.length<=4&&!tag.includes('《')?tag:native[1]
   return author.startsWith(when)?author:when+' · '+author
 }
 function context(id,spot,p){
   if(!id||!p?.at)return ''
   const native=eras[DB[id].period??DB[id].era+1],here=at(p.at.x)
   if(id==='linan')return spot?.id==='city'?'诗中的故都汴州 · 据北宋《清明上河图》拟景':'南宋临安 · 西湖拟景'
   if(id==='mulan')return ['longRiver','moonPass'].includes(spot?.id)?'北朝民歌 · 借景写关山，行军路线为想象':spot?.id==='loom'?'杼是梭子。此处织机为平纹织造示意。':'北朝民歌 · 依诗意拟景'
   if(id==='coilPot')return '手工盘筑示意 · 拖住泥坯向上盘、向下退。保留接缝，未演示修整与烧制。'
   if(id==='paperCut')return '原创鸡形窗花 · 参照二上美术剪纸技法，窗景为当代拟景。'
   if(id==='riceField')return '取沈英甲笔下 1961 年 7 月的早稻田。1973 年的研究突破见八下历史年表。'
   if(id==='indigo')return '当代拟景 · 双鱼纹为习作，演示无网衬纸版防染'
   if(id==='garden')return '窗前依文拟景，廊后参照拙政园中部布局。实景与平面图见美术课本。'
   if(id==='loessCourt')return '靠崖窑院取意于黄土高原民居。山西李家山村照片与贺敬之笔下的延安分属两地。'
   if(id==='songTrade')return '借元代运粮的江岸，回看宋代的市与田'
   if(id==='yuanWater')return '借江岸货埠说漕运。直沽、通州与大都的位置见教材地图。'
   if(id==='labour')return '田间据东汉牛耕图拟景。书中另有战国铁犁铧与唐代筒车。'
   if(id==='seedDrill')return '汉代农具 · 原理示意。形制参照馆藏三脚耧，种粒放大。'
   if(id==='oxPlough')return '据东汉牛耕图下层取意。田野、花期、器具细部与步态为示意。'
   if(id==='hanTile')return '试檐 · 当面据故宫藏品简绘，筒瓦和板瓦另据同类器示意。'
   if(id==='moonMold')return '借巷景看木模印饼 · 玉兔、桂枝取意于清代木模。'
   if(id==='tenon')return '《离骚》里的比喻 · 案上是今天为看清“周”字做的木样。'
   if(id==='luban')return '当代教学示意 · 木条形状据高中《工艺》第 48 页。可抽横木、取出一根带槽的木条。'
   if(id==='woodFrame')return '当代教学模型 · 梁架参照高中《美术鉴赏》第 55 页，尺寸与门窗为示意。'
   if(id==='oracle')return '甲骨文字形据七上历史第 46 页摹写。田野上的墨线是联想画。'
   if(id==='noria')return '据教材图意作唐代灌溉示意 · 水声合成。语文对读的是丽江另一架水车。'
   if(id==='sancai')return '单面陶塑习作 · 人物取可见轮廓，尺寸不作比较。点开课本可看原图。'
   if(id==='paperLamp')return spot?.id==='lampFish'?'河南民歌《观灯》开头两小节 · 合成示范':'当代灯摊拟景 · 据美术《工艺》折纸示意'
   if(id==='paperMill')return '据教材想象图拟景 · 竹帘抄纸为原理示意，水声合成'
   if(id==='opera')return '取意于鲁迅《社戏》 · 河道与戏台拟设，笛声锣鼓为合成'
   if(id==='palace')return '北京故宫 · 据现存建筑缩尺示意，院落间距有取舍'
   if(id==='weave')return '双综双蹑织机示意 · 机声为合成'
   if(id==='paintedSpring')return '依题画诗拟景。苏轼从眼前的春色想到，江水暖了，河豚也快要溯江而上了。'
   if(id==='lanting')return spot?.id==='cupBend'?'杯形参照南昌出土的东晋漆耳杯拟制，兰亭当日用器不详。':'课文选自《晋书·王羲之传》。曲水与两岸景物据序文想象。'
   if(id==='shenlong')return '雅集在东晋，所见为传唐冯承素摹本。'
   if(id==='jiahu')return spot?.id==='boneFlute'?'参照 M282:20 拟制。音程据测音数据换算，音色为合成示意。':'贾湖遗址在河南舞阳，眼前水岸为今人拟景。'
   if(id==='tower'||id==='crane')return '楼影参照今人模型，唐楼原貌未详。'
   if(ShanWitness.current(id)){
     if(id==='wenxiu')return '果园据谢洋 2020 年 1 月的走访拟景。'
     if(id==='nanStar')return ['sky','observer'].includes(spot?.id)?'山巅是虚构的观测站。中国天眼在贵州平塘的洼地里。':'天眼沙盘 · 暖色标出调形区域，演示已加快。'
     if(id==='cosmosEdge')return '山巅观测站为当代拟景。天线接收来自宇宙的射电波。'
     if(id==='anji')return '桥经多次修缮。卷中示意拱形，栏板与岸边生活取意于想象。'
     if(id==='banpo')return '卷中合绘两地屋式，非一处遗址原貌'
     if(id==='fangsheng')return '战国秦国制器，秦朝加刻诏书。粮铺与量粟为今人拟景。'
     if(id==='yingxi')return '《鹤舞莲塘》为原创影偶与合成鼓板节奏。'
     if(id==='autumn')return '小院依郁达夫散文拟景，非故居复原。'
     if(id==='jingzhang')return '线路折返按史料示意。里程、坡度和运行时间经压缩，车型与站房取意于旧影。'
     if(id==='railway'&&spot?.id==='commute')return '眼前的街道出于想象，照片拍摄地不详。'
     if(id==='riverBridge'||id==='railway')return '眼前江桥与列车为当代想象'
     if(id==='fishBasin')return '据半坡盆正面拟制。背面接纹与鱼形变化为示意。'
     if(id==='danceBasin')return '陶盆取意于青海出土器物'
     if(id==='canal'&&spot?.id==='pitLining')return '为方便观察，模型拉开了原本紧贴的各层'
     if(id==='canal'&&spot?.id==='hanjia')return '按含嘉仓粮窖的一般做法示意，铺垫厚度放大'
     if(id==='canal')return here===eras[5]?'眼前是北宋汴河，隋代水路见原图':'此处借唐代长江渡口，遥望江都'
     if(id==='bells')return spot?.id==='metal'||spot?.id==='chime'?'眼前是试音用的示意钟架':''
     if(id==='south')return here===eras[3]?'眼前田园取意于陶渊明的诗文':'眼前水泽取意于汉乐府'
     if(id==='silk')return here===eras[2]?'关隘与商旅为今人想象':'此处与张骞出使相隔数百年'
     if(id==='post')return here===eras[6]?'此处借古道想象驿路生活':'元代驿路与此处相隔千年'
   }
   if(id==='frontier'&&['border','sandRoad','longRiver'].includes(spot?.id))return '诗中“长河”指黄河。眼前山河依诗意构图，行程未按实地绘制。'
   if(id==='liangzhou')return '夜光杯是美玉制成的酒杯。杯形与关城为拟景，琵琶听例是今人演奏。'
   if(id==='chusai')return '“秦时”与“汉时”互文。月与关，一同从秦汉写到唐人眼前。'
   if(id==='chile'&&spot?.id==='herd')return '“见”读 xiàn，同“现”，显现。'
   if(id==='sanxia'||id==='whiteKing')return '北魏郦道元与唐代李白笔下的峡江在此相遇。数百里缩作一段，山势、城楼与猿声为今人演绎。'
   if(id==='huoban')return '汴京印坊为今人想象。胶泥活字用简体示意，省去加热、整平与冷却。'
   if(id==='riverSnow'&&spot?.desk)return '在宋代印案上试印唐诗，案上排字由你决定。'
   if(id==='boya'&&['qinRock','boPlayer','ziListener','attendant'].includes(spot?.id))return '先秦故事，元人作画。五人的神态取意于画，动作与琴声为今人演绎。'
   if(id==='boya'&&spot?.id.startsWith('pine'))return '借宋画里两种听琴的姿态，读先秦的知音故事。画中人物另有其人。'
   if(id==='sea'&&spot?.id==='stars')return '两次“若”字，日月星汉从海中升起，都是诗人的想象。'
   if(id==='guanJu'){
     if(spot?.id==='pine')return '借宋画中的琴席读《诗经》。这里能拨琴，诗里还写到瑟。'
     if(spot?.id==='chime')return '借示意钟架听金石声。诗中没有指明哪一套钟。'
   }
   if(spot?.epoch==='南唐'&&id==='pipa')return '从南唐夜宴，回读唐代浔阳江上的琵琶声'
   const borrowedSite=inPlace[id]===false||native!==here||
     id==='moon'&&spot?.id!=='moon'&&!spot?.springMoon
   if(!borrowedSite)return ''
   if(id==='pipa'&&here!==eras[7])return '借此处的声音，回到白居易笔下的浔阳江'
   if(id==='west'&&here!==eras[2])return '诗中送别在渭城，阳关是远方'
   return borrowed[id]||('此处借'+here[1]+'景象，读'+native[1]+'作品')
 }
 function locate(body,anchor){
   if(!body||!anchor)return
   const row=[...body.children].find(p=>p.textContent.includes(anchor))
   if(!row)return
   const target=[...row.querySelectorAll('button')].find(p=>p.textContent.includes(anchor))
   const r=(target||row).getBoundingClientRect(),box=body.getBoundingClientRect()
   body.scrollTop+=r.top+r.height*.5-box.top-box.height*.43
   if(!target){
     const walker=document.createTreeWalker(row,NodeFilter.SHOW_TEXT)
     let n
     while((n=walker.nextNode())){
       const k=n.data.indexOf(anchor)
       if(k<0)continue
       const range=new Range()
       range.setStart(n,k);range.setEnd(n,k+anchor.length)
       const mark=document.createElement('mark')
       range.surroundContents(mark)
       const at=mark.getBoundingClientRect(),area=body.getBoundingClientRect()
       body.scrollTop+=at.top+at.height*.5-area.top-area.height*.43
       break
     }
   }
 }
 // A search for a sound can mean a recording, a sound in a story or
 // touching an instrument. A physical act should have its own address.
 const encounters={
   ricePath:['安江的早稻田','循着讲义夹读《喜看稻菽千重浪》','文史','袁隆平 沈英甲 记首届国家最高科技奖获得者袁隆平 人物通讯 1961 水稻 湖南 安江农校 田埂'],
   riceEar:['系着布条的稻穗','近看一蔸早稻','文史','布条 稻花 稻穗 稻子 早稻 一蔸稻禾'],
   riceValley:['从坡上看稻田','1961 年的发现和 1973 年的突破','史文','籼型杂交水稻 研究突破 中国近现代史大事年表 1973'],
   baini:['百坭村果园','在那用屯读《青春之光》','文史','广西 乐业 黄文秀 祝红蕾 班统茂 砂糖橘 那用屯 驻村 脱贫攻坚 怎样选材'],
   fruitRoad:['在橘树下看山路','沿着山坡找收果的车','文史','青春之光 砂糖橘 沙糖桔 收果 产业路 那用屯 百坭村 黄文秀'],
   sky:['山巅的射电望远镜','看天线转向 · 读《宇宙的边疆》','文器','天文台 当代想象 观天 卡尔 萨根 射电波'],
   fast:['中国天眼沙盘','看山间洼地里的望远镜如何转向','文器画','FAST 南仁东 望远镜 大窝凼 贵州 平塘 射电 观天'],
   feed:['馈源舱','推近镜头，看六根索牵着的小舱','文器画','FAST 中国天眼 射电望远镜 南仁东 推镜头'],
   loopRim:['天眼的边缘','顺着圈梁看一周','文器','FAST 中国天眼 射电望远镜 南仁东 反射面'],
   border:['塞上河山','从沙路到河湾 · 唐诗拟景','文画','王维 王昌龄 边塞 归雁 黄河'],
   longRiver:['长河落日','循河湾看孤烟与落日','文画','大漠 王维 使至塞上 黄河 构图'],
   passFeast:['关下歇马','王翰 · 凉州词','文音','边塞 琵琶 马上催 征战 唐诗'],
   jadeCup:['案上玉盏','葡萄美酒夜光杯 · 拟景','文','王翰 凉州词 夜光杯 玉杯'],
   passHorse:['月下系马','欲饮琵琶马上催','文音','凉州词 王翰 听琵琶 唐诗'],
   moonPass:['月下望关','从山口望向明月','文画','出塞 王昌龄 明月 关山 秦汉'],
   dyeYard:['蓝印花布','八下美术《蓝白雅韵》 · 水边的染坊','器画','蓝白雅韵 印染 灰缬 纸版 花版 断线 防染 南通 非遗'],
   garden:['苏州园林','叶圣陶 · 隔窗与游园','文画','精心经营 拙政园 远香堂 雪香云蔚亭 待霜亭 荷风四面亭 见山楼 梧竹幽居 倚玉轩 香洲 小飞虹 小沧浪 隔而不隔 园林设计 多样的窗 华夏意匠 静观 动观 花墙 漏窗'],
   gusu:['姑苏桥市','清代苏州 · 徐扬画意','史画','姑苏繁华图 盛世滋生图 清代 乾隆 雕梁 街市 商业'],
   guLane:['沿街看铺','从铺面走向桥头','史画','清代 苏州 徐扬 挑担人 货物 店铺 姑苏繁华图'],
   guBridge:['桥头看船','画中水巷 · 桥上行人和桥下的船','史画','清代 苏州 姑苏繁华图 过桥'],
   ya:['林间崖画','云南沧源 · 入林看岩壁','史画','岩画 一号点 美术 云南 临沧 沧源崖画'],
   yaLook:['岩上的人形','指一处红迹，看原片的同一处','史画','岩画 一号点 美术 沧源崖画 云南 人物 实拍'],
   zhao:['赵州桥','洨河边看四个小拱怎样过水','史','隋 安济桥 河北 赵县 石拱桥 李春 敞肩 涨水'],
   zhaoDeck:['过赵州桥','沿桥背走过洨河','史','安济桥 赵州桥 河北 洨河 石拱桥 石栏'],
   zhaoArch:['在石拱下','从水面仰看并排的拱券','史','赵州桥 安济桥 河北 赵县 洨河 拱券 石拱桥'],
   skiff:['轻舟已过万重山','沿江下峡 · 听两岸猿声','音','早发白帝城 李白 三峡 轻舟'],
   nets:['渔人晒网','到滩头听江水 · 登上武陵人的小舟','史','捕鱼 渔船 桃花源记'],
   canyonYard:['黄土坡上的窑院','在窑里听脚步，去院里看石碾','画文史','窑洞 靠崖窑 山西临县李家山村 中国民居 劳作之美 高凤莲 剪纸 乾坤湾 回延安 贺敬之 脑畔上 黄土高原 石碾 碾磙 碾盘'],
   grainPort:['元代漕运','从江南到大都，粮食在哪里换船','史文','南粮北运 运河和海运航线图 郭守敬 通惠河 通州 积水潭 海子 直沽 大运河 资料卡 京杭大运河 会通河 挑担 码头 漕粮 水陆交通的变迁'],
   wharf:['货埠人家','登上货舟 · 看岸边的行人','史','江岸 货运 古道'],
   press:['排字试印','用胶泥活字印下《江雪》','史器','活板 活字印刷 毕昇 沈括 柳宗元'],
   qinMarket:['秦市粮铺','市口看粮铺 · 商鞅方升','史','秦朝 秦始皇 商鞅变法 统一度量衡 古代的商业贸易'],
   grainMeasure:['量一升粟','刮平粟粒，翻看方升上的两次刻铭','史器','战国 秦国 商鞅方升 秦始皇 诏书 度量衡 数词和量词'],
   orchid:['兰亭雅集','会稽山阴 · 读王羲之的序','文史画','东晋 永和九年 353 兰亭集序 兰亭序 神龙本 冯承素 书法 行书 绍兴 修禊'],
   cupBend:['曲水流觞','在溪边看一只漆耳杯顺流而下','文器','东晋 兰亭集序 王羲之 流觞曲水 羽觞 一觞一咏'],
   marshFlute:['贾湖水岸','河南舞阳 · 寻找骨笛的故乡','史器','新石器时代 淮河 贾湖遗址 音乐考古 中州古乐 刻符龟甲'],
   boneFlute:['试贾湖骨笛','比较音孔与音高 · 合成示意','器音史','河南舞阳 贾湖 M282:20 骨管 七孔 音程 音色 试奏 音乐考古 寄情乐舞'],
   playBoya:['试膝上琴','元人笔下的伯牙 · 近看琴弦','器音','伯牙鼓琴 弹琴 琴弦'],
   playPipa:['试拨琵琶','现代琵琶 · 合成试奏','器音','弹琴 弹奏 试奏 白居易 琵琶行 扫弦 按品 按弦 轮指'],
   playQin:['试抚古琴','七弦 · 散音、按音、泛音','器音','弹琴 弹奏 试奏 松下听琴'],
   metal:['敲响编钟','示意钟架 · 亲手试音','器音史','曾侯乙编钟 奏乐 音乐'],
   redBoat:['赤壁舟中听箫','苏轼与客 · 叩舷、洞箫','音','赤壁赋 吹箫 扣舷而歌'],
   moon:['鱼咬尾 · 潮回','原创听例 · 弹拨与吹奏','音','春江花月夜 鱼咬尾 句尾 句首 古曲 潮回'],
   nightBell:['枫桥夜半钟声','月落江枫 · 寒山寺','音','张继 夜泊 听钟'],
   hexiTrail:['随驼队走','河西商旅 · 沙路同行','史','丝绸之路 骆驼 商旅 驼队'],
   caravan:['河西驼铃','汉代商旅 · 近听驼铃','史音','丝绸之路 骆驼 张骞'],
   barge:['漕船过虹桥','汴河 · 随船行至桥下','史','汴京 漕运 清明上河图'],
   peach:['掌中核舟','开合小窗 · 翻看题款','器','核舟记 船底 赤壁 魏学洢'],
   coilSide:['泥条盘筑','拖住泥坯，向上盘、向下退','器','制陶工艺 陶罐 陶器 黏土 盘筑法 永恒的记忆 水火土的猜想 生产工具与劳作 三年级美术'],
   pots:['河畔制陶','陶土与火 · 看手的动作','器','陶器 聚落'],
   kiteBank:['二月春堤','村居 · 高鼎','诗文画','村居 高鼎 儿童散学 纸鸢 风筝 风筝工艺 硬翅沙燕 拂堤杨柳'],
   springWindow:['剪窗花','窗纸上，小公鸡的眼睛透着光','画文','窦植 语文园地一 窗头春意浓 传统节日 剪纸 春节 金鸡报晓 窗花 鸡 童谣 儿歌'],
   poolPath:['小石潭记','循水声穿过竹林，到潭边看鱼影','文画','唐 柳宗元 永州八记 篁竹 如鸣珮环 水尤清冽 潭中鱼可百许头 日光下澈 影布石上'],
   poolFish:['群鱼戏清波','鱼停下来，影子落在哪里','画文','四年级 美术 小石潭记 游鱼 鱼藻图 虚谷 紫绶金章'],
   drillBank:['三脚耧车','剖开看种子如何落进三条沟','史文','大一统王朝的巩固 汉武帝 耧车 louche 三脚耧 田间 播种 开沟 掩土 覆土 大自然的语言 桃花 种谷子 农具'],
   ploughBank:['东汉牛耕图','看两头牛怎样合拉一张犁','史文画','牛耕画像石拓片 双牛 二牛抬杠 徐州 睢宁 双沟 耕地 大自然的语言 杏花 农具 耕作 东汉的兴衰 从食物采集到食物生产'],
   tileLip:['汉并天下瓦当','看筒瓦盖住了哪道缝','史器画','汉瓦 西汉 屋瓦 瓦当 板瓦 文字瓦当 与天久长 徽章设计 北京大学校徽 四象瓦当 天地生灵 文景之治'],
   cakeBench:['木模印月饼','翻模看玉兔','器画文','传统节日 中秋 木刻 玉兔 月饼模 木模 刻模工艺 北平 饼铺'],
   squarePin:['方枘与圆凿','看《离骚》里的“周”','文器画','屈原 离骚 节选 方枘圆凿 方圜 方圆 何方圜之能周兮 夫孰异道而相安 榫卯工艺'],
   woodLock:['六根鲁班锁','抽出横木，看看槽口','器画史','孔明锁 榫卯工艺 明式家具 应县木塔 天工开物 材料和工具 榫卯结构 木工'],
   timberHouse:['硬山式木构架','揭开屋顶，看看怎样算一间','器文画史','梁思成 中国建筑的特征 华夏意匠 民居 木构抬梁 梁架 檩 柱 硬山式 唐会要 三间 四合院'],
   fieldScript:['甲骨文里的“田”','沿田埂找一找字形','史画文','日月山川 田野 甲骨文 传情达意的汉字 夏商周时期的科技与文化 田野欢歌 识字 象形字 商代'],
   noriaBank:['筒车','河水怎样流上高岸','器史文','唐代 灌溉 农具 水车 筒车 水轮赋 陈廷章 一滴水经过丽江 阿来 古代的生产工具与劳作'],
   glazeYard:['三彩载乐骆驼俑','渭城陶案 · 对看两种毯纹','器画音史','唐三彩 三彩釉陶载乐骆驼 西安乐忆 丝绸之路敦煌舞 偶然的发现 丝路的故事 凝神造像 唐代 釉色'],
   lampYard:['元宵灯摊','纸折成灯 · 听河南民歌','器画文音','元宵节 花灯工艺 无骨花灯 传统节日 灯笼 吴伯箫 观灯 鲤鱼灯 五角星'],
   paperYard:['水边纸坊','纸的发明 · 竹帘抄纸','文史画','纸的发明 造纸 造纸工艺 蔡伦 麻纸 抄纸 竹帘 天水 放马滩 花草纸 纸浆'],
   hanjia:['洛阳含嘉仓','看粮窖剖面与窖底铺垫','史','隋唐大运河 运河 粮仓 含嘉仓 仓窖 粮窖 漕运 苏州 租米 防潮 粮食'],
   operaStage:['水乡社戏','鲁迅 · 赵庄看戏','文','社戏 月下看戏 赵庄 白篷船 鲁迅 水乡 戏台 横笛'],
   palace:['故宫外朝','从午门望向三大殿','史画文','故宫博物院 紫禁城 故宫六百年 明清北京城 中轴线 建筑 华夏意匠'],
   loom:['门前织布','试一梭 · 看经纬交错','器史','木兰诗 机杼 纺织工艺 纺织 织机 平纹 经线 纬线 综 梭子'],
   chaoBank:['钱塘江听潮','一线潮 · 堤上听水声由远及近','音','观潮 钱塘秋潮图 钱塘江 望海潮 怒涛卷霜雪 涨潮 海宁 盐官镇'],
   train:['临窗过江','坐上列车 · 看两岸相随而过','史音文','高铁 铁路 车窗 车厢 列车 音乐 绿水青山 低碳生活 能耗 路网 运营里程'],
   fishPot:['转看半坡彩陶','对看鱼形和几何纹','器','陶器上的纹样 变体鱼纹彩陶盆 西安半坡 美术'],
   bowl:['捧起彩陶盆','转看舞蹈纹 · 盛水看倒影','器','舞蹈纹彩陶盆 陶器 青海'],
   commute:['树荫街','街边看骑车人和公交车 · 读两张街头照片','','自行车 公共汽车 交通 车流 街市'],
   rail:['大江飞虹','桥上列车 · 听车轮随远近变化','音','铁路 高铁 列车 火车']
 }
 function directory(){
   const records=[]
   for(const site of Object.values(lookup)){
     const [name,description,kinds='',tags='']=encounters[site.id]||[site.name]
     const when=site.epoch||at(site.pin[0])[1]
     const context=description||site.works.slice(0,2).map(id=>DB[id].name).join('　·　')||site.name
     const item={name,kind:kinds.includes('音')?'音':kinds.includes('器')?'器':'境'}
     const desc=when+'　·　'+context
     const filter=[...kinds].map(k=>mediaLabel[k]).filter(Boolean)
     records.push({str:[name,desc,site.name,tags,...filter].join(' '),filter,
       label:name,html:objectLine(item,desc,'site:'+site.id)})
   }
   for(const [name,site,id,desc] of [
     ['隋朝统一与灭亡','hanjia','canal','七下 · 开通大运河与洛阳含嘉仓'],
     ['丝绸之路的开通与经营西域','desert','silk','七上 · 张骞出使、商路与西域都护'],
     ['辽宋夏金元时期经济的繁荣','grainPort','songTrade','七下 · 宋元的市与田、经济重心南移']
   ]){
     records.push({label:name,str:name+' 历史 '+desc,filter:[mediaLabel.史],
       html:objectLine({kind:'史',name},desc,'site:'+site+':'+id)})
   }
   for(const [site,mode,name,desc,tags] of studies){
     records.push({label:name,str:[name,desc,tags].join(' '),filter:[mediaLabel.器,mediaLabel.画],
       html:objectLine({kind:'画',name},desc,'site:'+site+':'+mode)})
   }
   const pottery={kind:'器',name:'缤纷彩陶'}
   records.push({label:pottery.name,str:'缤纷彩陶 高中艺术 艺术与生活 舞蹈纹 二方连续 衣带 画纹样',filter:[mediaLabel.器,mediaLabel.画],
     html:objectLine(pottery,'转看舞蹈纹彩陶盆，试着给衣带画纹样','site:bowl')})
   const landscape={kind:'画',name:'象外之境'}
   records.push({label:landscape.name,str:'象外之境 中国传统山水画 山水情怀 高中美术 青绿 水墨',filter:[mediaLabel.画],
     html:objectLine(landscape,'《富春山居图》与《千里江山图》','site:fu:study')})
   const lesson={kind:'音',name:'中国五声调式'}
   const detail='四上音乐 · 宫商角徵羽，和琴上比一比'
   records.push({label:lesson.name,str:lesson.name+' '+detail+' 五声听辨 五声音阶',filter:[mediaLabel.音],
     html:objectLine(lesson,detail,'site:playQin:five')})
   return records
 }
 function encounter(id,mode){
   if(!Object.hasOwn(lookup,id))return
   if((id==='desert'&&mode==='silk')||(id==='grainPort'&&mode==='songTrade'))return open(mode)
   if(id==='fu'&&mode==='study')return open('fuchun',{compare:'same'})
   const state={focus:id,fromSource:'寻访'}
   if(studyAt(id,mode))state.study=mode
   if(id==='playQin'&&mode==='five')state.five='book'
   if(id==='moon')state.cadence=true
   if(id==='redBoat')state.listen='flute'
   if(id==='chaoBank')state.listen='tide'
   if(id==='nightBell')state.listen='bell'
   visit({type:'shan',state})
 }
 return {selection,destination,open,context,signature,locate,directory,encounter,studyAt}
})()
