// 地球主探索：每张地理活页从地球的哪里进去（src/live/World.js 用）。
// 三种进法：
//   place：课本自己举的例子发生在哪里，就在哪里插旗；点旗，活页从地球上这一点长出来。旗只插在活页里真的讲到的地方
//          （点长白山，进去就是长白山）；进去以后是教学示意的，enter 写明课本的例子是什么、下面的模型是什么，不冒充真实地形。
//          pin.place：带进活页的地方（活页的 goPlace(name) 收）；pin.line：沿一条线切开的（赤道太平洋），在地球上画出这条线。
//   globe：活页本身就是一颗地球（昼夜、板块、气压带）：这颗地球直接落下去变成活页里的那颗；layer 是在地球目录里指着它时叠的那一层。
//          plain：活页里的地球不画海陆（气压带：先假设地表均匀），落下去时海陆淡掉。
//          pins：讲整颗地球的活页，课本也点到一个地方的（经纬网：“泰坦尼克号”失事地点），旗照插，点了还是整颗地球落下去。enter：落下去变成了什么。
//   idea：不在某一个地方的原理（岩石圈物质循环、褶皱、河谷、水循环、城市……）：照旧从课本的图里升起来，地球退到角上。
//          method：不是原理，是学一种方法（读地图、画气温曲线……），名字旁边写“方法”。
//   inplace：整颗地球的主题就在书后上方那颗地球上看（板块）：不落成另一颗，边界一直开着，切片从它身上拉出来落到书上。chip：地球旁“看法”按钮上的字。
//   page / sub：子情境对应的书页（PDF 页序）。pin.page：从这面旗进来翻到哪一页；sub[where]：活页里换到这个情境时书跟着翻到哪一页；figText：那时面板上写的图号和页码。
// 坐标取到小数点后一两位，只用来在地球上找到那一带。side：名字写在旗的东边（1）还是西边（−1）；up：往北挪多少（避开挨着的名字）。
export const ANCHORS = {
  // ---- 七年级上册 ----
  latlon: {
    kind: 'globe', layer: 'grid', chip: '经纬网', plain: 0xfbfaf5, note: '整个地球：经线、纬线和经纬度',
    pins: [{ lat: 41.73, lon: -49.95, name: '“泰坦尼克号”失事地点', side: -1 }],          // 七上 第 19 页图 1.17：41.73°N，49.95°W
    enter: '刚才那颗地球，换成了课本第 14 页那种自己做的泡沫地球仪：不画海陆，只留经纬网。',
  },
  dayspin: { kind: 'globe', layer: 'sun', chip: '昼夜', lens: false, note: '整个地球：自转和昼夜交替' },
  drift: { kind: 'globe', chip: '大陆漂移', note: '整个地球：大陆原来连在一起' },
  mapread: { kind: 'idea', method: true },
  contour: { kind: 'idea', method: true },
  revolution: {
    kind: 'globe', layer: 'grid', chip: '公转', plain: 0xfbfaf5, note: '整个地球：公转和四季',
    enter: '刚才那颗地球，换成了课本第 14 页那种自己做的泡沫地球仪，绕着灯走；大小和距离不按比例。',
  },
  climate: { kind: 'idea' },
  climatezones: {
    kind: 'place', fromFigure: true, pins: [{ lat: 14, lon: 19.5, name: '沿东经 20° 切下一条地', short: '东经 20° 这条线', side: 1, line: [[-34, 19.5], [79, 19.5]] }],          // 七上 第 85—86 页：由赤道地区到极地地区的气候类型；切在哪条线是活页选的
    enter: '课本说：气候类型的分布有一定的规律。下面是沿着地球上这条线切下来的一条地，还可以换成另外两条；气温、降水是真的，草木和云雨是示意。',
  },
  rainmap: { kind: 'globe', chip: '降水', note: '整个地球：哪里雨多，哪里雨少' },
  tempcurve: { kind: 'idea', method: true },
  sandwater: { kind: 'idea' },
  raincol: { kind: 'idea', method: true },
  // ---- 八年级上册 ----
  jieti: {
    kind: 'place', pins: [{ lat: 36, lon: 92, name: '沿 36°N 切开中国', short: '36°N 这条线', side: -1, up: 0.003, line: [[36, 80], [36, 120.5]] }],          // 八上 第 24 页图 2.1：沿 36°N 纬线的地形剖面
    enter: '地球上那条线就是图 2.1 的剖面线：沿 36°N，从青藏高原一直到海边。',
  },
  monsoonland: {
    kind: 'place', fromFigure: true, pins: [{ lat: 33, lon: 113, name: '秦岭—淮河一带：1 月的 0 ℃ 线', short: '1 月的 0 ℃ 线', side: 1, up: 0.004, line: [[33.6, 106], [33, 119]] }],          // 八上 第 31 页：1 月 0 ℃ 等温线大致沿秦岭—淮河线分布
    enter: '课本说，1 月 0 ℃ 等温线大致沿秦岭—淮河线分布，地球上画的就是那一带。下面是东亚局部的真实地形，不是中国地图；颜色是实测的气温和降水。',
  },
  shushui: {
    kind: 'place', pins: [{ lat: 36.3, lon: 116.3, name: '黄河下游：束水攻沙', side: 1, up: 0.003 }],          // 八上 第 51 页：泥沙淤积、决口在黄河下游；第 53 页：潘季驯“束水攻沙”
    enter: '课本的例子：明代潘季驯用“束水攻沙”治理黄河的泥沙淤积、决口和洪水。下面的河是课本的假设，不是哪一段真实的河道。',
  },
  // ---- 八年级下册 ----
  jieqi: {
    kind: 'globe', layer: 'grid', chip: '节气', plain: 0xeee9d8, note: '整个地球：公转和二十四节气',
    enter: '刚才那颗地球，换成了教学用的地球仪，绕着太阳走；大小和距离不按比例。',
  },
  loess: {
    kind: 'place', pins: [{ lat: 36.6, lon: 109, name: '黄土高原', side: 1, up: 0.003 }, { lat: 41.5, lon: 101.5, name: '戈壁、沙漠：黄土的“老家”', side: -1, up: 0.003, line: [[42.5, 100], [36.6, 109]] }],          // 八年级下册 第 30 页：黄土的“老家”远在黄土高原西北方向的内陆地区
    enter: '课本说：黄土的“老家”远在黄土高原西北方向的内陆地区。下面是示意的地，左边西北、右边东南，不是真实的地形和距离。',
  },
  tarim: {
    kind: 'place', pins: [{ lat: 39, lon: 83, name: '塔里木盆地', side: 1, up: 0.003 }],          // 八年级下册 第 84—85 页
    enter: '课本说：塔里木盆地在新疆南部，天山山脉和昆仑山脉之间。下面把它缩成一块示意的地，北在远处；城镇和河按大致的位置摆，不画界线。',
  },
  shuitu: {
    kind: 'place', pins: [{ lat: 36.8, lon: 109.2, name: '黄土高原', side: -1, up: 0.003 }],          // 八下 第 33 页：黄土高原是世界上水土流失极为严重的地区之一（图 7.29 模拟实验）
    enter: '课本的例子：黄土高原水土流失极为严重。下面是课本的模拟实验，三个土槽比的是道理，不是黄土高原的实测。',
  },
  // ---- 选择性必修1 ----
  timezone: { kind: 'globe', layer: 'sun', chip: '时差', lens: false, note: '整个地球：昼夜交替、时区和国际日界线' },          // lens: false：地理世界里“昼夜”那枚透镜还是进“昼夜长短”那张
  earthsun: { kind: 'globe', layer: 'sun', chip: '昼夜', note: '整个地球：昼夜长短和正午太阳高度' },
  rockcycle: { kind: 'idea' },
  plates: { kind: 'globe', layer: 'plates', inplace: true, chip: '板块', note: '整个地球：板块和板块边界' },
  fold: { kind: 'idea' },
  fault: {
    kind: 'place', pins: [{ lat: 34.48, lon: 110.08, name: '华山—渭河平原', side: -1, up: 0.004 }],          // 选必1 第 28 页：华山（断块山）、渭河平原（地堑）
    enter: '课本的例子：华山（断块山）和渭河平原。下面的岩块是教学示意，不是这里的真实地形。',
  },
  river: { kind: 'idea' },
  front: {
    kind: 'place', pins: [{ lat: 25.8, lon: 104.2, name: '昆明准静止锋', side: -1, place: 'still', page: 48, figText: '课本第 44 页 · 昆明准静止锋' }], sub: { still: { page: 48, figText: '课本第 44 页 · 昆明准静止锋' } },          // 选必1 第 44 页：昆明准静止锋，贵阳阴雨、昆明晴
    enter: '课本的例子：南下的冷空气遇云贵高原上的山脉阻挡，锋面在昆明和贵阳之间停滞，形成昆明准静止锋，给贵阳等地带来持续的阴雨。下面是教学示意的地块：你家在冷空气一侧，像贵阳；邻城在山那边，像昆明。',
  },
  belts: { kind: 'globe', layer: 'belts', chip: '气压带', plain: 0x86b4d4, note: '整个地球：气压带和风带（先假设地表均匀）' },
  monsoon: {
    kind: 'place', pins: [{ lat: 33, lon: 124.5, name: '东亚季风', side: 1, up: -0.002 }],          // 选必1 第 52 页图 3.14 东亚季风示意
    enter: '课本的例子：东亚季风。下面是理想化的北半球：西边一块大陆、东边一片大洋，不是真实地图。',
  },
  current: { kind: 'idea' },
  exchange: {
    kind: 'place', fromFigure: true, pins: [{ lat: 12.9, lon: 104.1, name: '洞里萨湖和湄公河', side: -1, up: 0.003 }],          // 选择性必修1 第 66 页案例
    enter: '课本的例子：东南亚的洞里萨湖和湄公河。下面是一条示意的河谷，把河、湖、地下水放在一起看，不是洞里萨湖的真实地形。',
  },
  enso: {
    kind: 'place', pins: [{ lat: 0, lon: -160, name: '赤道太平洋', side: 1, line: [[0, 120], [0, -80]] }],          // 选必1 第 74—75 页：印度尼西亚一带—秘鲁沿岸
    enter: '课本的例子：秘鲁沿岸、印度尼西亚一带。下面是沿赤道切开的太平洋剖面，海温和环流的位置是示意。',
  },
  zonation: {
    kind: 'place', pins: [{ lat: 27.99, lon: 86.93, name: '喜马拉雅山脉', side: -1, up: 0.003, place: 'hima' }, { lat: 42.0, lon: 128.06, name: '长白山', side: 1, up: 0.004, place: 'cb', extra: '活页补充的对比，课本这一节没有：带谱参考《植物生态学报》2017 年的研究资料' }],          // 选必1 第 89 页图 5.12、活动；长白山不在课本这一节，是活页补充的对比
    enter: '课本的例子：喜马拉雅山脉南北坡（图 5.12）。长白山是活页补充的对比，带谱参考研究资料。下面的山是教学示意。',
  },
  cyclone: {
    kind: 'place', pins: [{ lat: 24.48, lon: 118.09, name: '厦门：台风“莫兰蒂”登陆', side: -1, up: -0.004 }],          // 选必1 第 42 页图 3.1：“莫兰蒂”9 月 15 日在厦门登陆
    enter: '课本的例子：2016 年台风“莫兰蒂”在厦门登陆（台风是一种热带气旋）。下面是虚构地区的教学模型，不是“莫兰蒂”的实况。',
  },
  // ---- 必修第一册 ----
  dune: {
    kind: 'place', fromFigure: true, pins: [{ lat: 23.1, lon: 53.8, name: '利瓦沙漠：新月形沙丘', side: 1, up: 0.003 }],          // 必修第一册 图 4.13：阿联酋利瓦沙漠
    enter: '课本图 4.13 的沙丘在阿联酋的利瓦沙漠。下面是一片示意的戈壁和沙丘，村子是虚构的，不是利瓦沙漠的真实地形；那里的沙丘高得多，走得也慢得多。',
  },
  karst: {
    kind: 'place', pins: [{ lat: 25.27, lon: 110.29, name: '广西桂林一带', side: -1 }],          // 必修第一册 第 66 页：广西、贵州、云南等地
    enter: '课本说：我国的广西、贵州、云南等地喀斯特地貌最为典型。下面三块岩石并排比，是原理对照，不是桂林的真实地形。',
  },
  water: { kind: 'idea' },
  tide: {
    kind: 'place', pins: [{ lat: 26.88, lon: 120.0, name: '福建霞浦：紫菜养殖', side: 1, up: -0.004 }],          // 必修第一册 图 3.22
    enter: '课本图 3.22：福建霞浦的紫菜养殖。下面是一段示意的海岸，潮位数值是示意。',
  },
  heat: { kind: 'idea' },
  typhoon: {
    kind: 'place', pins: [{ lat: 14, lon: 134, name: '西北太平洋：台风从这里来', side: 1, line: [[12, 146], [24.5, 118.5]] }],          // 必修第一册 第 103 页图 6.6：影响我国的台风主要源于西北太平洋；line 是图上往西北登陆的那条路径
    enter: '课本说：影响我国的台风主要源于西北太平洋，地球上画的是其中一条主要路径。下面是一块示意的海和海岸，不是某一次台风的实况。',
  },
  flood: {
    kind: 'place', pins: [{ lat: 30.6, lon: 114.3, name: '武汉：连着下了一周', side: 1, up: 0.004 }, { lat: 25.17, lon: 106.1, name: '望谟：两小时暴雨', side: -1, up: 0.003 }],          // 必修第一册 第 100 页图 6.1、第 101 页图 6.3
    enter: '地球上的武汉和望谟，是课本里的两次洪涝。下面是一块示意的地，把山里和平原放在一起看；村子和城是虚构的，不是那两次的实况。',
  },
  qinling: {
    kind: 'place', pins: [{ lat: 33.9, lon: 107.8, name: '秦岭', side: -1, up: 0.003, line: [[34.1, 105.5], [33.6, 111]] }, { lat: 32.95, lon: 117.2, name: '淮河', side: 1, up: 0.004, line: [[32.4, 113.6], [33.2, 118.6]] }],          // 八年级下册 第 4 页
    enter: '课本说：秦岭—淮河是我国一条重要的地理分界线。下面把秦岭和淮河缩在一块示意的地上，朝西看，右边是北、左边是南；村子是虚构的，不是真实的地形和距离。',
  },
  coldwave: {
    kind: 'place', pins: [{ lat: 50, lon: 100, name: '蒙古、西伯利亚：寒潮从这里来', side: 1, up: 0.004, line: [[56, 92], [24, 114]] }],          // 必修第一册 第 105 页图 6.9：影响我国的寒潮主要发源于蒙古、西伯利亚地区
    enter: '课本说：影响我国的寒潮主要发源于蒙古、西伯利亚地区，地球上画的是其中一条南下的方向。下面是一长条示意的大地，城是虚构的，不是某一次寒潮的实况。',
  },
  quake: {
    kind: 'place', pins: [{ lat: 39.63, lon: 118.18, name: '唐山：1976 年 7.8 级地震', side: 1, up: 0.004 }],          // 必修第一册 第 106 页：1976 年河北唐山 7.8 级大地震（图 6.10 唐山抗震纪念碑）
    enter: '课本开头的例子：1976 年河北唐山 7.8 级大地震。下面的地块是教学示意，不是唐山的真实地质；一打开是一次 6.8 级的地震，点“课本的例子”换成唐山的震级。',
  },
  soil: { kind: 'idea' },
  landslide: { kind: 'idea' },
  debrisflow: { kind: 'idea' },
  slidevsflow: { kind: 'idea' },
  thermal: {
    kind: 'place', pins: [{ lat: 24.0, lon: 119.6, name: '台湾海峡', side: 1, up: -0.002, place: 'sea', page: 38, figText: '图2.8 · 课本第 34 页 · 《台海使槎录》' }], sub: { sea: { page: 38, figText: '图2.8 · 课本第 34 页 · 《台海使槎录》' } },          // 必修第一册 第 34 页：《台海使槎录》
    enter: '课本开头的问题：台湾海峡两岸的风。下面是示意的海峡剖面，竖直方向夸大了。',
  },
  // ---- 必修第二册 ----
  urban: { kind: 'idea' },
  chengzhen: { kind: 'idea' },
  hillfarm: {
    kind: 'place', fromFigure: true, pins: [{ lat: 26.75, lon: 115.07, name: '江西千烟洲：立体农业', side: 1, up: 0.003 }],          // 必修第二册 第 56 页图 3.4；位置：中国科学院千烟洲站 26°44′48″N，115°04′13″E
    enter: '课本的例子：江西省千烟洲的红壤丘陵。下面是按课本那张图做的一座典型丘陵，高度夸大了，不是千烟洲的真实地形。',
  },
  industry: {
    kind: 'place', pins: [{ lat: 30.72, lon: 121.35, name: '上海金山卫：石油化工厂选址', side: 1, place: 'petro' }],          // 必修第二册 第 66 页图 3.21：上海某石油化工厂（1972 年）选在金山卫
    enter: '课本的案例：上海某石油化工厂选址，最后定在金山卫（图 3.21）。下面是虚构的区域，各项成本是示意，用来比较各种工厂该建在哪。',
  },
  // ---- 选择性必修2 ----
  overgraze: {
    kind: 'place', fromFigure: true, pins: [{ lat: 43.0, lon: 115.8, name: '浑善达克沙地：草场变成沙地', side: 1, up: 0.003 }],          // 选择性必修2 第 26、30 页
    enter: '课本的例子：内蒙古的浑善达克沙地。下面是一块典型的草场，羊和草都放大了；草和土怎么变是照课本的规律推的，快慢是示意。',
  },
  basin: {
    kind: 'place', pins: [{ lat: 34.8, lon: 114.3, name: '黄河下游（开封）', side: -1, place: 'main' }, { lat: 37.75, lon: 119.1, name: '黄河入海口', side: 1, up: 0.003, place: 'mouth', page: 68, figText: '图4.9 · 课本第 64 页 · 思考：入海口' }], sub: { mouth: { page: 68, figText: '图4.9 · 课本第 64 页 · 思考：入海口' } },          // 选必2 第 61—64 页；入海口：第 64 页“思考”
    enter: '课本的例子：黄河下游的“地上河”（开封）、小浪底调水调沙；“思考”问到黄河入海口。下面的流域是示意，泥沙按课本图 4.7 的实测年均值。',
  },
};

/** 接着看：同一个地方、同一个问题的下一张活页（只在两张活页确实接得上的时候） */
export const NEXT = {
  dayspin: [{ id: 'revolution', text: '地球还绕着太阳走：四季是怎么来的？' }],
  timezone: [{ id: 'earthsun', text: '同一天，为什么各地白天长短不一样？' }],
  plates: [{ id: 'zonation', pin: 0, when: '喜马拉雅山', text: '同一座喜马拉雅，为什么南北坡景观不同？' }],
  zonation: [{ id: 'plates', place: '喜马拉雅山', when: 'hima', text: '这座山是怎么隆起来的？' }],
  front: [{ id: 'cyclone', text: '常见天气系统的另一种：气旋与反气旋' }],
  cyclone: [{ id: 'front', text: '常见天气系统的另一种：锋与天气' }],
  belts: [{ id: 'monsoon', text: '加上海陆分布：季风' }],
  monsoon: [{ id: 'belts', text: '回到理想的气压带和风带' }],
  current: [{ id: 'enso', text: '海—气相互作用：厄尔尼诺和拉尼娜' }],
  enso: [{ id: 'current', text: '回到洋流' }],
  fold: [{ id: 'fault', text: '构造地貌的另一种：断层' }],
  fault: [{ id: 'fold', text: '构造地貌的另一种：褶皱' }],
  flood: [{ id: 'coldwave', text: '同一节的另一种气象灾害：寒潮' }],
  qinling: [{ id: 'loess', text: '秦岭以北：黄土高原是怎么来的' }],
  loess: [{ id: 'shuitu', text: '黄土高原的水土流失：什么样的地流走的土多' }],
  coldwave: [{ id: 'typhoon', text: '同一节的另一种气象灾害：台风' }],
  typhoon: [{ id: 'landslide', text: '台风带来暴雨以后：滑坡' }],
  heat: [{ id: 'thermal', text: '受热不均以后：热力环流' }],
  thermal: [{ id: 'heat', text: '回到大气的受热过程' }],
};

/** 章的颜色：同一章的活页一个颜色，地球上一眼看出哪些旗属于哪一章 */
export const CHAPTER_COLORS = ['#3d6fb4', '#a0603a', '#3c8fb0', '#2f8a7a', '#5e8a3a', '#8a5aa0', '#b0723a'];
/** 课本里不编章号的部分（跨学科主题学习）用的颜色 */
export const OTHER_COLOR = '#8a5aa0';
/** 从“第二章第二节 构造地貌的形成”里取出第几章（1 起） */
export const chapterOf = (sec = '') => { const m = /第([一二三四五六七八九十]+)章/.exec(sec); if (!m) return 0; const n = '一二三四五六七八九十'.indexOf(m[1]) + 1; return n || 0; };
