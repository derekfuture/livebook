"""Per-paragraph data, 七上 Unit 5 Section B 1b（We Want You! 板上三则社团招新广告）。
段的顺序照课本这一页的版面：左上 Cooking Club → 右上 Book Club → 下面 Nature Club（PDF 抽出的文字顺序是乱的，没照它）。
We Want You! 横幅和三个社团名是标题，不朗读、不能点；每则广告最后的 Email … for more information. 朗读，
邮箱地址照真人念法（at、dot），地址不出词卡、不能点（没有 note，书页上的框挪到页外，面板里由 scenes.js 换成不能点的字）。
“baozi …”的省略号并进 baozi 这个词位（省略号不单独成词）。
单元语法（Grammar Focus，印刷 55 页）：can 说能力（Can you …? / can ＋ 动词原形，不随人称变）。"""
R = lambda a, b: list(range(a, b + 1))
P = {}
# 颜色槽沿用引擎的名字：folk（红）= 这一则广告留邮箱的人（Ma Xiaohui / Bill / Jenny）；chopin（金）= 这一刻说到的那样东西（菜、书、照片）
# 标记：方框 = can；下划线 = 词块
def rows(*rs):
    note = {f'w{i}': list(r) for i, r in enumerate(rs)}
    return note, {i: f'w{i}' for i in range(len(rs))}
def name(n, no, ids, text, ipa, zh, pos='n.'):          # 几个词的名字（Ma Xiaohui、Mapo tofu）共用一条：点哪个都读整个名字
    a = ids[0]; n[f'w{a}'] = [text, ipa, pos, zh]
    for b in ids[1:]: no[b] = f'w{a}'; del n[f'w{b}']
def addr(n, no, i):          # 邮箱地址：不出词卡、不能点
    del n[f'w{i}']; del no[i]
DO = ('Do', '/duː/', 'aux.', '（助动词：帮着构成一般疑问句）')
YOU = ('you', '/juː/', 'pron.', '你；你们')
YOUR = ('your', '/jɔː/', 'det.', '你的；你们的')
CAN = ('can', '/kæn/', 'modal', '能；会')
JOIN = ('Join', '/dʒɔɪn/', 'v.', '加入；参加')
OUR = ('our', '/ˈaʊə/', 'det.', '我们的')
CLUB = ('club', '/klʌb/', 'n.', '俱乐部；社团')
AND = ('and', '/ənd/', 'conj.', '和；并且')
EMAIL = ('Email', '/ˈiːmeɪl/', 'v.', '给……发电子邮件')
AT = ('at', '/ət/', 'prep.', '（发邮件）到（某个地址）')
FOR = ('for', '/fə/', 'prep.', '为了（得到）')
MORE = ('more', '/mɔː/', 'adj.', '更多的')
INFO = ('information', '/ˌɪnfəˈmeɪʃn/', 'n.', '信息；消息')
WE = ('We', '/wiː/', 'pron.', '我们')
TAKE = ('take', '/teɪk/', 'v.', '拍（照片）')
PHOTOS = ('photos', '/ˈfəʊtəʊz/', 'n.', '照片（复数）')
# ── 第 1 段（Cooking Club）：Room 303，星期三下午四点半的烹饪教室
n, no = rows(
    DO, YOU, ('love', '/lʌv/', 'v.', '喜爱；热爱'), ('Chinese', '/ˌtʃaɪˈniːz/', 'adj.', '中国的'), ('food', '/fuːd/', 'n.', '食物'),
    ('Can', '/kæn/', 'modal', '能；会'), YOU, ('cook', '/kʊk/', 'v.', '做饭；烹饪'),
    JOIN, OUR, ('cooking', '/ˈkʊkɪŋ/', 'n.', '烹饪；做饭（cooking club 烹饪社）'), CLUB,
    ('Let’s', '/lets/', 'v.', '让我们（Let us 的缩写）'), ('learn', '/lɜːn/', 'v.', '学；学习'), ('to', '/tə/', 'part.', '（不定式符号）'), ('cook', '/kʊk/', 'v.', '做（饭菜）'), YOUR, ('favourite', '/ˈfeɪvərɪt/', 'adj.', '最喜欢的'), ('Chinese', '/ˌtʃaɪˈniːz/', 'adj.', '中国的'), ('food', '/fuːd/', 'n.', '食物'),
    ('Mapo', '', 'n.', ''), ('tofu', '', 'n.', ''), ('beef', '', 'n.', ''), ('noodles', '', 'n.', ''), ('jiaozi', '/ˈdʒaʊdzɪ/', 'n.', '饺子'), ('baozi', '/ˈbaʊdzɪ/', 'n.', '包子'),
    ('You', '/juː/', 'pron.', '你'), ('name', '/neɪm/', 'v.', '说出……的名字'), ('it', '/ɪt/', 'pron.', '它（You name it! 你说得出的都有）'),
    ('You', '/juː/', 'pron.', '你'), CAN, ('soon', '/suːn/', 'adv.', '很快；不久'), ('cook', '/kʊk/', 'v.', '做饭'), ('for', '/fə/', 'prep.', '为；给'), YOUR, ('family', '/ˈfæməli/', 'n.', '家；家人'),
    JOIN, ('us', '/ʌs/', 'pron.', '我们'), ('in', '/ɪn/', 'prep.', '在（房间）里'), ('Room', '', 'n.', ''), ('303', '', 'n.', ''), ('at', '/ət/', 'prep.', '在（几点）'), ('4:30', '', 'n.', ''), ('p.m.', '', 'n.', ''), ('on', '/ɒn/', 'prep.', '在（星期几）'), ('Wednesdays', '/ˈwenzdeɪz/', 'n.', '（每个）星期三'),
    EMAIL, ('Ma', '', 'n.', ''), ('Xiaohui', '', 'n.', ''), AT, ('addr', '', '', ''), FOR, MORE, INFO)
name(n, no, [20, 21], 'Mapo tofu', '/ˌmɑːpəʊ ˈtəʊfuː/', '麻婆豆腐')
name(n, no, [22, 23], 'beef noodles', '/biːf ˈnuːdlz/', '牛肉面')
name(n, no, [39, 40], 'Room 303', '/ruːm θriː əʊ θriː/', '303 室')
name(n, no, [42, 43], '4:30 p.m.', '/ˌfɔː ˈθɜːti ˌpiː ˈem/', '下午四点半')
name(n, no, [47, 48], 'Ma Xiaohui', '/mɑː ʃaʊˈhweɪ/', '马晓慧（人名）')
addr(n, no, 50)
P['p1'] = dict(no=1, sent=[[0, 4], [5, 7], [8, 11], [12, 19], [20, 25], [26, 28], [29, 35], [36, 45], [46, 53]],
  chunks=[[0, 1, 2], [3, 4], [5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [16, 17, 18, 19], [20, 21], [22, 23], [24], [25], [26, 27, 28], [29, 30, 31, 32], [33, 34, 35], [36, 37], [38, 39, 40], [41, 42, 43], [44, 45], [46, 47, 48], [49, 50], [51, 52, 53]],
  refs={'folk': [[47, 48]]},
  note=n, noteOf=no,
  anat={3: [
    {'id': 'lets', 'parts': [['Let’s', 'ink']], 'kind': 'trunk', 'g': '我们一起（Let us）', 'gl': 'Let’s ＋ 动词原形', 'ps': [12]},
    {'id': 'learn', 'parts': [['learn to cook', 'ink']], 'kind': 'trunk', 'g': '学做（菜）', 'gl': 'learn to do：学做某事', 'ps': [13, 14, 15]},
    {'id': 'food', 'parts': [['your favourite Chinese food.', 'ink']], 'kind': 'mod', 'head': 'learn', 'q': 'Cook what? 做什么？', 'g': '你最喜欢的中国菜', 'gl': '宾语：cook 做的是什么', 'ps': R(16, 19)}]},
  marks=[[['under', [2, 3, 4]]], [['box', [5]]], [['under', [8, 9, 10, 11]]], [['under', [13, 14, 15]]], [], [['under', [26, 27, 28]]], [['box', [30]], ['under', [32, 33, 34, 35]]], [['under', [38, 39, 40]], ['under', [41, 42, 43]], ['under', [44, 45]]], [['under', [51, 52, 53]]]],
  actors={'folk': ['maxh', [47, 48], 'Ma Xiaohui']},
  routes={'chopin': {15: 'learn to cook', 28: 'You name it!'}, 'bal': {35: 'cook for your family'}, 'folk': {40: 'in Room 303', 45: 'on Wednesdays'}})
# ── 第 2 段（Book Club）：星期二放学后的图书馆
n, no = rows(
    DO, YOU, ('like', '/laɪk/', 'v.', '喜欢'), ('reading', '/ˈriːdɪŋ/', 'n.', '阅读；读书'),
    JOIN, OUR, ('book', '/bʊk/', 'n.', '书（book club 读书社）'), CLUB,
    ('It’s', '/ɪts/', 'pron.', '它是（it is 的缩写）'), ('more', '/mɔː/', 'pron.', '更多（more than 不只是）'), ('than', '/ðən/', 'prep.', '比（more than 不只是）'), ('reading', '/ˈriːdɪŋ/', 'n.', '阅读'),
    WE, ('act', '/ækt/', 'v.', '表演（act out 演出来）'), ('out', '/aʊt/', 'adv.', '（act out 表演出来）'), ('stories', '/ˈstɔːriz/', 'n.', '故事（复数）'),
    ('talk', '/tɔːk/', 'v.', '谈；谈论'), ('about', '/əˈbaʊt/', 'prep.', '关于'), ('books', '/bʊks/', 'n.', '书（复数）'), AND, ('make', '/meɪk/', 'v.', '交（朋友）'), ('new', '/njuː/', 'adj.', '新的'), ('friends', '/frendz/', 'n.', '朋友（复数）'),
    ('Books', '/bʊks/', 'n.', '书（复数）'), CAN, ('open', '/ˈəʊpən/', 'v.', '打开'), YOUR, ('mind', '/maɪnd/', 'n.', '头脑；思想'), AND, ('make', '/meɪk/', 'v.', '使；让'), ('you', '/juː/', 'pron.', '你'), ('think', '/θɪŋk/', 'v.', '思考；想'),
    ('Come', '/kʌm/', 'v.', '来'), ('to', '/tə/', 'prep.', '到……（去）'), ('the', '/ðə/', 'det.', '（特指这所学校的图书馆）'), ('library', '/ˈlaɪbrəri/', 'n.', '图书馆'), ('on', '/ɒn/', 'prep.', '在（星期几）'), ('Tuesdays', '/ˈtjuːzdeɪz/', 'n.', '（每个）星期二'), ('after', '/ˈɑːftə/', 'prep.', '在……以后'), ('school', '/skuːl/', 'n.', '上学；学校（after school 放学后）'),
    AND, ('fall', '/fɔːl/', 'v.', '进入（某种状态）'), ('in', '/ɪn/', 'prep.', '（fall in love with 爱上）'), ('love', '/lʌv/', 'n.', '爱；喜爱'), ('with', '/wɪð/', 'prep.', '（fall in love with 爱上）'), ('books', '/bʊks/', 'n.', '书（复数）'),
    EMAIL, ('Bill', '/bɪl/', 'n.', '比尔（人名）'), AT, ('addr', '', '', ''), FOR, MORE, INFO)
addr(n, no, 49)
P['p2'] = dict(no=2, sent=[[0, 3], [4, 7], [8, 11], [12, 22], [23, 31], [32, 45], [46, 52]],
  chunks=[[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [16, 17, 18], [19, 20, 21, 22], [23, 24], [25, 26, 27], [28, 29, 30, 31], [32, 33, 34, 35], [36, 37], [38, 39], [40, 41, 42, 43, 44, 45], [46, 47], [48, 49], [50, 51, 52]],
  refs={'folk': [[47]]},
  note=n, noteOf=no,
  anat={4: [
    {'id': 'bk', 'parts': [['Books can', 'ink']], 'kind': 'trunk', 'g': '书能', 'gl': '主语＋情态动词 can', 'ps': [23, 24]},
    {'id': 'open', 'parts': [['open your mind', 'ink']], 'kind': 'trunk', 'g': '打开你的头脑', 'gl': 'can 后的第一个动作（原形）', 'ps': [25, 26, 27]},
    {'id': 'mk', 'parts': [['and make you think.', 'ink']], 'kind': 'next', 'q': 'and：书还能做什么？', 'g': '并且让你思考', 'gl': 'can 后面的第二个动作；make sb do 让某人做某事（think 用原形）', 'ps': R(28, 31)}],
    5: [
    {'id': 'come', 'parts': [['Come to the library', 'ink']], 'kind': 'trunk', 'g': '来图书馆', 'gl': '祈使句：动词原形开头，请你来', 'ps': R(32, 35)},
    {'id': 'when', 'parts': [['on Tuesdays after school', 'ink']], 'kind': 'mod', 'head': 'come', 'q': 'When? 什么时候来？', 'g': '每个星期二放学后', 'gl': '时间状语（on ＋ 星期几；Tuesdays 用复数：每个星期二）', 'ps': R(36, 39)},
    {'id': 'fall', 'parts': [['and fall in love with books!', 'ink']], 'kind': 'next', 'q': 'and：来了以后呢？', 'g': '并且爱上书', 'gl': '第二个动作；fall in love with 爱上……', 'ps': R(40, 45)}]},
  marks=[[['under', [2, 3]]], [['under', [4, 5, 6, 7]]], [['under', [9, 10]]], [['under', [13, 14, 15]], ['under', [16, 17, 18]], ['under', [20, 21, 22]]], [['box', [24]], ['under', [25, 26, 27]], ['under', [29, 30, 31]]], [['under', [38, 39]], ['under', [41, 42, 43, 44]]], [['under', [50, 51, 52]]]],
  actors={'folk': ['bill', [47], 'Bill']},
  routes={'chopin': {15: 'act out stories', 27: 'open your mind'}, 'bal': {22: 'make new friends', 45: 'fall in love with books'}, 'folk': {39: 'after school'}})
# ── 第 3 段（Nature Club）：星期天下午的自然公园
n, no = rows(
    DO, YOU, ('love', '/lʌv/', 'v.', '喜爱；热爱'), ('nature', '/ˈneɪtʃə/', 'n.', '大自然'),
    ('Can', '/kæn/', 'modal', '能；会'), YOU, TAKE, ('good', '/ɡʊd/', 'adj.', '好的'), PHOTOS,
    ('Come', '/kʌm/', 'v.', '来'), ('hiking', '/ˈhaɪkɪŋ/', 'n.', '远足；徒步旅行'), ('with', '/wɪð/', 'prep.', '和……一起'), ('us', '/ʌs/', 'pron.', '我们'), ('every', '/ˈevri/', 'det.', '每个'), ('Sunday', '/ˈsʌndeɪ/', 'n.', '星期天'), ('afternoon', '/ˌɑːftəˈnuːn/', 'n.', '下午'),
    WE, ('watch', '/wɒtʃ/', 'v.', '观看；观察'), ('birds', '/bɜːdz/', 'n.', '鸟（复数）'), TAKE, PHOTOS, AND, ('collect', '/kəˈlekt/', 'v.', '收集；采集'), ('plants', '/plɑːnts/', 'n.', '植物（复数）'), AND, ('insects', '/ˈɪnsekts/', 'n.', '昆虫（复数）'),
    WE, ('also', '/ˈɔːlsəʊ/', 'adv.', '也；还'), ('visit', '/ˈvɪzɪt/', 'v.', '参观；游览'), ('nature', '', 'n.', ''), ('parks', '', 'n.', ''),
    ('Discover', '/dɪˈskʌvə/', 'v.', '发现'), ('wildlife', '/ˈwaɪldlaɪf/', 'n.', '野生动物；野生生物'), ('right', '/raɪt/', 'adv.', '就（在）；正好'), ('under', '/ˈʌndə/', 'prep.', '在……下面'), YOUR, ('nose', '/nəʊz/', 'n.', '鼻子'),
    EMAIL, ('Jenny', '/ˈdʒeni/', 'n.', '珍妮（人名）'), AT, ('addr', '', '', ''), FOR, MORE, INFO)
name(n, no, [29, 30], 'nature parks', '/ˈneɪtʃə pɑːks/', '自然公园（复数）')
addr(n, no, 40)
P['p3'] = dict(no=3, sent=[[0, 3], [4, 8], [9, 15], [16, 25], [26, 30], [31, 36], [37, 43]],
  chunks=[[0, 1, 2, 3], [4, 5, 6, 7, 8], [9, 10], [11, 12], [13, 14, 15], [16, 17, 18], [19, 20], [21, 22, 23, 24, 25], [26, 27, 28, 29, 30], [31, 32], [33, 34, 35, 36], [37, 38], [39, 40], [41, 42, 43]],
  refs={'folk': [[38]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [2, 3]]], [['box', [4]], ['under', [6, 7, 8]]], [['under', [9, 10]], ['under', [13, 14, 15]]], [['under', [17, 18]], ['under', [19, 20]], ['under', [22, 23, 24, 25]]], [['under', [28, 29, 30]]], [['under', [33, 34, 35, 36]]], [['under', [41, 42, 43]]]],
  actors={'folk': ['jenny', [38], 'Jenny']},
  routes={'chopin': {8: 'take good photos', 18: 'watch birds'}, 'bal': {10: 'Come hiking', 15: 'every Sunday afternoon', 36: 'right under your nose'}})
