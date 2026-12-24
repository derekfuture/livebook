"""Per-paragraph data, 七上 Unit 2 Section B 1b（Lily 介绍全家福）。课本这一页（PDF 第 40 页，印刷 32 页）：上面一张全家福，下面课文三段，段落顺序照课本。
第 1 段：Lily 自我介绍、拿出全家福；第 2 段：照片里一个一个介绍（爸爸 → 弟弟 → 妈妈 → 爷爷奶奶和狗）；第 3 段：三个孙辈和那句玩笑。"""
R = lambda a, b: list(range(a, b + 1))
P = {}
# 颜色槽沿用引擎的名字：bal（蓝）= Lily（I、me、my、us）；chopin（金）= 爸爸 Fred（dad、He、his、dad’s）；folk（红）= 爷爷奶奶（grandparents、They）
# 这样 my dad’s parents 三个词三种颜色：我的（蓝）· 爸爸的（金）· 父母（红），所属关系一层层读出来
# 标记：方框 = 频度副词（often、always、really）和连词（and、but）；下划线 = 词块
def rows(*rs):
    note = {f'w{i}': list(r) for i, r in enumerate(rs)}
    return note, {i: f'w{i}' for i in range(len(rs))}
I_ = ('I', '/aɪ/', 'pron.', '我（Lily）')
IM = ('I’m', '/aɪm/', 'pron.', '我是（I am 的缩写）')
MY = ('my', '/maɪ/', 'det.', '我的')
ME = ('me', '/miː/', 'pron.', '我（宾格）')
THE = ('the', '/ðə/', 'det.', '（特指）')
A = ('a', '/ə/', 'det.', '一（个、张、只）')
AND = ('and', '/ənd/', 'conj.', '和；而且')
IS = ('is', '/ɪz/', 'v.', '是')
WITH = ('with', '/wɪð/', 'prep.', '和……一起')
SAM = ('Sam', '/sæm/', 'n.', '萨姆（人名，Lily 的弟弟）')
GP = ('grandparents', '/ˈɡrænpeərənts/', 'n.', '祖父母（这里是爷爷奶奶）')
OFTEN = ('often', '/ˈɒfn/', 'adv.', '经常')
# ── 第 1 段：我是爱尔兰的 Lily；我爱我的大家庭；这是我们的照片；戴粉帽子的那个就是我
n, no = rows(
    ('Hi', '/haɪ/', 'interj.', '你好；嗨'), IM, ('Lily', '/ˈlɪli/', 'n.', '莉莉（人名）'), ('from', '/frəm/', 'prep.', '来自'), ('Ireland', '/ˈaɪələnd/', 'n.', '爱尔兰'),
    I_, ('love', '/lʌv/', 'v.', '爱'), MY, ('big', '/bɪɡ/', 'adj.', '大的'), ('family', '/ˈfæməli/', 'n.', '家；家庭'),
    ('Here’s', '/hɪəz/', 'adv.', '这就是（here is 的缩写）'), ('a', '/ə/', 'det.', '一（张）'), ('photo', '/ˈfəʊtəʊ/', 'n.', '照片'), ('of', '/əv/', 'prep.', '……的'), ('us', '/ʌs/', 'pron.', '我们（宾格）'),
    IM, THE, ('one', '/wʌn/', 'pron.', '那一个（人）'), ('with', '/wɪð/', 'prep.', '带着；有'), THE, ('pink', '/pɪŋk/', 'adj.', '粉红色的'), ('hat', '/hæt/', 'n.', '帽子'))
P['p1'] = dict(no=1, sent=[[0, 4], [5, 9], [10, 14], [15, 21]],
  chunks=[[0], [1, 2], [3, 4], [5, 6], [7, 8, 9], [10, 11, 12], [13, 14], [15, 16, 17], [18, 19, 20, 21]],
  refs={'bal': [[1], [5], [7], [14], [15]]},
  note=n, noteOf=no, anat={},
  marks=[[['under', [3, 4]]], [['under', [7, 8, 9]]], [['under', [11, 12, 13, 14]]], [['under', [16, 17]], ['under', [18, 19, 20, 21]]]],
  actors={'bal': ['lily', [2], 'Lily']},
  routes={'bal': {4: 'from Ireland', 9: 'my big family', 14: 'a photo of us', 21: 'the one with the pink hat'}})
# ── 第 2 段：照片里一个一个介绍：爸爸 Fred（英俊，常和我打网球）；弟弟 Sam 坐在他膝上（七岁，很喜欢国际象棋）；
#    妈妈 Jane（美丽、和蔼，总在晚上和我一起读书）；爷爷奶奶 Jack 和 Sarah 是爸爸的父母，他们养了一只狗叫 Oscar
n, no = rows(
    ('This', '/ðɪs/', 'pron.', '这（个人）'), IS, MY, ('dad', '/dæd/', 'n.', '爸爸'), ('Fred', '/fred/', 'n.', '弗雷德（人名）'),
    ('He’s', '/hiːz/', 'pron.', '他是（he is 的缩写）'), ('very', '/ˈveri/', 'adv.', '很；非常'), ('handsome', '/ˈhænsəm/', 'adj.', '英俊的'),
    ('He', '/hiː/', 'pron.', '他'), OFTEN, ('plays', '/pleɪz/', 'v.', '打（球）'), ('tennis', '/ˈtenɪs/', 'n.', '网球'), WITH, ME,
    ('My', '/maɪ/', 'det.', '我的'), ('little', '/ˈlɪtl/', 'adj.', '小的（little brother 弟弟）'), ('brother', '/ˈbrʌðə/', 'n.', '兄弟（little brother 弟弟）'), SAM, ('is', '/ɪz/', 'v.', '在'), ('on', '/ɒn/', 'prep.', '在……上'), ('his', '/hɪz/', 'det.', '他的'), ('knee', '/niː/', 'n.', '膝；膝盖'),
    SAM, IS, ('seven', '/ˈsevn/', 'num.', '七（岁）'), AND, ('he', '/hiː/', 'pron.', '他'), ('really', '/ˈriːəli/', 'adv.', '非常；确实'), ('likes', '/laɪks/', 'v.', '喜欢'), ('chess', '/tʃes/', 'n.', '国际象棋'),
    ('This', '/ðɪs/', 'pron.', '这（个人）'), IS, MY, ('mum', '/mʌm/', 'n.', '妈妈'), ('Jane', '/dʒeɪn/', 'n.', '简（人名）'),
    ('She’s', '/ʃiːz/', 'pron.', '她是（she is 的缩写）'), ('beautiful', '/ˈbjuːtɪfl/', 'adj.', '美丽的'), AND, ('kind', '/kaɪnd/', 'adj.', '和蔼的；善良的'),
    ('She', '/ʃiː/', 'pron.', '她'), ('always', '/ˈɔːlweɪz/', 'adv.', '总是'), ('reads', '/riːdz/', 'v.', '读书；阅读'), WITH, ME, ('at', '/ət/', 'prep.', '在（at night 在夜里）'), ('night', '/naɪt/', 'n.', '夜晚（at night 在夜里）'),
    ('These', '/ðiːz/', 'pron.', '这些（人）'), ('are', '/ɑː/', 'v.', '是'), MY, GP, ('Jack', '/dʒæk/', 'n.', '杰克（人名，爷爷）'), AND, ('Sarah', '/ˈseərə/', 'n.', '萨拉（人名，奶奶）'),
    ('They’re', '/ðeə/', 'pron.', '他们是（they are 的缩写）'), MY, ('dad’s', '/dædz/', 'n.', '爸爸的'), ('parents', '/ˈpeərənts/', 'n.', '父母'),
    ('They', '/ðeɪ/', 'pron.', '他们（爷爷奶奶）'), ('have', '/hæv/', 'v.', '有；养'), ('a', '/ə/', 'det.', '一（只）'), ('dog', '/dɒɡ/', 'n.', '狗'),
    ('His', '/hɪz/', 'det.', '它的（指那只狗）'), ('name', '/neɪm/', 'n.', '名字'), IS, ('Oscar', '/ˈɒskə/', 'n.', '奥斯卡（狗的名字）'))
P['p2'] = dict(no=2, sent=[[0, 4], [5, 7], [8, 13], [14, 21], [22, 29], [30, 34], [35, 38], [39, 45], [46, 52], [53, 56], [57, 60], [61, 64]],
  chunks=[[0, 1], [2, 3, 4], [5, 6, 7], [8, 9, 10, 11], [12, 13], [14, 15, 16, 17], [18, 19, 20, 21], [22, 23, 24], [25, 26, 27, 28, 29], [30, 31], [32, 33, 34], [35, 36, 37, 38],
          [39, 40, 41], [42, 43], [44, 45], [46, 47], [48, 49], [50, 51, 52], [53, 54, 55, 56], [57, 58, 59, 60], [61, 62, 63, 64]],
  refs={'chopin': [[3], [5], [8], [20], [55]], 'bal': [[2], [13], [14], [32], [43], [48], [54]], 'folk': [[49], [53], [56], [57]]},
  note=n, noteOf=no, anat={},
  marks=[[], [], [['box', [9]], ['under', [10, 11]], ['under', [12, 13]]], [['under', [15, 16]], ['under', [19, 20, 21]]], [['box', [25]], ['box', [27]]], [], [['box', [37]]],
         [['box', [40]], ['under', [42, 43]], ['under', [44, 45]]], [['box', [51]]], [['under', [54, 55, 56]]], [], [['under', [61, 62]]]],
  actors={'chopin': ['dad', [3], 'dad'], 'bal': ['lily', [13], 'me'], 'folk': ['grandparents', [49], 'grandparents']},
  routes={'chopin': {11: 'plays tennis with me', 13: 'plays tennis with me', 19: 'on his knee', 21: 'on his knee'},
          'bal': {45: 'reads with me at night'},
          'folk': {55: 'my dad’s parents', 56: 'my dad’s parents'}})
# ── 第 3 段：爷爷奶奶有三个孙辈：Sam、堂（表）妹 Lucy 和我；他们常说我是他们最喜欢的孙辈，可我觉得他们对我们每个人都这么说
n, no = rows(
    ('My', '/maɪ/', 'det.', '我的'), GP, ('have', '/hæv/', 'v.', '有'), ('three', '/θriː/', 'num.', '三（个）'), ('grandchildren', '/ˈɡrænˌtʃɪldrən/', 'n.', '孙辈（grandchild 的复数）'),
    SAM, MY, ('cousin', '/ˈkʌzn/', 'n.', '堂（表）兄弟姐妹'), ('Lucy', '/ˈluːsi/', 'n.', '露西（人名，Lily 的堂姐妹或表姐妹）'), AND, ME,
    ('They', '/ðeɪ/', 'pron.', '他们（爷爷奶奶）'), OFTEN, ('say', '/seɪ/', 'v.', '说'), IM, ('their', '/ðeə/', 'det.', '他们的'), ('favourite', '/ˈfeɪvərɪt/', 'adj.', '最喜爱的'), ('grandchild', '/ˈɡræntʃaɪld/', 'n.', '孙辈；孙子（女）'),
    ('but', '/bət/', 'conj.', '但是'), I_, ('think', '/θɪŋk/', 'v.', '认为；觉得'), ('they', '/ðeɪ/', 'pron.', '他们（爷爷奶奶）'), ('say', '/seɪ/', 'v.', '说'), THE, ('same', '/seɪm/', 'adj.', '相同的（the same 同样的）'), ('thing', '/θɪŋ/', 'n.', '事情；话（the same thing 同样的话）'),
    ('to', '/tə/', 'prep.', '对；向'), ('all', '/ɔːl/', 'pron.', '全部（all of us 我们所有人）'), ('of', '/əv/', 'prep.', '（all of us 我们所有人）'), ('us', '/ʌs/', 'pron.', '我们（宾格）'))
P['p3'] = dict(no=3, sent=[[0, 10], [11, 29]],
  chunks=[[0, 1], [2, 3, 4], [5], [6, 7, 8], [9, 10], [11, 12, 13], [14, 15, 16, 17], [18, 19, 20], [21, 22], [23, 24, 25], [26, 27, 28, 29]],
  refs={'folk': [[0, 1], [11], [15], [21]], 'bal': [[6], [10], [14], [19], [29]]},
  note=n, noteOf=no,
  anat={
    0: [
      {'id': 'gp', 'parts': [['My grandparents', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '我的爷爷奶奶', 'gl': '主语', 'ps': [0, 1]},
      {'id': 'have', 'parts': [['have', 'ink']], 'kind': 'trunk', 'g': '有', 'gl': '谓语', 'ps': [2]},
      {'id': 'gc', 'parts': [['three grandchildren:', 'ink']], 'kind': 'trunk', 'g': '三个孙辈', 'gl': '宾语', 'ps': [3, 4]},
      {'id': 'who', 'parts': [['Sam, my cousin Lucy, and ', 'ink'], ['me', 'bal'], ['.', 'ink']], 'kind': 'mod', 'head': 'gc', 'ref': 'bal', 'q': 'Who are they? 是哪三个？', 'g': 'Sam、我的堂（表）姐妹 Lucy 和我', 'gl': '同位语（冒号后面列出是哪三个孙辈）', 'ps': R(5, 10)}],
    1: [
      {'id': 'they', 'parts': [['They', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '他们（爷爷奶奶）', 'gl': '主语', 'ps': [11]},
      {'id': 'say', 'parts': [['often say', 'ink']], 'kind': 'trunk', 'g': '经常说', 'gl': '谓语（often 经常）', 'ps': [12, 13]},
      {'id': 'what', 'parts': [['I’m', 'bal'], [' their favourite grandchild,', 'ink']], 'kind': 'mod', 'head': 'say', 'ref': 'bal', 'q': 'Say what? 说什么？', 'g': '我是他们最喜欢的孙辈', 'gl': '宾语从句（say 说的内容；前面省略了 that）', 'ps': R(14, 17)},
      {'id': 'but', 'parts': [['but ', 'ink'], ['I', 'bal'], [' think they say the same thing to all of ', 'ink'], ['us', 'bal'], ['!', 'ink']], 'kind': 'next', 'ref': 'bal', 'q': 'But? 转折：可是呢？', 'g': '但是我觉得他们对我们每个人都这么说！', 'gl': '并列分句（but 表示转折）', 'ps': R(18, 29)}]},
  marks=[[['under', [3, 4]], ['under', [6, 7, 8]]], [['box', [12]], ['under', [15, 16, 17]], ['box', [18]], ['under', [23, 24, 25]], ['under', [27, 28, 29]]]],
  actors={'folk': ['grandparents', [1], 'grandparents'], 'bal': ['lily', [10], 'me']},
  routes={'folk': {4: 'three grandchildren', 17: 'their favourite grandchild', 25: 'the same thing'},
          'bal': {8: 'my cousin Lucy', 29: 'all of us'}})
