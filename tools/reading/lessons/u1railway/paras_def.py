"""Per-paragraph data, 九上 Unit 1 Section B 1b（On the Fast Track，蒙内铁路）。课本四段：开头（2017 通车、以前怎样）、变化（时间缩短、乘客多）、当地人的话、结论。
三个颜色槽沿用引擎的名字：bal（蓝）= 新铁路、新火车；chopin（金）= 过去的东西（土路、老铁路、老火车、卡车）；folk（红）= 人（当地人、乘客、工人）
标记：方框 = 连词（However、and、but、although、as a result）；下划线 = 现在完成时（have / has + 过去分词）和 used to
单元语法：一般过去时、现在完成时、used to 对比着说变化
note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份"""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
_WC = None
for _p in ('tools/reading/lessons/u1railway/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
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

# ── 第 1 段：2017 年新铁路通车；以前只有土路和 1901 年的老铁路；老火车很慢，要 10 个小时
n1, o1 = notes('p1', 54)
P['p1'] = dict(no=1, sent=[[0, 9], [10, 35], [36, 41], [42, 53]],
  chunks=[R(0, 1), R(2, 7), R(8, 9), R(10, 11), R(12, 15), R(16, 17), R(18, 20), R(21, 22), R(23, 24), R(25, 27), R(28, 32), R(33, 35), R(36, 38), R(39, 41), R(42, 45), R(46, 49), R(50, 51), R(52, 53)],
  refs={'bal': [[5, 6, 7]], 'folk': [], 'chopin': [[26, 27], [31, 32], [37, 38]]},
  note=n1, noteOf=o1,
  marks=[[], [], [], []],
  actors={'bal': [o1[7], [5, 6, 7], 'the new railway'], 'chopin': [o1[38], [37, 38], 'the old trains']},
  routes={'bal': {4: '480-kilometre', 8: 'was opened', 9: 'was opened'},
          'chopin': {26: 'rough roads', 27: 'rough roads', 30: 'an old railway line', 32: 'an old railway line', 40: 'very slow', 41: 'very slow', 44: '10 hours', 45: '10 hours'}})

# ── 第 2 段：新铁路（中国帮着修的）已经把时间缩短到五六个小时；每年两百多万人坐
n2, o2 = notes('p2', 36)
P['p2'] = dict(no=2, sent=[[0, 25], [26, 35]],
  chunks=[R(0, 0), R(1, 3), R(4, 7), R(8, 13), R(14, 17), R(18, 23), R(24, 25), R(26, 26), R(27, 31), R(32, 35)],
  refs={'bal': [[3], [33]], 'folk': [[6], [25], [31]], 'chopin': []},
  note=n2, noteOf=o2,
  anat={0: [
    {'id': 'rw', 'parts': [['the new railway,', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '新铁路', 'gl': '主语', 'ps': [1, 2, 3]},
    {'id': 'cut', 'parts': [['has already cut', 'ink']], 'kind': 'trunk', 'g': '已经缩短了', 'gl': '谓语（现在完成时）', 'ps': [8, 9, 10]},
    {'id': 'tt', 'parts': [['the travel time', 'ink']], 'kind': 'trunk', 'g': '路上的时间', 'gl': '宾语', 'ps': [11, 12, 13]},
    {'id': 'bt', 'parts': [['built with ', 'ink'], ['China’s', 'folk'], [' help,', 'ink']], 'kind': 'mod', 'head': 'rw', 'ref': 'folk', 'q': 'What railway? 什么样的铁路？', 'g': '在中国的帮助下修建的', 'gl': '定语（过去分词短语，插在主语后面）', 'ps': [4, 5, 6, 7]},
    {'id': 'bw', 'parts': [['between Mombasa and Nairobi', 'ink']], 'kind': 'mod', 'head': 'tt', 'q': 'Between where? 哪两地之间？', 'g': '蒙巴萨和内罗毕之间', 'gl': '定语', 'ps': [14, 15, 16, 17]},
    {'id': 'to', 'parts': [['to about five to six hours', 'ink']], 'kind': 'mod', 'head': 'cut', 'q': 'To how long? 缩短到多久？', 'g': '缩短到大约五到六个小时', 'gl': '状语', 'ps': R(18, 23)},
    {'id': 'fp', 'parts': [['for ', 'ink'], ['passengers.', 'folk']], 'kind': 'mod', 'head': 'cut', 'ref': 'folk', 'q': 'For whom? 对谁来说？', 'g': '对乘客来说', 'gl': '状语', 'ps': [24, 25]},
    {'id': 'hw', 'parts': [['However,', 'ink']], 'kind': 'next', 'g': '然而（和第 1 段说的以前对比）', 'gl': '状语（表转折）', 'ps': [0]}]},
  marks=[[['box', [0]], ['under', [8, 9, 10]]], []],
  actors={'bal': [o2[3], [1, 2, 3], 'the new railway'], 'folk': [o2[31], [31], 'people']},
  routes={'folk': {4: 'built with China’s help', 6: 'built with China’s help', 7: 'built with China’s help', 30: 'two million people', 31: 'two million people'},
          'bal': {8: 'has already cut', 10: 'has already cut', 20: 'five to six hours', 23: 'five to six hours'},
          'chopin': {}})

# ── 第 3 段：当地人受益很多。政府职员、商人、超市经理各说一段；结果：新鲜的吃的更多了
n3, o3 = notes('p3', 134)
P['p3'] = dict(no=3, sent=[[0, 9], [10, 25], [26, 47], [48, 61], [62, 70], [71, 85], [86, 95], [96, 122], [123, 133]],
  chunks=[R(0, 1), R(2, 5), R(6, 9), R(10, 13), R(14, 16), R(17, 20), R(21, 25), R(26, 27), R(28, 30), R(31, 33), R(34, 38), R(39, 44), R(45, 47), R(48, 50), R(51, 56), R(57, 58), R(59, 61),
          R(62, 65), R(66, 70), R(71, 77), R(78, 79), R(80, 83), R(84, 85), R(86, 90), R(91, 95), R(96, 99), R(100, 102), R(103, 105), R(106, 109), R(110, 113), R(114, 118), R(119, 122), R(123, 125), R(126, 128), R(129, 131), R(132, 133)],
  refs={'bal': [[9], [20], [56], [87], [118]], 'folk': [[1], [11, 12], [24, 25], [41], [49], [121, 122], [126]], 'chopin': [[102]]},
  note=n3, noteOf=o3,
  anat={7: [
    {'id': 'it', 'parts': [['It', 'ink']], 'kind': 'trunk', 'g': '（形式主语，真正的主语是后面的 to carry …）', 'gl': '形式主语', 'ps': [96]},
    {'id': 'ut', 'parts': [['used to take', 'ink']], 'kind': 'trunk', 'g': '过去常常需要', 'gl': '谓语（used to：以前常常，现在不了）', 'ps': [97, 98, 99]},
    {'id': 'lo', 'parts': [['hundreds of lorries', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '成百上千辆卡车', 'gl': '宾语', 'ps': [100, 101, 102]},
    {'id': 'cf', 'parts': [['to carry food', 'ink']], 'kind': 'mod', 'head': 'ut', 'q': 'To do what? 用这么多卡车做什么？', 'g': '运送食物', 'gl': '真正的主语（不定式）', 'ps': [103, 104, 105]},
    {'id': 'bc', 'parts': [['between the two cities,', 'ink']], 'kind': 'mod', 'head': 'cf', 'q': 'Between where? 在哪儿之间？', 'g': '在两座城市之间', 'gl': '地点状语', 'ps': R(106, 109)},
    {'id': 'nw', 'parts': [['but now it takes only two or three ', 'ink'], ['trains,”', 'bal']], 'kind': 'next', 'ref': 'bal', 'g': '但是现在只需要两三列火车', 'gl': '并列分句（but 表转折：以前 ↔ 现在）', 'ps': R(110, 118)},
    {'id': 'sd', 'parts': [['said a ', 'ink'], ['supermarket manager.', 'folk']], 'kind': 'next', 'ref': 'folk', 'g': '一位超市经理说', 'gl': '说话人（引语后面的“谁说的”，主谓倒装）', 'ps': R(119, 122)}]},
  marks=[[['under', [2, 3]]], [], [['under', [28, 29]], ['box', [39]], ['under', [45, 46]]], [['under', [59, 60]]], [['box', [66]]], [['box', [80]]], [['under', [88, 90]]], [['under', [97, 98]], ['box', [110]]], [['box', [123, 124, 125]]]],
  actors={'bal': [o3[9], [9], 'the new railway'], 'folk': [o3[1], [0, 1], 'local Kenyans'], 'chopin': [o3[102], [100, 101, 102], 'lorries']},
  routes={'folk': {0: 'Local Kenyans', 1: 'Local Kenyans', 11: 'a government worker', 12: 'a government worker', 49: 'a businessman', 121: 'a supermarket manager', 122: 'a supermarket manager'},
          'bal': {26: 'Many changes', 27: 'Many changes', 78: 'on time', 79: 'on time', 114: 'only two or three trains', 118: 'only two or three trains'},
          'chopin': {100: 'hundreds of lorries', 102: 'hundreds of lorries', 130: 'more fresh food', 131: 'more fresh food'}})

# ── 第 4 段：两国离得远，但这条铁路说明不同的国家能一起建设更好的世界
n4, o4 = notes('p4', 24)
P['p4'] = dict(no=4, sent=[[0, 23]],
  chunks=[R(0, 3), R(4, 9), R(10, 12), R(13, 15), R(16, 18), R(19, 23)],
  refs={'bal': [[11]], 'folk': [[1], [3], [15]], 'chopin': []},
  note=n4, noteOf=o4,
  anat={0: [
    {'id': 'rw', 'parts': [['the railway', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '这条铁路', 'gl': '主语', 'ps': [10, 11]},
    {'id': 'sh', 'parts': [['shows', 'ink']], 'kind': 'trunk', 'g': '表明；说明', 'gl': '谓语', 'ps': [12]},
    {'id': 'hw', 'parts': [['how different ', 'ink'], ['countries', 'folk'], [' can work together', 'ink']], 'kind': 'trunk', 'ref': 'folk', 'g': '不同的国家能怎样一起合作', 'gl': '宾语从句（how 引导）', 'ps': R(13, 18)},
    {'id': 'tb', 'parts': [['to build a better world.', 'ink']], 'kind': 'mod', 'head': 'hw', 'q': 'What for? 一起合作为了什么？', 'g': '去建设一个更美好的世界', 'gl': '目的状语（不定式）', 'ps': R(19, 23)},
    {'id': 'al', 'parts': [['Although ', 'ink'], ['China', 'folk'], [' and ', 'ink'], ['Kenya', 'folk'], [' are far away from each other,', 'ink']], 'kind': 'next', 'ref': 'folk', 'g': '虽然中国和肯尼亚相距很远', 'gl': '让步状语从句（although：虽然）', 'ps': R(0, 9)}]},
  marks=[[['box', [0]]]],
  actors={'bal': [o4[11], [10, 11], 'the railway'], 'folk': [o4[15], [14, 15], 'different countries']},
  routes={'folk': {5: 'far away from each other', 9: 'far away from each other', 17: 'work together', 18: 'work together'},
          'bal': {20: 'build a better world', 23: 'build a better world'}, 'chopin': {}})
