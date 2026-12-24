"""Per-paragraph data, 八下 Unit 1 Section B 1b (Hobbies That Are Good for You)."""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
# 三个颜色槽沿用引擎的名字：bal（蓝）= 这一段的主人公（第 1 段读书听音乐的“us”，第 2 段 Luca，第 3 段 Maya）；
#   folk（红）= 第 1 段院子里运动的人、第 2 段世界各地用 app 的学生、第 3 段墙上的明信片；chopin（金）= 这一刻的强调物（画布、Luca 的 app、敦煌那张明信片）
# 标记：方框 = 关系词（For example、But、Instead、after、but、so … that）；下划线 = 不定式和表看法的词（think、believe）
# 单元语法：动词不定式（作目的状语、宾语补足语；课文里还有作宾语、后置定语、真正的主语、真正的宾语）
# note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份
_WC = None
for _p in ('tools/reading/lessons/u1hobby/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
    if os.path.exists(_p): _WC = json.load(open(_p)); break
_AB = {'noun': 'n.', 'verb': 'v.', 'aux': 'aux.', 'adj': 'adj.', 'adv': 'adv.', 'prep': 'prep.', 'pron': 'pron.', 'conj': 'conj.', 'det': 'det.', 'num': 'num.', 'part': 'part.', 'phr': 'phr.'}
def notes(pk, n):
    if not _WC: return {f'{pk}w{i}': ['', '', 'n.', ''] for i in range(n)}, {i: f'{pk}w{i}' for i in range(n)}
    N, O = {}, {}
    for i in range(n):
        d = _WC[pk][str(i)]; k = f'{pk}w{d["grp"][0]}' if d.get('grp') else f'{pk}w{i}'
        txt = d.get('head') or d['w'].strip('“”"‘’.,;:!?')
        N[k] = [txt, d['ipa'].split('（')[0], _AB.get(d['pos'], 'n.'), d['mean']]; O[i] = k
    return N, O

# ── 第 1 段：放学下班以后做什么？读书、听音乐静下来；打网球、做瑜伽健身；画画留住风景，或者减压
n1, o1 = notes('p1', 72)
P['p1'] = dict(no=1, sent=[[0, 13], [14, 20], [21, 35], [36, 50], [51, 55], [56, 71]],
  chunks=[R(0, 5), R(6, 9), R(10, 13), R(14, 17), R(18, 20), R(21, 25), R(26, 28), R(29, 31), R(32, 35), R(36, 37), R(38, 44), R(45, 47), R(48, 50), R(51, 55), R(56, 57), R(58, 61), R(62, 68), R(69, 71)],
  refs={'bal': [[28]], 'folk': [[47]], 'chopin': [[58], [61]]},
  note=n1, noteOf=o1,
  anat={5: [
    {'id': 'fe', 'parts': [['For example,', 'ink']], 'kind': 'next', 'q': 'What is it doing here? 这半句做什么？', 'g': '例如（从上一句的“有创造性的爱好”里举一个例子）', 'gl': '插入语', 'ps': [56, 57]},
    {'id': 'pp', 'parts': [['people', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '人们', 'gl': '主语', 'ps': [58]},
    {'id': 'pt', 'parts': [['sometimes paint', 'ink']], 'kind': 'trunk', 'g': '有时画', 'gl': '谓语（sometimes 是状语）', 'ps': [59, 60]},
    {'id': 'pc', 'parts': [['pictures', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '画', 'gl': '宾语', 'ps': [61]},
    {'id': 'rm', 'parts': [['to remember', 'ink']], 'kind': 'mod', 'head': 'pt', 'q': 'Why? 为什么画？', 'g': '为了记住', 'gl': '目的状语（不定式）', 'ps': [62, 63]},
    {'id': 'ob', 'parts': [['a beautiful landscape or object,', 'ink']], 'kind': 'mod', 'head': 'rm', 'q': 'Remember what? 记住什么？', 'g': '美丽的风景或物品', 'gl': '宾语', 'ps': R(64, 68)},
    {'id': 'rd', 'parts': [['or reduce stress.', 'ink']], 'kind': 'mod', 'head': 'pt', 'q': 'Or why? 还为了什么？', 'g': '或者为了减轻压力', 'gl': '目的状语（和 to remember 并列，共用前面的 to）', 'ps': R(69, 71)}]},
  marks=[[['under', R(10, 13)]], [], [['under', R(29, 31)]], [['under', R(48, 50)]], [], [['box', [56, 57]], ['under', [62, 63]], ['under', [70, 71]]]],
  actors={'bal': [o1[28], [28], 'us'], 'folk': [o1[47], [47], 'us'], 'chopin': [o1[61], [61], 'pictures']},
  routes={'bal': {30: 'calm down', 31: 'calm down'}, 'folk': {49: 'keep fit', 50: 'keep fit'},
          'chopin': {63: 'to remember a beautiful landscape', 66: 'to remember a beautiful landscape', 70: 'reduce stress', 71: 'reduce stress'}})

# ── 第 2 段：意大利少年 Luca 不画画、不写故事，做手机 app；十岁读到程序员出身的商人后开始编程；他的新 app 让世界各地的人找到学意大利语的学伴
n2, o2 = notes('p2', 113)
P['p2'] = dict(no=2, sent=[[0, 9], [10, 17], [18, 29], [30, 41], [42, 59], [60, 74], [75, 85], [86, 101], [102, 112]],
  chunks=[R(0, 1), R(2, 5), R(6, 9), R(10, 12), R(13, 17), R(18, 21), R(22, 24), R(25, 29), R(30, 32), R(33, 38), R(39, 41), R(42, 44), R(45, 48), R(49, 54), R(55, 59),
          R(60, 63), R(64, 67), R(68, 71), R(72, 74), R(75, 78), R(79, 81), R(82, 85), R(86, 88), R(89, 93), R(94, 99), R(100, 101), R(102, 104), R(105, 109), R(110, 112)],
  refs={'bal': [[0, 1], [11], [21], [30], [42], [46], [50], [88], [101], [102], [104]], 'folk': [[64], [75], [96], [106]], 'chopin': [[29], [33], [62], [99]]},
  note=n2, noteOf=o2,
  anat={5: [
    {'id': 'app', 'parts': [['His latest app', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '他最新的 app', 'gl': '主语', 'ps': R(60, 62)},
    {'id': 'al', 'parts': [['allows', 'ink']], 'kind': 'trunk', 'g': '让；允许', 'gl': '谓语', 'ps': [63]},
    {'id': 'pp', 'parts': [['people', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '人们', 'gl': '宾语', 'ps': [64]},
    {'id': 'ar', 'parts': [['around the world', 'ink']], 'kind': 'mod', 'head': 'pp', 'q': 'Which people? 哪里的人？', 'g': '世界各地的', 'gl': '定语（介词短语）', 'ps': R(65, 67)},
    {'id': 'fd', 'parts': [['to find', 'folk']], 'kind': 'mod', 'head': 'pp', 'ref': 'folk', 'q': 'Allows people to do what? 让人们做什么？', 'g': '找到', 'gl': '宾语补足语（不定式：people 去做的事）', 'ps': [68, 69]},
    {'id': 'sp', 'parts': [['study partners', 'ink']], 'kind': 'mod', 'head': 'fd', 'q': 'Find what? 找到什么？', 'g': '学伴', 'gl': '宾语', 'ps': [70, 71]},
    {'id': 'fl', 'parts': [['for learning Italian.', 'ink']], 'kind': 'mod', 'head': 'sp', 'q': 'Partners for what? 什么样的学伴？', 'g': '一起学意大利语的', 'gl': '定语（介词短语）', 'ps': R(72, 74)}]},
  marks=[[], [['box', [10]]], [['box', [18]], ['under', R(22, 26)]], [['under', [31]]], [['box', [49]]], [['under', [63]], ['under', [68, 69]]], [], [['under', [86]], ['under', [94, 95]]], [['under', [103]]]],
  actors={'bal': [o2[0], [0, 1], 'Luca Bruno'], 'folk': [o2[64], [64], 'people'], 'chopin': [o2[62], [62], 'app']},
  routes={'chopin': {26: 'make mobile phone apps', 27: 'make mobile phone apps', 28: 'make mobile phone apps', 29: 'make mobile phone apps'},
          'bal': {56: 'started out as programmers', 57: 'started out as programmers', 58: 'started out as programmers', 59: 'started out as programmers',
                  91: 'a sense of achievement', 92: 'a sense of achievement', 93: 'a sense of achievement'},
          'folk': {69: 'find study partners', 70: 'find study partners', 71: 'find study partners'}})

# ── 第 3 段：有人不爱做东西，爱收集东西；印度的 Maya 不收硬币邮票，收明信片；她认为明信片是了解各地的好办法；第一张是敦煌莫高窟，五岁时爸爸寄来，她钉在墙上；现在墙上一百多张，来自三十二个国家；她梦想将来去这些地方
n3, o3 = notes('p3', 121)
P['p3'] = dict(no=3, sent=[[0, 6], [7, 11], [12, 20], [21, 26], [27, 49], [50, 63], [64, 72], [73, 97], [98, 110], [111, 120]],
  chunks=[R(0, 1), R(2, 6), R(7, 11), R(12, 13), R(14, 15), R(16, 20), R(21, 24), R(25, 26), R(27, 28), R(29, 31), R(32, 35), R(36, 38), R(39, 42), R(43, 47), R(48, 49),
          R(50, 51), R(52, 55), R(56, 60), R(61, 63), R(64, 67), R(68, 72), R(73, 78), R(79, 82), R(83, 88), R(89, 93), R(94, 97), R(98, 100), R(101, 104), R(105, 107), R(108, 110),
          R(111, 114), R(115, 117), R(118, 120)],
  refs={'bal': [[14, 15], [24], [27], [37], [48], [50], [64], [78], [80], [84], [90], [95], [109], [111]], 'folk': [[26], [32], [104]], 'chopin': [[65, 66], [69, 70]]},
  note=n3, noteOf=o3,
  anat={4: [
    {'id': 'ik', 'parts': [['“I know', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我知道', 'gl': '主语 + 谓语', 'ps': [27, 28]},
    {'id': 'sp', 'parts': [['some people think', 'ink']], 'kind': 'mod', 'head': 'ik', 'q': 'Know what? 知道什么？', 'g': '有些人认为', 'gl': '宾语从句（省略了 that）', 'ps': R(29, 31)},
    {'id': 'of', 'parts': [['postcards are rather old-fashioned,', 'folk']], 'kind': 'mod', 'head': 'sp', 'ref': 'folk', 'q': 'Think what? 他们认为什么？', 'g': '明信片相当过时', 'gl': 'think 的宾语从句（别人的看法）', 'ps': R(32, 35)},
    {'id': 'but', 'parts': [['but', 'ink']], 'kind': 'trunk', 'g': '但是', 'gl': '并列连词（转折：别人的看法 → 我的看法）', 'ps': [36]},
    {'id': 'it', 'parts': [['I think', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我认为', 'gl': '主语 + 谓语（表看法）', 'ps': [37, 38]},
    {'id': 'gw', 'parts': [['they’re a good way', 'folk']], 'kind': 'mod', 'head': 'it', 'ref': 'folk', 'q': 'Think what? 她认为什么？', 'g': '它们是一个好办法', 'gl': '宾语从句（省略了 that）', 'ps': R(39, 42)},
    {'id': 'lr', 'parts': [['to learn about different places,”', 'ink']], 'kind': 'mod', 'head': 'gw', 'q': 'A way to do what? 什么的好办法？', 'g': '了解不同的地方', 'gl': '定语（不定式，修饰 way）', 'ps': R(43, 47)},
    {'id': 'ms', 'parts': [['Maya says.', 'bal']], 'kind': 'next', 'ref': 'bal', 'q': 'Who says it? 谁说的？', 'g': 'Maya 说', 'gl': '说话的人（引号里是她的原话）', 'ps': [48, 49]}]},
  marks=[[['under', R(2, 5)]], [['under', R(8, 10)]], [], [['box', [21]]], [['under', [31]], ['box', [36]], ['under', [38]], ['under', [43, 44]]], [['under', [51]], ['under', [52, 54, 55]]], [], [['box', [87, 89]]], [], [['under', [112, 113, 114]]]],
  actors={'bal': [o3[14], [14, 15], 'Maya Badal'], 'folk': [o3[26], [26], 'postcards'], 'chopin': [o3[66], [66], 'postcard']},
  routes={'folk': {25: 'collects postcards', 26: 'collects postcards', 104: 'over one hundred postcards'},
          'bal': {43: 'a good way to learn about different places', 44: 'a good way to learn about different places', 112: 'dreams of travelling', 113: 'dreams of travelling', 114: 'dreams of travelling'},
          'chopin': {69: 'the Mogao Caves', 70: 'the Mogao Caves', 72: 'the Mogao Caves'}})
