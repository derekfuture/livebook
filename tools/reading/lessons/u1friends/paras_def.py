"""Per-paragraph data, 七上 Unit 1 Section B 1b（Making new friends 下的两条帖子）。
段的顺序照课本这一页的版面：上面 Pauline Lee（11:35）一条，下面 Peter Brown（13:40）一条。
帖子的名字栏、时间（Pauline Lee 11:35 这类）不朗读、不能点（只算正文）。
单元语法：一般现在时的 be（am / is / are）说个人信息，人称代词和物主代词（I … my、she … her）。"""
R = lambda a, b: list(range(a, b + 1))
P = {}
# 颜色槽沿用引擎的名字：folk（红）= Pauline；chopin（金）= 鹦鹉 Coco；bal（蓝）= Peter
# 标记：方框 = be 动词（I’m 里的 am、It’s 里的 is、is）；下划线 = 词块
def rows(*rs):
    note = {f'w{i}': list(r) for i, r in enumerate(rs)}
    return note, {i: f'w{i}' for i in range(len(rs))}
def name(n, no, ids, text, ipa, zh):          # 几个词的名字（Pauline Lee、Beijing roast duck）共用一条：点哪个都读整个名字
    a = ids[0]; n[f'w{a}'] = [text, ipa, 'n.', zh]
    for b in ids[1:]: no[b] = f'w{a}'; del n[f'w{b}']
IM = ('I’m', '/aɪm/', 'pron.', '我是（I am 的缩写）')
I_ = ('I', '/aɪ/', 'pron.', '我')
MY = ('my', '/maɪ/', 'det.', '我的')
A = ('a', '/ə/', 'det.', '一（个、只）')
IS = ('is', '/ɪz/', 'v.', '是')
YEARS = ('years', '/jɪəz/', 'n.', '年（… years old ……岁）')
OLD = ('old', '/əʊld/', 'adj.', '……岁的')
LIVE = ('live', '/lɪv/', 'v.', '居住；住')
IN = ('in', '/ɪn/', 'prep.', '在（某地）')
WITH = ('with', '/wɪð/', 'prep.', '和……一起')
FAMILY = ('family', '/ˈfæməli/', 'n.', '家；家人')
FAV = ('favourite', '/ˈfeɪvərɪt/', 'adj.', '最喜欢的')
AND = ('and', '/ənd/', 'conj.', '和；而且')
YOU = ('you', '/juː/', 'pron.', '你')
TO = ('to', '/tə/', 'part.', '（不定式符号）')
BE = ('be', '/biː/', 'v.', '是；成为')
FRIEND = ('friend', '/frend/', 'n.', '朋友')
PLAY = ('play', '/pleɪ/', 'v.', '打（球）')
# ── 第 1 段（Pauline Lee 11:35）：新加坡，她家；名字、年龄、住在哪、一大家子、鹦鹉 Coco、最喜欢网球、放学后和朋友打球；问我们愿不愿意做朋友
n, no = rows(
    ('Hi', '/haɪ/', 'interj.', '你好；嗨'), IM, ('Pauline', '', 'n.', ''), ('Lee', '', 'n.', ''), AND, IM, ('14', '/ˌfɔːˈtiːn/', 'num.', '十四'), YEARS, OLD,
    I_, LIVE, IN, ('Singapore', '/ˌsɪŋəˈpɔː/', 'n.', '新加坡'), WITH, MY, ('big', '/bɪɡ/', 'adj.', '大的'), FAMILY,
    I_, ('have', '/hæv/', 'v.', '有；养（宠物）'), A, ('pet', '/pet/', 'n.', '宠物'),
    ('It’s', '/ɪts/', 'pron.', '它是（it is 的缩写）'), A, ('parrot', '/ˈpærət/', 'n.', '鹦鹉'),
    ('Her', '/hɜː/', 'det.', '她的（指鹦鹉）'), ('name', '/neɪm/', 'n.', '名字'), IS, ('Coco', '/ˈkəʊkəʊ/', 'n.', '科科（鹦鹉的名字）'),
    ('She', '/ʃiː/', 'pron.', '她（指 Coco）'), ('can', '/kən/', 'modal', '能；会'), ('speak', '/spiːk/', 'v.', '说（某种语言）'), ('some', '/sʌm/', 'det.', '一些'), ('Chinese', '/ˌtʃaɪˈniːz/', 'n.', '汉语；中文'),
    ('My', '/maɪ/', 'det.', '我的'), FAV, ('sport', '/spɔːt/', 'n.', '体育运动'), IS, ('tennis', '/ˈtenɪs/', 'n.', '网球（运动）'),
    I_, ('often', '/ˈɒfn/', 'adv.', '经常'), PLAY, ('it', '/ɪt/', 'pron.', '它（指网球）'), WITH, MY, ('friends', '/frendz/', 'n.', '朋友（复数）'), ('after', '/ˈɑːftə/', 'prep.', '在……以后'), ('school', '/skuːl/', 'n.', '上学；学校（after school 放学后）'),
    ('Do', '/duː/', 'aux.', '（助动词：把句子变成一般疑问句）'), YOU, ('want', '/wɒnt/', 'v.', '想要'), TO, BE, MY, FRIEND)
name(n, no, [2, 3], 'Pauline Lee', '/pɔːˈliːn liː/', '保利娜·李（人名）')
P['p1'] = dict(no=1, sent=[[0, 8], [9, 16], [17, 20], [21, 23], [24, 27], [28, 32], [33, 37], [38, 46], [47, 53]],
  chunks=[[0], [1, 2, 3], [4, 5], [6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20], [21, 22, 23], [24, 25, 26, 27], [28, 29, 30], [31, 32], [33, 34, 35], [36, 37], [38, 39, 40, 41], [42, 43, 44], [45, 46], [47, 48, 49], [50, 51, 52, 53]],
  refs={'folk': [[2, 3], [9], [17], [38]], 'chopin': [[21], [23], [24], [27], [28]]},
  note=n, noteOf=no, anat={},
  marks=[[['box', [1, 5]], ['under', [6, 7, 8]]], [['under', [10, 11, 12]], ['under', [13, 14, 15, 16]]], [['under', [18, 19, 20]]], [['box', [21]]], [['box', [26]]], [['under', [30, 31, 32]]], [['box', [36]], ['under', [34, 35]]], [['under', [40, 41]], ['under', [45, 46]]], [['under', [49, 50, 51, 52, 53]]]],
  actors={'folk': ['pauline', [2, 3], 'Pauline Lee'], 'chopin': ['coco', [27], 'Coco']},
  routes={'folk': {6: '14 years old', 8: '14 years old', 45: 'after school', 46: 'after school'},
          'chopin': {10: 'live in Singapore', 12: 'live in Singapore', 23: 'a parrot', 30: 'speak some Chinese', 32: 'speak some Chinese'}})
# ── 第 2 段（Peter Brown 13:40）：北京，他家；名字、年龄、来自伦敦、现在住北京、最喜欢北京烤鸭和长城、喜欢音乐弹吉他；问我们愿不愿意做朋友
n, no = rows(
    ('Hi', '/haɪ/', 'interj.', '你好；嗨'), ('there', '/ðeə/', 'adv.', '（Hi there! 大家好）'),
    ('My', '/maɪ/', 'det.', '我的'), ('name', '/neɪm/', 'n.', '名字'), IS, ('Peter', '', 'n.', ''), ('Brown', '', 'n.', ''),
    IM, ('13', '/ˌθɜːˈtiːn/', 'num.', '十三'), YEARS, OLD,
    IM, ('from', '/frɒm/', 'prep.', '来自'), ('London', '/ˈlʌndən/', 'n.', '伦敦（英国首都）'), ('in', '/ɪn/', 'prep.', '在……（里）'), ('the', '/ðə/', 'det.', '（UK 前用 the）'), ('UK', '/ˌjuː ˈkeɪ/', 'n.', '英国'),
    ('Now', '/naʊ/', 'adv.', '现在'), I_, LIVE, IN, ('Beijing', '/ˌbeɪˈdʒɪŋ/', 'n.', '北京'), WITH, MY, FAMILY,
    ('My', '/maɪ/', 'det.', '我的'), FAV, ('food', '/fuːd/', 'n.', '食物'), IS, ('Beijing', '', 'n.', ''), ('roast', '', 'n.', ''), ('duck', '', 'n.', ''),
    AND, MY, FAV, ('place', '/pleɪs/', 'n.', '地方'), IS, ('the', '', 'n.', ''), ('Great', '', 'n.', ''), ('Wall', '', 'n.', ''),
    I_, ('like', '/laɪk/', 'v.', '喜欢'), ('music', '/ˈmjuːzɪk/', 'n.', '音乐'), AND, I_, ('play', '/pleɪ/', 'v.', '弹（乐器）'), ('the', '/ðə/', 'det.', '（乐器前用 the）'), ('guitar', '/ɡɪˈtɑː/', 'n.', '吉他'),
    ('Would', '/wʊd/', 'modal', '想；愿意（would like to 礼貌地问）'), YOU, ('like', '/laɪk/', 'v.', '（would like to 想要；愿意）'), TO, BE, MY, FRIEND)
name(n, no, [5, 6], 'Peter Brown', '/ˈpiːtə braʊn/', '彼得·布朗（人名）')
name(n, no, [29, 30, 31], 'Beijing roast duck', '/ˌbeɪˈdʒɪŋ rəʊst dʌk/', '北京烤鸭')
name(n, no, [37, 38, 39], 'the Great Wall', '/ðə ˌɡreɪt ˈwɔːl/', '长城')
P['p2'] = dict(no=2, sent=[[0, 1], [2, 6], [7, 10], [11, 16], [17, 24], [25, 39], [40, 47], [48, 54]],
  chunks=[[0, 1], [2, 3], [4, 5, 6], [7, 8, 9, 10], [11, 12, 13], [14, 15, 16], [17], [18, 19, 20, 21], [22, 23, 24], [25, 26, 27], [28, 29, 30, 31], [32, 33, 34, 35], [36, 37, 38, 39], [40, 41, 42], [43, 44, 45, 46, 47], [48, 49, 50], [51, 52, 53, 54]],
  refs={'bal': [[5, 6], [11], [18], [40], [44]]},
  note=n, noteOf=no,
  anat={3: [
    {'id': 'i', 'parts': [['I’m', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我是（I am）', 'gl': '主语＋系动词', 'ps': [11]},
    {'id': 'lon', 'parts': [['from London,', 'ink']], 'kind': 'trunk', 'g': '来自伦敦', 'gl': '表语（from ＋ 地方：来自哪里）', 'ps': [12, 13]},
    {'id': 'uk', 'parts': [['in the UK.', 'ink']], 'kind': 'mod', 'head': 'lon', 'q': 'Where is London? 伦敦在哪儿？', 'g': '在英国', 'gl': '介词短语，补充说明 London 在哪里', 'ps': [14, 15, 16]}],
    5: [
    {'id': 'a', 'parts': [['My favourite food is Beijing roast duck,', 'ink']], 'kind': 'trunk', 'g': '我最喜欢的食物是北京烤鸭', 'gl': '第一个分句（主语 my favourite food ＋ 系动词 is ＋ 表语）', 'ps': R(25, 31)},
    {'id': 'b', 'parts': [['and my favourite place is the Great Wall.', 'ink']], 'kind': 'next', 'q': 'and：接着说第二件', 'g': '而且我最喜欢的地方是长城', 'gl': '第二个分句（and 把两个分句连起来）', 'ps': R(32, 39)}]},
  marks=[[], [['box', [4]]], [['box', [7]], ['under', [8, 9, 10]]], [['box', [11]], ['under', [12, 13]]], [['under', [19, 20, 21]], ['under', [22, 23, 24]]], [['box', [28, 36]], ['under', [26, 27]], ['under', [34, 35]]], [['under', [45, 46, 47]]], [['under', [48, 50, 51, 52, 53, 54]]]],
  actors={'bal': ['peter', [5, 6], 'Peter Brown']},
  routes={'bal': {8: '13 years old', 10: '13 years old', 12: 'from London', 13: 'from London', 19: 'live in Beijing', 21: 'live in Beijing'},
          'chopin': {29: 'Beijing roast duck', 31: 'Beijing roast duck', 38: 'the Great Wall', 39: 'the Great Wall'}})
