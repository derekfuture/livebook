"""Per-paragraph data, 八下 Unit 6 Section B 1b (Nancy's email: Re: How's life in France?)."""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
# 六段：巴黎的阁楼房间 → 上个月那场聚会的公寓（第 2—6 段的例子都在这里）→ 第 6 段末尾 Diana 走进巴黎街头
# 三个颜色槽沿用引擎的名字：bal（蓝）= Nancy；folk（红）= 她的朋友（聚会的主人）；chopin（金）= 这一刻的强调物（钟、礼物、衣着、问号、Diana）
# 标记：方框 = 状语从句的连词（so … that、unless、as soon as、if、when、after）；下划线 = -ed / -ing 形容词（surprised、embarrassed、surprising、embarrassing）
# 单元语法：so … that（结果）、unless（条件）、as soon as（时间）引导的状语从句；-ed / -ing 形容词
# 邮件头（To、From、Subject）、称呼 Hi Diana、署名 Nancy 不朗读、不能点；结尾的 Au revoir! 读（她用法语收尾，正好接上这一段说的 use French）
# note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份
_WC = None
for _p in ('tools/reading/lessons/u6culture/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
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

# ── 第 1 段：阁楼房间。收到 Diana 的信很高兴；巴黎的生活不错；一开始有点孤单，现在开始交朋友；朋友们帮她了解这里的习俗（在上个月一场聚会上出了几次丑以后）；她想分享几条建议
n1, o1 = notes('p1', 56)
P['p1'] = dict(no=1, sent=[[0, 6], [7, 12], [13, 26], [27, 47], [48, 55]],
  chunks=[R(0, 2), R(3, 6), R(7, 9), R(10, 12), R(13, 17), R(18, 19), R(20, 22), R(23, 26), R(27, 29), R(30, 32), R(33, 36), R(37, 42), R(43, 47), R(48, 49), R(50, 53), R(54, 55)],
  refs={'bal': [[13], [21], [29], [38], [48]], 'folk': [[26], [27]], 'chopin': [[41, 42], [45]]},
  note=n1, noteOf=o1,
  marks=[[], [], [], [['box', [37]], ['under', [41]]], []],
  actors={'bal': [o1[13], [13], 'Nancy'], 'folk': [o1[26], [26], 'friends'], 'chopin': [o1[45], [45], 'party']},
  routes={'bal': {17: 'a little lonely', 24: 'make some friends', 25: 'make some friends', 26: 'make some friends'},
          'chopin': {41: 'embarrassing experiences', 42: 'embarrassing experiences'}})

# ── 第 2 段：第一条，别早到。准时或晚几分钟正常，早到会添麻烦；她提前 10 分钟到了——本以为这样才礼貌；朋友见到她很吃惊，他还在准备
n2, o2 = notes('p2', 57)
P['p2'] = dict(no=2, sent=[[0, 7], [8, 24], [25, 33], [34, 41], [42, 50], [51, 56]],
  chunks=[R(0, 0), R(1, 4), R(5, 7), R(8, 9), R(10, 13), R(14, 18), R(19, 21), R(22, 24), R(25, 25), R(26, 30), R(31, 33), R(34, 38), R(39, 40), R(41, 41), R(42, 45), R(46, 47), R(48, 50), R(51, 54), R(55, 56)],
  refs={'bal': [[26], [50]], 'folk': [[43, 44], [51]], 'chopin': [[12, 13], [28, 29]]},
  note=n2, noteOf=o2,
  marks=[[], [], [], [], [['under', [47]]], []],
  actors={'bal': [o2[26], [26], 'Nancy'], 'folk': [o2[44], [44], 'friend'], 'chopin': [o2[13], [13], 'time']},
  routes={'chopin': {3: 'arrive early', 4: 'arrive early', 12: 'on time', 13: 'on time'},
          'folk': {46: 'so surprised', 47: 'so surprised', 54: 'getting everything ready', 55: 'getting everything ready', 56: 'getting everything ready'}})

# ── 第 3 段：第二条，带礼物。她去朋友的聚会什么也没带；不是他的生日，可别人都带了巧克力或花来谢他；她很尴尬
n3, o3 = notes('p3', 44)
P['p3'] = dict(no=3, sent=[[0, 10], [11, 20], [21, 39], [40, 43]],
  chunks=[R(0, 0), R(1, 2), R(3, 6), R(7, 10), R(11, 16), R(17, 20), R(21, 24), R(25, 28), R(29, 33), R(34, 36), R(37, 39), R(40, 43)],
  refs={'bal': [[12], [17], [40]], 'folk': [[14, 15], [23], [36]], 'chopin': [[6], [29], [31], [33]]},
  note=n3, noteOf=o3,
  marks=[[['box', [7]]], [['box', [11]]], [], [['under', [43]]]],
  actors={'bal': [o3[12], [12], 'Nancy'], 'folk': [o3[15], [15], 'friend'], 'chopin': [o3[6], [6], 'gift']},
  routes={'chopin': {4: 'bring a gift', 5: 'bring a gift', 6: 'bring a gift', 31: 'chocolates or flowers', 32: 'chocolates or flowers', 33: 'chocolates or flowers'},
          'bal': {18: 'didn’t bring anything', 19: 'didn’t bring anything', 20: 'didn’t bring anything', 42: 'so embarrassed', 43: 'so embarrassed'}})

# ── 第 4 段：第三条，穿得合场合。那场聚会上大家都穿得很讲究，让她吃惊；夏天，她只穿了件简单的衬衫和短裤；别人都穿得那么好，她觉得自己很傻
n4, o4 = notes('p4', 47)
P['p4'] = dict(no=4, sent=[[0, 9], [10, 22], [23, 35], [36, 46]],
  chunks=[R(0, 0), R(1, 4), R(5, 6), R(7, 9), R(10, 12), R(13, 15), R(16, 17), R(18, 22), R(23, 25), R(26, 30), R(31, 35), R(36, 40), R(41, 42), R(43, 46)],
  refs={'bal': [[27], [44]], 'folk': [[20], [37, 38]], 'chopin': [[15], [33], [35]]},
  note=n4, noteOf=o4,
  anat={3: [
    {'id': 'ev', 'parts': [['But everyone else', 'ink']], 'kind': 'trunk', 'g': '但是其他每个人', 'gl': '主语（But 是连词）', 'ps': [36, 37, 38]},
    {'id': 'wd', 'parts': [['was dressed', 'ink']], 'kind': 'trunk', 'g': '穿着；打扮得', 'gl': '系动词＋表语（be dressed 穿着）', 'ps': [39, 40]},
    {'id': 'sw', 'parts': [['so well', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '那么好', 'gl': '状语（so 修饰 well，说穿得好到什么程度）', 'ps': [41, 42]},
    {'id': 'th', 'parts': [['that ', 'ink'], ['I', 'bal'], [' felt silly.', 'ink']], 'kind': 'mod', 'head': 'sw', 'ref': 'bal', 'q': 'So well that what? 好到怎样的结果？', 'g': '以至于我觉得自己很傻', 'gl': '结果状语从句（so … that 引导：so 后面是原因，that 后面是结果）', 'ps': R(43, 46)}]},
  marks=[[], [['under', [15]]], [], [['box', [41]], ['box', [43]]]],
  actors={'bal': [o4[27], [27], 'Nancy'], 'folk': [o4[20], [20], 'everyone'], 'chopin': [o4[33], [33], 'blouse']},
  routes={'chopin': {6: 'dress for the occasion', 7: 'dress for the occasion', 8: 'dress for the occasion', 9: 'dress for the occasion', 15: 'surprising'},
          'bal': {33: 'a simple blouse and shorts', 34: 'a simple blouse and shorts', 35: 'a simple blouse and shorts', 41: 'so well that I felt silly', 42: 'so well that I felt silly', 43: 'so well that I felt silly', 46: 'so well that I felt silly'}})

# ── 第 5 段：第四条，不熟别问私事。很多法国人很注重隐私，不喜欢别人问年龄、家庭、结没结婚、挣多少钱；吃的和文化是安全的话题
n5, o5 = notes('p5', 51)
P['p5'] = dict(no=5, sent=[[0, 13], [14, 19], [20, 42], [43, 50]],
  chunks=[R(0, 0), R(1, 3), R(4, 7), R(8, 13), R(14, 16), R(17, 19), R(20, 23), R(24, 27), R(28, 30), R(31, 32), R(33, 36), R(37, 42), R(43, 46), R(47, 50)],
  refs={'bal': [], 'folk': [[11, 12]], 'chopin': [[6, 7], [16], [30], [32], [36], [40]]},
  note=n5, noteOf=o5,
  anat={0: [
    {'id': 'fo', 'parts': [['Fourth,', 'ink']], 'kind': 'next', 'g': '第四（条）', 'gl': '状语（序数词放在句首，表示第四条）', 'ps': [0]},
    {'id': 'it', 'parts': [['it’s', 'ink']], 'kind': 'trunk', 'g': '（它）是', 'gl': '形式主语＋系动词（it is 的缩写；it 指后面的 not to ask …）', 'ps': [1]},
    {'id': 'be', 'parts': [['best', 'ink']], 'kind': 'trunk', 'g': '最好的', 'gl': '表语', 'ps': [2]},
    {'id': 'nt', 'parts': [['not to ask ', 'ink'], ['personal questions', 'chopin']], 'kind': 'mod', 'head': 'it', 'ref': 'chopin', 'q': 'What is best? 什么最好？', 'g': '不问私人问题', 'gl': '真正的主语（不定式的否定 not to do；放到后面，句首用 it 占位）', 'ps': R(3, 7)},
    {'id': 'un', 'parts': [['unless you know ', 'ink'], ['the person', 'folk'], [' well.', 'ink']], 'kind': 'mod', 'head': 'nt', 'ref': 'folk', 'q': 'Unless what? 除非怎样？', 'g': '除非你和这个人很熟', 'gl': '条件状语从句（unless 引导，意思是“如果不……”：不熟就别问，熟了才可以）', 'ps': R(8, 13)}]},
  marks=[[['box', [8]]], [], [['box', [24]], ['box', [33]]], []],
  actors={'bal': [o5[9], [9], 'you'], 'folk': [o5[12], [12], 'person'], 'chopin': [o5[7], [7], 'questions']},
  routes={'chopin': {5: 'personal questions', 6: 'personal questions', 7: 'personal questions', 48: 'safe conversation topics', 49: 'safe conversation topics', 50: 'safe conversation topics'},
          'folk': {8: 'unless you know the person well', 10: 'unless you know the person well', 13: 'unless you know the person well'}})

# ── 第 6 段：最后也很重要，尽量说法语。这里很多人说英语，可你说法语就能和他们更亲近；法语在他们的文化里很重要；一句简单的 merci 就很管用；你一到这里就明白了。Au revoir!
n6, o6 = notes('p6', 60)
P['p6'] = dict(no=6, sent=[[0, 11], [12, 29], [30, 35], [36, 46], [47, 57], [58, 59]],
  chunks=[R(0, 3), R(4, 8), R(9, 11), R(12, 14), R(15, 17), R(18, 20), R(21, 23), R(24, 25), R(26, 29), R(30, 32), R(33, 35), R(36, 38), R(39, 42), R(43, 46), R(47, 51), R(52, 57), R(58, 59)],
  refs={'bal': [[36], [50]], 'folk': [[14], [25]], 'chopin': [[55], [42]]},
  note=n6, noteOf=o6,
  anat={1: [
    {'id': 'c1', 'parts': [['Lots of people speak English here,', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '这里很多人说英语', 'gl': '并列句的前一个分句（主语＋谓语＋宾语＋地点状语）', 'ps': R(12, 17)},
    {'id': 'by', 'parts': [['but you', 'ink']], 'kind': 'trunk', 'g': '但是你', 'gl': '主语（but 连接两个分句，表示转折）', 'ps': [18, 19]},
    {'id': 'cd', 'parts': [['can develop', 'ink']], 'kind': 'trunk', 'g': '能建立', 'gl': '情态动词＋谓语', 'ps': [20, 21]},
    {'id': 'cr', 'parts': [['closer relationships', 'ink']], 'kind': 'trunk', 'g': '更亲近的关系', 'gl': '宾语', 'ps': [22, 23]},
    {'id': 'wt', 'parts': [['with ', 'ink'], ['them', 'folk']], 'kind': 'mod', 'head': 'cr', 'ref': 'folk', 'q': 'Relationships with whom? 和谁的关系？', 'g': '和他们（这里的人）', 'gl': '定语（介词短语，修饰 relationships）', 'ps': [24, 25]},
    {'id': 'if', 'parts': [['if ', 'ink'], ['you', 'bal'], [' use French.', 'ink']], 'kind': 'mod', 'head': 'cd', 'ref': 'bal', 'q': 'On what condition? 在什么条件下？', 'g': '如果你说法语', 'gl': '条件状语从句（if 引导；这里从句放在主句后面）', 'ps': R(26, 29)}]},
  marks=[[['box', [9]]], [['box', [26]]], [], [], [['box', [52, 53, 54]]], []],
  actors={'bal': [o6[36], [36], 'Nancy'], 'folk': [o6[14], [14], 'people'], 'chopin': [o6[55], [55], 'Diana']},
  routes={'bal': {7: 'use French', 8: 'use French', 42: '“merci”', 58: 'Au revoir!', 59: 'Au revoir!'},
          'folk': {22: 'closer relationships', 23: 'closer relationships', 43: 'goes a long way', 46: 'goes a long way'},
          'chopin': {52: 'as soon as', 53: 'as soon as', 54: 'as soon as'}})
