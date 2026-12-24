"""Per-paragraph data, 八上 Unit 5 Section B 1b（Food for Thought：奶奶的南瓜派）。
课本版面（PDF 第 54–55 页，印刷 46–47 页）：标题 Food for Thought；三段正文；一个 Pumpkin Pie Recipe 食谱框（Ingredients 一行、Instructions 五步）；翻到下一页，同一个粉色框里还有一段正文（奶奶学做别国的菜）。
段的顺序照课本版面：p1–p3 正文，p4 食谱（Ingredients、Instructions 两个小标题照真人念食谱的读法一起读），p5 下一页那段正文。标题和食谱框的标题不朗读、不能点。
地方：现在的家（饭桌）→ 奶奶秋天的厨房 → 美国寄宿家庭的感恩节厨房 → 奶奶的厨房 → 现在的厨房照食谱做 → 奶奶的厨房 → 现在的饭桌；每次换地方都是香味交接
三个颜色槽沿用引擎的名字：bal（蓝）= 我（现在的我、小时候的我）；folk（红）= 奶奶（老了的、年轻的、相框里的）；chopin（金）= 南瓜派和那缕暖金色的香气
标记：方框 = 表顺序的副词（First、Then、Next、After that、Finally）和感叹句的 What；下划线 = 词块
单元语法（Grammar Focus，印刷 45 页）：感叹句（What + 名词…!、How + 形容词/副词…!）；表顺序的副词说过程
note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份"""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
_WC = None
for _p in ('tools/reading/lessons/u5pie/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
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

# ── 第 1 段：现在的家。做饭是让爱看得见（热气变成一缕暖金色）；一家人围着饭桌，气味、味道、说笑把大家连在一起；What wonderful memories I have!
n1, o1 = notes('p1', 66)
P['p1'] = dict(no=1, sent=[[0, 4], [5, 12], [13, 18], [19, 30], [31, 45], [46, 60], [61, 65]],
  chunks=[R(0, 1), R(2, 4), R(5, 7), R(8, 9), R(10, 12), R(13, 15), R(16, 18), R(19, 22), R(23, 24), R(25, 28), R(29, 30), R(31, 32), R(33, 37), R(38, 39), R(40, 42), R(43, 45), R(46, 47), R(48, 51), R(52, 55), R(56, 57), R(58, 60), R(61, 63), R(64, 65)],
  refs={'bal': [[12], [16], [24], [33], [64]], 'folk': [[9], [15]], 'chopin': [[2, 3, 4], [47]]},
  note=n1, noteOf=o1,
  anat={4: [
    {'id': 'we', 'parts': [['we', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我们（一家人）', 'gl': '主语', 'ps': [43]},
    {'id': 'create', 'parts': [['create', 'ink']], 'kind': 'trunk', 'g': '创造', 'gl': '谓语', 'ps': [44]},
    {'id': 'mem', 'parts': [['memories.', 'ink']], 'kind': 'trunk', 'g': '回忆', 'gl': '宾语', 'ps': [45]},
    {'id': 'every', 'parts': [['Every time ', 'ink'], ['I', 'bal'], [' sit at the table,', 'ink']], 'kind': 'mod', 'head': 'create', 'ref': 'bal', 'q': 'When? 什么时候？', 'g': '每次我在饭桌边坐下的时候', 'gl': '时间状语从句（every time 引导，意思是“每次……的时候”）', 'ps': R(31, 37)},
    {'id': 'after', 'parts': [['after cooking for my family,', 'ink']], 'kind': 'next', 'q': '在什么之后？', 'g': '在给家人做完饭以后', 'gl': '时间状语（after + 动名词 cooking，说先后：先做饭，再坐下）', 'ps': R(38, 42)}]},
  marks=[[['under', [2, 3, 4]]], [], [['under', [13, 14]]], [['under', [26, 29]]], [['under', [31, 32]], ['under', [44, 45]]], [['under', [52, 53]], ['under', [56, 58]]], [['box', [61]]]],
  actors={'bal': [o1[16], [16], 'I'], 'folk': [o1[9], [9], 'grandmother']},
  routes={'chopin': {2: 'love made visible', 4: 'love made visible'},
          'bal': {26: 'share my love with others', 30: 'share my love with others', 44: 'create memories', 45: 'create memories', 61: 'What wonderful memories!', 63: 'What wonderful memories!'},
          'folk': {}})

# ── 第 2 段：奶奶秋天的厨房。秋天、天冷了，厨房暖和，尝一口时令的味道；肉桂的香气漫满屋子；现在每次闻到肉桂就想起奶奶的南瓜派
n2, o2 = notes('p2', 67)
P['p2'] = dict(no=2, sent=[[0, 9], [10, 20], [21, 38], [39, 53], [54, 66]],
  chunks=[R(0, 4), R(5, 9), R(10, 13), R(14, 15), R(16, 18), R(19, 20), R(21, 23), R(24, 27), R(28, 30), R(31, 34), R(35, 38), R(39, 41), R(42, 43), R(44, 48), R(49, 51), R(52, 53), [54], R(55, 56), R(57, 59), R(60, 62), R(63, 66)],
  refs={'bal': [[39], [57], [60]], 'folk': [[7], [10], [21], [64]], 'chopin': [[8, 9], [48], [59], [65, 66]]},
  note=n2, noteOf=o2,
  anat={3: [
    {'id': 'i', 'parts': [['I', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我', 'gl': '主语', 'ps': [39]},
    {'id': 'rem', 'parts': [['still remember', 'ink']], 'kind': 'trunk', 'g': '仍然记得', 'gl': '状语 + 谓语', 'ps': [40, 41]},
    {'id': 'days', 'parts': [['the days', 'ink']], 'kind': 'trunk', 'g': '那些日子', 'gl': '宾语（后面的从句修饰它）', 'ps': [42, 43]},
    {'id': 'when', 'parts': [['when the smell of ', 'ink'], ['cinnamon', 'chopin'], [' filled the room with sweetness.', 'ink']], 'kind': 'mod', 'head': 'days', 'ref': 'chopin', 'q': 'Which days? 哪些日子？', 'g': '肉桂的香味让屋子里满是甜香的（那些日子）', 'gl': '定语从句（when 引导，修饰 the days；when 在从句里作时间状语）', 'ps': R(44, 53)}]},
  marks=[[], [], [['under', [29, 30]], ['under', [33, 35]], ['under', [37, 38]]], [['under', [49, 52]]], [['under', [55, 56]], ['under', [61, 62]]]],
  actors={'folk': [o2[10], [10], 'She'], 'bal': [o2[39], [39], 'I'], 'chopin': [o2[9], [8, 9], 'pumpkin pie']},
  routes={'chopin': {33: 'a taste of the changing seasons', 38: 'a taste of the changing seasons', 46: 'the smell of cinnamon', 48: 'the smell of cinnamon', 49: 'filled the room with sweetness', 53: 'filled the room with sweetness'},
          'folk': {21: 'Her friendly kitchen', 23: 'Her friendly kitchen'},
          'bal': {55: 'every time I smell cinnamon', 59: 'every time I smell cinnamon'}})

# ── 第 3 段：奶奶讲她的第一个南瓜派。她在美国读大学，住在寄宿家庭；感恩节前后女主人教她做；很多年以后她教我
n3, o3 = notes('p3', 49)
P['p3'] = dict(no=3, sent=[[0, 8], [9, 23], [24, 37], [38, 48]],
  chunks=[R(0, 3), R(4, 8), R(9, 11), R(12, 14), R(15, 17), R(18, 19), R(20, 23), R(24, 25), R(26, 27), R(28, 29), R(30, 31), R(32, 34), R(35, 37), R(38, 40), R(41, 43), R(44, 48)],
  refs={'folk': [[1], [10], [18], [31], [41]], 'bal': [[3], [43]], 'chopin': [[6, 7, 8], [35, 36, 37], [47]]},
  note=n3, noteOf=o3,
  anat={1: [
    {'id': 'she', 'parts': [['she', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '她（奶奶）', 'gl': '主语', 'ps': [18]},
    {'id': 'stayed', 'parts': [['stayed', 'ink']], 'kind': 'trunk', 'g': '住', 'gl': '谓语', 'ps': [19]},
    {'id': 'host', 'parts': [['with a host family.', 'ink']], 'kind': 'trunk', 'g': '在一个寄宿家庭', 'gl': '状语（和谁住在一起）', 'ps': R(20, 23)},
    {'id': 'when', 'parts': [['When ', 'ink'], ['she', 'folk'], [' was a college student in the US,', 'ink']], 'kind': 'mod', 'head': 'stayed', 'ref': 'folk', 'q': 'When? 什么时候？', 'g': '她在美国上大学的时候', 'gl': '时间状语从句（when 引导）', 'ps': R(9, 17)}]},
  marks=[[], [['under', [22, 23]]], [['under', [26, 27]], ['under', [30, 34]]], [['under', [38, 40]], ['under', [42, 46]]]],
  actors={'folk': [o3[1], [1], 'grandmother'], 'bal': [o3[3], [3], 'me']},
  routes={'folk': {13: 'a college student', 14: 'a college student', 21: 'a host family', 23: 'a host family'},
          'chopin': {30: 'taught her how to make', 34: 'taught her how to make', 42: 'taught me how to make it', 46: 'taught me how to make it'},
          'bal': {}})

# ── 第 4 段：食谱。食材一样样摆出来；五步一步一个台位，First → Then → Next → After that → Finally，做完一排看得出先后
n4, o4 = notes('p4', 58)
P['p4'] = dict(no=4, sent=[[0, 8], [9, 13], [14, 22], [23, 30], [31, 45], [46, 57]],
  chunks=[[0], R(1, 3), R(4, 6), R(7, 8), [9], [10], R(11, 13), [14], R(15, 17), R(18, 20), R(21, 22), [23], R(24, 26), R(27, 30), R(31, 32), R(33, 35), R(36, 38), R(39, 40), R(41, 45), [46], R(47, 50), R(51, 55), R(56, 57)],
  refs={'chopin': [[7, 8], [29, 30], [35], [49]], 'bal': [], 'folk': []},
  note=n4, noteOf=o4,
  marks=[[['under', [7, 8]]], [['box', [10]]], [['box', [14]]], [['box', [23]], ['under', [29, 30]]], [['box', [31, 32]]], [['box', [46]], ['under', [52, 53]]]],
  actors={'chopin': [o4[35], [35], 'pie']},
  routes={'chopin': {10: 'First', 14: 'Then', 23: 'Next', 31: 'After that', 32: 'After that', 46: 'Finally'}, 'bal': {}, 'folk': {}})

# ── 第 5 段（下一页）：奶奶爱学做别国的菜，说这是她交世界各地朋友的方式；做饭的诀窍是用心；多亏了她，我也爱尝新菜、学新菜谱
n5, o5 = notes('p5', 51)
P['p5'] = dict(no=5, sent=[[0, 10], [11, 22], [23, 32], [33, 50]],
  chunks=[R(0, 2), R(3, 7), R(8, 10), R(11, 13), R(14, 16), R(17, 20), R(21, 22), R(23, 25), R(26, 29), R(30, 32), R(33, 36), R(37, 40), R(41, 45), R(46, 50)],
  refs={'folk': [[1], [21], [23], [36]], 'bal': [[25], [37]], 'chopin': [[30, 31, 32]]},
  note=n5, noteOf=o5,
  marks=[[['under', [4, 6]]], [['under', [15, 16]], ['under', [18, 20]]], [['under', [27, 29]]], [['under', [33, 34]]]],
  actors={'folk': [o5[1], [1], 'grandmother'], 'bal': [o5[37], [37], 'I']},
  routes={'folk': {15: 'making friends from around the world', 20: 'making friends from around the world'},
          'chopin': {30: 'Cook with love', 32: 'Cook with love'},
          'bal': {40: 'try new food and new recipes', 45: 'try new food and new recipes'}})
