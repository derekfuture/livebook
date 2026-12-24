"""Per-paragraph data, 七下 Unit 2 Section B 1b（Alice 写给 Dr Know 的信和回信：Dear Dr Know）。
信头 Dear Dr Know / Dear Alice、信尾 Yours, Alice / Best, Dr Know 不朗读、不能点（只算正文）。p1、p2 是 Alice 的信，p3–p6 是 Dr Know 的回信。"""
R = lambda a, b: list(range(a, b + 1))
P = {}
# 三个颜色槽沿用引擎的名字：bal（蓝）= Alice（I、my、you、your）；chopin（金）= 这一段被规矩管着、或被打开的那样东西；folk（红）= 别的人（全班、老师、朋友）
# 标记：方框 = 情态动词和连接关系的词（have to、can、can’t、mustn’t、because、before、after、first、either、but）；下划线 = 词块
# 单元语法：祈使句（Remember …）；情态动词 can / can’t、have to、must / mustn’t：能做、必须做、不许做
def rows(*rs):
    note = {f'w{i}': list(r) for i, r in enumerate(rs)}
    return note, {i: f'w{i}' for i in range(len(rs))}
I_ = ('I', '/aɪ/', 'pron.', '我（Alice）')
MY = ('my', '/maɪ/', 'det.', '我的')
HAVE = ('have', '/hæv/', 'aux.', '（have to 不得不；必须）')
TO_ = ('to', '/tə/', 'aux.', '（have to 不得不；必须）')
CANT = ('can’t', '/kɑːnt/', 'aux.', '不能（不被允许）')
CAN = ('can', '/kæn/', 'aux.', '能；可以')
YOU = ('You', '/juː/', 'pron.', '你（Alice）')
YOUR = ('your', '/jɔː/', 'det.', '你的')
# ── 第 1 段（Alice 的信）：求助；早上先铺床再吃早饭；赶去上学，不能迟到；在学校上课不许用手机；必须穿校服
n, no = rows(
    ('Help', '/help/', 'interj.', '救命；帮帮我'), ('There', '/ðeə/', 'adv.', '（there be 有）'), ('are', '/ɑː/', 'v.', '（there are 有）'), ('too', '/tuː/', 'adv.', '太'),
    ('many', '/ˈmeni/', 'det.', '许多'), ('rules', '/ruːlz/', 'n.', '规则；规矩（复数）'), ('in', '/ɪn/', 'prep.', '在……里'), MY, ('life', '/laɪf/', 'n.', '生活'),
    ('Every', '/ˈevri/', 'det.', '每个'), ('morning', '/ˈmɔːnɪŋ/', 'n.', '早晨'), I_, HAVE, TO_, ('make', '/meɪk/', 'v.', '整理（make my bed 铺床）'), MY, ('bed', '/bed/', 'n.', '床'),
    ('before', '/bɪˈfɔː/', 'prep.', '在……之前'), ('breakfast', '/ˈbrekfəst/', 'n.', '早饭'), I_, HAVE, TO_, ('hurry', '/ˈhʌri/', 'v.', '赶紧；匆忙'), ('to', '/tə/', 'prep.', '到；去'),
    ('school', '/skuːl/', 'n.', '学校'), ('because', '/bɪˈkɒz/', 'conj.', '因为'), I_, CANT, ('be', '/bi/', 'v.', '是（be late 迟到）'), ('late', '/leɪt/', 'adj.', '迟到的'),
    ('for', '/fə/', 'prep.', '（be late for 做……迟到）'), ('school', '/skuːl/', 'n.', '上学；学校'), ('When', '/wen/', 'conj.', '当……的时候'), ('I’m', '/aɪm/', 'pron.', '我在（I am 的缩写）'),
    ('at', '/ət/', 'prep.', '在'), ('school', '/skuːl/', 'n.', '学校'), I_, ('mustn’t', '/ˈmʌsnt/', 'aux.', '禁止；一定不要'), ('use', '/juːz/', 'v.', '使用'), MY, ('phone', '/fəʊn/', 'n.', '手机'),
    ('in', '/ɪn/', 'prep.', '在（in class 在课上）'), ('class', '/klɑːs/', 'n.', '课；上课'), ('either', '/ˈaɪðə/', 'adv.', '也（用在否定句）'), ('And', '/ənd/', 'conj.', '而且'), I_, HAVE, TO_,
    ('wear', '/weə/', 'v.', '穿'), ('the', '/ðə/', 'det.', '（特指学校的那套）'), ('uniform', '/ˈjuːnɪfɔːm/', 'n.', '校服'))
P['p1'] = dict(no=1, sent=[[0, 0], [1, 8], [9, 18], [19, 31], [32, 43], [44, 50]],
  chunks=[[0], [1, 2], [3, 4, 5], [6, 7, 8], [9, 10], [11, 12, 13], [14, 15, 16], [17, 18], [19, 20, 21, 22], [23, 24], [25, 26, 27], [28, 29, 30, 31], [32, 33, 34, 35], [36, 37, 38], [39, 40], [41, 42, 43], [44, 45, 46, 47], [48, 49, 50]],
  refs={'bal': [[7], [11], [15], [19], [26], [33], [36], [39], [45]], 'chopin': [[16], [18], [40], [50]]},
  note=n, noteOf=no, anat={},
  marks=[[], [['under', [3, 4]]], [['box', [12, 13]], ['under', [14, 15, 16]], ['box', [17]]], [['box', [20, 21]], ['box', [25]], ['box', [27]], ['under', [28, 29, 30]]], [['box', [37]], ['under', [41, 42]], ['box', [43]]], [['box', [46, 47]]]],
  actors={'bal': ['alice', [11], 'I'], 'chopin': ['bed', [16], 'bed']},
  routes={'chopin': {14: 'make my bed', 15: 'make my bed', 16: 'make my bed', 17: 'before breakfast', 18: 'before breakfast', 37: 'mustn’t use my phone', 38: 'mustn’t use my phone', 40: 'mustn’t use my phone', 48: 'wear the uniform', 49: 'wear the uniform', 50: 'wear the uniform'},
          'bal': {28: 'late for school', 29: 'late for school', 30: 'late for school', 31: 'late for school'}})
# ── 第 2 段：放学后规矩更多：先写完作业；练完琴才能打篮球；平日不能和朋友出去玩；有的规矩重要，可这太糟了；我能怎么办？
n, no = rows(
    ('After', '/ˈɑːftə/', 'prep.', '在……以后'), ('school', '/skuːl/', 'n.', '学校（after school 放学后）'), ('there', '/ðeə/', 'adv.', '（there be 有）'), ('are', '/ɑː/', 'v.', '（there are 有）'),
    ('even', '/ˈiːvn/', 'adv.', '更；还要'), ('more', '/mɔː/', 'det.', '更多的'), ('rules', '/ruːlz/', 'n.', '规矩（复数）'), I_, HAVE, TO_, ('finish', '/ˈfɪnɪʃ/', 'v.', '完成'), MY,
    ('homework', '/ˈhəʊmwɜːk/', 'n.', '家庭作业'), ('first', '/fɜːst/', 'adv.', '先；首先'), I_, CAN, ('only', '/ˈəʊnli/', 'adv.', '只；仅仅'), ('play', '/pleɪ/', 'v.', '打（球）'),
    ('basketball', '/ˈbɑːskɪtbɔːl/', 'n.', '篮球'), ('after', '/ˈɑːftə/', 'conj.', '在……之后'), I_, ('practise', '/ˈpræktɪs/', 'v.', '练习'), ('the', '/ðə/', 'det.', '（乐器前用 the）'),
    ('piano', '/piˈænəʊ/', 'n.', '钢琴'), I_, CANT, ('hang', '/hæŋ/', 'v.', '（hang out 出去玩；闲逛）'), ('out', '/aʊt/', 'adv.', '（hang out 出去玩）'), ('with', '/wɪð/', 'prep.', '和……一起'),
    MY, ('friends', '/frendz/', 'n.', '朋友（复数）'), ('on', '/ɒn/', 'prep.', '在（某几天）'), ('weekdays', '/ˈwiːkdeɪz/', 'n.', '工作日（复数）'), I_, ('know', '/nəʊ/', 'v.', '知道'),
    ('some', '/sʌm/', 'det.', '一些'), ('rules', '/ruːlz/', 'n.', '规矩（复数）'), ('are', '/ɑː/', 'v.', '是'), ('important', '/ɪmˈpɔːtnt/', 'adj.', '重要的'), ('but', '/bət/', 'conj.', '但是'),
    ('this', '/ðɪs/', 'pron.', '这（这么多规矩）'), ('is', '/ɪz/', 'v.', '是'), ('awful', '/ˈɔːfl/', 'adj.', '糟糕的；讨厌的'), ('What', '/wɒt/', 'pron.', '什么'), CAN, I_, ('do', '/duː/', 'v.', '做'))
P['p2'] = dict(no=2, sent=[[0, 6], [7, 13], [14, 23], [24, 32], [33, 42], [43, 46]],
  chunks=[[0, 1], [2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12], [13], [14, 15, 16], [17, 18], [19, 20, 21], [22, 23], [24, 25], [26, 27], [28, 29, 30], [31, 32], [33, 34], [35, 36], [37, 38], [39, 40, 41, 42], [43, 44, 45, 46]],
  refs={'bal': [[7], [11], [14], [20], [24], [29], [33], [45]], 'chopin': [[12], [18], [23]], 'folk': [[30]]},
  note=n, noteOf=no,
  anat={2: [
    {'id': 'i', 'parts': [['I', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我（Alice）', 'gl': '主语', 'ps': [14]},
    {'id': 'play', 'parts': [['can only play', 'ink']], 'kind': 'trunk', 'g': '只能打（only … after：只有……之后才）', 'gl': '谓语', 'ps': [15, 16, 17]},
    {'id': 'ball', 'parts': [['basketball', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '篮球', 'gl': '宾语', 'ps': [18]},
    {'id': 'after', 'parts': [['after ', 'ink'], ['I', 'bal'], [' practise the piano.', 'ink']], 'kind': 'mod', 'head': 'play', 'ref': 'bal',
     'q': 'When? 什么时候才能打？', 'g': '在我练完钢琴之后（先练琴，才能打球）', 'gl': '时间状语从句（after 引导）', 'ps': R(19, 23)}],
    4: [
    {'id': 'i', 'parts': [['I', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '我（Alice）', 'gl': '主语', 'ps': [33]},
    {'id': 'know', 'parts': [['know', 'ink']], 'kind': 'trunk', 'g': '知道', 'gl': '谓语', 'ps': [34]},
    {'id': 'what', 'parts': [['some rules are important,', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '有些规矩是重要的', 'gl': '宾语从句（know 知道的内容；前面省略了 that）', 'ps': R(35, 38)},
    {'id': 'but', 'parts': [['but ', 'ink'], ['this is awful!', 'bal']], 'kind': 'next', 'ref': 'bal', 'q': 'But? 转折：可是呢？', 'g': '但是这太糟糕了！', 'gl': '并列分句（but 表示转折）', 'ps': R(39, 42)}]},
  marks=[[['under', [0, 1]], ['under', [4, 5]]], [['box', [8, 9]], ['box', [13]]], [['box', [15]], ['box', [16]], ['box', [19]]], [['box', [25]], ['under', [26, 27]], ['under', [31, 32]]], [['box', [39]], ['under', [42]]], [['box', [44]]]],
  actors={'bal': ['alice', [7], 'I'], 'chopin': ['basketball', [18], 'basketball'], 'folk': ['friends', [30], 'friends']},
  routes={'chopin': {10: 'finish my homework first', 11: 'finish my homework first', 12: 'finish my homework first', 13: 'finish my homework first', 19: 'after I practise the piano', 21: 'after I practise the piano', 23: 'after I practise the piano'},
          'folk': {26: 'hang out with my friends', 27: 'hang out with my friends', 30: 'hang out with my friends'},
          'bal': {42: 'this is awful'}})
# ── 第 3 段（Dr Know 的回信）：是的，生活里规矩很多；但它们能帮你成为更好的人
n, no = rows(
    ('Yes', '/jes/', 'adv.', '是的'), ('there', '/ðeə/', 'adv.', '（there be 有）'), ('are', '/ɑː/', 'v.', '（there are 有）'), ('many', '/ˈmeni/', 'det.', '许多'), ('rules', '/ruːlz/', 'n.', '规矩（复数）'),
    ('in', '/ɪn/', 'prep.', '在……里'), ('life', '/laɪf/', 'n.', '生活'), ('But', '/bət/', 'conj.', '但是'), ('they', '/ðeɪ/', 'pron.', '它们（这些规矩）'), CAN, ('help', '/help/', 'v.', '帮助'),
    ('you', '/juː/', 'pron.', '你（Alice）'), ('to', '/tə/', 'part.', '（不定式符号）'), ('become', '/bɪˈkʌm/', 'v.', '成为；变成'), ('a', '/ə/', 'det.', '一个'), ('better', '/ˈbetə/', 'adj.', '更好的'),
    ('person', '/ˈpɜːsn/', 'n.', '人'))
P['p3'] = dict(no=3, sent=[[0, 6], [7, 16]],
  chunks=[[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10, 11], [12, 13], [14, 15, 16]],
  refs={'bal': [[11]], 'chopin': [[4], [8]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [5, 6]]], [['box', [7]], ['box', [9]], ['under', [13, 14, 15, 16]]]],
  actors={'bal': ['alice', [11], 'you'], 'chopin': ['letter', [4], 'rules']},
  routes={'bal': {13: 'become a better person', 14: 'become a better person', 15: 'become a better person', 16: 'become a better person'}})
# ── 第 4 段：三条规矩，各有理由：不许迟到——尊重全班和老师；上课不能用手机——要专心学习；必须穿校服——培养学校精神
n, no = rows(
    YOU, ('mustn’t', '/ˈmʌsnt/', 'aux.', '禁止；一定不要'), ('be', '/bi/', 'v.', '是（be late 迟到）'), ('late', '/leɪt/', 'adj.', '迟到的'), ('for', '/fə/', 'prep.', '（be late for 做……迟到）'),
    ('class', '/klɑːs/', 'n.', '上课；课'), ('That', '/ðæt/', 'pron.', '那（指不迟到）'), ('shows', '/ʃəʊz/', 'v.', '表明；显示'), ('respect', '/rɪˈspekt/', 'n.', '尊重'), ('for', '/fə/', 'prep.', '对……'),
    YOUR, ('class', '/klɑːs/', 'n.', '班级；全班同学'), ('and', '/ənd/', 'conj.', '和'), ('teacher', '/ˈtiːtʃə/', 'n.', '老师'), YOU, CANT, ('use', '/juːz/', 'v.', '使用'), YOUR,
    ('phone', '/fəʊn/', 'n.', '手机'), ('in', '/ɪn/', 'prep.', '在（in class 在课上）'), ('class', '/klɑːs/', 'n.', '课；上课'), ('because', '/bɪˈkɒz/', 'conj.', '因为'), ('you', '/juː/', 'pron.', '你（Alice）'),
    ('need', '/niːd/', 'v.', '需要'), ('to', '/tə/', 'part.', '（不定式符号）'), ('focus', '/ˈfəʊkəs/', 'v.', '集中（注意力）'), ('on', '/ɒn/', 'prep.', '（focus on 集中在……上）'),
    ('learning', '/ˈlɜːnɪŋ/', 'n.', '学习'), YOU, HAVE, TO_, ('wear', '/weə/', 'v.', '穿'), ('a', '/ə/', 'det.', '一（套）'), ('uniform', '/ˈjuːnɪfɔːm/', 'n.', '校服'),
    ('because', '/bɪˈkɒz/', 'conj.', '因为'), ('it', '/ɪt/', 'pron.', '它（校服）'), ('builds', '/bɪldz/', 'v.', '建立；培养'), ('school', '/skuːl/', 'n.', '学校'), ('spirit', '/ˈspɪrɪt/', 'n.', '精神'))
P['p4'] = dict(no=4, sent=[[0, 5], [6, 13], [14, 27], [28, 38]],
  chunks=[[0, 1], [2, 3], [4, 5], [6, 7, 8], [9, 10, 11], [12, 13], [14, 15, 16], [17, 18], [19, 20], [21, 22, 23], [24, 25, 26, 27], [28, 29, 30, 31], [32, 33], [34, 35, 36], [37, 38]],
  refs={'bal': [[0], [10], [14], [17], [22], [28]], 'folk': [[11], [13]], 'chopin': [[18], [33]]},
  note=n, noteOf=no,
  anat={2: [
    {'id': 'you', 'parts': [['You', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '你（Alice）', 'gl': '主语', 'ps': [14]},
    {'id': 'use', 'parts': [['can’t use', 'ink']], 'kind': 'trunk', 'g': '不能用（can’t + 动词原形）', 'gl': '谓语', 'ps': [15, 16]},
    {'id': 'ph', 'parts': [['your phone', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '你的手机', 'gl': '宾语', 'ps': [17, 18]},
    {'id': 'in', 'parts': [['in class', 'ink']], 'kind': 'mod', 'head': 'use', 'q': 'When? 什么时候不能用？', 'g': '在课上', 'gl': '状语（介词短语）', 'ps': [19, 20]},
    {'id': 'bc', 'parts': [['because ', 'ink'], ['you', 'bal'], [' need to focus on learning.', 'ink']], 'kind': 'mod', 'head': 'use', 'ref': 'bal',
     'q': 'Why? 为什么不能用？', 'g': '因为你需要专心学习', 'gl': '原因状语从句（because 引导，回答 Why）', 'ps': R(21, 27)}]},
  marks=[[['box', [1]], ['under', [2, 3, 4, 5]]], [['under', [7, 8, 9]]], [['box', [15]], ['under', [19, 20]], ['box', [21]], ['under', [25, 26]]], [['box', [29, 30]], ['box', [34]], ['under', [37, 38]]]],
  actors={'bal': ['alice', [0], 'You'], 'folk': ['class', [11], 'class']},
  routes={'folk': {8: 'respect', 11: 'your class and teacher', 13: 'your class and teacher'},
          'chopin': {25: 'focus on learning', 26: 'focus on learning', 27: 'focus on learning', 37: 'school spirit', 38: 'school spirit'}})
# ── 第 5 段：也想想你能做的事：在家可以用手机；写完作业可以放松；周末可以和朋友出去玩
n, no = rows(
    YOU, CAN, ('also', '/ˈɔːlsəʊ/', 'adv.', '也'), ('think', '/θɪŋk/', 'v.', '想（think about 想一想）'), ('about', '/əˈbaʊt/', 'prep.', '关于'), ('the', '/ðə/', 'det.', '（特指）'),
    ('things', '/θɪŋz/', 'n.', '事情（复数）'), ('you', '/juː/', 'pron.', '你（Alice）'), CAN, ('do', '/duː/', 'v.', '做'), YOU, CAN, ('use', '/juːz/', 'v.', '使用'), YOUR, ('phone', '/fəʊn/', 'n.', '手机'),
    ('at', '/ət/', 'prep.', '在'), ('home', '/həʊm/', 'n.', '家'), YOU, CAN, ('relax', '/rɪˈlæks/', 'v.', '放松'), ('after', '/ˈɑːftə/', 'conj.', '在……之后'), ('you', '/juː/', 'pron.', '你（Alice）'),
    ('finish', '/ˈfɪnɪʃ/', 'v.', '完成'), YOUR, ('homework', '/ˈhəʊmwɜːk/', 'n.', '家庭作业'), ('And', '/ənd/', 'conj.', '而且'), ('you', '/juː/', 'pron.', '你（Alice）'), CAN,
    ('hang', '/hæŋ/', 'v.', '（hang out 出去玩）'), ('out', '/aʊt/', 'adv.', '（hang out 出去玩）'), ('with', '/wɪð/', 'prep.', '和……一起'), ('friends', '/frendz/', 'n.', '朋友（复数）'),
    ('at', '/ət/', 'prep.', '在（周末）'), ('weekends', '/ˌwiːkˈendz/', 'n.', '周末（复数）'))
P['p5'] = dict(no=5, sent=[[0, 9], [10, 16], [17, 24], [25, 33]],
  chunks=[[0, 1, 2], [3, 4], [5, 6], [7, 8, 9], [10, 11, 12], [13, 14], [15, 16], [17, 18, 19], [20, 21, 22], [23, 24], [25, 26, 27], [28, 29], [30, 31], [32, 33]],
  refs={'bal': [[0], [7], [10], [13], [17], [21], [23], [26]], 'chopin': [[14], [24]], 'folk': [[31]]},
  note=n, noteOf=no, anat={},
  marks=[[['box', [1]], ['under', [3, 4]], ['box', [8]]], [['box', [11]], ['under', [15, 16]]], [['box', [18]], ['box', [20]]], [['box', [27]], ['under', [28, 29]], ['under', [32, 33]]]],
  actors={'bal': ['alice', [0], 'You'], 'chopin': ['phone', [14], 'phone'], 'folk': ['friends', [31], 'friends']},
  routes={'bal': {3: 'the things you can do', 4: 'the things you can do', 6: 'the things you can do', 9: 'the things you can do', 19: 'relax'},
          'chopin': {12: 'use your phone at home', 14: 'use your phone at home', 16: 'use your phone at home'},
          'folk': {28: 'hang out with friends', 29: 'hang out with friends', 31: 'hang out with friends', 33: 'at weekends'}})
# ── 第 6 段：我知道这不容易，但规矩能让世界变得更好。记住：没有规矩，不成方圆！
n, no = rows(
    ('I', '/aɪ/', 'pron.', '我（Dr Know）'), ('know', '/nəʊ/', 'v.', '知道'), ('it’s', '/ɪts/', 'pron.', '它是（it is 的缩写）'), ('hard', '/hɑːd/', 'adj.', '难的；不容易的'), ('but', '/bət/', 'conj.', '但是'),
    ('rules', '/ruːlz/', 'n.', '规矩（复数）'), CAN, ('help', '/help/', 'v.', '帮助'), ('to', '/tə/', 'part.', '（不定式符号）'), ('make', '/meɪk/', 'v.', '使；让'), ('the', '/ðə/', 'det.', '（特指）'),
    ('world', '/wɜːld/', 'n.', '世界'), ('better', '/ˈbetə/', 'adj.', '更好的'), ('Remember', '/rɪˈmembə/', 'v.', '记住'), ('No', '/nəʊ/', 'det.', '没有'), ('rules', '/ruːlz/', 'n.', '规矩（复数）'),
    ('no', '/nəʊ/', 'det.', '没有'), ('order', '/ˈɔːdə/', 'n.', '秩序'))
P['p6'] = dict(no=6, sent=[[0, 12], [13, 17]],
  chunks=[[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11, 12], [13], [14, 15], [16, 17]],
  refs={'chopin': [[5], [15]], 'bal': []},
  note=n, noteOf=no, anat={},
  marks=[[['box', [4]], ['under', [9, 10, 11, 12]]], [['under', [14, 15, 16, 17]]]],
  actors={'chopin': ['tools', [15], 'rules']},
  routes={'chopin': {9: 'make the world better', 11: 'make the world better', 12: 'make the world better', 14: 'No rules, no order!', 15: 'No rules, no order!', 16: 'No rules, no order!', 17: 'No rules, no order!'}})
