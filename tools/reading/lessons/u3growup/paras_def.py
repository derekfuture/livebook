"""Per-paragraph data, 八下 Unit 3 Section B 1b (You Can't Win Them All)."""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
# 四段：教室（周一早上）→ 回忆（周六晚上的球场）→ 回到教室，Tom 劝他 → 齐心
# 三个颜色槽沿用引擎的名字：bal（蓝）= Matt；folk（红）= Tom；chopin（金）= 这一刻的强调物（推人那一下的残影、记分牌、叠在一起的手）
# 标记：方框 = 状语从句的连词和关系词（When、Although、until、so that、If、as … as、But）；下划线 = 习语（with a heavy heart、the long face、feeling blue …）
# 单元语法：although（让步）、until（时间）、so that（目的）引导的状语从句，还有 if（条件）
# note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份
_WC = None
for _p in ('tools/reading/lessons/u3growup/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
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

# ── 第 1 段：铃响，Matt 心情沉重地进教室；Tom 问他为什么拉长着脸、是不是还在为周六的比赛难过；Matt 不敢看 Tom，说是自己让大家失望；Tom 劝他：推人只是意外
n1, o1 = notes('p1', 98)
P['p1'] = dict(no=1, sent=[[0, 11], [12, 19], [20, 28], [29, 32], [33, 43], [44, 50], [51, 60], [61, 67], [68, 76], [77, 84], [85, 94], [95, 97]],
  chunks=[R(0, 3), R(4, 7), R(8, 11), R(12, 13), R(14, 19), R(20, 23), R(24, 28), R(29, 32), R(33, 37), R(38, 41), R(42, 43), R(44, 47), R(48, 50), R(51, 55), R(56, 57), R(58, 60),
          R(61, 63), R(64, 67), R(68, 70), R(71, 73), R(74, 76), R(77, 82), R(83, 84), R(85, 89), R(90, 94), R(95, 97)],
  refs={'bal': [[4], [13], [19], [20], [34], [46], [48], [51], [59], [61], [76], [86]], 'folk': [[17], [22], [42], [57], [83]], 'chopin': [[41], [73], [87]]},
  note=n1, noteOf=o1,
  anat={10: [
    {'id': 'it', 'parts': [['it', 'ink']], 'kind': 'trunk', 'g': '它（推人这件事）', 'gl': '主语', 'ps': [90]},
    {'id': 'was', 'parts': [['was', 'ink']], 'kind': 'trunk', 'g': '是', 'gl': '系动词', 'ps': [91]},
    {'id': 'acc', 'parts': [['just an accident.', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '只是一个意外', 'gl': '表语', 'ps': [92, 93, 94]},
    {'id': 'al', 'parts': [['Although ', 'ink'], ['you', 'bal'], [' pushed their player,', 'ink']], 'kind': 'mod', 'head': 'was', 'ref': 'bal', 'q': 'Although what? 尽管怎样？', 'g': '尽管你推了他们的球员', 'gl': '让步状语从句（although 引导：前后两件事都是真的，后面这句才是要说的）', 'ps': R(85, 89)}]},
  marks=[[['box', [0]], ['under', R(8, 11)]], [], [], [['under', R(30, 32)]], [['under', [36, 37]]], [], [], [['under', R(65, 67)]], [], [['under', R(77, 82)]], [['box', [85]]], []],
  actors={'bal': [o1[4], [4], 'Matt'], 'folk': [o1[17], [17], 'Tom'], 'chopin': [o1[41], [41], 'game']},
  routes={'bal': {10: 'with a heavy heart', 11: 'with a heavy heart', 36: 'feeling blue', 37: 'feeling blue', 65: 'letting everybody down', 66: 'letting everybody down', 67: 'letting everybody down'},
          'folk': {31: 'the long face', 32: 'the long face', 79: 'too hard on yourself', 80: 'too hard on yourself'},
          'chopin': {92: 'just an accident', 93: 'just an accident', 94: 'just an accident'}})

# ── 第 2 段：Matt 知道裁判不这么看；回忆：裁判看到他推人，判给对方两次罚球；他和别人一样吃惊，但太晚了，收不回来了；他说只好尊重裁判的判罚：本来很有机会赢，直到他犯了那个错
n2, o2 = notes('p2', 82)
P['p2'] = dict(no=2, sent=[[0, 4], [5, 13], [14, 29], [30, 45], [46, 50], [51, 63], [64, 76], [77, 81]],
  chunks=[R(0, 4), R(5, 9), R(10, 13), R(14, 17), R(18, 21), R(22, 26), R(27, 29), R(30, 33), R(34, 36), R(37, 40), R(41, 45), R(46, 50), R(51, 55), R(56, 58), R(59, 63),
          R(64, 66), R(67, 71), R(72, 76), R(77, 81)],
  refs={'bal': [[6], [18], [30], [46], [51], [53], [59], [65], [73], [79]], 'folk': [[0], [12]], 'chopin': [[19], [39], [49], [76]]},
  note=n2, noteOf=o2,
  anat={6: [
    {'id': 'we', 'parts': [['But we', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '但是我们', 'gl': '主语（But 是连词）', 'ps': [64, 65]},
    {'id': 'had', 'parts': [['had', 'ink']], 'kind': 'trunk', 'g': '有', 'gl': '谓语', 'ps': [66]},
    {'id': 'ch', 'parts': [['a good chance', 'ink']], 'kind': 'trunk', 'g': '很好的机会', 'gl': '宾语', 'ps': [67, 68, 69]},
    {'id': 'win', 'parts': [['to win', 'ink']], 'kind': 'mod', 'head': 'ch', 'q': 'A chance to do what? 什么机会？', 'g': '赢（比赛）', 'gl': '定语（不定式，修饰 chance）', 'ps': [70, 71]},
    {'id': 'un', 'parts': [['until ', 'ink'], ['I', 'bal'], [' made ', 'ink'], ['that mistake.', 'chopin']], 'kind': 'mod', 'head': 'had', 'ref': 'chopin', 'q': 'Until when? 一直到什么时候？', 'g': '直到我犯了那个错误（在那之前一直有机会，那之后就没有了）', 'gl': '时间状语从句（until 引导：到那时为止）', 'ps': R(72, 76)}]},
  marks=[[], [['box', [5]]], [['box', [14]]], [['box', [32]], ['box', [34]], ['box', [37]]], [['under', R(48, 50)]], [], [['box', [64]], ['box', [72]]], []],
  actors={'bal': [o2[18], [18], 'Matt'], 'folk': [o2[0], [0], 'Tom'], 'chopin': [o2[9], [9], 'referee']},
  routes={'chopin': {19: 'push another player', 20: 'push another player', 21: 'push another player', 28: 'two free throws', 29: 'two free throws', 74: 'made that mistake', 75: 'made that mistake', 76: 'made that mistake'},
          'bal': {33: 'as shocked as anyone else', 34: 'as shocked as anyone else', 35: 'as shocked as anyone else', 48: 'take it back', 49: 'take it back', 50: 'take it back'}})

# ── 第 3 段：回到教室。Tom 劝他看光明的一面：对手是本地区最强的队，比分却咬得很紧；他为大家骄傲，教练和全校也是；Matt 好受了一点
n3, o3 = notes('p3', 58)
P['p3'] = dict(no=3, sent=[[0, 10], [11, 25], [26, 43], [44, 48], [49, 50], [51, 57]],
  chunks=[R(0, 3), R(4, 5), R(6, 10), R(11, 14), R(15, 19), R(20, 22), R(23, 25), R(26, 29), R(30, 32), R(33, 37), R(38, 40), R(41, 43), R(44, 48), R(49, 50), R(51, 53), R(54, 57)],
  refs={'bal': [[1], [44], [51]], 'folk': [[3], [26], [31], [50]], 'chopin': [[22]]},
  note=n3, noteOf=o3,
  marks=[[['under', R(6, 10)]], [['box', [20]]], [], [], [], []],
  actors={'bal': [o3[1], [1], 'Matt'], 'folk': [o3[3], [3], 'Tom'], 'chopin': [o3[22], [22], 'scores']},
  routes={'folk': {6: 'look on the bright side', 7: 'look on the bright side', 8: 'look on the bright side', 9: 'look on the bright side', 10: 'look on the bright side', 27: 'proud of us', 28: 'proud of us', 29: 'proud of us'},
          'chopin': {22: 'really close', 24: 'really close', 25: 'really close'},
          'bal': {45: 'felt a bit better', 46: 'felt a bit better', 47: 'felt a bit better', 48: 'felt a bit better'}})

# ── 第 4 段：Tom 说不可能场场都赢；更重要的是从错误里学，好不再犯；大家会继续一起努力，“人人为我，我为人人”；Matt 说只要齐心，下次就该赢了，他笑了；有 Tom 这样的朋友真幸运
n4, o4 = notes('p4', 61)
P['p4'] = dict(no=4, sent=[[0, 7], [8, 23], [24, 30], [31, 38], [39, 40], [41, 51], [52, 60]],
  chunks=[R(0, 0), R(1, 5), R(6, 7), R(8, 10), R(11, 15), R(16, 18), R(19, 21), R(22, 23), R(24, 27), R(28, 30), R(31, 33), R(34, 38), R(39, 40), R(41, 44), R(45, 49), R(50, 51), R(52, 54), R(55, 57), R(58, 60)],
  refs={'bal': [[18], [39], [50], [52]], 'folk': [[7], [60]], 'chopin': [[15], [21], [43, 44]]},
  note=n4, noteOf=o4,
  anat={1: [
    {'id': 'it', 'parts': [['It’s', 'ink']], 'kind': 'trunk', 'g': '（它）是', 'gl': '形式主语 + 系动词（It is 的缩写；it 指后面的 to learn …）', 'ps': [8]},
    {'id': 'mi', 'parts': [['more important', 'ink']], 'kind': 'trunk', 'g': '更重要的', 'gl': '表语', 'ps': [9, 10]},
    {'id': 'lr', 'parts': [['to learn from ', 'ink'], ['your mistakes', 'chopin']], 'kind': 'mod', 'head': 'it', 'ref': 'chopin', 'q': 'What is more important? 什么更重要？', 'g': '从你的错误中吸取教训', 'gl': '真正的主语（不定式；放到后面，句首用 it 占位）', 'ps': R(11, 15)},
    {'id': 'st', 'parts': [['so that ', 'ink'], ['you', 'bal'], [' don’t repeat them in future.', 'ink']], 'kind': 'mod', 'head': 'lr', 'ref': 'bal', 'q': 'Learn for what? 学了为了什么？', 'g': '以便你将来不再犯（这些错误）', 'gl': '目的状语从句（so that 引导：前面那件事的目的）', 'ps': R(16, 23)}]},
  marks=[[['under', R(2, 5)]], [['box', [16, 17]]], [], [['under', R(31, 37)]], [], [['box', [41]], ['under', [43, 44]]], []],
  actors={'bal': [o4[50], [50], 'Matt'], 'folk': [o4[7], [7], 'Tom'], 'chopin': [o4[15], [15], 'mistakes']},
  routes={'folk': {3: 'can’t win them all', 4: 'can’t win them all', 5: 'can’t win them all', 31: 'One for all, and all for one', 33: 'One for all, and all for one', 37: 'One for all, and all for one'},
          'chopin': {12: 'learn from your mistakes', 15: 'learn from your mistakes', 43: 'pull together', 44: 'pull together'},
          'bal': {51: 'smiled', 54: 'lucky to have a friend like Tom', 58: 'lucky to have a friend like Tom', 60: 'lucky to have a friend like Tom'}})
