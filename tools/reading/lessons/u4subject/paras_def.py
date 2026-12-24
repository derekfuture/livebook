"""Per-paragraph data, 七上 Unit 4 Section B 1b（留言板上 Mike Davis 和 Wu Binbin 的两条帖子）。
段的顺序照课本这一页的版面：上面 Mike Davis（@musicfan，7:09 PM 19 October）一条，下面 Wu Binbin（@mathswhiz，8:12 PM 19 October）一条。
名字栏、@ 名、时间不朗读、不能点（只算正文）。
单元语法（Grammar Focus，印刷 47 页）：用 and、but、because 把信息连起来（并列、转折、原因）；描述科目的形容词。"""
R = lambda a, b: list(range(a, b + 1))
P = {}
# 颜色槽沿用引擎的名字：folk（红）= Mike；bal（蓝）= Binbin；chopin（金）= 最喜欢的那间教室（Mike 的音乐教室、Binbin 的数学教室）
# 标记：方框 = 连词 and、but、because；下划线 = 词块
def rows(*rs):
    note = {f'w{i}': list(r) for i, r in enumerate(rs)}
    return note, {i: f'w{i}' for i in range(len(rs))}
IM = ('I’m', '/aɪm/', 'pron.', '我是（I am 的缩写）')
I_ = ('I', '/aɪ/', 'pron.', '我')
MY = ('my', '/maɪ/', 'det.', '我的')
A = ('a', '/ə/', 'det.', '一（个）')
IS = ('is', '/ɪz/', 'v.', '是')
AND = ('and', '/ənd/', 'conj.', '和；而且')
FAV = ('favourite', '/ˈfeɪvərɪt/', 'adj.', '最喜欢的')
MATHS = ('maths', '/mæθs/', 'n.', '数学')
MUSIC = ('music', '/ˈmjuːzɪk/', 'n.', '音乐')
HIST = ('history', '/ˈhɪstri/', 'n.', '历史')
ENG = ('English', '/ˈɪŋɡlɪʃ/', 'n.', '英语')
IT = ('IT', '/ˌaɪ ˈtiː/', 'n.', '信息技术')
LIKE = ('like', '/laɪk/', 'v.', '喜欢')
BECAUSE = ('because', '/bɪˈkɒz/', 'conj.', '因为')
TO = ('to', '/tə/', 'part.', '（不定式符号）')
BE = ('be', '/biː/', 'v.', '成为；是')
IN = ('in', '/ɪn/', 'prep.', '在……里')
THE = ('the', '/ðə/', 'det.', '（定冠词）')
FUTURE = ('future', '/ˈfjuːtʃə/', 'n.', '将来（in the future 在将来）')
WANT = ('want', '/wɒnt/', 'v.', '想要')
CLASS = ('class', '/klɑːs/', 'n.', '课')
# ── 第 1 段（Mike Davis）：加拿大的学校；八门课一间间亮起来；最喜欢音乐（because 课好玩、学新歌）；老师让大家玩各种乐器；将来想当歌手；问我们
n, no = rows(
    IM, A, ('student', '/ˈstjuːdnt/', 'n.', '学生'), IN, ('Canada', '/ˈkænədə/', 'n.', '加拿大'),
    IM, ('very', '/ˈveri/', 'adv.', '很；非常'), ('busy', '/ˈbɪzi/', 'adj.', '忙的'), ('this', '/ðɪs/', 'det.', '这；今'), ('year', '/jɪə/', 'n.', '年'),
    I_, ('study', '/ˈstʌdi/', 'v.', '学习'), MATHS, MUSIC, ('French', '/frentʃ/', 'n.', '法语'), HIST, ENG, IT, ('science', '/ˈsaɪəns/', 'n.', '科学'), AND, ('have', '/hæv/', 'v.', '上（课）'), ('gym', '/dʒɪm/', 'n.', '体育课'),
    MY, FAV, ('subject', '/ˈsʌbdʒɪkt/', 'n.', '科目'), IS, MUSIC, BECAUSE, THE, CLASS, IS, ('fun', '/fʌn/', 'adj.', '有趣的'), AND, ('we', '/wiː/', 'pron.', '我们'), ('learn', '/lɜːn/', 'v.', '学'), A, ('lot', '/lɒt/', 'n.', '（a lot of 许多）'), ('of', '/əv/', 'prep.', '（a lot of 许多）'), ('new', '/njuː/', 'adj.', '新的'), ('songs', '/sɒŋz/', 'n.', '歌曲'),
    ('Music', '/ˈmjuːzɪk/', 'n.', '音乐'), ('always', '/ˈɔːlweɪz/', 'adv.', '总是'), ('makes', '/meɪks/', 'v.', '使（make sb happy）'), ('me', '/miː/', 'pron.', '我'), ('happy', '/ˈhæpi/', 'adj.', '快乐的'),
    ('My', '/maɪ/', 'det.', '我的'), MUSIC, ('teacher', '/ˈtiːtʃə/', 'n.', '老师'), IS, ('excellent', '/ˈeksələnt/', 'adj.', '极好的'),
    ('He', '/hiː/', 'pron.', '他'), ('lets', '/lets/', 'v.', '让'), ('us', '/ʌs/', 'pron.', '我们'), ('play', '/pleɪ/', 'v.', '演奏'), ('all', '/ɔːl/', 'det.', '所有的'), ('kinds', '/kaɪndz/', 'n.', '种类（all kinds of 各种各样的）'), ('of', '/əv/', 'prep.', '（all kinds of 各种各样的）'), ('interesting', '/ˈɪntrəstɪŋ/', 'adj.', '有趣的'), ('instruments', '/ˈɪnstrəmənts/', 'n.', '乐器'),
    I_, WANT, TO, BE, A, ('singer', '/ˈsɪŋə/', 'n.', '歌手'), IN, THE, FUTURE,
    ('How', '/haʊ/', 'adv.', '（How about …? ……怎么样？）'), ('about', '/əˈbaʊt/', 'prep.', '（How about …?）'), ('you', '/juː/', 'pron.', '你'),
    ('What', '/wɒt/', 'pron.', '什么'), ('do', '/duː/', 'aux.', '（助动词）'), ('you', '/juː/', 'pron.', '你'), ('study', '/ˈstʌdi/', 'v.', '学习'),
    ('What’s', '/wɒts/', 'pron.', '什么是（what is 的缩写）'), ('your', '/jɔː/', 'det.', '你的'), FAV, CLASS, AND, ('why', '/waɪ/', 'adv.', '为什么'))
P['p1'] = dict(no=1, sent=[[0, 4], [5, 9], [10, 21], [22, 39], [40, 44], [45, 49], [50, 58], [59, 67], [68, 70], [71, 74], [75, 80]],
  chunks=[[0, 1, 2], [3, 4], [5, 6, 7], [8, 9], [10, 11], [12, 13, 14, 15], [16, 17, 18], [19, 20, 21], [22, 23, 24], [25, 26], [27, 28, 29], [30, 31], [32, 33, 34], [35, 36, 37, 38, 39], [40, 41], [42, 43, 44], [45, 46, 47], [48, 49], [50, 51, 52, 53], [54, 55, 56, 57, 58], [59, 60, 61, 62], [63, 64], [65, 66, 67], [68, 69, 70], [71, 72, 73, 74], [75, 76, 77, 78], [79, 80]],
  refs={'folk': [[0], [5], [10], [43], [59]], 'chopin': [[26], [40], [46]]},
  note=n, noteOf=no,
  anat={2: [
    {'id': 'i', 'parts': [['I', 'folk']], 'kind': 'trunk', 'ref': 'folk', 'g': '我', 'gl': '主语', 'ps': [10]},
    {'id': 'study', 'parts': [['study', 'ink']], 'kind': 'trunk', 'g': '学', 'gl': '谓语', 'ps': [11]},
    {'id': 'subs', 'parts': [['maths, music, French, history, English, IT, science,', 'ink']], 'kind': 'trunk', 'g': '数学、音乐、法语、历史、英语、信息技术、科学', 'gl': '宾语（一串科目，用逗号隔开）', 'ps': R(12, 18)},
    {'id': 'gym', 'parts': [['and have gym.', 'ink']], 'kind': 'next', 'q': 'and：接着还有什么？', 'g': '还上体育课', 'gl': '第二个谓语（and 连起 study … 和 have gym 两件事）', 'ps': R(19, 21)}],
    3: [
    {'id': 'fav', 'parts': [['My favourite subject', 'ink']], 'kind': 'trunk', 'g': '我最喜欢的科目', 'gl': '主语', 'ps': R(22, 24)},
    {'id': 'mus', 'parts': [['is ', 'ink'], ['music', 'chopin']], 'kind': 'trunk', 'ref': 'chopin', 'g': '是音乐', 'gl': '系动词＋表语', 'ps': [25, 26]},
    {'id': 'why', 'parts': [['because the class is fun', 'ink']], 'kind': 'mod', 'head': 'mus', 'q': 'Why? 为什么？', 'g': '因为这门课很有趣', 'gl': '原因状语从句（because 引出理由）', 'ps': R(27, 31)},
    {'id': 'why2', 'parts': [['and we learn a lot of new songs.', 'ink']], 'kind': 'mod', 'head': 'why', 'q': 'and：还有一个理由', 'g': '而且我们学很多新歌', 'gl': '第二个理由（and 把两个理由连起来）', 'ps': R(32, 39)}]},
  marks=[[], [['under', [5, 6, 7]]], [['box', [19]]], [['under', [23, 24]], ['box', [27, 32]]], [['under', [42, 43, 44]]], [], [['under', [51, 52, 53]], ['under', [54, 55, 56]]], [['under', [65, 66, 67]]], [['under', [68, 69, 70]]], [], [['box', [79]]]],
  actors={'folk': ['mike', [0], 'I'], 'chopin': ['mMusic', [26], 'music']},
  routes={'folk': {6: 'very busy', 7: 'very busy', 42: 'makes me happy', 44: 'makes me happy', 63: 'a singer', 64: 'a singer'},
          'chopin': {23: 'favourite subject', 24: 'favourite subject', 29: 'the class is fun', 31: 'the class is fun', 55: 'all kinds of instruments', 58: 'all kinds of instruments'}})
# ── 第 2 段（Wu Binbin）：中国的学校；六门课一间间亮起来；都喜欢，但最喜欢数学（因为擅长数字）；黑板上的题自己算出来；数学有用；将来想当科学家
n, no = rows(
    IM, ('from', '/frɒm/', 'prep.', '来自'), ('China', '/ˈtʃaɪnə/', 'n.', '中国'),
    ('This', '/ðɪs/', 'det.', '这；本'), ('term', '/tɜːm/', 'n.', '学期'), I_, ('have', '/hæv/', 'v.', '有（课）'), ('subjects', '/ˈsʌbdʒɪkts/', 'n.', '科目'), ('like', '/laɪk/', 'prep.', '像；比如'),
    ('Chinese', '/ˌtʃaɪˈniːz/', 'n.', '语文'), HIST, MATHS, ENG, ('PE', '/ˌpiː ˈiː/', 'n.', '体育'), AND, IT,
    I_, LIKE, ('all', '/ɔːl/', 'det.', '所有的'), THE, ('subjects', '/ˈsʌbdʒɪkts/', 'n.', '科目'), ('but', '/bət/', 'conj.', '但是'), MY, FAV, IS, MATHS,
    I_, LIKE, ('it', '/ɪt/', 'pron.', '它'), BECAUSE, IM, ('good', '/ɡʊd/', 'adj.', '擅长的（be good with）'), ('with', '/wɪð/', 'prep.', '（be good with 擅长）'), ('numbers', '/ˈnʌmbəz/', 'n.', '数字'),
    ('We', '/wiː/', 'pron.', '我们'), ('learn', '/lɜːn/', 'v.', '学'), ('how', '/haʊ/', 'adv.', '怎样'), TO, ('work', '/wɜːk/', 'v.', '（work out 算出）'), ('out', '/aʊt/', 'adv.', '（work out 算出）'), MATHS, ('problems', '/ˈprɒbləmz/', 'n.', '题；问题'), IN, CLASS,
    ('It', '/ɪt/', 'pron.', '它'), ('feels', '/fiːlz/', 'v.', '感觉'), ('like', '/laɪk/', 'prep.', '像'), ('magic', '/ˈmædʒɪk/', 'n.', '魔法'), AND, IS, ('really', '/ˈriːəli/', 'adv.', '真正地；确实'), ('fun', '/fʌn/', 'adj.', '有趣的'),
    ('Maths', '/mæθs/', 'n.', '数学'), IS, ('very', '/ˈveri/', 'adv.', '很；非常'), ('useful', '/ˈjuːsfl/', 'adj.', '有用的'), IN, ('our', '/ˈaʊə/', 'det.', '我们的'), ('life', '/laɪf/', 'n.', '生活'),
    AND, I_, WANT, TO, BE, A, ('scientist', '/ˈsaɪəntɪst/', 'n.', '科学家'), IN, THE, FUTURE)
P['p2'] = dict(no=2, sent=[[0, 2], [3, 15], [16, 25], [26, 33], [34, 43], [44, 51], [52, 68]],
  chunks=[[0, 1, 2], [3, 4], [5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [16, 17, 18, 19, 20], [21, 22, 23, 24, 25], [26, 27, 28], [29, 30, 31, 32, 33], [34, 35], [36, 37, 38, 39], [40, 41], [42, 43], [44, 45, 46, 47], [48, 49, 50, 51], [52, 53, 54, 55], [56, 57, 58], [59, 60, 61, 62, 63, 64, 65], [66, 67, 68]],
  refs={'bal': [[0], [5], [16], [26], [30], [60]], 'chopin': [[25], [28], [52]]},
  note=n, noteOf=no,
  anat={2: [
    {'id': 'all', 'parts': [['I', 'bal'], [' like all the subjects,', 'ink']], 'kind': 'trunk', 'ref': 'bal', 'g': '我喜欢所有的科目', 'gl': '第一个分句（主语 I ＋ 谓语 like ＋ 宾语 all the subjects）', 'ps': R(16, 20)},
    {'id': 'but', 'parts': [['but my favourite is ', 'ink'], ['maths', 'chopin'], ['.', 'ink']], 'kind': 'next', 'ref': 'chopin', 'q': 'but：一转，可是呢？', 'g': '但是我最喜欢的是数学', 'gl': '第二个分句（but 表示转折：都喜欢 → 最喜欢的只有一门）', 'ps': R(21, 25)}]},
  marks=[[], [['under', [7, 8]], ['box', [14]]], [['box', [21]]], [['box', [29]], ['under', [30, 31, 32, 33]]], [['under', [38, 39]], ['under', [42, 43]]], [['under', [45, 46, 47]], ['box', [48]]], [['under', [55, 56, 57, 58]], ['box', [59]], ['under', [66, 67, 68]]]],
  actors={'bal': ['binbin', [0], 'I'], 'chopin': ['cMaths', [25], 'maths']},
  routes={'bal': {31: 'good with numbers', 33: 'good with numbers', 64: 'a scientist', 65: 'a scientist'},
          'chopin': {23: 'favourite is maths', 25: 'favourite is maths', 45: 'feels like magic', 47: 'feels like magic', 55: 'useful in our life', 58: 'useful in our life'}})
