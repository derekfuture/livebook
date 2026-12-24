"""Per-paragraph data, 八上 Unit 1 Section B 1b（Vincent 的莫斯科日记）。课本两篇日记：17 July 四段、18 July 三段，共七段；日期不朗读、不能点。"""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
# 地方跟着日记走：旅馆门前 → 胜利博物馆的展厅 → 纪念与哀悼大厅 → 公园边的餐馆 → 旅馆房间 → 雨后旅馆门前 → 地铁站 → 红场 → 学校
# 三个颜色槽沿用引擎的名字：bal（蓝）= Vincent；folk（红）= 同学们、俄罗斯学生；chopin（金）= 这一刻的强调物（玻璃泪滴、冰淇淋、手风琴、建筑）
# 标记：方框 = 连词（so、because、but、as、that、so … that）；下划线 = 不定代词（everyone、someone）
# 单元语法：不定代词；一般过去时说经历
# note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份
_WC = None
for _p in ('tools/reading/lessons/u1moscow/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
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

# ── 第 1 段：旅馆门前的街。第一天；天气晴朗；everyone felt excited
n1, o1 = notes('p1', 22)
P['p1'] = dict(no=1, sent=[[0, 6], [7, 21]],
  chunks=[R(0, 1), R(2, 4), R(5, 6), R(7, 10), R(11, 14), R(15, 16), R(17, 19), R(20, 21)],
  refs={'bal': [[2], [5, 6]], 'folk': [[12]], 'chopin': [[8], [10]]},
  note=n1, noteOf=o1,
  marks=[[], [['under', [12]]]],
  actors={'bal': [o1[2], [2], 'we'], 'folk': [o1[12], [12], 'everyone'], 'chopin': [o1[8], [8], 'weather']},
  routes={'bal': {5: 'our first day visiting Moscow', 6: 'our first day visiting Moscow', 17: 'some famous places', 19: 'some famous places'},
          'chopin': {10: 'fine'}, 'folk': {12: 'everyone felt excited', 14: 'everyone felt excited'}})

# ── 第 2 段：胜利博物馆的展厅。建来纪念反法西斯的战斗；讲解员边走边讲
n2, o2 = notes('p2', 41)
P['p2'] = dict(no=2, sent=[[0, 8], [9, 25], [26, 40]],
  chunks=[R(0, 2), R(3, 4), R(5, 8), R(9, 11), R(12, 14), R(15, 18), R(19, 21), R(22, 25), R(26, 28), R(29, 31), R(32, 35), R(36, 37), R(38, 40)],
  refs={'bal': [[3], [27], [36]], 'folk': [[32, 33, 34]], 'chopin': [[6, 7, 8], [13, 14], [23, 24, 25]]},
  note=n2, noteOf=o2,
  anat={1: [
    {'id': 'pp', 'parts': [['The Russian people', 'ink']], 'kind': 'trunk', 'g': '俄罗斯人民', 'gl': '主语', 'ps': [9, 10, 11]},
    {'id': 'bt', 'parts': [['built', 'ink']], 'kind': 'trunk', 'g': '建造了', 'gl': '谓语', 'ps': [12]},
    {'id': 'mu', 'parts': [['this museum', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '这座博物馆', 'gl': '宾语', 'ps': [13, 14]},
    {'id': 'rm', 'parts': [['to remember their fight', 'ink']], 'kind': 'mod', 'head': 'bt', 'q': 'Why? 为什么建？', 'g': '为了纪念他们的战斗', 'gl': '目的状语（不定式）', 'ps': [15, 16, 17, 18]},
    {'id': 'ag', 'parts': [['against the Nazis', 'ink']], 'kind': 'mod', 'head': 'rm', 'q': 'Against whom? 和谁战斗？', 'g': '与纳粹的', 'gl': '定语（修饰 fight）', 'ps': [19, 20, 21]},
    {'id': 'du', 'parts': [['during World War II.', 'chopin']], 'kind': 'mod', 'head': 'rm', 'ref': 'chopin', 'q': 'When? 什么时候？', 'g': '在第二次世界大战期间', 'gl': '定语（修饰 fight）', 'ps': [22, 23, 24, 25]}]},
  marks=[[], [], [['box', [26]]]],
  actors={'bal': [o2[3], [3], 'we'], 'folk': [o2[34], [32, 33, 34], 'tour guide'], 'chopin': [o2[7], [6, 7, 8], 'Victory Museum']},
  routes={'chopin': {7: 'the Victory Museum', 8: 'the Victory Museum', 16: 'to remember', 18: 'to remember'},
          'bal': {28: 'walked through the halls', 31: 'walked through the halls'},
          'folk': {35: 'told us stories', 37: 'told us stories'}})

# ── 第 3 段：纪念与哀悼大厅。成千上万串玻璃“泪滴”；战争可怕，和平来之不易；不该忘记
n3, o3 = notes('p3', 32)
P['p3'] = dict(no=3, sent=[[0, 13], [14, 26], [27, 31]],
  chunks=[R(0, 2), R(3, 6), R(7, 11), R(12, 13), R(14, 16), R(17, 20), R(21, 26), R(27, 31)],
  refs={'bal': [[3], [16], [27]], 'chopin': [[6], [8, 9, 10, 11], [14]]},
  note=n3, noteOf=o3,
  anat={1: [
    {'id': 'it', 'parts': [['It', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '它（这件艺术作品）', 'gl': '主语', 'ps': [14]},
    {'id': 'rd', 'parts': [['reminds', 'ink']], 'kind': 'trunk', 'g': '提醒', 'gl': '谓语（一般现在时）', 'ps': [15]},
    {'id': 'us', 'parts': [['us', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我们', 'gl': '宾语', 'ps': [16]},
    {'id': 'w1', 'parts': [['that war is terrible', 'ink']], 'kind': 'mod', 'head': 'rd', 'q': 'Reminds us of what? 提醒我们什么？', 'g': '战争是可怕的', 'gl': '宾语从句（that 引导）', 'ps': [17, 18, 19, 20]},
    {'id': 'w2', 'parts': [['and peace does not come easily.', 'ink']], 'kind': 'next', 'g': '而且和平来之不易', 'gl': '宾语从句里并列的第二件事（and 连接）', 'ps': [21, 22, 23, 24, 25, 26]}]},
  marks=[[], [['box', [17]], ['box', [21]]], []],
  actors={'bal': [o3[3], [3], 'I'], 'chopin': [o3[11], [8, 9, 10, 11], 'glass “tears”']},
  routes={'chopin': {10: 'glass “tears”', 11: 'glass “tears”'}, 'bal': {22: 'peace does not come easily', 26: 'peace does not come easily', 29: 'should not forget', 30: 'should not forget'}})

# ── 第 4 段：公园边的餐馆（中午、晚饭），旅馆房间（夜里）
n4, o4 = notes('p4', 47)
P['p4'] = dict(no=4, sent=[[0, 10], [11, 23], [24, 35], [36, 46]],
  chunks=[R(0, 1), R(2, 4), R(5, 7), R(8, 10), R(11, 16), R(17, 19), R(20, 23), R(24, 26), R(27, 31), R(32, 35), R(36, 37), R(38, 41), R(42, 46)],
  refs={'bal': [[11], [18], [27], [33], [38]], 'folk': [[2]], 'chopin': [[14, 15], [23]]},
  note=n4, noteOf=o4,
  marks=[[], [['box', [17]]], [['box', [24]], ['box', [32]]], [['box', [36]]]],
  actors={'bal': [o4[11], [11], 'I'], 'folk': [o4[2], [2], 'we'], 'chopin': [o4[14], [14, 15], 'ice cream']},
  routes={'chopin': {7: 'a restaurant near the park', 10: 'a restaurant near the park', 14: 'the ice cream', 15: 'the ice cream'},
          'bal': {19: 'ate a lot of it', 23: 'ate a lot of it', 29: 'didn’t feel like eating', 31: 'didn’t feel like eating', 34: 'felt sick', 35: 'felt sick', 42: 'a good night’s sleep', 46: 'a good night’s sleep'}})

# ── 第 5 段（18 July）：夜里下雨；早上清新凉爽；好多了
n5, o5 = notes('p5', 18)
P['p5'] = dict(no=5, sent=[[0, 12], [13, 17]],
  chunks=[R(0, 3), R(4, 6), R(7, 12), R(13, 17)],
  refs={'bal': [[13]], 'chopin': [[8], [10], [12]]},
  note=n5, noteOf=o5,
  marks=[[['box', [4]]], []],
  actors={'bal': [o5[13], [13], 'I'], 'chopin': [o5[8], [8], 'air']},
  routes={'chopin': {1: 'It rained last night', 3: 'It rained last night', 10: 'fresh and cool', 12: 'fresh and cool'}, 'bal': {15: 'much better', 16: 'much better'}})

# ── 第 6 段：地铁站（像宫殿）→ 红场
n6, o6 = notes('p6', 37)
P['p6'] = dict(no=6, sent=[[0, 7], [8, 13], [14, 23], [24, 30], [31, 36]],
  chunks=[R(0, 1), R(2, 4), R(5, 7), R(8, 10), R(11, 13), R(14, 17), R(18, 20), R(21, 23), R(24, 25), R(26, 30), R(31, 32), R(33, 36)],
  refs={'bal': [[0], [15], [18], [26], [31]], 'chopin': [[3, 4], [10], [23], [29, 30], [35]]},
  note=n6, noteOf=o6,
  marks=[[], [], [], [], []],
  actors={'bal': [o6[15], [15], 'I'], 'chopin': [o6[3], [3, 4], 'Moscow Metro']},
  routes={'chopin': {3: 'the Moscow Metro', 4: 'the Moscow Metro', 12: 'really beautiful', 13: 'really beautiful', 29: 'Red Square', 30: 'Red Square', 34: 'fantastic buildings', 35: 'fantastic buildings'},
          'bal': {20: 'walking inside a palace', 23: 'walking inside a palace'}})

# ── 第 7 段：学校。遇见俄罗斯学生；做游戏、成了朋友；someone 拿出手风琴；everyone 围拢唱跳；so happy that …；such a good experience
n7, o7 = notes('p7', 53)
P['p7'] = dict(no=7, sent=[[0, 14], [15, 21], [22, 36], [37, 46], [47, 52]],
  chunks=[R(0, 2), R(3, 7), R(8, 14), R(15, 17), R(18, 21), R(22, 27), R(28, 32), R(33, 36), R(37, 40), R(41, 46), R(47, 52)],
  refs={'bal': [[3], [15], [37], [42]], 'folk': [[11, 12, 13, 14], [23], [30]], 'chopin': [[27], [17]]},
  note=n7, noteOf=o7,
  anat={2: [
    {'id': 'so', 'parts': [['someone', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '有个人（没说是谁）', 'gl': '主语（不定代词）', 'ps': [23]},
    {'id': 'tk', 'parts': [['took out', 'ink']], 'kind': 'trunk', 'g': '拿出', 'gl': '谓语', 'ps': [24, 25]},
    {'id': 'ac', 'parts': [['his accordion,', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '他的手风琴', 'gl': '宾语', 'ps': [26, 27]},
    {'id': 'lt', 'parts': [['Later,', 'ink']], 'kind': 'mod', 'head': 'tk', 'q': 'When? 什么时候？', 'g': '后来', 'gl': '时间状语', 'ps': [22]},
    {'id': 'ev', 'parts': [['and soon ', 'ink'], ['everyone', 'folk'], [' got together', 'ink']], 'kind': 'next', 'ref': 'folk', 'g': '很快大家都聚到了一起', 'gl': '并列分句（everyone 是不定代词，作主语）', 'ps': [28, 29, 30, 31, 32]},
    {'id': 'sd', 'parts': [['to sing and dance.', 'ink']], 'kind': 'mod', 'head': 'ev', 'q': 'What for? 聚在一起做什么？', 'g': '唱歌跳舞', 'gl': '目的状语（不定式）', 'ps': [33, 34, 35, 36]}]},
  marks=[[], [], [['under', [23]], ['under', [30]]], [['box', [39]], ['box', [41]]], [['box', [49]]]],
  actors={'bal': [o7[3], [3], 'we'], 'folk': [o7[14], [11, 12, 13, 14], 'Russian students'], 'chopin': [o7[27], [27], 'accordion']},
  routes={'folk': {11: 'a group of Russian students', 14: 'a group of Russian students', 30: 'everyone got together', 32: 'everyone got together'},
          'chopin': {16: 'played games', 17: 'played games', 26: 'his accordion', 27: 'his accordion', 44: 'didn’t notice the time', 46: 'didn’t notice the time'},
          'bal': {20: 'became friends', 21: 'became friends', 39: 'so happy', 40: 'so happy', 49: 'such a good experience', 52: 'such a good experience'}})
