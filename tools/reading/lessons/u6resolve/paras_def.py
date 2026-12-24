"""Per-paragraph data, 八上 Unit 6 Section B 1b（Making Resolutions）。说明文四段：什么是决心（1）、决心关于什么（2）、为什么很少坚持下来（3）、怎样让决心做成（4）。1b 的 A–D 四句放回原位一起读（D 第 1 段末；A、B 第 2 段；C 第 4 段）。
三个颜色槽沿用引擎的名字：folk（红）= 学生（people、you、student——做决心的人）；chopin（金）= 决心（本子上写下的、软木板上的卡片、resolutions）；bal（蓝）= 家人和朋友（第 4 段）
标记：方框 = 串起文章的词（After all、For example、And、Although、But、Sometimes、Always、Also、So）；下划线 = be going to（单元语法）
单元语法：be going to 说将来的打算
note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份"""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
_WC = None
for _p in ('tools/reading/lessons/u6resolve/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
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

# ── 第 1 段：跨年夜，台灯下写本子；对自己拉钩，本子上落下第一个勾；挂历 12 翻成 1，窗外烟花
n1, o1 = notes('p1', 48)
P['p1'] = dict(no=1, sent=[[0, 6], [7, 16], [17, 23], [24, 32], [33, 47]],
  chunks=[R(0, 2), R(3, 6), R(7, 9), R(10, 11), R(12, 16), R(17, 19), R(20, 23), R(24, 27), R(28, 32), R(33, 34), R(35, 39), R(40, 44), R(45, 47)],
  refs={'folk': [[13], [16], [17], [22]], 'chopin': [[5], [8], [19], [32], [47]], 'bal': []},
  note=n1, noteOf=o1,
  anat={1: [
    {'id': 'rs', 'parts': [['A ', 'ink'], ['resolution', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '决心', 'gl': '主语', 'ps': [7, 8]},
    {'id': 'is', 'parts': [['is', 'ink']], 'kind': 'trunk', 'g': '是', 'gl': '系动词', 'ps': [9]},
    {'id': 'pr', 'parts': [['a promise', 'ink']], 'kind': 'trunk', 'g': '一个承诺', 'gl': '表语', 'ps': [10, 11]},
    {'id': 'th', 'parts': [['that ', 'ink'], ['you', 'folk'], [' make to yourself.', 'ink']], 'kind': 'mod', 'head': 'pr', 'ref': 'folk', 'q': 'What kind of promise? 什么样的承诺？', 'g': '你对自己做出的', 'gl': '定语从句（that 引导，修饰 promise）', 'ps': R(12, 16)}]},
  marks=[[], [], [], [], [['box', [33, 34]]]],
  actors={'folk': [o1[17], [17], 'people'], 'chopin': [o1[8], [8], 'a resolution']},
  routes={'folk': {14: 'make to yourself', 16: 'make to yourself', 21: 'improve their life', 23: 'improve their life'},
          'chopin': {30: 'New Year’s resolution', 32: 'New Year’s resolution', 35: 'the start of the year', 39: 'the start of the year'},
          'bal': {}})

# ── 第 2 段：一月。决心一样样先成卡片上板（打算），再落进房间（真做了）：跑鞋、水果；画架、相机；站直、书摞整齐；学习计划表
n2, o2 = notes('p2', 73)
P['p2'] = dict(no=2, sent=[[0, 4], [5, 9], [10, 22], [23, 31], [32, 46], [47, 60], [61, 72]],
  chunks=[R(0, 4), R(5, 9), R(10, 11), R(12, 15), R(16, 18), R(19, 22), R(23, 24), R(25, 31), R(32, 34), R(35, 38), R(39, 42), R(43, 46), R(47, 49), R(50, 54), R(55, 60), R(61, 62), R(63, 66), R(67, 72)],
  refs={'folk': [[13], [32], [35], [64]], 'chopin': [[0], [24], [49]], 'bal': []},
  note=n2, noteOf=o2,
  marks=[[], [], [['box', [10, 11]]], [], [['under', [36, 37, 38]]], [['box', [47]]], [['box', [61, 62]]]],
  actors={'folk': [o2[64], [63, 64], 'a student'], 'chopin': [o2[0], [0], 'resolutions']},
  routes={'folk': {17: 'exercise more', 18: 'exercise more', 20: 'eat more healthily', 22: 'eat more healthily', 39: 'take up a hobby', 42: 'take up a hobby', 57: 'more confident or organized', 60: 'more confident or organized'},
          'chopin': {69: 'a new study plan', 72: 'a new study plan'},
          'bal': {}})

# ── 第 3 段：挂历哗哗翻过几个月：东西没人碰，落灰、被盖住、滑到桌下；一摞书高得离谱；卡片一张张淡下去
n3, o3 = notes('p3', 39)
P['p3'] = dict(no=3, sent=[[0, 15], [16, 22], [23, 31], [32, 38]],
  chunks=[R(0, 3), R(4, 6), R(7, 10), R(11, 15), R(16, 18), R(19, 22), R(23, 25), R(26, 31), R(32, 34), R(35, 38)],
  refs={'folk': [[11], [34]], 'chopin': [[5], [15], [25], [38]], 'bal': []},
  note=n3, noteOf=o3,
  anat={0: [
    {'id': 'mr', 'parts': [['most ', 'ink'], ['resolutions', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '大多数决心', 'gl': '主语', 'ps': [4, 5]},
    {'id': 'hv', 'parts': [['have', 'ink']], 'kind': 'trunk', 'g': '有', 'gl': '谓语', 'ps': [6]},
    {'id': 'ot', 'parts': [['one thing in common:', 'ink']], 'kind': 'trunk', 'g': '一个共同点', 'gl': '宾语（in common 共同的）', 'ps': R(7, 10)},
    {'id': 'pp', 'parts': [['People', 'folk'], [' hardly ever keep them!', 'ink']], 'kind': 'mod', 'head': 'ot', 'ref': 'folk', 'q': 'What is the one thing? 共同点是哪一件事？', 'g': '人们几乎从来坚持不下来', 'gl': '冒号后面的句子说明 one thing 是什么', 'ps': R(11, 15)},
    {'id': 'al', 'parts': [['Although there are differences,', 'ink']], 'kind': 'next', 'g': '虽然（决心）各不相同', 'gl': '让步状语从句（although：虽然；不和 but 连用）', 'ps': R(0, 3)}]},
  marks=[[['box', [0]]], [['box', [16]]], [['box', [23]]], [['box', [32, 33]]]],
  actors={'folk': [o3[11], [11], 'people'], 'chopin': [o3[5], [4, 5], 'most resolutions']},
  routes={'chopin': {7: 'one thing in common', 10: 'one thing in common', 28: 'too difficult to keep', 31: 'too difficult to keep'},
          'folk': {12: 'hardly ever keep them', 15: 'hardly ever keep them', 36: 'forget about them', 38: 'forget about them'},
          'bal': {}})

# ── 第 4 段：重新来过：书摞缩到够得着；拆成挂历上每周一小格、打勾；写下来贴上墙；妈妈来问、朋友提醒；挂历翻到年底，一排小勾；本子递向我们
n4, o4 = notes('p4', 87)
P['p4'] = dict(no=4, sent=[[0, 10], [11, 19], [20, 32], [33, 42], [43, 54], [55, 63], [64, 71], [72, 79], [80, 86]],
  chunks=[R(0, 4), R(5, 10), R(11, 15), R(16, 19), R(20, 23), R(24, 27), R(28, 32), R(33, 36), R(37, 42), R(43, 46), R(47, 51), R(52, 54), R(55, 58), R(59, 63), R(64, 67), R(68, 71), R(72, 74), R(75, 79), R(80, 86)],
  refs={'folk': [[5], [39], [45], [68], [76], [82]], 'chopin': [[3], [15], [42], [51], [74]], 'bal': [[61], [63], [65]]},
  note=n4, noteOf=o4,
  anat={0: [
    {'id': 'yo', 'parts': [['you', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '你', 'gl': '主语', 'ps': [5]},
    {'id': 'nd', 'parts': [['need', 'ink']], 'kind': 'trunk', 'g': '需要', 'gl': '谓语', 'ps': [6]},
    {'id': 'tp', 'parts': [['to plan them wisely.', 'ink']], 'kind': 'trunk', 'g': '聪明地计划它们', 'gl': '宾语（不定式短语）', 'ps': R(7, 10)},
    {'id': 'tm', 'parts': [['To make your ', 'ink'], ['resolutions', 'chopin'], [' work,', 'ink']], 'kind': 'mod', 'head': 'nd', 'ref': 'chopin', 'q': 'Why? 为了什么？', 'g': '为了让你的决心起作用', 'gl': '目的状语（不定式放在句首）', 'ps': R(0, 4)}]},
  marks=[[], [['box', [11]]], [], [], [['box', [43]]], [['box', [55]]], [], [['box', [72]], ['under', [75, 77, 78]]], [['under', [81, 83, 84]]]],
  actors={'folk': [o4[5], [5], 'you'], 'chopin': [o4[3], [2, 3], 'your resolutions'], 'bal': [o4[61], [60, 61], 'your family']},
  routes={'folk': {8: 'plan them wisely', 10: 'plan them wisely', 52: 'write them down', 54: 'write them down'},
          'chopin': {17: 'possible to achieve', 19: 'possible to achieve', 36: 'mini-goals'},
          'bal': {67: 'remind you of your goals', 71: 'remind you of your goals'}})
