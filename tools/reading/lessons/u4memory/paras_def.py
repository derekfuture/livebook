"""Per-paragraph data, 九上 Unit 4 Section B 1b（How to Boost Your Memory）。课本七段（核对过 PDF 第 44–45 页）：
第 1 段开头（先弄懂记忆怎样工作）；第 2 段两种记忆和真正的问题；第 3–6 段四条方法（First / Second / A third way / Last but not least），第 6 段下面三个圆点（Sleep well、Eat well、Exercise，第三个在第 45 页）；第 7 段收尾（还有更多方法，试试哪个最适合你）。
三个颜色槽沿用引擎的名字：folk（红）= 学习的人（you、your brain）；bal（蓝）= 短时记忆（桌角的便签板、电话号码便签）；chopin（金）= 长时记忆（书桌后面一整面书架）
标记：方框 = 串起文章组织的词（First、Second、A third way、Last but not least、However、So、After all、In addition、For example）；下划线 = 引出宾语从句的词（understand how、make sure what、review what、see which）
单元语法：宾语从句（what、which、how 引导，陈述语序）
note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份"""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
_WC = None
for _p in ('tools/reading/lessons/u4memory/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
    if os.path.exists(_p): _WC = json.load(open(_p)); break
_AB = {'noun': 'n.', 'verb': 'v.', 'aux': 'aux.', 'adj': 'adj.', 'adv': 'adv.', 'prep': 'prep.', 'pron': 'pron.', 'conj': 'conj.', 'det': 'det.', 'num': 'num.', 'part': 'part.', 'phr': 'phr.', 'interj': 'interj.'}
def notes(pk, n):
    if not _WC or pk not in _WC: return {f'{pk}w{i}': ['', '', 'n.', ''] for i in range(n)}, {i: f'{pk}w{i}' for i in range(n)}
    N, O = {}, {}
    for i in range(n):
        d = _WC[pk][str(i)]; k = f'{pk}w{d["grp"][0]}' if d.get('grp') else f'{pk}w{i}'
        txt = d.get('head') or d['w'].strip('“”"‘’.,;:!?')
        N[k] = [txt, d['ipa'].split('（')[0], _AB.get(d['pos'], 'n.'), d['mean']]; O[i] = k
    return N, O

# ── 第 1 段：书房，他坐在书桌前；书架（长时记忆）和桌角的便签板（短时记忆）都在；how memory works：便签板到书架那条路亮一下
n1, o1 = notes('p1', 18)
P['p1'] = dict(no=1, sent=[[0, 6], [7, 17]],
  chunks=[R(0, 2), R(3, 6), R(7, 9), R(10, 14), R(15, 17)],
  refs={'folk': [[1], [5]], 'bal': [], 'chopin': []},
  note=n1, noteOf=o1,
  marks=[[], [['under', [14, 15]]]],
  actors={'folk': [o1[1], [1], 'you']},
  routes={'folk': {4: 'improve your memory', 6: 'improve your memory'},
          'chopin': {15: 'how memory works', 17: 'how memory works'}})

# ── 第 2 段：两种记忆。便签板亮（短时）、书架亮（长时）；电话号码写在便签上，打完电话就淡掉；书架上很旧的、带童年颜色的卡片；
#    真正的问题：what you learn = 一张新卡片落到便签板上；enters your long-term memory = 它往书架那边飞，停在半路（问题还没回答）
n2, o2 = notes('p2', 91)
P['p2'] = dict(no=2, sent=[[0, 11], [12, 37], [38, 52], [53, 69], [70, 86], [87, 90]],
  chunks=[R(0, 6), R(7, 8), R(9, 11), R(12, 13), R(14, 17), R(18, 22), R(23, 26), R(27, 29), R(30, 37), R(38, 39), R(40, 44), R(45, 48), R(49, 52),
          R(53, 57), R(58, 62), R(63, 65), R(66, 69), R(70, 75), R(76, 80), R(81, 86), R(87, 90)],
  refs={'bal': [[7, 8], [12, 13]], 'chopin': [[10, 11], [38, 39], [68, 69]], 'folk': [[15], [60], [64]]},
  note=n2, noteOf=o2,
  anat={1: [
    {'id': 'st', 'parts': [['Short-term memory', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '短时记忆', 'gl': '主语', 'ps': [12, 13]},
    {'id': 'hp', 'parts': [['helps you remember things', 'ink']], 'kind': 'trunk', 'g': '帮你记住一些事情', 'gl': '谓语 + 宾语 + 宾语补足语（help sb do sth）', 'ps': R(14, 17)},
    {'id': 'th', 'parts': [['that you may only need for a short time,', 'ink']], 'kind': 'mod', 'head': 'hp', 'q': 'Which things? 哪些事情？', 'g': '你可能只在短时间里需要的', 'gl': '定语从句（that 引导，修饰 things）', 'ps': R(18, 26)},
    {'id': 'lk', 'parts': [['like phone numbers when you need to make a phone call.', 'ink']], 'kind': 'next', 'g': '比如打电话时要用的电话号码', 'gl': '举例（like + 名词；when 引导时间状语从句）', 'ps': R(27, 37)}],
    3: [
    {'id': 'sq', 'parts': [['So the real question is:', 'ink']], 'kind': 'trunk', 'g': '所以真正的问题是：', 'gl': '主语 + 系动词（冒号后面就是这个问题）', 'ps': R(53, 57)},
    {'id': 'hw', 'parts': [['How do you make sure', 'ink']], 'kind': 'trunk', 'g': '你怎样确保……', 'gl': '表语（一个问句：How + 助动词 do + 主语 + 谓语）', 'ps': R(58, 62)},
    {'id': 'oc', 'parts': [['what you learn', 'folk'], [' enters your ', 'ink'], ['long-term memory?', 'chopin']], 'kind': 'mod', 'head': 'hw', 'ref': 'chopin', 'q': 'Make sure what? 确保什么？', 'g': '你学到的东西进入你的长时记忆（what you learn 是从句的主语，enters 是从句的谓语）', 'gl': '宾语从句（陈述语序，作 make sure 的宾语）', 'ps': R(63, 69)}]},
  marks=[[], [], [], [['box', [53]], ['under', [61, 62, 63]]], [], []],
  actors={'bal': [o2[13], [12, 13], 'short-term memory'], 'chopin': [o2[39], [38, 39], 'long-term memory']},
  routes={'bal': {7: 'short-term memory', 8: 'short-term memory', 28: 'phone numbers', 29: 'phone numbers'},
          'chopin': {10: 'long-term memory', 11: 'long-term memory', 50: 'even a lifetime', 52: 'even a lifetime', 66: 'enters your long-term memory', 69: 'enters your long-term memory'},
          'folk': {63: 'what you learn', 65: 'what you learn'}})

# ── 第 3 段：First, pay attention。一整页密密的字落到桌上；细节一小片一小片掉下去；他只抄下几行要点，成一张小卡片；小卡片飞上书架；整页没处放，淡掉
n3, o3 = notes('p3', 36)
P['p3'] = dict(no=3, sent=[[0, 2], [3, 11], [12, 20], [21, 35]],
  chunks=[R(0, 2), R(3, 8), R(9, 11), R(12, 15), R(16, 20), R(21, 27), R(28, 29), R(30, 35)],
  refs={'folk': [[4]], 'chopin': [], 'bal': []},
  note=n3, noteOf=o3,
  marks=[[['box', [0]]], [['box', [3]]], [['box', [12]]], [['box', [21, 22]]]],
  actors={'folk': [o3[4], [4], 'you']},
  routes={'folk': {1: 'pay attention', 2: 'pay attention', 14: 'taking notes', 15: 'taking notes', 19: 'key points', 20: 'key points'},
          'chopin': {28: 'a summary', 29: 'a summary'},
          'bal': {31: 'every word in a passage', 35: 'every word in a passage'}})

# ── 第 4 段：Second, use it or lose it。他回头看一次，那张卡片亮一次、往书架里推深一点；没人碰的卡片褪色；
#    钟上 40 分钟走满，伸个懒腰看窗外；同学来了，和他讨论；他讲给同学听，同学点头，卡片又亮
n4, o4 = notes('p4', 52)
P['p4'] = dict(no=4, sent=[[0, 5], [6, 19], [20, 27], [28, 37], [38, 51]],
  chunks=[R(0, 2), R(3, 5), R(6, 9), R(10, 12), R(13, 15), R(16, 19), R(20, 23), R(24, 27), R(28, 32), R(33, 37), R(38, 42), R(43, 47), R(48, 51)],
  refs={'folk': [[8], [16], [21], [38]], 'chopin': [], 'bal': []},
  note=n4, noteOf=o4,
  anat={1: [
    {'id': 'm1', 'parts': [['The more you review', 'ink']], 'kind': 'trunk', 'g': '你复习得越多', 'gl': '从句部分（the + 比较级：越……）', 'ps': R(6, 9)},
    {'id': 'wl', 'parts': [['what you learn,', 'folk']], 'kind': 'mod', 'head': 'm1', 'ref': 'folk', 'q': 'Review what? 复习什么？', 'g': '你学到的东西', 'gl': '宾语从句（what 引导，作 review 的宾语）', 'ps': R(10, 12)},
    {'id': 'm2', 'parts': [['the more likely you will remember it.', 'ink']], 'kind': 'trunk', 'g': '你就越可能记住它', 'gl': '主句部分（the + 比较级：就越……）', 'ps': R(13, 19)}]},
  marks=[[['box', [0]]], [['under', [9, 10]]], [['box', [20]]], [], []],
  actors={'folk': [o4[8], [8], 'you']},
  routes={'folk': {9: 'review what you learn', 12: 'review what you learn', 29: 'studying for 40 minutes', 32: 'studying for 40 minutes', 35: 'take a break', 37: 'take a break', 50: 'teaching others', 51: 'teaching others'},
          'chopin': {1: 'use it or lose it', 5: 'use it or lose it', 15: 'the more likely', 18: 'the more likely'},
          'bal': {}})

# ── 第 5 段：A third way。卡片变成图：表格、图表、思维导图在墙上长出来；卡片连成一小段会动的画；戴上耳机听录下的内容，卡片跟着亮
n5, o5 = notes('p5', 57)
P['p5'] = dict(no=5, sent=[[0, 9], [10, 21], [22, 38], [39, 46], [47, 56]],
  chunks=[R(0, 3), R(4, 9), R(10, 11), R(12, 18), R(19, 21), R(22, 27), R(28, 29), R(30, 35), R(36, 38), R(39, 40), R(41, 46), R(47, 48), R(49, 52), R(53, 56)],
  refs={'folk': [[22]], 'chopin': [], 'bal': []},
  note=n5, noteOf=o5,
  marks=[[['box', [0, 1, 2]]], [], [], [['box', [39, 40]]], [['box', [47, 48]]]],
  actors={'folk': [o5[22], [22], 'you']},
  routes={'folk': {5: 'make use of your senses', 9: 'make use of your senses', 31: 'view it in your mind', 35: 'view it in your mind', 49: 'listening', 52: 'listening'},
          'chopin': {17: 'mind maps', 18: 'mind maps', 37: 'like a film', 38: 'like a film'},
          'bal': {}})

# ── 第 6 段：Last but not least。Sleep well：入夜他睡着，书架上的卡片自己排整齐；Eat well：天亮吃早饭，书架一层层亮起来；Exercise：在窗边原地跑，书架和他的人一起亮
n6, o6 = notes('p6', 75)
P['p6'] = dict(no=6, sent=[[0, 9], [10, 11], [12, 19], [20, 32], [33, 34], [35, 43], [44, 54], [55, 55], [56, 67], [68, 74]],
  chunks=[R(0, 3), R(4, 6), R(7, 9), R(10, 11), R(12, 14), R(15, 19), R(20, 24), R(25, 29), R(30, 32), R(33, 34), R(35, 38), R(39, 43), R(44, 47), R(48, 51), R(52, 54), R(55, 55), R(56, 60), R(61, 67), R(68, 71), R(72, 74)],
  refs={'folk': [[16], [36], [51]], 'chopin': [[31, 32], [64]], 'bal': []},
  note=n6, noteOf=o6,
  marks=[[['box', [0, 1, 2, 3]]], [], [], [], [], [], [], [], [], []],
  actors={'folk': [o6[16], [15, 16], 'your brain'], 'chopin': [o6[32], [31, 32], 'long-term memory']},
  routes={'folk': {8: 'staying healthy', 9: 'staying healthy', 10: 'Sleep well', 11: 'Sleep well', 33: 'Eat well', 34: 'Eat well', 55: 'Exercise'},
          'chopin': {17: 'organizes your memories', 19: 'organizes your memories', 39: 'like an engine needs fuel', 43: 'like an engine needs fuel', 61: 'boosts both your memory and your mind', 67: 'boosts both your memory and your mind'},
          'bal': {}})

# ── 第 7 段：还有更多方法。桌上的书、电脑亮起来；他一样样试；最适合他的那一个，卡片稳稳飞上书架；书架满满地亮着，他坐在书桌前
n7, o7 = notes('p7', 30)
P['p7'] = dict(no=7, sent=[[0, 10], [11, 22], [23, 29]],
  chunks=[R(0, 3), R(4, 10), R(11, 14), R(15, 18), R(19, 22), R(23, 29)],
  refs={'folk': [[21, 22], [23]], 'chopin': [[28, 29]], 'bal': []},
  note=n7, noteOf=o7,
  marks=[[], [['under', [16, 17]]], []],
  actors={'folk': [o7[23], [23], 'you']},
  routes={'folk': {11: 'try some different methods', 14: 'try some different methods', 17: 'which ones work best', 20: 'which ones work best'},
          'chopin': {8: 'in books or online', 10: 'in books or online', 26: 'improve your memory', 29: 'improve your memory'},
          'bal': {}})
