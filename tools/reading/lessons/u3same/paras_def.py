"""Per-paragraph data, 八上 Unit 3 Section B 1b（Same or Different? 论坛：朋友该相似还是不同）。
课本论坛三条帖子共五段：Tom 一段（提问）、Matt 两段（羽毛球、读书）、Diana 两段（Yuan Lei、Zhang Yong）。名字、时间不朗读、不能点。
地方跟着帖子走：镜子前 → 羽毛球馆 → 读书角 → 镜子前 → 热闹的迎新会 → 做功课的桌边
三个颜色槽沿用引擎的名字：bal（蓝）= 发帖的“我”（Tom、Matt、Diana）；folk（红）= 朋友（镜子里的朋友、Stephen、Yuan Lei、Zhang Yong）；chopin（金）= 这一刻比较的东西（镜子、记分牌、两摞书、错的那一步）
标记：方框 = 连词（but、or、because、so、when、and）；下划线 = 比较级（better than、harder、as … as、more … than、more outgoing、less … than）
单元语法：形容词、副词比较级（-er than、more … than、as … as、less … than）
note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份"""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
_WC = None
for _p in ('tools/reading/lessons/u3same/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
    if os.path.exists(_p): _WC = json.load(open(_p)); break
_AB = {'noun': 'n.', 'verb': 'v.', 'aux': 'aux.', 'adj': 'adj.', 'adv': 'adv.', 'prep': 'prep.', 'pron': 'pron.', 'conj': 'conj.', 'det': 'det.', 'num': 'num.', 'part': 'part.', 'phr': 'phr.', 'interj': 'interj.'}
def notes(pk, n):
    if not _WC: return {f'{pk}w{i}': ['', '', 'n.', ''] for i in range(n)}, {i: f'{pk}w{i}' for i in range(n)}
    N, O = {}, {}
    for i in range(n):
        d = _WC[pk][str(i)]; k = f'{pk}w{d["grp"][0]}' if d.get('grp') else f'{pk}w{i}'
        txt = d.get('head') or d['w'].strip('“”"‘’.,;:!?')
        N[k] = [txt, d['ipa'].split('（')[0], _AB.get(d['pos'], 'n.'), d['mean']]; O[i] = k
    return N, O

# ── 第 1 段（Tom）：镜子前。有人说朋友该相像，有人说该不同；你怎么想？
n1, o1 = notes('p1', 28)
P['p1'] = dict(no=1, sent=[[0, 17], [18, 21], [22, 27]],
  chunks=[R(0, 2), R(3, 7), R(8, 12), R(13, 17), R(18, 21), R(22, 24), R(25, 27)],
  refs={'bal': [], 'folk': [[4], [14], [23]], 'chopin': []},
  note=n1, noteOf=o1,
  marks=[[['box', [8]]], [], [['box', [26]]]],
  actors={'folk': [o1[4], [4], 'friends']},
  routes={'folk': {4: 'friends should be alike', 7: 'friends should be alike', 14: 'friends should be different', 17: 'friends should be different', 25: 'similar or different', 27: 'similar or different'},
          'bal': {18: 'What do you think?', 21: 'What do you think?'}, 'chopin': {}})

# ── 第 2 段（Matt）：镜子里是 Stephen；一起去羽毛球馆；他打得比我好，我更努力地练，越打越好
n2, o2 = notes('p2', 71)
P['p2'] = dict(no=2, sent=[[0, 8], [9, 16], [17, 23], [24, 35], [36, 41], [42, 54], [55, 70]],
  chunks=[R(0, 1), R(2, 4), R(5, 8), R(9, 12), R(13, 16), R(17, 19), R(20, 23), R(24, 28), R(29, 31), R(32, 35), R(36, 37), R(38, 41), R(42, 44), R(45, 48), R(49, 51), R(52, 54), R(55, 57), R(58, 60), R(61, 63), R(64, 66), R(67, 70)],
  refs={'bal': [[0], [47], [58], [62], [66]], 'folk': [[19], [42], [50]], 'chopin': [[8], [54]]},
  note=n2, noteOf=o2,
  anat={5: [
    {'id': 'he', 'parts': [['He', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '他（Stephen）', 'gl': '主语', 'ps': [42]},
    {'id': 'pl', 'parts': [['plays', 'ink']], 'kind': 'trunk', 'g': '打', 'gl': '谓语', 'ps': [43]},
    {'id': 'bd', 'parts': [['badminton', 'ink']], 'kind': 'trunk', 'g': '羽毛球', 'gl': '宾语', 'ps': [44]},
    {'id': 'bt', 'parts': [['better than ', 'ink'], ['I', 'bal'], [' do,', 'ink']], 'kind': 'mod', 'head': 'pl', 'ref': 'bal', 'q': 'How well? 打得怎么样？', 'g': '比我打得好', 'gl': '状语（副词比较级 better than …；do 代替 play badminton）', 'ps': [45, 46, 47, 48]},
    {'id': 'so', 'parts': [['so he always wins our ', 'ink'], ['matches.', 'chopin']], 'kind': 'next', 'ref': 'chopin', 'g': '所以我们的比赛总是他赢', 'gl': '并列分句（so 引出结果）', 'ps': R(49, 54)}]},
  marks=[[], [], [], [['box', [29]]], [], [['under', [45, 46]], ['box', [49]]], [['under', [60]], ['box', [61]], ['box', [64]], ['under', [68]]]],
  actors={'bal': [o2[0], [0], 'I'], 'folk': [o2[19], [19], 'Stephen'], 'chopin': [o2[8], [8], 'a mirror']},
  routes={'chopin': {6: 'like a mirror', 8: 'like a mirror', 52: 'always wins', 54: 'always wins'},
          'folk': {19: 'Stephen', 45: 'better than I do', 48: 'better than I do'},
          'bal': {26: 'hang out together', 28: 'hang out together', 59: 'try harder', 60: 'try harder', 67: 'getting better', 68: 'getting better'}})

# ── 第 3 段（Matt）：读书角。一样认真；他读的历史书没我多，小说读得多；互相换书
n3, o3 = notes('p3', 46)
P['p3'] = dict(no=3, sent=[[0, 7], [8, 13], [14, 22], [23, 37], [38, 45]],
  chunks=[R(0, 4), R(5, 7), R(8, 13), R(14, 18), R(19, 22), R(23, 27), R(28, 30), R(31, 37), R(38, 42), R(43, 45)],
  refs={'bal': [[2], [13], [23]], 'folk': [[0], [8], [29], [32]], 'chopin': [[25, 26, 27], [37]]},
  note=n3, noteOf=o3,
  anat={3: [
    {'id': 'i', 'parts': [['I', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我（Matt）', 'gl': '主语', 'ps': [23]},
    {'id': 'rd', 'parts': [['read', 'ink']], 'kind': 'trunk', 'g': '读', 'gl': '谓语', 'ps': [24]},
    {'id': 'mh', 'parts': [['more history books', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '更多的历史书', 'gl': '宾语（more + 名词：更多的……）', 'ps': [25, 26, 27]},
    {'id': 'th', 'parts': [['than ', 'ink'], ['he', 'folk'], [' does,', 'ink']], 'kind': 'mod', 'head': 'mh', 'ref': 'folk', 'q': 'More than whom? 比谁多？', 'g': '比他（读的历史书）多', 'gl': '状语（比较状语从句；does 代替 reads history books）', 'ps': [28, 29, 30]},
    {'id': 'nv', 'parts': [['and ', 'ink'], ['he', 'folk'], [' reads a lot of novels.', 'ink']], 'kind': 'next', 'ref': 'folk', 'g': '而他读很多小说', 'gl': '并列分句（and 连接两个分句）', 'ps': R(31, 37)}]},
  marks=[[], [['under', [10, 11, 12]]], [['box', [14]]], [['under', [25]], ['under', [28]], ['box', [31]]], []],
  actors={'bal': [o3[2], [2], 'I'], 'folk': [o3[0], [0], 'Stephen'], 'chopin': [o3[27], [25, 26, 27], 'more history books']},
  routes={'folk': {10: 'as serious as me', 13: 'as serious as me', 33: 'a lot of novels', 37: 'a lot of novels'},
          'chopin': {25: 'more history books', 27: 'more history books'},
          'bal': {19: 'enjoy reading together', 22: 'enjoy reading together', 40: 'share … with each other', 45: 'share … with each other'}})

# ── 第 4 段（Diana）：从镜子前转开；不一样的朋友；Yuan Lei 拉着她一步步走进人群
n4, o4 = notes('p4', 65)
P['p4'] = dict(no=4, sent=[[0, 2], [3, 11], [12, 24], [25, 39], [40, 47], [48, 55], [56, 64]],
  chunks=[R(0, 2), R(3, 4), R(5, 8), R(9, 11), R(12, 15), R(16, 19), R(20, 24), R(25, 26), R(27, 31), R(32, 37), R(38, 39), R(40, 43), R(44, 47), R(48, 50), R(51, 55), R(56, 58), R(59, 61), R(62, 64)],
  refs={'bal': [[0], [4], [10], [27], [51], [57]], 'folk': [[5], [36, 37], [40], [50]], 'chopin': [[60, 61]]},
  note=n4, noteOf=o4,
  marks=[[], [], [['box', [20]]], [['box', [32]]], [], [['under', [54, 55]]], []],
  actors={'bal': [o4[0], [0], 'I'], 'folk': [o4[36], [36, 37], 'Yuan Lei'], 'chopin': [o4[61], [60, 61], 'new people']},
  routes={'bal': {1: 'I don’t agree', 2: 'I don’t agree', 29: 'kind of shy', 31: 'kind of shy', 54: 'more outgoing', 55: 'more outgoing'},
          'folk': {5: 'friends who are different', 8: 'friends who are different', 39: 'outgoing', 44: 'a great sense of humour', 46: 'a great sense of humour'},
          'chopin': {59: 'meeting new people', 61: 'meeting new people'}})

# ── 第 5 段（Diana）：做功课的桌边。Zhang Yong 直接指出她的错；她没那么直率，但很高兴有个诚实的朋友
n5, o5 = notes('p5', 39)
P['p5'] = dict(no=5, sent=[[0, 5], [6, 22], [23, 38]],
  chunks=[R(0, 3), R(4, 5), R(6, 9), R(10, 13), R(14, 17), R(18, 22), R(23, 26), R(27, 29), R(30, 33), R(34, 38)],
  refs={'bal': [[0], [18], [23], [31]], 'folk': [[4, 5], [6], [16], [28], [37, 38]], 'chopin': [[21, 22]]},
  note=n5, noteOf=o5,
  anat={2: [
    {'id': 'i', 'parts': [['I', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我（Diana）', 'gl': '主语', 'ps': [23]},
    {'id': 'am', 'parts': [['am', 'ink']], 'kind': 'trunk', 'g': '是', 'gl': '系动词', 'ps': [24]},
    {'id': 'ls', 'parts': [['less straightforward', 'ink']], 'kind': 'trunk', 'g': '没那么直率', 'gl': '表语（less + 形容词：没那么……）', 'ps': [25, 26]},
    {'id': 'th', 'parts': [['than ', 'ink'], ['he', 'folk'], [' is,', 'ink']], 'kind': 'mod', 'head': 'ls', 'ref': 'folk', 'q': 'Less than whom? 和谁比？', 'g': '比起他来', 'gl': '状语（比较状语从句；is 后面省略了 straightforward）', 'ps': [27, 28, 29]},
    {'id': 'bt', 'parts': [['but ', 'ink'], ['I', 'bal'], [' am glad', 'ink']], 'kind': 'next', 'ref': 'bal', 'g': '但是我很高兴', 'gl': '并列分句（but 表转折）', 'ps': [30, 31, 32, 33]},
    {'id': 'th2', 'parts': [['to have an honest ', 'ink'], ['friend.', 'folk']], 'kind': 'mod', 'head': 'bt', 'ref': 'folk', 'q': 'Glad about what? 为什么高兴？', 'g': '有一个诚实的朋友', 'gl': '原因状语（不定式，说明为什么高兴）', 'ps': R(34, 38)}]},
  marks=[[], [['box', [15]]], [['under', [25, 26, 27]], ['box', [30]]]],
  actors={'bal': [o5[0], [0], 'I'], 'folk': [o5[4], [4, 5], 'Zhang Yong'], 'chopin': [o5[22], [21, 22], 'a mistake']},
  routes={'folk': {9: 'not afraid to give his opinion', 13: 'not afraid to give his opinion', 37: 'an honest friend', 38: 'an honest friend'},
          'chopin': {20: 'making a mistake', 22: 'making a mistake'},
          'bal': {25: 'less straightforward than he is', 29: 'less straightforward than he is', 33: 'glad'}})
