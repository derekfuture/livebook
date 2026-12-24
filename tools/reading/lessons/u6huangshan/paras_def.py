"""Per-paragraph data, 七下 Unit 6 Section B 1b（Helen 和 Peter 5 月 1 日在黄山发的六条帖子）。
段的顺序照课本这一页的版面：上面紫色一块是 Helen 的三条（7:22 → 9:18 → 10:36），下面蓝色一块是 Peter 的三条（6:35 → 9:15 → 10:40）。
所以台上先跟着 Helen 走一遍山道 → 休息区 → 光明顶，再回到早上 6:35，跟着 Peter 把同一条路走一遍：同一个地方、同一片雾，两种心情。
帖子的署名和时间（Helen 7:22 | 1 May 这类）不朗读、不能点（只算正文）。"""
R = lambda a, b: list(range(a, b + 1))
P = {}
# 颜色槽沿用引擎的名字：bal（蓝）= Peter（课本里 Peter 的帖子是蓝色一块）；folk（红）= Helen；chopin（金）= 山上的树、太阳和阳光
# 标记：方框 = 连接词（but、Although、so、because of、and、Instead）；下划线 = 现在进行时（正在发生的事）和词块
def rows(*rs):
    note = {f'w{i}': list(r) for i, r in enumerate(rs)}
    return note, {i: f'w{i}' for i in range(len(rs))}
def name(n, no, a, b, text, ipa, zh):          # 两个词的名字（Mount Huangshan、Bright Peak）共用一条：点哪个都读整个名字
    n[f'w{a}'] = [text, ipa, 'n.', zh]; no[b] = f'w{a}'; del n[f'w{b}']
THE = ('the', '/ðə/', 'det.', '（特指）')
A = ('a', '/ə/', 'det.', '一个')
AND = ('and', '/ənd/', 'conj.', '和')
IS = ('is', '/ɪz/', 'v.', '是')
WERE = ('We’re', '/wɪə/', 'pron.', '我们在（we are 的缩写）')
HERE = ('here', '/hɪə/', 'adv.', '在这里')
AT = ('at', '/ət/', 'prep.', '在')
MOUNT = ('Mount', '/maʊnt/', 'n.', '（Mount Huangshan 黄山）')
HS = ('Huangshan', '/ˌhwɑːŋˈʃɑːn/', 'n.', '（Mount Huangshan 黄山）')
CLOUDS = ('clouds', '/klaʊdz/', 'n.', '云（复数）')
LOOK = ('look', '/lʊk/', 'v.', '看起来')
LIKE = ('like', '/laɪk/', 'prep.', '像')
MY = ('My', '/maɪ/', 'det.', '我的')
IM = ('I’m', '/aɪm/', 'pron.', '我（I am 的缩写）')
ENJOYING = ('enjoying', '/ɪnˈdʒɔɪɪŋ/', 'v.', '享受；喜欢（正在）')
EXPERIENCE = ('experience', '/ɪkˈspɪəriəns/', 'n.', '经历')
BUT = ('but', '/bət/', 'conj.', '但是')
REST = ('rest', '/rest/', 'n.', '休息（rest area 休息区）')
AREA = ('area', '/ˈeəriə/', 'n.', '场地；区域（rest area 休息区）')
CLIMBING = ('Climbing', '/ˈklaɪmɪŋ/', 'n.', '爬山（动名词）')
IN = ('in', '/ɪn/', 'prep.', '（in high spirits 情绪高涨）')
HIGH = ('high', '/haɪ/', 'adj.', '高的（in high spirits 情绪高涨）')
SPIRITS = ('spirits', '/ˈspɪrɪts/', 'n.', '情绪（in high spirits 情绪高涨）')
BRIGHT = ('Bright', '/braɪt/', 'n.', '（Bright Peak 光明顶）')
PEAK = ('Peak', '/piːk/', 'n.', '（Bright Peak 光明顶）')
# ── 第 1 段（Helen 7:22，山道上）：到黄山了！云美极了；像个神奇的地方；树和石头像画里的一部分
n, no = rows(
    WERE, HERE, AT, MOUNT, HS,
    ('The', '/ðə/', 'det.', '（特指）'), CLOUDS, LOOK, ('amazing', '/əˈmeɪzɪŋ/', 'adj.', '令人惊奇的；美极了'),
    ('It', '/ɪt/', 'pron.', '它（指这里：黄山）'), ('feels', '/fiːlz/', 'v.', '感觉（feel like 感觉像）'), LIKE, A, ('magical', '/ˈmædʒɪkl/', 'adj.', '神奇的；有魔力的'), ('place', '/pleɪs/', 'n.', '地方'),
    ('The', '/ðə/', 'det.', '（特指）'), ('trees', '/triːz/', 'n.', '树（复数）'), AND, ('rocks', '/rɒks/', 'n.', '岩石（复数）'), LOOK, LIKE, A, ('part', '/pɑːt/', 'n.', '部分'), ('of', '/əv/', 'prep.', '……的'), A, ('painting', '/ˈpeɪntɪŋ/', 'n.', '画；绘画'))
name(n, no, 3, 4, 'Mount Huangshan', '/maʊnt ˌhwɑːŋˈʃɑːn/', '黄山')
P['p1'] = dict(no=1, sent=[[0, 4], [5, 8], [9, 14], [15, 25]],
  chunks=[[0, 1], [2, 3, 4], [5, 6], [7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17, 18], [19, 20], [21, 22, 23, 24, 25]],
  refs={'folk': [[0]], 'chopin': [[16]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [3, 4]]], [['under', [6, 7, 8]]], [['under', [10, 11]]], [['box', [17]], ['under', [19, 20]]]],
  actors={'folk': ['helen', [0], 'We'], 'chopin': ['pine', [16], 'trees']},
  routes={'chopin': {3: 'Mount Huangshan', 4: 'Mount Huangshan', 6: 'The clouds look amazing', 8: 'The clouds look amazing', 13: 'a magical place', 14: 'a magical place', 22: 'a part of a painting', 25: 'a part of a painting'}})
# ── 第 2 段（Helen 9:18，休息区）：爬山很费劲，但进展不错；天气不好，这里很多人仍然兴致很高；Peter 好像不太开心，我在给他打气
n, no = rows(
    WERE, AT, A, REST, AREA, ('now', '/naʊ/', 'adv.', '现在'),
    CLIMBING, IS, ('hard', '/hɑːd/', 'adj.', '费力的；艰难的'), BUT, ('we’re', '/wɪə/', 'pron.', '我们（we are 的缩写；are 帮着构成进行时）'), ('making', '/ˈmeɪkɪŋ/', 'v.', '取得（make progress 取得进展）'), ('good', '/ɡʊd/', 'adj.', '好的'), ('progress', '/ˈprəʊɡres/', 'n.', '进展'),
    ('Although', '/ɔːlˈðəʊ/', 'conj.', '虽然；尽管'), THE, ('weather', '/ˈweðə/', 'n.', '天气'), IS, ('bad', '/bæd/', 'adj.', '坏的；不好的'), ('many', '/ˈmeni/', 'det.', '许多'), ('people', '/ˈpiːpl/', 'n.', '人；人们'), HERE, ('are', '/ɑː/', 'v.', '是'), ('still', '/stɪl/', 'adv.', '仍然；还'), IN, HIGH, SPIRITS,
    ('I', '/aɪ/', 'pron.', '我'), ('don’t', '/dəʊnt/', 'aux.', '不（do not 的缩写）'), ('think', '/θɪŋk/', 'v.', '认为；觉得'), ('my', '/maɪ/', 'det.', '我的'), ('brother', '/ˈbrʌðə/', 'n.', '兄弟（哥哥或弟弟）'), ('Peter', '/ˈpiːtə/', 'n.', '彼得（人名）'), ('is', '/ɪz/', 'aux.', '（is 帮着构成进行时）'), ENJOYING, THE, EXPERIENCE, ('very', '/ˈveri/', 'adv.', '很'), ('much', '/mʌtʃ/', 'adv.', '（very much 非常）'),
    ('so', '/səʊ/', 'conj.', '所以'), IM, ('encouraging', '/ɪnˈkʌrɪdʒɪŋ/', 'v.', '鼓励（正在）'), ('him', '/hɪm/', 'pron.', '他'))
P['p2'] = dict(no=2, sent=[[0, 5], [6, 13], [14, 26], [27, 42]],
  chunks=[[0, 1, 2, 3, 4], [5], [6, 7, 8], [9, 10, 11, 12, 13], [14, 15, 16, 17, 18], [19, 20, 21], [22, 23, 24, 25, 26], [27, 28, 29], [30, 31, 32], [33, 34, 35, 36], [37, 38], [39, 40, 41, 42]],
  refs={'folk': [[0], [10], [27], [40]], 'bal': [[31, 32], [42]]},
  note=n, noteOf=no,
  anat={2: [
    {'id': 'pp', 'parts': [['many people here', 'ink']], 'kind': 'trunk', 'g': '这里的许多人', 'gl': '主语', 'ps': [19, 20, 21]},
    {'id': 'hs', 'parts': [['are still in high spirits.', 'ink']], 'kind': 'trunk', 'g': '仍然兴致很高', 'gl': '系动词 are ＋ 表语 in high spirits', 'ps': [22, 23, 24, 25, 26]},
    {'id': 'al', 'parts': [['Although the weather is bad,', 'ink']], 'kind': 'mod', 'head': 'hs', 'q': '尽管怎样？虽然……', 'g': '虽然天气不好', 'gl': '让步状语从句（although 引导：虽然……，后面的事照样发生）', 'ps': [14, 15, 16, 17, 18]}]},
  marks=[[['under', [3, 4]]], [['box', [9]], ['under', [10, 11, 12, 13]]], [['box', [14]], ['under', [24, 25, 26]]], [['under', [33, 34]], ['box', [39]], ['under', [40, 41]]]],
  actors={'folk': ['helen', [0], 'We'], 'bal': ['peter', [32], 'Peter']},
  routes={'folk': {3: 'a rest area', 4: 'a rest area', 11: 'making good progress', 13: 'making good progress', 41: 'encouraging him', 42: 'encouraging him'},
          'chopin': {24: 'in high spirits', 26: 'in high spirits'}})
# ── 第 3 段（Helen 10:36，光明顶）：太阳正穿过云照下来！真美；真高兴我们到了光明顶
n, no = rows(
    ('The', '/ðə/', 'det.', '（特指）'), ('sun', '/sʌn/', 'n.', '太阳'), ('is', '/ɪz/', 'aux.', '（is 帮着构成进行时）'), ('shining', '/ˈʃaɪnɪŋ/', 'v.', '照耀（正在）'), ('through', '/θruː/', 'prep.', '穿过'), THE, CLOUDS,
    ('It’s', '/ɪts/', 'pron.', '这是（it is 的缩写）'), A, ('lovely', '/ˈlʌvli/', 'adj.', '美丽的；可爱的'), ('sight', '/saɪt/', 'n.', '景象；风景'),
    IM, ('so', '/səʊ/', 'adv.', '这么；非常'), ('glad', '/ɡlæd/', 'adj.', '高兴的'), ('we’re', '/wɪə/', 'pron.', '我们在（we are 的缩写）'), HERE, AT, BRIGHT, PEAK)
name(n, no, 17, 18, 'Bright Peak', '/braɪt piːk/', '光明顶（黄山第二高峰）')
P['p3'] = dict(no=3, sent=[[0, 6], [7, 10], [11, 18]],
  chunks=[[0, 1], [2, 3], [4, 5, 6], [7, 8, 9, 10], [11, 12, 13], [14, 15], [16, 17, 18]],
  refs={'chopin': [[0, 1]], 'folk': [[11], [14]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [2, 3]], ['under', [4, 5, 6]]], [['under', [9, 10]]], [['under', [17, 18]]]],
  actors={'chopin': ['sun', [1], 'The sun'], 'folk': ['helen', [11], 'I']},
  routes={'chopin': {3: 'shining through the clouds', 6: 'shining through the clouds', 9: 'a lovely sight', 10: 'a lovely sight'},
          'folk': {17: 'Bright Peak', 18: 'Bright Peak'}})
# ── 第 4 段（Peter 6:35，同一条山道）：今天和家人游黄山，不太开心；一切都是灰的，大雾里看不远；地上很湿，只好慢慢爬
n, no = rows(
    ('Today', '/təˈdeɪ/', 'adv.', '今天'), ('I’m', '/aɪm/', 'pron.', '我（I am 的缩写；am 帮着构成进行时）'), ('visiting', '/ˈvɪzɪtɪŋ/', 'v.', '游览；参观（正在）'), MOUNT, HS, ('with', '/wɪð/', 'prep.', '和……一起'), ('my', '/maɪ/', 'det.', '我的'), ('family', '/ˈfæməli/', 'n.', '家人；家庭'),
    ('I’m', '/aɪm/', 'pron.', '我（I am 的缩写；am 帮着构成进行时）'), ('not', '/nɒt/', 'adv.', '不'), ('really', '/ˈrɪəli/', 'adv.', '真正地；确实'), ENJOYING, THE, EXPERIENCE,
    ('Everything', '/ˈevriθɪŋ/', 'pron.', '一切；所有东西'), ('looks', '/lʊks/', 'v.', '看起来'), ('grey', '/ɡreɪ/', 'adj.', '灰色的'), AND, ('you', '/juː/', 'pron.', '你（泛指：人）'), ('can’t', '/kɑːnt/', 'aux.', '不能（cannot 的缩写）'), ('see', '/siː/', 'v.', '看见'), ('much', '/mʌtʃ/', 'pron.', '许多（not much 没多少）'),
    ('because', '/bɪˈkɒz/', 'prep.', '（because of 因为）'), ('of', '/əv/', 'prep.', '（because of 因为）'), THE, ('heavy', '/ˈhevi/', 'adj.', '浓的；大的'), ('fog', '/fɒɡ/', 'n.', '雾'),
    ('The', '/ðə/', 'det.', '（特指）'), ('ground', '/ɡraʊnd/', 'n.', '地面'), IS, ('very', '/ˈveri/', 'adv.', '很'), ('wet', '/wet/', 'adj.', '湿的'), ('so', '/səʊ/', 'conj.', '所以'), ('we', '/wiː/', 'pron.', '我们'), ('have', '/hæv/', 'v.', '（have to 不得不）'), ('to', '/tə/', 'part.', '（have to 不得不）'), ('climb', '/klaɪm/', 'v.', '爬；攀登'), ('slowly', '/ˈsləʊli/', 'adv.', '慢慢地'))
name(n, no, 3, 4, 'Mount Huangshan', '/maʊnt ˌhwɑːŋˈʃɑːn/', '黄山')
P['p4'] = dict(no=4, sent=[[0, 7], [8, 13], [14, 26], [27, 37]],
  chunks=[[0], [1, 2, 3, 4], [5, 6, 7], [8, 9, 10, 11], [12, 13], [14, 15, 16], [17, 18, 19, 20, 21], [22, 23, 24, 25, 26], [27, 28, 29, 30, 31], [32, 33, 34, 35], [36, 37]],
  refs={'bal': [[1], [8], [18], [33]], 'folk': [[6, 7]]},
  note=n, noteOf=no,
  anat={2: [
    {'id': 'a', 'parts': [['Everything looks grey,', 'ink']], 'kind': 'trunk', 'g': '一切看起来都是灰的', 'gl': '第一个分句（主语 ＋ 系动词 looks ＋ 表语 grey）', 'ps': [14, 15, 16]},
    {'id': 'b', 'parts': [['and ', 'ink'], ['you', 'bal'], [' can’t see much', 'ink']], 'kind': 'next', 'ref': 'bal', 'q': 'and：接着说第二件事', 'g': '而且你看不到多少东西', 'gl': '第二个分句（and 把两个分句连起来）', 'ps': [17, 18, 19, 20, 21]},
    {'id': 'c', 'parts': [['because of the heavy fog.', 'ink']], 'kind': 'mod', 'head': 'b', 'q': 'Why? 为什么看不远？', 'g': '因为大雾', 'gl': '原因状语（because of ＋ 名词短语）', 'ps': [22, 23, 24, 25, 26]}]},
  marks=[[['under', [1, 2]], ['under', [3, 4]]], [['under', [8, 9, 10, 11]]], [['box', [17]], ['box', [22, 23]], ['under', [24, 25, 26]]], [['box', [32]], ['under', [34, 35, 36]]]],
  actors={'bal': ['peter', [1], 'I'], 'folk': ['family', [7], 'my family']},
  routes={'bal': {2: 'visiting Mount Huangshan', 4: 'visiting Mount Huangshan', 15: 'looks grey', 16: 'looks grey', 34: 'climb slowly', 37: 'climb slowly'},
          'chopin': {25: 'the heavy fog', 26: 'the heavy fog'}})
# ── 第 5 段（Peter 9:15，同一个休息区）：爬山真累！鞋又湿又脏；别的游客一点也不累，反而又说又笑；姐姐（或妹妹）Helen 也兴致很高
n, no = rows(
    CLIMBING, IS, ('tiring', '/ˈtaɪərɪŋ/', 'adj.', '令人疲倦的；累人的'),
    MY, ('shoes', '/ʃuːz/', 'n.', '鞋（复数）'), ('are', '/ɑː/', 'v.', '是'), ('all', '/ɔːl/', 'adv.', '完全；全都'), ('wet', '/wet/', 'adj.', '湿的'), AND, ('dirty', '/ˈdɜːti/', 'adj.', '脏的'), ('too', '/tuː/', 'adv.', '也'),
    ('There', '/ðeə/', 'pron.', '（there are 有）'), ('are', '/ɑː/', 'v.', '（there are 有）'), ('many', '/ˈmeni/', 'det.', '许多'), ('other', '/ˈʌðə/', 'adj.', '其他的；别的'), ('tourists', '/ˈtʊərɪsts/', 'n.', '游客（复数）'), AT, ('this', '/ðɪs/', 'det.', '这个'), REST, AREA,
    BUT, ('they', '/ðeɪ/', 'pron.', '他们（那些游客）'), ('don’t', '/dəʊnt/', 'aux.', '不（do not 的缩写）'), ('seem', '/siːm/', 'v.', '似乎；好像'), ('tired', '/ˈtaɪəd/', 'adj.', '累的'), ('at', '/ət/', 'prep.', '（not … at all 一点也不）'), ('all', '/ɔːl/', 'pron.', '（not … at all 一点也不）'),
    ('Instead', '/ɪnˈsted/', 'adv.', '反而；相反'), ('they’re', '/ðeə/', 'pron.', '他们（they are 的缩写；are 帮着构成进行时）'), ('talking', '/ˈtɔːkɪŋ/', 'v.', '说话；聊天（正在）'), AND, ('laughing', '/ˈlɑːfɪŋ/', 'v.', '笑（正在）'),
    MY, ('sister', '/ˈsɪstə/', 'n.', '姐妹（姐姐或妹妹）'), ('Helen', '/ˈhelən/', 'n.', '海伦（人名）'), IS, ('also', '/ˈɔːlsəʊ/', 'adv.', '也'), IN, HIGH, SPIRITS)
P['p5'] = dict(no=5, sent=[[0, 2], [3, 10], [11, 26], [27, 31], [32, 39]],
  chunks=[[0, 1, 2], [3, 4], [5, 6, 7, 8, 9, 10], [11, 12, 13, 14, 15], [16, 17, 18, 19], [20, 21, 22, 23, 24, 25, 26], [27], [28, 29, 30, 31], [32, 33, 34], [35, 36], [37, 38, 39]],
  refs={'bal': [[3]], 'folk': [[33, 34]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [0, 1, 2]]], [['under', [7, 8, 9]]], [['under', [11, 12]], ['box', [20]], ['under', [25, 26]]], [['box', [27]], ['under', [28, 29, 30, 31]]], [['under', [37, 38, 39]]]],
  actors={'bal': ['peter', [3], 'My'], 'folk': ['helen', [34], 'Helen']},
  routes={'bal': {2: 'Climbing is tiring', 7: 'wet and dirty', 9: 'wet and dirty'},
          'chopin': {29: 'talking and laughing', 31: 'talking and laughing'},
          'folk': {38: 'in high spirits', 39: 'in high spirits'}})
# ── 第 6 段（Peter 10:40，光明顶）：到光明顶了；阳光里的黄山真美；又累又饿，但站在山顶感觉真好
n, no = rows(
    WERE, HERE, AT, BRIGHT, PEAK,
    MOUNT, HS, IS, ('beautiful', '/ˈbjuːtɪfl/', 'adj.', '美丽的'), ('in', '/ɪn/', 'prep.', '在……里'), THE, ('sunlight', '/ˈsʌnlaɪt/', 'n.', '阳光'),
    IM, ('tired', '/ˈtaɪəd/', 'adj.', '累的'), AND, ('hungry', '/ˈhʌŋɡri/', 'adj.', '饿的'), BUT, ('it', '/ɪt/', 'pron.', '（形式主语，真正的主语是 to be at the top）'), ('feels', '/fiːlz/', 'v.', '感觉'), ('good', '/ɡʊd/', 'adj.', '好的'), ('to', '/tə/', 'part.', '（不定式符号）'), ('be', '/biː/', 'v.', '在；是'), AT, THE, ('top', '/tɒp/', 'n.', '顶部；山顶'))
name(n, no, 3, 4, 'Bright Peak', '/braɪt piːk/', '光明顶（黄山第二高峰）')
name(n, no, 5, 6, 'Mount Huangshan', '/maʊnt ˌhwɑːŋˈʃɑːn/', '黄山')
P['p6'] = dict(no=6, sent=[[0, 4], [5, 11], [12, 24]],
  chunks=[[0, 1], [2, 3, 4], [5, 6, 7, 8], [9, 10, 11], [12, 13, 14, 15], [16, 17, 18, 19], [20, 21, 22, 23, 24]],
  refs={'bal': [[0], [12]], 'chopin': [[11]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [3, 4]]], [['under', [9, 10, 11]]], [['under', [13, 14, 15]], ['box', [16]], ['under', [22, 23, 24]]]],
  actors={'bal': ['peter', [12], 'I'], 'chopin': ['sun', [11], 'sunlight']},
  routes={'chopin': {8: 'beautiful in the sunlight', 11: 'beautiful in the sunlight'},
          'bal': {13: 'tired and hungry', 15: 'tired and hungry', 22: 'at the top', 24: 'at the top'}})
