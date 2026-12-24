"""Per-paragraph data, 七下 Unit 3 Section B 1b（三个学生怎么健身：Xia Tian、Jenny、Steve 各写一段）。
段的顺序照课本这一页从上到下：Xia Tian（滑板）→ Jenny（健身 app）→ Steve（棒球）。三段开头的名字是小标题，不朗读、不能点（只算正文）。
三个空按填好的原文排：p1 skateboarding；p2 use an exercise app；p3 play baseball。"""
R = lambda a, b: list(range(a, b + 1))
P = {}
# 颜色槽沿用引擎的名字：bal（蓝）= 这一段写的人自己（I、my、me）；chopin（金）= 这一段的主角东西（滑板、app、我们队）；folk（红）= 别的人（朋友们、别的队）
# 标记：方框 = 频度、连接、名词性物主代词（twice a week、so、theirs、but、once、because、three times a week、ours、both … and、or）；下划线 = 词块
# 单元语法：名词性物主代词（mine、yours、his、hers、ours、theirs）；频度（twice a week、three times a week、every day、usually、quite often）
def rows(*rs):
    note = {f'w{i}': list(r) for i, r in enumerate(rs)}
    return note, {i: f'w{i}' for i in range(len(rs))}
MY = ('my', '/maɪ/', 'det.', '我的')
A_ = ('a', '/ə/', 'det.', '一个')
AND = ('and', '/ənd/', 'conj.', '和；而且')
BUT = ('but', '/bət/', 'conj.', '但是')
FIT = ('fit', '/fɪt/', 'adj.', '健康的；强健的')
TO_INF = ('to', '/tə/', 'part.', '（不定式符号）')
# ── 第 1 段（Xia Tian）：滑板；每周两次在专门的场地练；我的滑板很酷，他们的也是；互相鼓励做技巧；难，但一成功就很棒；滑板让我保持健康
I1 = ('I', '/aɪ/', 'pron.', '我（Xia Tian）')
n, no = rows(
    I1, ('like', '/laɪk/', 'v.', '喜欢'), ('skateboarding', '/ˈskeɪtbɔːdɪŋ/', 'n.', '滑板运动'), ('very', '/ˈveri/', 'adv.', '非常'), ('much', '/mʌtʃ/', 'adv.', '（very much 非常）'),
    ('My', '/maɪ/', 'det.', '我的'), ('friends', '/frendz/', 'n.', '朋友（复数）'), AND, I1, ('practise', '/ˈpræktɪs/', 'v.', '练习'), ('at', '/ət/', 'prep.', '在（某地）'), A_,
    ('special', '/ˈspeʃl/', 'adj.', '专门的'), ('park', '/pɑːk/', 'n.', '场地；公园'), ('twice', '/twaɪs/', 'adv.', '两次'), ('a', '/ə/', 'det.', '每一（twice a week 每周两次）'), ('week', '/wiːk/', 'n.', '周；星期'),
    ('My', '/maɪ/', 'det.', '我的'), ('skateboard', '/ˈskeɪtbɔːd/', 'n.', '滑板'), ('is', '/ɪz/', 'v.', '是'), ('really', '/ˈrɪəli/', 'adv.', '真的；非常'), ('cool', '/kuːl/', 'adj.', '酷的'),
    AND, ('so', '/səʊ/', 'adv.', '也（so are theirs 他们的也是）'), ('are', '/ɑː/', 'v.', '是'), ('theirs', '/ðeəz/', 'pron.', '他们的（滑板）'),
    ('We', '/wiː/', 'pron.', '我们'), ('encourage', '/ɪnˈkʌrɪdʒ/', 'v.', '鼓励'), ('one', '/wʌn/', 'pron.', '（one another 互相）'), ('another', '/əˈnʌðə/', 'pron.', '（one another 互相）'), TO_INF, ('do', '/duː/', 'v.', '做'), ('tricks', '/trɪks/', 'n.', '技巧；花样（复数）'),
    ('Some', '/sʌm/', 'det.', '有些'), ('tricks', '/trɪks/', 'n.', '技巧（复数）'), ('are', '/ɑː/', 'v.', '是'), ('difficult', '/ˈdɪfɪkəlt/', 'adj.', '困难的'), BUT, ('once', '/wʌns/', 'conj.', '一旦'),
    ('you', '/juː/', 'pron.', '你（泛指：任何人）'), ('succeed', '/səkˈsiːd/', 'v.', '成功'), ('you', '/juː/', 'pron.', '你（泛指：任何人）'), ('feel', '/fiːl/', 'v.', '感觉'), ('great', '/ɡreɪt/', 'adj.', '很棒的'),
    I1, ('like', '/laɪk/', 'v.', '喜欢'), ('skateboarding', '/ˈskeɪtbɔːdɪŋ/', 'n.', '滑板运动'), ('because', '/bɪˈkɒz/', 'conj.', '因为'), ('it', '/ɪt/', 'pron.', '它（滑板运动）'),
    ('keeps', '/kiːps/', 'v.', '使保持'), ('me', '/miː/', 'pron.', '我（Xia Tian）'), FIT)
P['p1'] = dict(no=1, sent=[[0, 4], [5, 16], [17, 25], [26, 32], [33, 43], [44, 51]],
  chunks=[[0, 1, 2], [3, 4], [5, 6, 7, 8], [9], [10, 11, 12, 13], [14, 15, 16], [17, 18], [19, 20, 21], [22, 23, 24, 25], [26, 27, 28, 29], [30, 31, 32], [33, 34], [35, 36], [37, 38, 39, 40], [41, 42, 43], [44, 45, 46], [47, 48, 49, 50, 51]],
  refs={'bal': [[0], [5], [8], [17], [44], [50]], 'chopin': [[2], [18], [25], [46]], 'folk': [[6]]},
  note=n, noteOf=no,
  anat={4: [
    {'id': 'tr', 'parts': [['Some tricks', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '有些技巧', 'gl': '主语', 'ps': [33, 34]},
    {'id': 'are', 'parts': [['are', 'ink']], 'kind': 'trunk', 'g': '是', 'gl': '系动词', 'ps': [35]},
    {'id': 'dif', 'parts': [['difficult,', 'ink']], 'kind': 'trunk', 'g': '难的', 'gl': '表语', 'ps': [36]},
    {'id': 'but', 'parts': [['but ', 'ink'], ['you', 'bal'], [' feel great!', 'ink']], 'kind': 'next', 'ref': 'bal', 'q': 'But? 转折：可是呢？', 'g': '但是你会感觉棒极了！', 'gl': '并列分句（but 表示转折）', 'ps': [37, 41, 42, 43]},
    {'id': 'once', 'parts': [['once ', 'ink'], ['you', 'bal'], [' succeed,', 'ink']], 'kind': 'mod', 'head': 'but', 'ref': 'bal', 'q': 'When? 什么时候感觉很棒？', 'g': '一旦你成功了', 'gl': '时间状语从句（once 引导：一旦……）', 'ps': [38, 39, 40]}]},
  marks=[[['under', [1, 2]], ['under', [3, 4]]], [['under', [9, 10, 11, 12, 13]], ['box', [14, 15, 16]]], [['box', [23, 24, 25]]], [['under', [27, 28, 29]], ['under', [30, 31, 32]]], [['box', [37]], ['box', [38]]], [['box', [47]], ['under', [49, 50, 51]]]],
  actors={'bal': ['xia', [0], 'I'], 'chopin': ['board', [18], 'skateboard'], 'folk': ['skaters', [6], 'friends']},
  routes={'chopin': {9: 'practise at a special park', 13: 'practise at a special park', 18: 'My skateboard', 25: 'so are theirs', 31: 'do tricks', 32: 'do tricks'},
          'bal': {14: 'twice a week', 16: 'twice a week', 40: 'once you succeed', 43: 'feel great', 49: 'keeps me fit', 51: 'keeps me fit'}})
# ── 第 2 段（Jenny）：今年的目标是很健康；慢跑、游泳、仰卧起坐；最喜欢用健身 app 锻炼；app 每天给练习，能显示进步；朋友也用；一起健身很开心
I2 = ('I', '/aɪ/', 'pron.', '我（Jenny）')
APP = ('app', '/æp/', 'n.', '应用程序；app')
n, no = rows(
    ('This', '/ðɪs/', 'det.', '这；今（this year 今年）'), ('year', '/jɪə/', 'n.', '年'), MY, ('goal', '/ɡəʊl/', 'n.', '目标'), ('is', '/ɪz/', 'v.', '是'), TO_INF, ('be', '/bi/', 'v.', '成为；是'), ('really', '/ˈrɪəli/', 'adv.', '真的；非常'), FIT,
    I2, ('jog', '/dʒɒɡ/', 'v.', '慢跑'), ('swim', '/swɪm/', 'v.', '游泳'), AND, ('do', '/duː/', 'v.', '做'), ('sit-ups', '/ˈsɪtʌps/', 'n.', '仰卧起坐（复数）'),
    ('But', '/bət/', 'conj.', '但是'), MY, ('favourite', '/ˈfeɪvərɪt/', 'adj.', '最喜欢的'), ('way', '/weɪ/', 'n.', '方式；方法'), ('of', '/əv/', 'prep.', '（way of doing 做……的方式）'), ('keeping', '/ˈkiːpɪŋ/', 'v.', '保持（动名词）'), FIT,
    ('is', '/ɪz/', 'v.', '是'), TO_INF, ('use', '/juːz/', 'v.', '使用'), ('an', '/ən/', 'det.', '一个'), ('exercise', '/ˈeksəsaɪz/', 'n.', '锻炼；健身（作定语）'), APP, ('to', '/tə/', 'part.', '（不定式：为了）'), ('work', '/wɜːk/', 'v.', '（work out 锻炼）'), ('out', '/aʊt/', 'adv.', '（work out 锻炼）'),
    ('The', '/ðə/', 'det.', '这个（上一句说的 app）'), APP, ('gives', '/ɡɪvz/', 'v.', '给'), ('me', '/miː/', 'pron.', '我（Jenny）'), ('exercises', '/ˈeksəsaɪzɪz/', 'n.', '练习；锻炼动作（复数）'), TO_INF, ('do', '/duː/', 'v.', '做'), ('every', '/ˈevri/', 'det.', '每个'), ('day', '/deɪ/', 'n.', '天'),
    ('It', '/ɪt/', 'pron.', '它（这个 app）'), ('can', '/kən/', 'aux.', '能'), ('show', '/ʃəʊ/', 'v.', '显示'), MY, ('progress', '/ˈprəʊɡres/', 'n.', '进步；进展'),
    ('My', '/maɪ/', 'det.', '我的'), ('friends', '/frendz/', 'n.', '朋友（复数）'), ('use', '/juːz/', 'v.', '使用'), ('the', '/ðə/', 'det.', '这个（同一个 app）'), APP, ('too', '/tuː/', 'adv.', '也'),
    ('We', '/wiː/', 'pron.', '我们（Jenny 和朋友们）'), ('have', '/hæv/', 'v.', '有（have fun 玩得开心）'), ('fun', '/fʌn/', 'n.', '乐趣'), ('when', '/wen/', 'conj.', '当……的时候'), ('we', '/wiː/', 'pron.', '我们'), ('keep', '/kiːp/', 'v.', '保持'), FIT, ('together', '/təˈɡeðə/', 'adv.', '一起'))
P['p2'] = dict(no=2, sent=[[0, 8], [9, 14], [15, 30], [31, 39], [40, 44], [45, 50], [51, 58]],
  chunks=[[0, 1], [2, 3, 4], [5, 6, 7, 8], [9, 10], [11], [12, 13, 14], [15, 16, 17, 18], [19, 20, 21], [22, 23, 24, 25, 26, 27], [28, 29, 30], [31, 32, 33, 34], [35, 36, 37], [38, 39], [40, 41, 42], [43, 44], [45, 46, 47], [48, 49, 50], [51, 52, 53], [54, 55, 56, 57, 58]],
  refs={'bal': [[2], [9], [16], [34], [43]], 'chopin': [[27], [32], [40], [49]], 'folk': [[46]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [0, 1]], ['under', [5, 6, 7, 8]]], [], [['box', [15]], ['under', [18, 19, 20, 21]], ['under', [24, 25, 26, 27]], ['under', [28, 29, 30]]], [['under', [36, 37]], ['box', [38, 39]]], [['under', [42, 43, 44]]], [['box', [50]]], [['under', [52, 53]], ['box', [54]], ['under', [56, 57, 58]]]],
  actors={'bal': ['jenny', [9], 'I'], 'chopin': ['app', [27], 'app'], 'folk': ['jfriends', [46], 'friends']},
  routes={'bal': {10: 'jog', 11: 'swim', 14: 'do sit-ups', 52: 'have fun', 53: 'have fun', 58: 'keep fit together'},
          'chopin': {27: 'an exercise app', 30: 'work out', 38: 'every day', 39: 'every day', 44: 'show my progress'}})
# ── 第 3 段（Steve）：学校棒球俱乐部，常打棒球；最喜欢的运动；比赛多；别的队很棒，但我们队最好；每周练三次；锻炼让我们健康、打得更好；团队精神；场上场下都是好朋友；一起赢、一起输
I3 = ('I', '/aɪ/', 'pron.', '我（Steve）')
WE = ('We', '/wiː/', 'pron.', '我们（Steve 的球队）')
US = ('us', '/ʌs/', 'pron.', '我们（Steve 的球队）')
n, no = rows(
    ('I’m', '/aɪm/', 'pron.', '我是（I am 的缩写）'), ('in', '/ɪn/', 'prep.', '在……里'), MY, ('school’s', '/skuːlz/', 'n.', '学校的'), ('baseball', '/ˈbeɪsbɔːl/', 'n.', '棒球（作定语）'), ('club', '/klʌb/', 'n.', '俱乐部；社团'),
    ('so', '/səʊ/', 'conj.', '所以'), I3, ('play', '/pleɪ/', 'v.', '打（球）'), ('baseball', '/ˈbeɪsbɔːl/', 'n.', '棒球'), ('quite', '/kwaɪt/', 'adv.', '相当；很'), ('often', '/ˈɒfn/', 'adv.', '经常'),
    ('It’s', '/ɪts/', 'pron.', '它是（it is 的缩写）'), MY, ('favourite', '/ˈfeɪvərɪt/', 'adj.', '最喜欢的'), ('sport', '/spɔːt/', 'n.', '体育运动'),
    WE, ('play', '/pleɪ/', 'v.', '进行（比赛）'), ('many', '/ˈmeni/', 'det.', '许多'), ('matches', '/ˈmætʃɪz/', 'n.', '比赛（复数）'),
    ('The', '/ðə/', 'det.', '（特指：别的那些）'), ('other', '/ˈʌðə/', 'adj.', '别的；其他的'), ('teams', '/tiːmz/', 'n.', '队（复数）'), ('are', '/ɑː/', 'v.', '是'), ('great', '/ɡreɪt/', 'adj.', '很棒的'),
    BUT, I3, ('think', '/θɪŋk/', 'v.', '认为'), ('ours', '/ˈaʊəz/', 'pron.', '我们的（队）'), ('is', '/ɪz/', 'v.', '是'), ('the', '/ðə/', 'det.', '（最高级前用 the）'), ('best', '/best/', 'adj.', '最好的'),
    WE, ('usually', '/ˈjuːʒuəli/', 'adv.', '通常'), ('practise', '/ˈpræktɪs/', 'v.', '练习；训练'), ('three', '/θriː/', 'num.', '三'), ('times', '/taɪmz/', 'n.', '次（复数）'), ('a', '/ə/', 'det.', '每一（three times a week 每周三次）'), ('week', '/wiːk/', 'n.', '周'),
    ('after', '/ˈɑːftə/', 'prep.', '在……以后'), ('school', '/skuːl/', 'n.', '上学（after school 放学后）'),
    WE, ('also', '/ˈɔːlsəʊ/', 'adv.', '也；还'), ('exercise', '/ˈeksəsaɪz/', 'v.', '锻炼'), ('a', '/ə/', 'det.', '（a lot 很多）'), ('lot', '/lɒt/', 'n.', '（a lot 很多）'), ('because', '/bɪˈkɒz/', 'conj.', '因为'),
    ('it', '/ɪt/', 'pron.', '它（多锻炼这件事）'), ('keeps', '/kiːps/', 'v.', '使保持'), US, FIT, AND, ('helps', '/helps/', 'v.', '帮助'), US, ('play', '/pleɪ/', 'v.', '打（球）'), ('better', '/ˈbetə/', 'adv.', '更好地'),
    ('Baseball', '/ˈbeɪsbɔːl/', 'n.', '棒球'), ('also', '/ˈɔːlsəʊ/', 'adv.', '也；还'), ('builds', '/bɪldz/', 'v.', '培养；建立'), ('team', '/tiːm/', 'n.', '队（作定语）'), ('spirit', '/ˈspɪrɪt/', 'n.', '精神'),
    ('All', '/ɔːl/', 'pron.', '全部（all of us 我们所有人）'), ('of', '/əv/', 'prep.', '（all of us 我们所有人）'), US, ('are', '/ɑː/', 'v.', '是'), ('good', '/ɡʊd/', 'adj.', '好的'), ('friends', '/frendz/', 'n.', '朋友（复数）'),
    ('both', '/bəʊθ/', 'conj.', '（both … and … 既……又……）'), ('on', '/ɒn/', 'prep.', '在……上'), AND, ('off', '/ɒf/', 'prep.', '离开（off the field 在场外）'), ('the', '/ðə/', 'det.', '（特指球场）'), ('field', '/fiːld/', 'n.', '运动场；球场'),
    WE, ('work', '/wɜːk/', 'v.', '合作'), ('as', '/əz/', 'prep.', '作为'), A_, ('team', '/tiːm/', 'n.', '队'), AND, ('we', '/wiː/', 'pron.', '我们（Steve 的球队）'), ('win', '/wɪn/', 'v.', '赢'), ('or', '/ɔː/', 'conj.', '或者'), ('lose', '/luːz/', 'v.', '输'), ('as', '/əz/', 'prep.', '作为'), A_, ('team', '/tiːm/', 'n.', '队'))
P['p3'] = dict(no=3, sent=[[0, 11], [12, 15], [16, 19], [20, 31], [32, 40], [41, 55], [56, 60], [61, 72], [73, 85]],
  chunks=[[0, 1, 2, 3, 4, 5], [6, 7, 8, 9], [10, 11], [12, 13, 14, 15], [16, 17, 18, 19], [20, 21, 22], [23, 24], [25, 26, 27], [28, 29, 30, 31], [32, 33, 34], [35, 36, 37, 38], [39, 40], [41, 42, 43, 44, 45], [46, 47, 48, 49, 50], [51, 52, 53, 54, 55], [56, 57, 58], [59, 60], [61, 62, 63], [64, 65, 66], [67, 68, 69, 70, 71, 72], [73, 74, 75, 76, 77], [78, 79, 80, 81, 82], [83, 84, 85]],
  refs={'bal': [[0], [2], [7], [13], [26]], 'chopin': [[5], [28], [77], [85]], 'folk': [[22]]},
  note=n, noteOf=no,
  anat={5: [
    {'id': 'we', 'parts': [['We', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '我们（Steve 的球队）', 'gl': '主语', 'ps': [41]},
    {'id': 'ex', 'parts': [['also exercise', 'ink']], 'kind': 'trunk', 'g': '还锻炼', 'gl': '谓语', 'ps': [42, 43]},
    {'id': 'lot', 'parts': [['a lot', 'ink']], 'kind': 'trunk', 'g': '很多', 'gl': '状语', 'ps': [44, 45]},
    {'id': 'bc', 'parts': [['because it', 'ink']], 'kind': 'mod', 'head': 'ex', 'q': 'Why? 为什么多锻炼？', 'g': '因为它（多锻炼这件事）', 'gl': '原因状语从句（because 引导）', 'ps': [46, 47]},
    {'id': 'fit', 'parts': [['keeps ', 'ink'], ['us', 'chopin'], [' fit', 'ink']], 'kind': 'mod', 'head': 'bc', 'ref': 'chopin', 'q': '第一件：它让我们怎样？', 'g': '让我们保持健康', 'gl': '谓语一（keep + 宾语 + 形容词）', 'ps': [48, 49, 50]},
    {'id': 'hp', 'parts': [['and helps ', 'ink'], ['us', 'chopin'], [' play better.', 'ink']], 'kind': 'mod', 'head': 'bc', 'ref': 'chopin', 'q': '第二件：and 再接一件', 'g': '还帮我们打得更好', 'gl': '谓语二（help + 宾语 + 动词原形）', 'ps': [51, 52, 53, 54, 55]}]},
  marks=[[['under', [8, 9]], ['box', [10, 11]]], [], [['under', [17, 18, 19]]], [['box', [25]], ['box', [28]]], [['box', [33]], ['box', [35, 36, 37, 38]], ['under', [39, 40]]], [['under', [44, 45]], ['box', [46]], ['under', [48, 49, 50]], ['under', [52, 53, 54, 55]]], [['under', [59, 60]]], [['box', [67]], ['box', [69]], ['under', [68, 69, 70, 71, 72]]], [['under', [74, 75, 76, 77]], ['box', [81]], ['under', [83, 84, 85]]]],
  actors={'bal': ['steve', [7], 'I'], 'chopin': ['ourTeam', [28], 'ours'], 'folk': ['otherTeams', [22], 'teams']},
  routes={'chopin': {28: 'ours is the best', 31: 'ours is the best', 59: 'team spirit', 60: 'team spirit', 77: 'work as a team', 85: 'win or lose as a team'},
          'bal': {11: 'quite often', 38: 'three times a week', 40: 'after school', 50: 'keeps us fit', 55: 'helps us play better'},
          'folk': {22: 'The other teams', 24: 'The other teams are great'}})
