"""以本机教材目录页和章树校对课目，产出只含索引的 arts.json。依赖 PyMuPDF。"""
import json
import re
from pathlib import Path

import fitz

APP = Path(__file__).resolve().parents[1]
LIB = APP.parents[1] / '教材库' / '课本'
SUBJECTS = {'历史', '艺术·美术', '美术', '艺术'}
PAGES = json.loads((APP / 'data/content/pages.js').read_text().partition('window.BOOKS')[2].partition('=')[2].strip().rstrip(';'))
NUMBER = r'(?<!\d)(\d{1,3})(?![\d世、年月])'
INTRO = {
    '小学/艺术·美术/人教版/二年级上册.pdf': (34, '单元导入 · 剪窗花'),
    '小学/艺术·美术/人教版/一年级下册.pdf': (15, '单元导入 · 云南沧源岩画'),
    '小学/艺术·美术/人教版/三年级下册.pdf': (1, '单元导入 · 人面鱼纹彩陶盆'),
}
# 一条映射对应教材中的一处材料。按课合并，避免把一幅作品或一段录音计作整课。
NOTES = {
    'seedDrill:0 seedDrill:1': '只取第 68 页的耧车模型和注释。顺着一粒种子，看耧车走一趟怎样开沟、播种、掩土。剖面为示意。',
    'oxPlough:0': '在第 74 页的拓片局部找出“二牛一人一犁”，到田边看两头牛怎样合拉一张犁。耕作动作为示意。',
    'oxPlough:1': '从第 5 页整幅拓片的最下一层找出七上历史所选的局部。除了扶犁的人，还有谁在劳作？',
    'hanTile:0': '对读“汉并天下”和“与天久长”，分辨史事和愿望。在屋檐示意中，连着瓦当抬起筒瓦，找出筒瓦盖住的板瓦缝。',
    'hanTile:1': '对照北京大学校徽和文字瓦当，看字形怎样顺着圆边排列。未覆盖徽章设计实践。',
    'hanTile:2': '对照书上的四象瓦当与“汉并天下”文字瓦当，看图形和笔画怎样顺着圆边转弯。',
    'moonMold:0 moonMold:1 moonMold:2': '对照课本的反描和出模图，比较木模与饼面上玉兔的朝向和凹凸。只演示压印，未演示雕刻。',
    'tenon:2': '将方榫分别对准同宽和较大的圆卯，比较四角和四边能否贴合。方圆试合为示意。',
    'luban:0 luban:1 luban:2': '对照六根木条的结构图，亲手试取第六根和第四根，看槽口怎样相互制约。未演示制作或整锁拆装。',
    'luban:3': '看明式家具部件之间的榫卯连接。木锁只作比较，不代替椅子的节点图。',
    'luban:4': '据应县木塔图文辨认始建与增修的朝代、木料和连接方法。未覆盖全课。',
    'coilPot:0 coilPot:1': '对照船底和陶罐看泥条怎样转弯、叠高。仅示意盘筑方法，未覆盖红船制作。',
    'coilPot:2': '对照第 5 页学生作品，从侧面观察罐腹和口沿的形状。未覆盖全课。',
    'paperCut:1': '对着窑洞照片看窗花的摆放，卷中窗景另设。未覆盖其他年俗。',
    'paperCut:2 paperCut:3 paperCut:4': '对读儿歌，比较鸡的外形和镂空。窗上为原创示意，未代替动手剪纸。',
    'oracle:0 oracle:1': '对照甲骨上的刻辞与“田”字例形。',
    'oracle:3 oracle:4': '看田埂怎样入画，与第 18 页的学生作品对看。联想画仍需动手创作。',
    'wenxiu:4': '从黄文秀驻村的经历看百坭村怎样发展生产。',
    'fangsheng:0': '对照商鞅方升，找出对应的变法措施。',
    'fangsheng:1 fangsheng:2': '看旧方升上新刻的诏书，试量一升粟。',
    'fangsheng:3': '从粮食买卖看统一度量衡与商品流通的关系。',
    'jiahu:5': '看贾湖骨笛的形制与音孔，听合成示意。',
    'bells:1': '看编钟的排列，听试音示意。',
    'guanJu:1 bells:0': '读《关雎》，听曾侯乙编钟试音示意。',
    'duRed:1': '借杜牧《赤壁》回望三国。',
    'drinking:2': '读陶渊明《饮酒》（其五）。',
    'shenlong:2': '看王羲之《兰亭序》的唐代摹本。',
    'banquet:1': '看《韩熙载夜宴图》中的南唐宴饮。',
    'pipa:1 anji:3': '读《琵琶行》，看赵州桥。',
    'linan:2': '仅收第 57 页课后活动中的林升《题临安邸》。',
    'huoban:2 niannu:1': '试印活字，读《念奴娇·赤壁怀古》。',
    'indigo:4': '对照织布图和正文中的印染业。',
    'indigo:5': '从《明神宗实录》节选中辨认染工和织工。',
    'suzhou:0 suzhou:1': '看徐扬《姑苏繁华图》与桥市拟景。',
    'riverBridge:0': '看“一五”计划中的武汉长江大桥。',
    'railway:0 railway:2 railway:3': '看高铁与街道出行拟景。',
    'railway:1': '看高铁过江拟景。',
    'railway:5 railway:6': '临窗对读两张不同年份的高铁图，分清示意线路与运营里程。',
    'crane:1': '看唐诗里的黄鹤楼拟景。',
    'banquet:2 banquet:3': '看《韩熙载夜宴图》的设色。',
    'cangyuan:0 cangyuan:1 cangyuan:2': '看沧源岩画一号点的实拍。',
    'nut:3': '读《核舟记》，试开核舟小窗。',
    'banpo:2': '看半坡聚落与彩陶。',
    'railway:4': '在树荫街道拟景中取景。',
    'jiangnan:1': '读汉乐府《江南》，看采莲拟景。',
    'bamboo:1 banquet:0 qingming:0': '读《竹里馆》，看《韩熙载夜宴图》和《清明上河图》。',
    'red:3': '读苏轼《赤壁赋》，看赤壁拟景。',
    'riverSnow:1': '读柳宗元《江雪》，看寒江拟景。',
    'riverSnow:3 riverSnow:4': '读柳宗元《江雪》，看寒江拟景，暂未收录交响曲。',
    'drinking:1': '读陶渊明《饮酒》（其五）。',
    'lanting:2': '对看明人所画兰亭雅集、王羲之序文与唐代摹本。',
    'shenlong:0 shenlong:1': '在《兰亭序》中找不同的“之”字，比较大小和笔法。',
    'shenlong:3 shenlong:4': '展卷看章法，近看“一觞一咏”中的两个“一”。',
    'shenlong:5': '把人和机器人临写的“之”放回《兰亭序》中对照。',
    'paintedSpring:1': '读苏轼《惠崇春江晚景》。',
    'maple:1 qinPoem:0': '读《枫桥夜泊》和《琴诗》。',
    'maple:2': '读张继《枫桥夜泊》，暂未收录苏州弹词演唱。',
    'maple:3': '读张继《枫桥夜泊》，暂未收录徐振民的乐曲。',
    'anji:4': '看赵州桥的桥拱结构。',
    'bells:2': '看曾侯乙编钟，听试音示意。',
    'sun:1 pipa:2': '听古琴《阳关三叠》录音片段，试弹琵琶。',
    'nanStar:5': '从馈源舱拉远至群山，再推近看舱，比较两种镜头的落点。',
    'yingxi:1 yingxi:2': '幕前看原创影鹤的镂空与敷彩，幕后看拨杆和关节。',
}
NOTES = {key: note for keys, note in NOTES.items() for key in keys.split()}

# 按本册具体课目核定的说明与进度。换版、跨课或增删材料后须复核，不能沿用原有结论。
LESSONS = {
    ('初中/艺术·美术/人教版/八年级下册.pdf', '第1课 蓝白雅韵'): {
        'links': ['indigo:0', 'indigo:1', 'indigo:2', 'indigo:3'],
        'entry': {'site': 'dyeYard'}, 'status': 'part',
        'note': '走近晾布架和刮浆案，试刻无网衬花版，看纸上留的连接怎样变成布上的断线。选读灰缬。'
    },
    ('初中/历史/统编版/七年级下册.pdf', '第1课 隋朝统一与灭亡'): {
        'links': ['canal:0', 'canal:1', 'canal:2'], 'entry': {'site': 'hanjia'}, 'status': 'part',
        'note': '沿运河图找到洛阳，对照含嘉仓剖面和窖址照片，看粮食怎样防潮。第 7、8 页分读饥荒与调粮。未覆盖全课。',
    },
    ('高中/艺术/人教版/必修1艺术与生活.pdf', '第2课 缤纷彩陶'): {
        'links': ['danceBasin:2', 'danceBasin:3', 'danceBasin:4', 'danceBasin:5', 'danceBasin:1', 'danceBasin:6'],
        'entry': {'site': 'bowl'},
        'status': 'done',
        'note': '侧看、俯看陶盆，找一找牵着手的舞者。点“画纹样”，把喜欢的形状接成一条衣带，试试疏密和方向。',
        'evidence': {
            'material': '第 8–13 页。人面鱼纹、船形网纹壶、二方连续、彩陶钵与舞蹈纹彩陶盆、器形与用途。卷中可转看舞蹈纹盆拟制。',
            'task': '从器形和纹饰找生活的线索，换角度看纹样如何沿盆壁展开。选做第 12 页服装设计方向，重组一个纹样作衣带试样。',
            'observe': '能说出纹样的位置与器形的关系，指明衣带借了哪些元素、怎样改变间隔与朝向，以及哪种排列更合心意。制陶、编舞可另行实践。',
            'source': 'art/缤纷彩陶.md',
        },
    },
    ('高中/美术/人教版/必修美术鉴赏.pdf', '第3课 象外之境—中国传统山水画'): {
        'links': ['fuchun:1', 'fuchun:4', 'fuchun:5', 'fuchun:6', 'fuchun:0', 'qianli:0', 'fuchun:7'],
        'entry': {'site': 'fu', 'compare': 'fuchun'},
        'status': 'done',
        'note': '从《富春山居图》里选两段，对着看山水的疏密。也可以把其中一段换成《千里江山图》，比较两位画家怎样画远山。',
        'evidence': {
            'material': '第 22–27 页。无用师卷与千里江山图的数字图版，黄公望题识与蔡京题跋。另在个人教材中对看三幅立轴。',
            'task': '在手卷里自选画段，沿江看视点和疏密怎样变。比较两卷所画的景物、笔墨设色与创作背景。',
            'observe': '能指给别人看哪几笔拉开了远近，结合画家的经历和取舍谈画中情意，分清画中所见和题跋所记。',
            'source': 'art/象外之境.md',
        },
    },
    ('初中/艺术·美术/人教版/八年级上册.pdf', '第1课 国色之美'): {
        'links': ['qianli:1', 'qianli:3', 'qianli:4', 'qianli:5'],
        'status': 'done',
        'note': '从《千里江山图》中选一段，看看每种颜色占多大面积，照着这个比例给空白纹样配色。再看看哪些颜色来自植物，哪些来自矿物。',
        'evidence': {
            'material': '第 2–3 页。局部山水提炼、天然色料图、群青提取步骤与纹样作业。卷中另备《千里江山图》图版和空白纹样。',
            'task': '辨认植物和矿物色料，从所选画段中取色，参考色块的面积和分布为纹样配色。植物汁液染纸留作线下实践。',
            'observe': '能对照画段和自己的纹样，指出哪种颜色用得多、哪种只作点缀，说明配色依据，分清图版取色与原作颜料鉴定。',
            'source': 'art/国色之美.md',
        },
    },
    ('小学/艺术·美术/人教版/三年级下册.pdf', '第2课 陶器上的纹样'): {
        'links': ['fishBasin:0', 'danceBasin:0', 'fishBasin:1', 'banpo:3', 'fishBasin:2'],
        'entry': {'site': 'fishPot'},
        'status': 'done',
        'note': '转看盆外的鱼纹与盆内的舞者。分开看线与色块，对照涡纹和枝叶形纹样，取欣赏笺画一画、写一写。',
        'evidence': {
            'material': '第 6–9 页。两只彩陶盆拟制、鹳鱼石斧图画法示意、中外陶器纹样与空白欣赏笺。',
            'task': '转盆辨认纹样的位置，把鱼形与几何形对照，比较具象与几何纹样，选择陶器制作欣赏评价表。',
            'observe': '能从轮廓、色块和重复排列说出纹样的特点，借图或文字把外形和自己的联想、感受分开表达。',
            'source': 'art/史前农耕.md',
        },
    },
    ('初中/历史/统编版/七年级上册.pdf', '第18课 东晋南朝政治和江南地区开发'): {
        'links': ['south:0', 'south:1', 'south:2', 'south:3', 'south:4', 'south:5'],
        'status': 'done',
        'note': '比较南迁与北伐，沿建康看东晋、南朝的治乱。对读《史记》和《宋书》，从农桑与商贸说明江南的变化。可对看桃源诗意。',
        'evidence': {
            'material': '第 102–106 页。东晋形势图、渡江方向示意、建康政权更替与史书节录，另见八下语文第 65 页。',
            'task': '对读两段史料，比较粮食与丝织，说明迁徙、生产技术和社会环境怎样影响开发。用建康的前后变化校验判断。',
            'observe': '能区分南迁与北伐，说明门阀政治和南朝更替，引用不同来源解释农业、手工业和商业的变化，指出诗境与史实的边界。',
            'source': 'art/江南开发.md',
        },
    },
    ('初中/历史/统编版/八年级下册.pdf', '第6课 社会主义建设的巨大成就和先锋模范'): {
        'links': ['riceField:2'], 'entry': {'site': 'riceValley'}, 'status': 'part',
        'note': '对读第 39 页人物扫描和正文，找出袁隆平提出设想、研究取得突破和获奖的年份。卷中早稻田依据语文课文中的 1961 年往事想象而成。',
    },
    ('初中/历史/统编版/八年级下册.pdf', '中国近现代史大事年表（下）'): {
        'links': ['riceField:3'], 'entry': {'site': 'riceValley'}, 'status': 'part',
        'note': '只看第 147 页的 1973 年一行。从发现一蔸早稻到选育成功，隔了多少年？',
    },
    ('高中/历史/统编版/选择性必修2经济与社会生活.pdf', '第10课 古代的村落、集镇和城市'): {
        'links': ['woodFrame:3', 'woodFrame:4', 'loessCourt:0'], 'entry': {'site': 'canyonYard'}, 'status': 'part',
        'note': '看木构抬梁结构，读《唐会要》中堂舍间数的规定。再看第 61 页山西临县李家山村的照片，沿山坡找窑洞。卷中窑院为拟景。',
    },
    ('小学/艺术·美术/人教版/三年级上册.pdf', '第3课 劳作之美'): {
        'links': ['loessCourt:1', 'loessCourt:2'], 'entry': {'site': 'terraceLook'}, 'status': 'part',
        'note': '对照第 37 页高凤莲的剪纸《乾坤湾》和第 40 页的图解。要看清窑门和碾盘，分别得站在哪里？未覆盖剪纸创作。',
    },
    ('初中/历史/统编版/七年级下册.pdf', '第11课 元朝的建立与统一'): {
        'links': ['post:0', 'yuanWater:1'], 'entry': {'site': 'carryGrain'}, 'status': 'part',
        'note': '看元代驿站与往来。再对照第 59 页元大都平面图，沿通惠河找积水潭，辨清它与太液池的位置。',
    },
    ('初中/历史/统编版/七年级上册.pdf', '第14课 丝绸之路的开通与经营西域'): {
        'links': ['silk:0', 'silk:4', 'silk:5', 'silk:1', 'silk:6', 'silk:7', 'silk:8', 'silk:9', 'silk:10'],
        'entry': {'site': 'desert', 'reading': 'silk'}, 'status': 'done',
        'note': '随驼队走一段河西。对照张骞出使与商路两张图找于阗，读《史记》里的“凿空”。关城和商旅为拟景。',
        'evidence': {
            'material': '第 78–83 页。唐代壁画、出使和商路图、《史记》、铜马与锦袜、海路图、西域都护府与课后活动。',
            'task': '对照两次出使和商路，结合实物与文字，解释出使如何改变了交往。区别商旅往来与设官治理。',
            'observe': '能指出两图上的于阗，讲清一项物产的来路，举出都护的一项职权，并把唐人的想象与汉代经历分开。',
            'source': 'art/河西丝路.md',
        },
    },
    ('初中/历史/统编版/七年级下册.pdf', '第12课 辽宋夏金元时期经济的繁荣'): {
        'links': ['songTrade:0', 'songTrade:1', 'songTrade:2', 'songTrade:3', 'qingming:3', 'haichao:1', 'songTrade:4',
                  'songTrade:5', 'songTrade:6', 'yuanWater:0', 'songTrade:7'],
        'entry': {'site': 'grainPort', 'reading': 'songTrade'}, 'status': 'done',
        'note': '从运粮的埠头回看江南的田与北宋的街市。东京那么繁华，为什么《宋史》又说“国家根本，仰给东南”？',
        'evidence': {
            'material': '第 64–70 页。《耕获图》、织物与瓷器、钱塘与东京、纸币、宋代经济分布图、《宋史》、元代运粮图和课后活动。',
            'task': '用画和词看一座城的繁华，结合不同年代的粮食、赋税和城市分布，解释经济重心南移。',
            'observe': '能分清一座城市和全国的证据，依据农业与手工业的变化解释南移，区分南宋完成和元代南粮北运。',
            'source': 'art/宋元市与田.md',
        },
    },
    ('高中/历史/统编版/选择性必修2经济与社会生活.pdf', '第12课 水陆交通的变迁'): {
        'links': ['jingzhang:0', 'jingzhang:1', 'jingzhang:2', 'yuanWater:2'], 'entry': {'site': 'grainPort'}, 'status': 'part',
        'note': '看京张铁路如何折返，了解邮驿变迁。对读第 70 页的隋、元运河，辨清“近 1800 千米”指哪条运河。',
    },
    ('初中/历史/统编版/七年级下册.pdf', '第3课 “开元盛世”与唐朝经济的繁荣'): {
        'links': ['noria:0', 'sancai:0'], 'entry': {'site': 'stripeCamel'}, 'status': 'part',
        'note': '第 14 页看筒车怎样灌田，第 15 页借载乐骆驼俑观察唐三彩。未覆盖整课经济史。',
    },
    ('小学/艺术·美术/人教版/一年级下册.pdf', '第4课 丝路的故事'): {
        'links': ['sancai:1'], 'entry': {'site': 'stripeCamel'}, 'status': 'part',
        'note': '看驼背上站着和坐着的人，未覆盖全课的造型活动。',
    },
    ('小学/艺术·美术/人教版/六年级上册.pdf', '第2课 偶然的发现'): {
        'links': ['sancai:2'], 'entry': {'site': 'lozengeCamel'}, 'status': 'part',
        'note': '第 9 页的中堡村出土陶俑。可看毯纹和人物位置，未覆盖何家村窖藏。',
    },
    ('高中/美术/人教版/必修美术鉴赏.pdf', '第6课 凝神造像—中国传统雕塑'): {
        'links': ['sancai:3'], 'entry': {'site': 'stripeCamel'}, 'status': 'part',
        'note': '第 49 页陶俑。单面习作可去掉釉色对看造型，未覆盖其他雕塑。',
    },
    ('初中/历史/统编版/七年级上册.pdf', '第2课 原始农业与史前社会'): {
        'links': ['banpo:0', 'banpo:1', 'banpo:4', 'banpo:5', 'banpo:6', 'banpo:7', 'jiahu:4'],
        'status': 'done',
        'note': '对照谷粒、农具和屋基，解释农耕与定居的关系。比较随葬品，推断贫富分化。图解为示意。',
        'evidence': {
            'material': '本册第 9–14 页。谷粒、房屋、骨器、彩陶、墓地和流域六组原创图解，另可试贾湖骨笛。',
            'task': '辨认谷种，剖看半坡与河姆渡房屋，结合农具说明生产和定居的关系。对照墓葬，分辨史料与推测。',
            'observe': '能指出不同地区的作物和房屋特点，以多项遗存解释农耕生活，依据随葬品差异推断贫富分化。',
            'source': 'art/史前农耕.md',
        },
    },
    ('初中/历史/统编版/七年级上册.pdf', '第15课 秦汉时期的科技与文化'): {
        'links': ['paperMill:2', 'paperMill:3'],
        'entry': {'site': 'paperYard'},
        'status': 'part',
        'note': '第 84 页的西汉纸地图是出土实物。第 85 页是汉朝造纸工艺想象图，卷中纸坊据此布置。',
    },
    ('初中/历史/统编版/七年级下册.pdf', '第21课 明清时期的科技与文化'): {
        'links': ['palace:7'],
        'entry': {'site': 'southGate'},
        'status': 'part',
        'note': '第 124 页的明清北京城平面图标出宫城和午门，可看午门在北京中轴线上的位置。',
    },
    ('初中/历史/统编版/八年级下册.pdf', '第13课 中国特色社会主义事业取得新成就'): {
        'links': ['harbourLights:2'],
        'status': 'part',
        'note': '对照香港回归交接仪式和当代维港拟景。',
    },
    ('高中/历史/统编版/选择性必修2经济与社会生活.pdf', '第4课 古代的生产工具与劳作'): {
        'links': [
            'labour:0', 'labour:1', 'labour:2', 'labour:3', 'labour:4', 'noria:1', 'noria:2',
            'labour:5', 'weave:0', 'coilPot:3', 'labour:6', 'labour:7', 'labour:8',
            'labour:9', 'weave:1', 'labour:10', 'labour:11', 'labour:12', 'labour:13',
        ],
        'status': 'done',
        'note': '从牛耕田埂打开史料册，看铁犁怎样破土，比较农户、庄园和作坊的劳作。手转原理图，看看同样借水力，筒车和水排各把什么送到了哪里。',
        'evidence': {
            'material': '第 19–24 页。铁犁铧、双镰铁范、纺织与制陶工具、作坊遗址、古籍节录和水排复原模型。另看第 5 页牛耕图、七上历史第 12 页骨渔叉。',
            'task': '用《管子》与出土物互证战国铁器的使用。比较汲水与鼓风，说明工具和赋税如何影响家庭劳作。举例区分农业和手工业中的四种劳作方式。',
            'observe': '能指出工具改变了哪道工序，说明谁在什么条件下劳作，区分文献所列的器名和实物可证的材质。能换用一件渔具说明其用途和依据。',
            'source': 'art/从工具到劳作.md',
        },
    },
    ('高中/历史/统编版/选择性必修3文化交流与传播.pdf', '第14课 文化传承的多种载体及其发展'): {
        'links': ['huoban:5', 'huoban:6'],
        'entry': {'site': 'press'},
        'status': 'part',
        'note': '第 83 页的北宋胶泥活字记载和辽代雕版印本《蒙求》书影。印案演示胶泥活字。',
    },
    ('小学/艺术·美术/人教版/二年级上册.pdf', '第1课 多样的窗'): {
        'links': ['garden:5'],
        'entry': {'site': 'gardenWest'},
        'status': 'part',
        'note': '看第 14 页的园林花窗，比较窗的外形和窗里能看见的景物。纸板做窗留到课堂动手试。',
    },
    ('小学/艺术·美术/人教版/二年级下册.pdf', '第1课 观察小能手'): {
        'links': ['qingming:6', 'qingming:7'],
        'status': 'part',
        'note': '第 38–39 页选自《清明上河图》。原画里能看清船工撑船的动作。这里只收观画部分。',
    },
    ('小学/艺术·美术/人教版/三年级下册.pdf', '第1课 皮影的生命力'): {
        'links': ['yingxi:0'],
        'entry': {'site': 'shadow'},
        'status': 'done',
        'note': '到幕前换纸人，拼关节、摆动作，对照动态线，换衣配景。可取原创纸样，在课堂上剪制。',
        'evidence': {
            'material': '本册第 28–31 页。原创影鹤、纸影人、几何轮廓、两种布景和可打印的十片纸样。',
            'task': '比较鹤与纸人的关节，拼接、摆姿势，观察动态线，按故事配景。取纸样或自画，剪制活动纸板人。',
            'observe': '能辨认连接点，用同一纸人表现两个不同的动作，说明身体倾斜和四肢弯曲怎样改变动势。',
            'source': 'art/纸影.md',
        },
    },
    ('小学/艺术·美术/人教版/四年级上册.pdf', '第3课 青铜蕴巧思'): {
        'links': ['fangsheng:4'],
        'status': 'part',
        'note': '对看编钟与方升，辨认青铜器上铭文的不同用途。',
        'works': ['fangsheng', 'bells'],
    },
    ('小学/艺术·美术/人教版/四年级上册.pdf', '第1课 群鱼戏清波'): {
        'links': ['stonePool:2', 'stonePool:3'],
        'entry': {'site': 'poolFish'},
        'status': 'part',
        'note': '看潭里的鱼停住、转身，对照《紫绶金章》和《鱼藻图》局部，想想怎样给鱼添个同伴。水墨练习留在纸上做。',
        'evidence': {
            'material': '第 16 页虚谷《紫绶金章》和第 18 页元代佚名《鱼藻图》局部、活动三。潭中游鱼据柳宗元文意另作。',
            'task': '比较画中鱼和游鱼的姿态，选一个瞬间，在纸上添一条鱼，让两条鱼像在追逐。',
            'observe': '能指着鱼身和尾巴说出动势，说明怎样安排两条鱼的朝向和距离。卷中未示范破墨法。',
            'source': 'art/小石潭记.md',
        },
    },
    ('小学/艺术·美术/人教版/五年级上册.pdf', '第1课 书籍印刷与设计'): {
        'links': ['huoban:3', 'huoban:4', 'huoban:7', 'huoban:8', 'huoban:9', 'huoban:10', 'huoban:11'],
        'entry': {'site': 'press', 'study': 'jacket'},
        'status': 'done',
        'note': '当代习作「印书衣」。选《江雪》或自拟书名，刻线套印，翻看封底。纸上制版与印刷留到课堂动手做。',
        'evidence': {
            'material': '本册第 30–33 页。雕版与活字印版、古今书籍、书衣展开图、版画步骤和学生作品。',
            'task': '比较古今书名的位置，选取书中的形象，刻线套印，安排书名，翻看面封和底封并修改。',
            'observe': '能指出版上刻线与纸上留白的关系，说明书名是否清楚、面封和底封怎样既有区别又有联系。',
            'source': 'books.md',
        },
    },
    ('初中/艺术·美术/人教版/八年级上册.pdf', '第2课 精心经营'): {
        'links': ['garden:2', 'garden:3'],
        'entry': {'site': 'gardenView'},
        'status': 'part',
        'note': '在第 17 页拙政园平面图上找小飞虹和香洲，按第 18 页任务四自选观赏路线。池园参照拙政园中部布局拟景，三扇窗依叶圣陶文意想象。',
    },
    ('初中/艺术·美术/人教版/九年级上册.pdf', '第2课 故宫六百年'): {
        'links': ['palace:4', 'palace:5'],
        'entry': {'site': 'goldWater'},
        'status': 'part',
        'note': '第 43 页画出内金水桥和太和门。第 45 页标出三大殿的位置，另有三种屋顶样式可供比较。',
    },
    ('高中/美术/人教版/必修美术鉴赏.pdf', '第7课 华夏意匠—中国传统建筑与园林艺术'): {
        'links': ['palace:6', 'woodFrame:1', 'woodFrame:2', 'garden:4'],
        'entry': {'site': 'harmony'},
        'status': 'part',
        'note': '第 54–55 页看木构架怎样连成一间。对照第 56 页的太和殿广场照片和清代北京中轴线平面图，看院落怎样沿轴线展开。读第 65 页《说园》摘录，到小园比较驻足看亭和移步看亭。',
    },
    ('高中/美术/人教版/选择性必修1绘画.pdf', '第3课 众人拾柴（集体创作）'): {
        'status': 'part',
        'note': '围绕港景协商分工，可取三联底稿。集体绘制在课上完成。',
        'links': ['harbourLights:5'],
    },
    ('高中/美术/人教版/选择性必修5工艺.pdf', '第15课 花灯工艺'): {
        'links': ['paperLamp:0', 'paperLamp:1', 'paperLamp:2', 'paperLamp:3'],
        'entry': {'site': 'lampStar'},
        'status': 'part',
        'note': '可翻折灯片、分看灯身和接缝、比较亮暗。剪裁和粘合仍需动手实作。',
    },
    ('高中/美术/人教版/选择性必修5工艺.pdf', '第16课 风筝工艺'): {
        'links': ['cunju:2', 'cunju:3', 'cunju:4', 'cunju:5'],
        'entry': {'site': 'kiteFace'},
        'status': 'part',
        'note': '第 66–69 页的硬翅沙燕。可看纸面取形、背面竹骨和提线，未覆盖扎制与放飞练习。',
    },
    ('高中/美术/人教版/选择性必修5工艺.pdf', '第5课 造纸工艺'): {
        'links': ['paperMill:4', 'paperMill:5', 'paperMill:6'],
        'entry': {'site': 'paperDip'},
        'status': 'part',
        'note': '第 21–23 页的花草纸练习用两块木框夹住滤网。卷中纸坊用竹帘示意汉代抄纸。',
    },
    ('高中/美术/人教版/选择性必修5工艺.pdf', '第8课 纺织工艺'): {
        'links': ['weave:7', 'weave:4', 'weave:5', 'weave:8', 'weave:2', 'weave:3', 'weave:6'],
        'entry': {'site': 'loom', 'study': 'weft'},
        'status': 'done',
        'note': '当代习作「织座垫」。为冬日飘窗配三种或更多颜色，换纬织出宽窄不同的彩条，收边看成品。课堂上再动手制框、织实物。',
        'evidence': {
            'material': '本册第 32–35 页。飘窗情境、北朝树纹锦、线材与木框、绕经、经线分层、引纬和打结收边。',
            'task': '分辨经线和纬线，为窗边座垫选择至少三种颜色，交替引纬、换色，收边后展平比较。',
            'observe': '能指出相邻两行经纬交错的变化，解释连续使用同色纬线的行数怎样影响色带宽窄，说出自己的配色理由。',
            'source': 'books.md',
        },
    },
}


def junior_history(path):
    """初中历史的单元标题无页码，以单元首课标定归属。"""
    if path.stem == '九年级上册':
        return {
            1: '第一单元 文明的产生和古代亚非文明', 5: '第二单元 古代欧洲文明',
            7: '第三单元 封建时代的欧洲', 10: '第四单元 中古时期的亚洲、非洲和美洲',
            13: '第五单元 走向近代', 16: '第六单元 资本主义制度的初步确立',
            19: '第七单元 第一次工业革命和马克思主义的诞生',
        }
    starts = {}
    for node in json.loads(path.with_suffix('.目录树.json').read_text()):
        title = node['title']
        if '单元' not in title:
            continue
        first = node['child_nodes'][0]
        if title.endswith('单元'):
            title += ' ' + first['title']
            first = first['child_nodes'][0]
        starts[int(re.match(r'第(\d+)', first['title'])[1])] = title
    return starts


def index(path, key):
    stage, subject, *_ = key.split('/')
    junior = subject == '历史' and stage == '初中'
    short = path.stem in ('选择性必修4设计', '选择性必修5工艺')
    if subject == '历史':
        elective = path.stem.startswith('选择性')
        start, stop = 3, 5 if elective else 6
        offset = 5 if elective or junior else 7
    else:
        start, stop = (4, 6) if short or stage != '高中' else (5, 7)
        offset = 5 if short else 7
    appendix = []
    with fitz.open(path) as book:
        raw = ''.join(p.get_text() for p in book.pages(start, stop))
        count = len(book)
        # 纲要上册目录只写“附录”，四张表的名称和起页取自表头。
        if path.stem == '必修中外历史纲要（上）':
            for page in book.pages(210, 221):
                text = re.sub(r'\s+', '', page.get_text())
                for title in re.findall(r'中国(?:古代朝代表|(?:古代|近代|现代)史大事年表)', text):
                    appendix.append((title, page.number + 1 - offset))
            assert len(appendix) == 4
    t = re.sub(r'[\s\x07\x08]|仅供个人学习使用，未经授权不得另做他用', '', raw)
    t = re.sub(r'·{2,}|…|/', '', t).translate(str.maketrans('０１２３４５６７８９', '0123456789'))
    if path.stem == '必修2艺术与文化（上册）':
        t = t.split('Contents')[-1]
    sections = [(int(p), u + ' ' + n) for u, n, p in re.findall(r'(第[一二三四五六七八九十]+单元)(.{0,50}?)' + NUMBER, t)]
    units = junior_history(path) if junior else {}
    rows = []

    def insert(title, page, unit=None):
        page = int(page)
        if unit is None:
            unit = max((s for s in sections if s[0] <= page), default=(0, '概述' if sections else '工艺'))[1]
        assert 1 <= page <= count - offset, (path, page)
        rows.append(dict(unit=unit.strip(), title=title, page=page, pdf=page + offset))

    lessons = re.findall(r'第(\d+)课(.{1,50}?)' + NUMBER, t)
    for number, name, page in lessons:
        unit = units[max(n for n in units if n <= int(number))] if junior else None
        insert(f'第{int(number)}课 ' + re.sub('^活动课', '活动课 ', name), page, unit)
    if junior:
        for title, page in re.findall(r'(（[一二三]）如何.*?)' + NUMBER, t):
            insert(title, page, '学史方法')
        for title, page in re.findall(r'附录(.{1,24}?大事年表（[上下]）)' + NUMBER, t):
            insert(title, page, '附录')
    elif subject == '历史':
        title, page = re.search(r'活动课(.{2,36}?)' + NUMBER, t).groups()
        insert('活动课 ' + title, page, '活动课')
    else:
        for title, page in re.findall(r'(雕塑概述|设计概述|导论|非物质文化遗产|综合练习诗书画印|温故知新)' + NUMBER, t):
            title = title.replace('综合练习诗书画印', '综合练习 诗书画印')
            insert(title, page, '概述' if title.endswith(('概述', '导论')) else '拓展')
    # 保留有独立查阅价值的图表、技法。评价表、书目、后记不计入课目。
    appendix.extend(re.findall(r'(中外历史大事年表|简明中外美术史对照年表|绘画材料与技法|绘画知识拓展|中外绘画年表概览|中外雕塑年表概览)' + NUMBER, t))
    for title, page in appendix:
        insert(title, page, '附录')
    if key in INTRO:
        p, name = INTRO[key]
        insert(name, p)
    rows.sort(key=lambda r: r['page'])
    assert lessons and len({r['page'] for r in rows}) == len(rows), key
    assert len(lessons) == len(re.findall(r'第\d+课', t)), key
    assert all('单元' in r['unit'] or r['unit'] in {'活动课','附录','拓展','学史方法','工艺','概述'} for r in rows), key
    return rows


def verify_titles(path, rows):
    """逐条核对目标页，忽略注音、课号及标点，防止教材换版后错页。"""
    with fitz.open(path) as book:
        for row in rows:
            title = re.sub(r'^第\d+课 |^单元导入 · |^活动课 |^综合练习 ', '', row['title'])
            title = re.sub(r'[^一-鿿]', '', title)
            text = book[row['pdf'] - 1].get_text()
            assert title and title in re.sub(r'[^一-鿿]', '', text), (path, row)


def build():
    books = {}
    for path in sorted(LIB.rglob('*.pdf')):
        key = path.relative_to(LIB).as_posix()
        if key.split('/')[1] in SUBJECTS:
            books[key] = index(path, key)
            verify_titles(path, books[key])
    assert len(books) == 40
    for work, entries in PAGES.items():
        for idx, entry in enumerate(entries):
            if entry['file'].split('/')[1] not in SUBJECTS:
                continue
            row = next(r for r in reversed(books[entry['file']]) if r['page'] <= entry['page'])
            assert row['pdf'] - row['page'] == entry['pdf'] - entry['page'], entry
            ref = f'{work}:{idx}'
            row.setdefault('links', []).append(ref)
    pending = dict(LESSONS)
    used_notes = set()
    for key, items in books.items():
        for row in items:
            lesson = pending.pop((key, row['title']), None)
            if lesson:
                links = row.pop('links', [])
                assert sorted(links) == sorted(lesson['links']), (key, row, links)
                row.update(lesson)
            elif 'links' in row:
                row['status'] = 'part'
                row['note'] = ''.join(dict.fromkeys(NOTES[ref] for ref in row['links']))
                used_notes.update(row['links'])
    assert not pending, pending.keys()
    assert used_notes == NOTES.keys(), NOTES.keys() - used_notes
    rows = [r for b in books.values() for r in b]
    refs = [ref for row in rows for ref in row.get('links', [])]
    assert len(refs) == len(set(refs))
    out = APP / 'data/textbooks' / 'arts.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(books, ensure_ascii=False, indent=2) + '\n')
    print(len(books), '册', len(rows), '项', sum('links' in r for r in rows), '项有关联', len(refs), '处材料')


if __name__ == '__main__':
    build()
