"""Per-paragraph data, 九上 Unit 3 Section B 1b（How to Become a Successful Learner）。课本六段：总起（人人都能学好）+ 五条做法（成长型思维、练习、同伴、学习材料、终身学习），段首句是主旨。
三个颜色槽沿用引擎的名字：folk（红）= 学习的人（学生、learners、everyone、people）；bal（蓝）= 说出 that 后面那件事的（Experts、Studies、Research）——宾语从句的主句主语；chopin（金）= 路上帮人学的（老师、教练、学习材料、工具和资源）
标记：方框 = 串起文章组织的词（first、also、In addition、Finally，以及 However、First、Second、Since、but）；下划线 = 引出宾语从句的 tell … that / show(s) that
单元语法：宾语从句（that 引导）
note（旧格式词卡、单词发音）由 mk_data.py 写出的 wordcards.json 逐词生成，词卡只在 mk_data.py 里手写一份"""
import json, os
R = lambda a, b: list(range(a, b + 1))
P = {}
_WC = None
for _p in ('tools/reading/lessons/u3learner/wordcards.json', os.path.join(os.getcwd(), 'wordcards.json')):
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

# ── 第 1 段：起点上每个人手里都有一点光；路标亮，前面的路展开；有几个人坐在起点不动，手里的光暗着
n1, o1 = notes('p1', 34)
P['p1'] = dict(no=1, sent=[[0, 5], [6, 21], [22, 33]],
  chunks=[R(0, 1), R(2, 5), R(6, 11), R(12, 14), R(15, 18), R(19, 21), R(22, 22), R(23, 28), R(29, 33)],
  refs={'folk': [[0], [16], [21], [24]], 'bal': [[6]], 'chopin': []},
  note=n1, noteOf=o1,
  anat={1: [
    {'id': 'ex', 'parts': [['Experts', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '专家们', 'gl': '主语', 'ps': [6]},
    {'id': 'wt', 'parts': [['will tell', 'ink']], 'kind': 'trunk', 'g': '会告诉', 'gl': '谓语', 'ps': [12, 13]},
    {'id': 'yo', 'parts': [['you', 'ink']], 'kind': 'trunk', 'g': '你（泛指每个人）', 'gl': '间接宾语', 'ps': [14]},
    {'id': 'th', 'parts': [['that ', 'ink'], ['anyone', 'folk'], [' can become a successful learner.', 'ink']], 'kind': 'trunk', 'ref': 'folk', 'g': '任何人都能成为成功的学习者', 'gl': '直接宾语（that 引导的宾语从句）', 'ps': R(15, 21)},
    {'id': 'on', 'parts': [['on the science of learning', 'ink']], 'kind': 'mod', 'head': 'ex', 'q': 'Experts on what? 哪方面的专家？', 'g': '研究学习这门科学的', 'gl': '定语（介词短语，放在名词后面）', 'ps': R(7, 11)}]},
  marks=[[], [['under', [13, 14, 15]]], [['box', [22]]]],
  actors={'folk': [o1[0], [0], 'everyone'], 'bal': [o1[6], [6], 'experts']},
  routes={'folk': {3: 'the ability to learn', 5: 'the ability to learn', 16: 'anyone', 20: 'a successful learner', 21: 'a successful learner'},
          'bal': {13: 'will tell you that', 15: 'will tell you that'},
          'chopin': {26: 'do not realize', 27: 'do not realize', 32: 'have trouble learning', 33: 'have trouble learning'}})

# ── 第 2 段：成长型思维。路标亮，上坡那一段路展开；手里的光亮起来；坡顶插上小旗；迈步；大石头挡路，爬过去；被绊了一下，绊脚石变成往上的一级台阶
n2, o2 = notes('p2', 52)
P['p2'] = dict(no=2, sent=[[0, 16], [17, 23], [24, 33], [34, 51]],
  chunks=[R(0, 2), R(3, 10), R(11, 16), R(17, 20), R(21, 23), R(24, 26), R(27, 28), R(29, 30), R(31, 33), R(34, 38), R(39, 40), R(41, 44), R(45, 48), R(49, 51)],
  refs={'bal': [[0]], 'folk': [[10], [34]], 'chopin': []},
  note=n2, noteOf=o2,
  marks=[[['under', [1, 2]], ['box', [4]]], [], [], []],
  actors={'bal': [o2[0], [0], 'studies'], 'folk': [o2[34], [34], 'people']},
  routes={'bal': {1: 'show that', 2: 'show that'},
          'folk': {15: 'a growth mindset', 16: 'a growth mindset', 21: 'believing in yourself', 23: 'believing in yourself', 39: 'see mistakes as chances', 42: 'see mistakes as chances'},
          'chopin': {27: 'setting goals', 28: 'setting goals', 29: 'taking action', 30: 'taking action', 32: 'meeting challenges', 33: 'meeting challenges'}})

# ── 第 3 段：练习。路标亮，台阶那一段路展开；练一次上一级；台阶变陡；教练走在旁边，示范、点头
n3, o3 = notes('p3', 56)
P['p3'] = dict(no=3, sent=[[0, 8], [9, 16], [17, 25], [26, 39], [40, 55]],
  chunks=[R(0, 3), R(4, 8), R(9, 12), R(13, 16), R(17, 19), R(20, 25), R(26, 30), R(31, 33), R(34, 39), R(40, 43), R(44, 48), R(49, 51), R(52, 55)],
  refs={'bal': [[0]], 'folk': [[11], [15], [17]], 'chopin': [[36], [39], [40]]},
  note=n3, noteOf=o3,
  marks=[[['box', [1]], ['under', [2, 3]]], [], [], [], []],
  actors={'bal': [o3[0], [0], 'research'], 'chopin': [o3[39], [38, 39], 'a coach']},
  routes={'bal': {2: 'shows that', 3: 'shows that'},
          'folk': {10: 'the more we practise', 12: 'the more we practise', 13: 'the better we learn', 16: 'the better we learn', 22: 'new and difficult things', 25: 'new and difficult things'},
          'chopin': {32: 'get guidance', 33: 'get guidance', 53: 'feedback and advice', 55: 'feedback and advice'}})

# ── 第 4 段：同伴。路标亮，几个同学走过来一起走；互相拉一把过沟；一起往坡上赶；手里的光都亮起来
n4, o4 = notes('p4', 49)
P['p4'] = dict(no=4, sent=[[0, 19], [20, 30], [31, 40], [41, 48]],
  chunks=[R(0, 1), R(2, 4), R(5, 7), R(8, 12), R(13, 14), R(15, 19), R(20, 20), R(21, 23), R(24, 26), R(27, 30), R(31, 31), R(32, 37), R(38, 40), R(41, 44), R(45, 48)],
  refs={'bal': [[2]], 'folk': [[5], [14], [24], [32], [47]], 'chopin': []},
  note=n4, noteOf=o4,
  marks=[[['box', [0, 1]], ['under', [3, 4]]], [['box', [20]]], [['box', [31]]], []],
  actors={'bal': [o4[2], [2], 'studies'], 'folk': [o4[14], [13, 14], 'other students']},
  routes={'bal': {3: 'show that', 4: 'show that'},
          'folk': {10: 'hang out with', 12: 'hang out with', 17: 'serious about study', 19: 'serious about study', 27: 'learn from each other', 30: 'learn from each other', 34: 'challenged to do better', 37: 'challenged to do better'},
          'chopin': {}})

# ── 第 5 段：学习材料。歇脚的亭子，桌上有课本、平板、电脑；网上涌来一大堆屏幕；他想一想，挑几样放进背包，其余的留下
n5, o5 = notes('p5', 62)
P['p5'] = dict(no=5, sent=[[0, 10], [11, 24], [25, 48], [49, 61]],
  chunks=[R(0, 3), R(4, 7), R(8, 10), R(11, 14), R(15, 17), R(18, 21), R(22, 24), R(25, 29), R(30, 34), R(35, 40), R(41, 43), R(44, 48), R(49, 51), R(52, 56), R(57, 61)],
  refs={'folk': [[1]], 'chopin': [[7], [19], [21], [24], [31], [54], [56]], 'bal': []},
  note=n5, noteOf=o5,
  anat={2: [
    {'id': 'it', 'parts': [['it', 'ink']], 'kind': 'trunk', 'g': '（形式主语，真正的主语是后面的 to think … and choose …）', 'gl': '形式主语', 'ps': [35]},
    {'id': 'is', 'parts': [['is important', 'ink']], 'kind': 'trunk', 'g': '是重要的', 'gl': '系动词 + 表语', 'ps': [36, 37]},
    {'id': 'tt', 'parts': [['to think carefully and choose wisely', 'ink']], 'kind': 'trunk', 'g': '认真思考、明智地选择', 'gl': '真正的主语（两个不定式，and 并列）', 'ps': R(38, 43)},
    {'id': 'wh', 'parts': [['what and how you study.', 'ink']], 'kind': 'mod', 'head': 'tt', 'q': 'Choose what? 选什么？', 'g': '学什么、怎么学', 'gl': '宾语从句（what、how 引导，作 choose 的宾语）', 'ps': R(44, 48)},
    {'id': 'si', 'parts': [['Since there are so many learning ', 'ink'], ['materials', 'chopin'], [' on the internet,', 'ink']], 'kind': 'next', 'ref': 'chopin', 'g': '既然网上有这么多学习材料', 'gl': '原因状语从句（since：既然；因为）', 'ps': R(25, 34)}]},
  marks=[[['box', [2]]], [], [['box', [25]]], []],
  actors={'folk': [o5[1], [0, 1], 'successful learners'], 'chopin': [o5[7], [6, 7], 'learning materials']},
  routes={'chopin': {6: 'learning materials', 7: 'learning materials', 18: 'new technology', 19: 'new technology', 22: 'not just textbooks', 24: 'not just textbooks', 28: 'so many', 29: 'so many'},
          'folk': {42: 'choose wisely', 43: 'choose wisely', 49: 'take advantage of', 51: 'take advantage of'},
          'bal': {}})

# ── 第 6 段：终身学习。白发老人也边走边读；放慢脚步，看看风景；前方的路翻过一道道山和谷，尽头有光
n6, o6 = notes('p6', 82)
P['p6'] = dict(no=6, sent=[[0, 9], [10, 26], [27, 46], [47, 49], [50, 70], [71, 81]],
  chunks=[R(0, 0), R(1, 3), R(4, 9), R(10, 15), R(16, 20), R(21, 26), R(27, 33), R(34, 38), R(39, 42), R(43, 46), R(47, 49), R(50, 54), R(55, 57), R(58, 64), R(65, 70), R(71, 75), R(76, 81)],
  refs={'folk': [[2], [24]], 'chopin': [[51]], 'bal': []},
  note=n6, noteOf=o6,
  anat={4: [
    {'id': 'rd', 'parts': [['The ', 'ink'], ['road', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '这条路', 'gl': '主语', 'ps': [50, 51]},
    {'id': 'bl', 'parts': [['may be long', 'ink']], 'kind': 'trunk', 'g': '可能很长', 'gl': '谓语（情态动词 may + 系动词 be + 表语）', 'ps': [55, 56, 57]},
    {'id': 'hv', 'parts': [['and may have many mountains and valleys,', 'ink']], 'kind': 'trunk', 'g': '也可能有许多山和山谷', 'gl': '谓语（and 并列的第二个谓语）+ 宾语', 'ps': R(58, 64)},
    {'id': 'ah', 'parts': [['ahead of you', 'ink']], 'kind': 'mod', 'head': 'rd', 'q': 'Which road? 哪条路？', 'g': '在你前面的', 'gl': '定语（放在名词后面）', 'ps': [52, 53, 54]},
    {'id': 'bt', 'parts': [['but it also has great treasure.', 'ink']], 'kind': 'next', 'g': '但它也有巨大的财富', 'gl': '并列分句（but 表转折）', 'ps': R(65, 70)}]},
  marks=[[['box', [0]]], [], [], [], [['box', [65]]], []],
  actors={'folk': [o6[2], [1, 2], 'successful learners'], 'chopin': [o6[51], [50, 51], 'the road']},
  routes={'folk': {16: 'even when they are old', 26: 'even when they are old', 38: 'at your own speed', 42: 'at your own speed', 44: 'enjoy the trip', 46: 'enjoy the trip', 47: 'Never lose heart', 49: 'Never lose heart'},
          'chopin': {61: 'mountains and valleys', 64: 'mountains and valleys', 69: 'great treasure', 70: 'great treasure'},
          'bal': {}})
