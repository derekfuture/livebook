"""Per-paragraph data, 七下 Unit 4 Section B 1b（Joy Clinic 通讯里的文章 Improve Your Eating Habits）。
段的顺序照课本这一页从上到下：总起（Healthy eating is important …）→ 快餐 → 不吃早饭 → 甜食 → Remember: You are what you eat。
标题、通讯的栏目名（ABOUT US、PEOPLE、WHAT’S NEW、Joy Clinic、NEWSLETTER）不朗读、不能点（只算正文）。"""
R = lambda a, b: list(range(a, b + 1))
P = {}
# 颜色槽沿用引擎的名字：bal（蓝）= 吃饭的人（some people、we、us、you、they：画面里是那个男孩）；chopin（金）= 吃的东西（快餐、早饭、甜食、水果、饭菜）；folk（红）= 别的人（快餐店里的人、医生）
# 标记：方框 = 连接和条件的词（Both、But、If、or、too … to、instead、When、why don’t you）；下划线 = 词块
# 单元语法：可数名词和不可数名词（hamburgers、meals、an apple 一个个数；salt、fat、sugar、food、fruit 不能一个个数）
def rows(*rs):
    note = {f'w{i}': list(r) for i, r in enumerate(rs)}
    return note, {i: f'w{i}' for i in range(len(rs))}
AND = ('and', '/ənd/', 'conj.', '和')
IS = ('is', '/ɪz/', 'v.', '是')
IMP = ('important', '/ɪmˈpɔːtnt/', 'adj.', '重要的')
HEALTHY = ('healthy', '/ˈhelθi/', 'adj.', '健康的')
EAT = ('eat', '/iːt/', 'v.', '吃')
WE = ('we', '/wiː/', 'pron.', '我们（泛指：大家）')
BUT = ('But', '/bət/', 'conj.', '但是')
FAST = ('fast', '/fɑːst/', 'adj.', '快的（fast food 快餐）')
FOOD = ('food', '/fuːd/', 'n.', '食物')
YOU = ('you', '/juː/', 'pron.', '你（泛指：任何人）')
MEALS = ('meals', '/miːlz/', 'n.', '一餐；一顿饭（复数）')
DONT = ('don’t', '/dəʊnt/', 'aux.', '不（do not 的缩写）')
THEY = ('they', '/ðeɪ/', 'pron.', '他们（不吃早饭的人）')
BREAKFAST = ('breakfast', '/ˈbrekfəst/', 'n.', '早饭')
IF = ('If', '/ɪf/', 'conj.', '如果')
CAUSE = ('cause', '/kɔːz/', 'v.', '造成；导致')
PROBLEMS = ('problems', '/ˈprɒbləmz/', 'n.', '问题（复数）')
LOTS = ('lots', '/lɒts/', 'n.', '（lots of 许多）')
OF = ('of', '/əv/', 'prep.', '（lots of 许多）')
SUGAR = ('sugar', '/ˈʃʊɡə/', 'n.', '糖')
INSTEAD = ('instead', '/ɪnˈsted/', 'adv.', '代替；反而')
A_ = ('a', '/ə/', 'det.', '每一（a day 每天）')
DAY = ('day', '/deɪ/', 'n.', '天')
# ── 第 1 段（总起）：健康饮食对身心都重要；吃什么、怎么吃都重要
n, no = rows(
    ('Healthy', '/ˈhelθi/', 'adj.', '健康的'), ('eating', '/ˈiːtɪŋ/', 'n.', '饮食（动名词）'), IS, IMP, ('for', '/fə/', 'prep.', '对……来说'), ('a', '/ə/', 'det.', '一个'), HEALTHY, ('body', '/ˈbɒdi/', 'n.', '身体'), AND, ('mind', '/maɪnd/', 'n.', '头脑；精神'),
    ('Both', '/bəʊθ/', 'conj.', '（both … and … 两者都）'), ('what', '/wɒt/', 'pron.', '……的东西（what we eat 我们吃的东西）'), WE, EAT, AND, ('how', '/haʊ/', 'adv.', '怎样（how we eat 我们怎么吃）'), WE, EAT, ('are', '/ɑː/', 'v.', '是'), IMP)
P['p1'] = dict(no=1, sent=[[0, 9], [10, 19]],
  chunks=[[0, 1], [2, 3], [4, 5, 6, 7, 8, 9], [10, 11, 12, 13], [14, 15, 16, 17], [18, 19]],
  refs={'bal': [[12], [16]], 'chopin': [[11]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [0, 1]], ['under', [6, 7, 8, 9]]], [['box', [10]], ['under', [11, 12, 13]], ['box', [14]], ['under', [15, 16, 17]]]],
  actors={'bal': ['boy', [12], 'we'], 'chopin': ['tray', [11], 'what we eat']},
  routes={'bal': {6: 'a healthy body and mind', 9: 'a healthy body and mind'},
          'chopin': {11: 'what we eat', 13: 'what we eat', 15: 'how we eat', 17: 'how we eat'}})
# ── 第 2 段（快餐）：有人每周吃快餐；又方便又好吃；但盐、脂肪、糖多；会让人长胖；太常吃以后可能有心脏问题；改成自己做饭，就能做出健康均衡的饭菜
n, no = rows(
    ('For', '/fə/', 'prep.', '（for example 例如）'), ('example', '/ɪɡˈzɑːmpl/', 'n.', '例子（for example 例如）'), ('some', '/sʌm/', 'det.', '有些'), ('people', '/ˈpiːpl/', 'n.', '人（复数）'), ('have', '/hæv/', 'v.', '吃'), FAST, FOOD, ('every', '/ˈevri/', 'det.', '每个'), ('week', '/wiːk/', 'n.', '周；星期'),
    ('It', '/ɪt/', 'pron.', '它（快餐）'), IS, ('easy', '/ˈiːzi/', 'adj.', '容易的；方便的'), AND, ('delicious', '/dɪˈlɪʃəs/', 'adj.', '美味的'),
    BUT, ('it', '/ɪt/', 'pron.', '它（快餐）'), ('often', '/ˈɒfn/', 'adv.', '经常'), ('has', '/hæz/', 'v.', '有；含有'), LOTS, OF, ('salt', '/sɔːlt/', 'n.', '盐'), ('fat', '/fæt/', 'n.', '脂肪'), AND, SUGAR,
    ('That', '/ðæt/', 'pron.', '那（前面说的：快餐里盐、脂肪、糖多）'), ('makes', '/meɪks/', 'v.', '使；让'), ('us', '/ʌs/', 'pron.', '我们（泛指：大家）'), ('put', '/pʊt/', 'v.', '（put on weight 长胖）'), ('on', '/ɒn/', 'adv.', '（put on weight 长胖）'), ('weight', '/weɪt/', 'n.', '体重'),
    ('Eating', '/ˈiːtɪŋ/', 'v.', '吃（动名词）'), FAST, FOOD, ('like', '/laɪk/', 'prep.', '像；比如'), ('pizza', '/ˈpiːtsə/', 'n.', '比萨饼'), AND, ('hamburgers', '/ˈhæmbɜːɡəz/', 'n.', '汉堡包（复数）'), ('too', '/tuː/', 'adv.', '太'), ('often', '/ˈɒfn/', 'adv.', '经常'),
    ('may', '/meɪ/', 'aux.', '可能'), CAUSE, ('heart', '/hɑːt/', 'n.', '心脏'), PROBLEMS, ('later', '/ˈleɪtə/', 'adv.', '以后'),
    IF, YOU, ('cook', '/kʊk/', 'v.', '做饭；烹调'), ('your', '/jɔː/', 'det.', '你的'), ('own', '/əʊn/', 'adj.', '自己的'), MEALS, INSTEAD,
    YOU, ('can', '/kən/', 'aux.', '能'), ('make', '/meɪk/', 'v.', '做'), HEALTHY, ('balanced', '/ˈbælənst/', 'adj.', '均衡的'), MEALS)
P['p2'] = dict(no=2, sent=[[0, 8], [9, 13], [14, 23], [24, 29], [30, 43], [44, 56]],
  chunks=[[0, 1], [2, 3], [4, 5, 6], [7, 8], [9, 10, 11, 12, 13], [14, 15, 16, 17], [18, 19, 20, 21, 22, 23], [24, 25, 26], [27, 28, 29], [30, 31, 32], [33, 34, 35, 36], [37, 38], [39, 40, 41, 42, 43], [44, 45, 46], [47, 48, 49, 50], [51, 52, 53], [54, 55, 56]],
  refs={'bal': [[26], [45], [47], [51]], 'chopin': [[5, 6], [34], [36]], 'folk': [[2, 3]]},
  note=n, noteOf=no,
  anat={5: [
    {'id': 'you', 'parts': [['you', 'bal']], 'kind': 'trunk', 'ref': 'bal', 'g': '你', 'gl': '主语', 'ps': [51]},
    {'id': 'mk', 'parts': [['can make', 'ink']], 'kind': 'trunk', 'g': '能做出', 'gl': '谓语（can + 动词原形）', 'ps': [52, 53]},
    {'id': 'ml', 'parts': [['healthy balanced meals.', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '健康均衡的饭菜', 'gl': '宾语', 'ps': [54, 55, 56]},
    {'id': 'if', 'parts': [['If ', 'ink'], ['you', 'bal'], [' cook your own meals instead,', 'ink']], 'kind': 'mod', 'head': 'mk', 'ref': 'bal', 'q': '什么条件下？如果……', 'g': '如果你改成自己做饭', 'gl': '条件状语从句（if 引导：先有这件事）', 'ps': [44, 45, 46, 47, 48, 49, 50]}]},
  marks=[[['under', [0, 1]], ['under', [4, 5, 6]], ['under', [7, 8]]], [['under', [11, 12, 13]]], [['box', [14]], ['under', [18, 19, 20, 21, 22, 23]]], [['under', [25, 26]], ['under', [27, 28, 29]]], [['under', [30, 31, 32]], ['under', [37, 38]], ['under', [40, 41, 42]]], [['box', [44]], ['under', [46, 47, 48, 49]], ['box', [50]], ['under', [54, 55, 56]]]],
  actors={'bal': ['boy', [26], 'us'], 'chopin': ['tray', [6], 'fast food'], 'folk': ['custs', [3], 'people']},
  routes={'chopin': {5: 'fast food', 6: 'fast food', 18: 'lots of salt, fat, and sugar', 23: 'lots of salt, fat, and sugar', 34: 'pizza and hamburgers', 36: 'pizza and hamburgers'},
          'bal': {27: 'put on weight', 29: 'put on weight', 46: 'cook your own meals', 49: 'cook your own meals', 55: 'healthy balanced meals', 56: 'healthy balanced meals'}})
# ── 第 3 段（不吃早饭）：一天三餐很重要；有人不吃早饭：早上不饿，或者太忙顾不上吃；但食物给我们能量；不吃早饭容易犯困，也难专心学习、工作
n, no = rows(
    ('Eating', '/ˈiːtɪŋ/', 'v.', '吃（动名词）'), ('three', '/θriː/', 'num.', '三'), MEALS, A_, DAY, IS, IMP,
    BUT, ('some', '/sʌm/', 'det.', '有些'), ('people', '/ˈpiːpl/', 'n.', '人（复数）'), DONT, ('have', '/hæv/', 'v.', '吃（have breakfast 吃早饭）'), BREAKFAST,
    ('Maybe', '/ˈmeɪbi/', 'adv.', '也许'), THEY, DONT, ('feel', '/fiːl/', 'v.', '感觉'), ('hungry', '/ˈhʌŋɡri/', 'adj.', '饿的'), ('in', '/ɪn/', 'prep.', '在（in the morning 在早上）'), ('the', '/ðə/', 'det.', '（in the morning 在早上）'), ('morning', '/ˈmɔːnɪŋ/', 'n.', '早上'),
    ('or', '/ɔː/', 'conj.', '或者'), THEY, ('are', '/ɑː/', 'v.', '是'), ('too', '/tuː/', 'adv.', '太（too … to 太……而不能）'), ('busy', '/ˈbɪzi/', 'adj.', '忙的'), ('to', '/tə/', 'part.', '（不定式符号；too … to 太……而不能）'), EAT, ('anything', '/ˈeniθɪŋ/', 'pron.', '任何东西'),
    BUT, FOOD, ('gives', '/ɡɪvz/', 'v.', '给'), ('us', '/ʌs/', 'pron.', '我们（泛指：大家）'), ('energy', '/ˈenədʒi/', 'n.', '能量；精力'),
    IF, WE, DONT, EAT, BREAKFAST, ('it', '/ɪt/', 'pron.', '（形式主语，真正的主语是 to feel sleepy）'), IS, ('easy', '/ˈiːzi/', 'adj.', '容易的'), ('to', '/tə/', 'part.', '（不定式符号）'), ('feel', '/fiːl/', 'v.', '感觉'), ('sleepy', '/ˈsliːpi/', 'adj.', '困倦的'),
    ('It', '/ɪt/', 'pron.', '（形式主语，真正的主语是 to focus on …）'), IS, ('also', '/ˈɔːlsəʊ/', 'adv.', '也'), ('hard', '/hɑːd/', 'adj.', '难的'), ('to', '/tə/', 'part.', '（不定式符号）'), ('focus', '/ˈfəʊkəs/', 'v.', '集中注意力（focus on 专心于）'), ('on', '/ɒn/', 'prep.', '（focus on 专心于）'), ('our', '/ˈaʊə/', 'det.', '我们的'), ('work', '/wɜːk/', 'n.', '工作'), ('or', '/ɔː/', 'conj.', '或者'), ('studies', '/ˈstʌdiz/', 'n.', '学习；学业'))
P['p3'] = dict(no=3, sent=[[0, 6], [7, 12], [13, 28], [29, 33], [34, 44], [45, 55]],
  chunks=[[0, 1, 2, 3, 4], [5, 6], [7, 8, 9], [10, 11, 12], [13, 14, 15, 16, 17], [18, 19, 20], [21, 22, 23, 24, 25], [26, 27, 28], [29, 30, 31, 32, 33], [34, 35, 36, 37, 38], [39, 40, 41], [42, 43, 44], [45, 46, 47, 48], [49, 50, 51], [52, 53, 54, 55]],
  refs={'bal': [[8, 9], [14], [22], [32], [35], [52]], 'chopin': [[2], [12], [30], [38]], 'folk': [[32]]},
  note=n, noteOf=no,
  anat={2: [
    {'id': 'a', 'parts': [['Maybe ', 'ink'], ['they', 'bal'], [' don’t feel hungry', 'ink']], 'kind': 'trunk', 'ref': 'bal', 'g': '也许他们不觉得饿', 'gl': '第一个原因（并列分句一）', 'ps': [13, 14, 15, 16, 17]},
    {'id': 'am', 'parts': [['in the morning,', 'ink']], 'kind': 'mod', 'head': 'a', 'q': 'When? 什么时候不饿？', 'g': '在早上', 'gl': '时间状语', 'ps': [18, 19, 20]},
    {'id': 'or', 'parts': [['or ', 'ink'], ['they', 'bal'], [' are too busy', 'ink']], 'kind': 'next', 'ref': 'bal', 'q': 'or：或者是另一个原因', 'g': '或者他们太忙', 'gl': '第二个原因（or 连接的并列分句二）', 'ps': [21, 22, 23, 24, 25]},
    {'id': 'to', 'parts': [['to eat anything.', 'ink']], 'kind': 'mod', 'head': 'or', 'q': '忙到怎样？too … to', 'g': '忙得什么都顾不上吃', 'gl': '不定式（too … to：太……而不能）', 'ps': [26, 27, 28]}]},
  marks=[[['under', [0, 1, 2, 3, 4]]], [['box', [7]], ['under', [11, 12]]], [['under', [16, 17]], ['under', [18, 19, 20]], ['box', [21]], ['box', [24]], ['box', [26]]], [['box', [29]], ['under', [31, 32, 33]]], [['box', [34]], ['under', [43, 44]]], [['under', [50, 51]], ['under', [53, 54, 55]]]],
  actors={'bal': ['boy', [14], 'they'], 'chopin': ['bfast', [12], 'breakfast'], 'folk': ['dad', [32], 'us']},
  routes={'chopin': {1: 'three meals a day', 4: 'three meals a day', 30: 'food gives us energy', 33: 'food gives us energy'},
          'bal': {11: 'don’t have breakfast', 12: 'don’t have breakfast', 24: 'too busy to eat', 27: 'too busy to eat', 43: 'feel sleepy', 44: 'feel sleepy'}})
# ── 第 4 段（甜食）：有人甜的吃得太多；冰激凌、糖果、巧克力好吃，但通常糖多；会造成牙齿问题；想吃零食时，何不吃点水果；毕竟一天一个苹果，医生远离我
n, no = rows(
    ('Some', '/sʌm/', 'det.', '有些'), ('people', '/ˈpiːpl/', 'n.', '人（复数）'), ('also', '/ˈɔːlsəʊ/', 'adv.', '也'), EAT, ('too', '/tuː/', 'adv.', '太'), ('many', '/ˈmeni/', 'det.', '许多（修饰可数名词）'), ('sweet', '/swiːt/', 'adj.', '甜的'), ('things', '/θɪŋz/', 'n.', '东西（复数）'),
    ('Ice', '/aɪs/', 'n.', '（ice cream 冰激凌）'), ('cream', '/kriːm/', 'n.', '（ice cream 冰激凌）'), ('sweets', '/swiːts/', 'n.', '糖果（复数）'), AND, ('chocolate', '/ˈtʃɒklət/', 'n.', '巧克力'), ('are', '/ɑː/', 'v.', '是'), ('delicious', '/dɪˈlɪʃəs/', 'adj.', '美味的'),
    ('but', '/bət/', 'conj.', '但是'), ('they', '/ðeɪ/', 'pron.', '它们（冰激凌、糖果、巧克力）'), ('usually', '/ˈjuːʒuəli/', 'adv.', '通常'), ('have', '/hæv/', 'v.', '有；含有'), LOTS, OF, SUGAR,
    ('This', '/ðɪs/', 'pron.', '这（前面说的：糖多）'), ('can', '/kən/', 'aux.', '能；会'), CAUSE, ('tooth', '/tuːθ/', 'n.', '牙齿（作定语）'), PROBLEMS,
    ('When', '/wen/', 'conj.', '当……的时候'), YOU, ('want', '/wɒnt/', 'v.', '想要'), ('a', '/ə/', 'det.', '一份'), ('snack', '/snæk/', 'n.', '零食；小吃'),
    ('why', '/waɪ/', 'adv.', '为什么（why don’t you …? 何不……？）'), DONT, YOU, ('have', '/hæv/', 'v.', '吃'), ('some', '/səm/', 'det.', '一些'), ('fruit', '/fruːt/', 'n.', '水果'), INSTEAD,
    ('After', '/ˈɑːftə/', 'prep.', '（after all 毕竟）'), ('all', '/ɔːl/', 'pron.', '（after all 毕竟）'), ('an', '/ən/', 'det.', '一个'), ('apple', '/ˈæpl/', 'n.', '苹果'), A_, DAY, ('keeps', '/kiːps/', 'v.', '使……保持（keep … away 使……远离）'), ('the', '/ðə/', 'det.', '（特指：医生）'), ('doctor', '/ˈdɒktə/', 'n.', '医生'), ('away', '/əˈweɪ/', 'adv.', '离开；在别处'))
n['w8'] = ['ice cream', '/aɪs kriːm/', 'n.', '冰激凌']; no[9] = 'w8'; del n['w9']          # ice cream 是一个整体：两个词共用一条（点哪个都读 ice cream）
P['p4'] = dict(no=4, sent=[[0, 7], [8, 21], [22, 26], [27, 38], [39, 48]],
  chunks=[[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11, 12], [13, 14], [15, 16, 17, 18], [19, 20, 21], [22, 23, 24], [25, 26], [27, 28, 29, 30, 31], [32, 33, 34, 35], [36, 37, 38], [39, 40], [41, 42, 43, 44], [45, 46, 47, 48]],
  refs={'bal': [[0, 1], [28], [34]], 'chopin': [[6, 7], [8, 9], [10], [12], [37], [42]], 'folk': [[47]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [4, 5, 6, 7]]], [['box', [15]], ['under', [19, 20, 21]]], [['under', [24, 25, 26]]], [['box', [27]], ['box', [32, 33, 34]], ['under', [35, 36, 37]], ['box', [38]]], [['under', [39, 40]], ['under', [41, 42, 43, 44]], ['under', [45, 46, 47, 48]]]],
  actors={'bal': ['boy', [28], 'you'], 'chopin': ['apple', [42], 'apple'], 'folk': ['doctor', [47], 'doctor']},
  routes={'chopin': {6: 'sweet things', 7: 'sweet things', 19: 'lots of sugar', 21: 'lots of sugar', 36: 'some fruit', 37: 'some fruit', 41: 'an apple a day', 44: 'an apple a day'},
          'bal': {25: 'tooth problems', 26: 'tooth problems'}})
# ── 第 5 段（收尾）：记住，吃什么就成为什么样的人；健康饮食是吃健康的食物、有好的饮食习惯
n, no = rows(
    ('Remember', '/rɪˈmembə/', 'v.', '记住'), ('You', '/juː/', 'pron.', '你（泛指：任何人）'), ('are', '/ɑː/', 'v.', '是'), ('what', '/wɒt/', 'pron.', '……的东西（what you eat 你吃的东西）'), YOU, EAT,
    ('Healthy', '/ˈhelθi/', 'adj.', '健康的'), ('eating', '/ˈiːtɪŋ/', 'n.', '饮食（动名词）'), ('means', '/miːnz/', 'v.', '意思是；意味着'), ('eating', '/ˈiːtɪŋ/', 'v.', '吃（动名词）'), HEALTHY, FOOD, AND, ('having', '/ˈhævɪŋ/', 'v.', '有（动名词）'), ('good', '/ɡʊd/', 'adj.', '好的'), ('eating', '/ˈiːtɪŋ/', 'n.', '饮食（作定语）'), ('habits', '/ˈhæbɪts/', 'n.', '习惯（复数）'))
P['p5'] = dict(no=5, sent=[[0, 5], [6, 16]],
  chunks=[[0], [1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14, 15, 16]],
  refs={'bal': [[1], [4]], 'chopin': [[11]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [1, 2, 3, 4, 5]]], [['under', [9, 10, 11]], ['box', [12]], ['under', [13, 14, 15, 16]]]],
  actors={'bal': ['family', [1], 'You'], 'chopin': ['dinner', [11], 'healthy food']},
  routes={'bal': {1: 'You are what you eat', 5: 'You are what you eat'},
          'chopin': {9: 'healthy food', 11: 'healthy food', 14: 'good eating habits', 16: 'good eating habits'}})
