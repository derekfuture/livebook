"""Per-paragraph data, 八下 Unit 8 Section B 1b（蓝天救援队志愿者的演讲）。课本五段（1c 也是五条段意）。"""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
# 五段：讲台 → 2008 年夜里的山路（钩子）→ 回到讲台，做过的事一件件在四周长出来、留着不收（现在完成时）→ 学到的 → 艰难、号召
# 三个颜色槽沿用引擎的名字：bal（蓝）= 演讲人（蓝天救援队的蓝）；folk（红）= 被帮的人、台下的听众；chopin（金）= 这一刻的强调物（手电的光、救援队、四周的小场景）
# 标记：方框 = 连词（when、so、because、but、so … that）；下划线 = 现在完成时（have / has + 过去分词）和 since、ever since
# 单元语法：现在完成时，since 加时间点、for 加一段时间
# note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份
_WC = None
for _p in ('tools/reading/lessons/u8rescue/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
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

# ── 第 1 段：讲台。问候、致谢；Let me begin with my own story
n1, o1 = notes('p1', 24)
P['p1'] = dict(no=1, sent=[[0, 16], [17, 23]],
  chunks=[R(0, 2), R(3, 7), R(8, 11), R(12, 16), R(17, 19), R(20, 23)],
  refs={'bal': [[7], [18], [21, 22, 23]], 'folk': [[0], [2], [4], [11]], 'chopin': [[13, 14, 15]]},
  note=n1, noteOf=o1,
  marks=[[], []],
  actors={'bal': [o1[7], [7], 'speaker'], 'folk': [o1[0], [0], 'audience'], 'chopin': [o1[13], [13, 14, 15], 'Blue Sky Rescue']},
  routes={'folk': {0: 'Ladies and gentlemen', 2: 'Ladies and gentlemen'},
          'chopin': {13: 'Blue Sky Rescue', 15: 'Blue Sky Rescue'},
          'bal': {20: 'my own story', 23: 'my own story'}})

# ── 第 2 段：2008 年夜里的山路。朋友摔倒、头受伤；打急救电话；天黑看不见在哪；狗叫和救援队的人声；差点哭出来；找到了
n2, o2 = notes('p2', 75)
P['p2'] = dict(no=2, sent=[[0, 22], [23, 34], [35, 46], [47, 62], [63, 66], [67, 74]],
  chunks=[R(0, 2), R(3, 5), R(6, 8), R(9, 11), R(12, 16), R(17, 22), R(23, 28), R(29, 34), R(35, 38), R(39, 43), R(44, 46), R(47, 49), R(50, 53), R(54, 62), R(63, 66), R(67, 70), R(71, 74)],
  refs={'bal': [[3], [63]], 'folk': [[11], [13, 14, 15]], 'chopin': [[52], [56], [59, 60, 61, 62], [72]]},
  note=n2, noteOf=o2,
  anat={0: [
    {'id': 'i', 'parts': [['I', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我', 'gl': '主语', 'ps': [3]},
    {'id': 'hk', 'parts': [['was hiking', 'ink']], 'kind': 'trunk', 'g': '正在徒步', 'gl': '谓语（过去进行时）', 'ps': [4, 5]},
    {'id': 'bk', 'parts': [['Back in 2008,', 'ink']], 'kind': 'mod', 'head': 'hk', 'q': 'When? 什么时候？', 'g': '回到 2008 年', 'gl': '时间状语', 'ps': [0, 1, 2]},
    {'id': 'mt', 'parts': [['in the mountains', 'ink']], 'kind': 'mod', 'head': 'hk', 'q': 'Where? 在哪儿？', 'g': '在山里', 'gl': '地点状语', 'ps': [6, 7, 8]},
    {'id': 'fr', 'parts': [['with some friends', 'folk']], 'kind': 'mod', 'head': 'hk', 'ref': 'folk', 'q': 'With whom? 和谁？', 'g': '和几个朋友一起', 'gl': '状语', 'ps': [9, 10, 11]},
    {'id': 'wh', 'parts': [['when ', 'ink'], ['one of them', 'folk'], [' fell and got a bad head injury.', 'ink']], 'kind': 'next', 'ref': 'folk', 'q': 'Then what happened? 这时突然发生了什么？', 'g': '这时其中一个人摔倒了，头伤得很重', 'gl': '时间状语从句（when：正走着，突然……）', 'ps': R(12, 22)}]},
  marks=[[['box', [12]]], [['box', [29]]], [], [], [], [['box', [71]]]],
  actors={'bal': [o2[3], [3], 'I'], 'folk': [o2[11], [11], 'friends'], 'chopin': [o2[62], [59, 60, 61, 62], 'Blue Sky Rescue team']},
  routes={'folk': {16: 'fell', 20: 'a bad head injury', 21: 'a bad head injury', 22: 'a bad head injury'},
          'bal': {31: 'called an emergency number', 33: 'called an emergency number', 34: 'called an emergency number', 65: 'nearly started crying', 66: 'nearly started crying'},
          'chopin': {52: 'dogs barking', 53: 'dogs barking', 73: 'found us', 74: 'found us'}})

# ── 第 3 段：回到讲台。从那以后；2009 年报名，一直是志愿者；做过的事一件件在讲台四周长出来，留着不收
n3, o3 = notes('p3', 96)
P['p3'] = dict(no=3, sent=[[0, 4], [5, 12], [13, 28], [29, 49], [50, 55], [56, 83], [84, 95]],
  chunks=[R(0, 4), R(5, 6), R(7, 12), R(13, 19), R(20, 21), R(22, 26), R(27, 28), R(29, 35), R(36, 40), R(41, 44), R(45, 49), R(50, 53), R(54, 55), R(56, 59), R(60, 64), R(65, 67), R(68, 73), R(74, 79), R(80, 83), R(84, 85), R(86, 90), R(91, 95)],
  refs={'bal': [[0], [7], [13], [23], [26]], 'folk': [[11], [38], [40], [53], [63, 64]], 'chopin': [[17, 18, 19], [32], [71], [76], [95]]},
  note=n3, noteOf=o3,
  anat={2: [
    {'id': 'i', 'parts': [['I', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我', 'gl': '主语', 'ps': [13]},
    {'id': 'su', 'parts': [['signed up', 'ink']], 'kind': 'trunk', 'g': '报了名', 'gl': '谓语（一般过去时）', 'ps': [14, 15]},
    {'id': 'bsr', 'parts': [['with ', 'ink'], ['Blue Sky Rescue', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '加入蓝天救援队', 'gl': '状语', 'ps': [16, 17, 18, 19]},
    {'id': 'yr', 'parts': [['in 2009,', 'ink']], 'kind': 'mod', 'head': 'su', 'q': 'When? 什么时候报的名？', 'g': '在 2009 年', 'gl': '时间状语（过去的时间点）', 'ps': [20, 21]},
    {'id': 'nx', 'parts': [['and ', 'ink'], ['I', 'bal'], ['’ve been a volunteer', 'ink']], 'kind': 'next', 'ref': 'bal', 'g': '而且我一直是志愿者', 'gl': '并列分句（现在完成时）', 'ps': [22, 23, 24, 25, 26]},
    {'id': 'es', 'parts': [['ever since.', 'ink']], 'kind': 'mod', 'head': 'nx', 'q': 'Since when? 从什么时候起？', 'g': '从那以后一直（到现在）', 'gl': '时间状语（一直到现在）', 'ps': [27, 28]}]},
  marks=[[['under', [0, 1, 2]]], [['under', [5, 6]], ['under', [7, 8]]], [['under', [23, 24]], ['under', [27, 28]]], [['under', [29, 30]]], [['under', [50, 51, 52]]], [['under', [56, 57]], ['under', [61]]], []],
  actors={'bal': [o3[13], [13], 'I'], 'folk': [o3[53], [53], 'people'], 'chopin': [o3[17], [17, 18, 19], 'Blue Sky Rescue']},
  routes={'bal': {14: 'signed up with Blue Sky Rescue', 15: 'signed up with Blue Sky Rescue', 27: 'ever since', 28: 'ever since'},
          'chopin': {32: 'schools', 52: 'rescued people', 58: 'medical aid', 59: 'medical aid', 61: 'searched for missing people', 64: 'searched for missing people', 92: 'as far away as Türkiye', 95: 'as far away as Türkiye'}})

# ── 第 4 段：学到的。实用的救命本领；团队合作是救援成功的关键；每一个生命的价值
n4, o4 = notes('p4', 42)
P['p4'] = dict(no=4, sent=[[0, 10], [11, 27], [28, 41]],
  chunks=[R(0, 3), R(4, 6), R(7, 10), R(11, 16), R(17, 20), R(21, 27), R(28, 30), R(31, 33), R(34, 36), R(37, 41)],
  refs={'bal': [[3], [6], [15], [33], [36]], 'folk': [[40, 41]], 'chopin': [[10], [20], [27]]},
  note=n4, noteOf=o4,
  anat={1: [
    {'id': 'it', 'parts': [['It', 'ink']], 'kind': 'trunk', 'g': '它（做志愿者这件事）', 'gl': '主语', 'ps': [11]},
    {'id': 'hp', 'parts': [['has also helped', 'ink']], 'kind': 'trunk', 'g': '也帮助了', 'gl': '谓语（现在完成时）', 'ps': [12, 13, 14]},
    {'id': 'me', 'parts': [['me', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我', 'gl': '宾语', 'ps': [15]},
    {'id': 'un', 'parts': [['understand ', 'ink'], ['the power of teamwork', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '明白团队合作的力量', 'gl': '宾语补足语', 'ps': R(16, 20)},
    {'id': 'bc', 'parts': [['because it’s the key to successful rescues.', 'ink']], 'kind': 'mod', 'head': 'un', 'q': 'Why? 为什么？', 'g': '因为它是救援成功的关键', 'gl': '原因状语从句（it 指 teamwork）', 'ps': R(21, 27)}]},
  marks=[[['under', [4, 5]]], [['under', [12, 13, 14]], ['box', [21]]], [['under', [34, 35]]]],
  actors={'bal': [o4[3], [3], 'volunteer'], 'folk': [o4[41], [41], 'life'], 'chopin': [o4[20], [20], 'teamwork']},
  routes={'bal': {8: 'practical life-saving skills', 9: 'practical life-saving skills', 10: 'practical life-saving skills'},
          'chopin': {18: 'the power of teamwork', 20: 'the power of teamwork', 24: 'the key to successful rescues', 27: 'the key to successful rescues'},
          'folk': {38: 'the value of every life', 41: 'the value of every life'}})

# ── 第 5 段：艰难和动力；号召。没有报酬、常常顾不上吃睡；尽量多救人；冲进危险；他们心里的英雄；Will you join us?
n5, o5 = notes('p5', 98)
P['p5'] = dict(no=5, sent=[[0, 3], [4, 9], [10, 16], [17, 31], [32, 49], [50, 63], [64, 71], [72, 84], [85, 91], [92, 97]],
  chunks=[R(0, 3), R(4, 5), R(6, 9), R(10, 13), R(14, 16), R(17, 20), R(21, 23), R(24, 28), R(29, 31), R(32, 36), R(37, 41), R(42, 45), R(46, 49), R(50, 54), R(55, 58), R(59, 63), R(64, 66), R(67, 71), R(72, 77), R(78, 84), R(85, 88), R(89, 91), R(92, 92), R(93, 97)],
  refs={'bal': [[32], [36], [38]], 'folk': [[28], [52], [57, 58], [86]], 'chopin': [[44, 45, 46, 47, 48, 49], [63], [88]]},
  note=n5, noteOf=o5,
  marks=[[], [['box', [6]]], [], [['box', [17]], ['under', [21, 22, 23]]], [['box', [37]]], [['under', [53, 54]]], [], [['box', [78]]], [], []],
  actors={'bal': [o5[32], [32], 'I'], 'folk': [o5[28], [28], 'people'], 'chopin': [o5[63], [63], 'heroes']},
  routes={'chopin': {13: 'without food or sleep', 16: 'without food or sleep', 39: 'rush into danger', 41: 'rush into danger', 63: 'heroes'},
          'bal': {35: 'an ordinary person', 36: 'an ordinary person', 87: 'Will you join us?', 88: 'Will you join us?'},
          'folk': {92: 'Together', 95: 'make a difference', 97: 'make a difference'}})
