"""u4subject 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 47 页）：用 and、but、because 把信息连起来（并列、转折、原因）；描述科目的形容词。七年级上册：词卡写到够用就停。
书后词汇表（印刷 109 页，PDF 第 117 页）Unit 4 里这篇课文的词：history、useful、number、excellent、instrument、singer、future、term、problem、magic、life、scientist 是黑体（要会用）；IT、French 不加黑。
事实（写进卡里的）：加拿大是英语、法语双语的国家，学校普遍学法语；gym 就是体育课（中国叫 PE）；IT = information technology。出处见 词表.md。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'),
      'subj_n': ('noun', 'Noun · 名词（科目名称）'), 'nfav': ('noun', 'Noun · 名词（最喜欢的人或东西）'),
      'country': ('noun', 'Proper Noun (Country) · 专有名词（国名）'), 'lang': ('noun', 'Proper Noun · 专有名词（这里是科目名称）'),
      'im': ('pron', 'Pronoun + be · I am 的缩写（一般现在时）'), 'whats': ('pron', 'Question Word + be · what is 的缩写'),
      'linkpres': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'linkbase': ('verb', 'Linking Verb · 系动词 be 的原形（跟在 to 后面）'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'vdo': ('verb', 'Verb · 动词原形（跟在助动词 do 后面）'),
      'vlet': ('verb', 'Verb · 动词原形（let sb do 里不带 to）'), 'vinf': ('verb', 'Verb · 动词原形（跟在 to 后面）'),
      'doaux': ('aux', 'Auxiliary Verb · 助动词（do 帮着构成特殊疑问句）'),
      'adj': ('adj', 'Adjective · 形容词'), 'adv': ('adv', 'Adverb · 副词'), 'advf': ('adv', 'Adverb of Frequency · 频度副词'), 'whadv': ('adv', 'Question Word · 疑问副词'), 'whpron': ('pron', 'Question Word · 疑问代词'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'quant': ('det', 'Quantifier · 数量限定词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'demo': ('det', 'Demonstrative · 指示限定词'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'sconj': ('conj', 'Subordinating Conjunction · 从属连词'), 'part': ('part', 'Infinitive Marker · 不定式符号'), 'ptl': ('part', 'Particle · 小品词（work out 里的 out）')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'ra': 'reason adverbial · 原因状语', 'lv': 'linking verb · 系动词', 'aux': 'auxiliary verb · 助动词', 'oc': 'object complement · 宾语补足语',
     'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式',
     'ref': 'referent · 指代对象', 'slv': 'subject + linking verb · 主语＋系动词', 'pvlv': 'predicative + linking verb · 表语＋系动词', 'acl': 'adverbial clause · 状语从句', 'ptl': 'particle · 小品词'}
ZH = {k: v.split(' · ')[1] for k, v in S.items()}
WC = {}
def c(p, i, pos, ipa, mean, se, lk=(), ch=None, wb=None, **kw):
    pk, pl = PL[pos]; d = {'w': W[p]['words'][i]['w'], 'pos': pk, 'posL': pl, 'ipa': ipa, 'mean': mean, 'se': se, 'lk': []}
    for q in lk:
        r = [q[0], S[q[1]]]
        if len(q) > 2: r += [q[2]] + ([ZH[q[3]] if q[3] in ZH else q[3]] if len(q) > 3 else [])
        d['lk'].append(r)
    if ch: d['ch'] = ch
    if wb: d['wb'] = wb
    d.update(kw); WC.setdefault(p, {})[str(i)] = d
IM = 'I’m = I am（主语是 I，be 用 am）'
FAVW = '英式拼作 favourite，美式拼作 favorite'
ASK = 'you：读帖子的人，就是我们；Mike 面向我们问'
SUBJ = '科目名称前面不加 a、the'
FUT = 'in the future 在将来'
LIST7 = 'maths music French history English IT science'
LIST6 = 'like Chinese history maths English PE and IT'
# ── 第 1 段（Mike）
p = 'p1'
c(p, 0, 'im', '/aɪm/', '我是', '主语＋系动词', [(2, 'pv', 'a student', 'pv')], IM)
c(p, 1, 'a', '/ə/', '一（名）', '冠词', [(2, 'pv')])
c(p, 2, 'n', '/ˈstjuːdnt/', '学生', '表语', [(0, 'slv'), (1, 'art'), (4, 'at', 'in Canada', 'at')], 'a student in Canada 一名在加拿大上学的学生')
c(p, 3, 'prep', '/ɪn/', '在（某个国家）', '介词', [(4, 'po'), (2, 'pv'), (4, 'at', 'in Canada', 'at')], 'in + 国家、城市：在……')
c(p, 4, 'country', '/ˈkænədə/', '加拿大', '介词宾语', [(3, 'pr')], 'Canada 加拿大（北美洲的国家，英语和法语都是官方语言）')
c(p, 5, 'im', '/aɪm/', '我（现在）是', '主语＋系动词', [(7, 'pv', 'very busy', 'pv')], IM)
c(p, 6, 'adv', '/ˈveri/', '很；非常', '状语', [(7, 'pv')], 'very + 形容词：very busy 很忙')
c(p, 7, 'adj', '/ˈbɪzi/', '忙的', '表语', [(5, 'slv'), (6, 'ad')], 'be busy 忙')
c(p, 8, 'demo', '/ðɪs/', '这；今', '限定词', [(9, 'ta', 'this year', 'ta')], 'this year 今年（前面不加 in）')
c(p, 9, 'n', '/jɪə/', '年', '时间状语', [(8, 'det'), (9, 'ta', 'this year', 'ta')], 'this year 今年（前面不加 in）')
c(p, 10, 'subj', '/aɪ/', '我（Mike）', '主语', [(11, 'p')])
c(p, 11, 'vpres', '/ˈstʌdi/', '学习', '谓语', [(10, 's'), (18, 'o', LIST7, 'o'), (20, 'p')], 'study + 科目：学……')
c(p, 12, 'subj_n', '/mæθs/', '数学', '宾语', [(11, 'p'), (18, 'o', LIST7, 'o')], 'maths 数学（英式说法，美式说 math）；' + SUBJ)
c(p, 13, 'subj_n', '/ˈmjuːzɪk/', '音乐', '宾语', [(11, 'p'), (18, 'o', LIST7, 'o')], SUBJ)
c(p, 14, 'lang', '/frentʃ/', '法语', '宾语', [(11, 'p'), (18, 'o', LIST7, 'o')], 'French 法语（首字母大写）；加拿大英语、法语都是官方语言，学校普遍学法语')
c(p, 15, 'subj_n', '/ˈhɪstri/', '历史', '宾语', [(11, 'p'), (18, 'o', LIST7, 'o')], SUBJ)
c(p, 16, 'lang', '/ˈɪŋɡlɪʃ/', '英语', '宾语', [(11, 'p'), (18, 'o', LIST7, 'o')], 'English 英语（语言名称首字母大写）')
c(p, 17, 'subj_n', '/ˌaɪ ˈtiː/', '信息技术', '宾语', [(11, 'p'), (18, 'o', LIST7, 'o')], 'IT = information technology 信息技术（字母一个个读：I-T）')
c(p, 18, 'subj_n', '/ˈsaɪəns/', '科学', '宾语', [(11, 'p'), (18, 'o', LIST7, 'o')], SUBJ)
c(p, 19, 'conj', '/ənd/', '而且（还）', '连词', [(11, 'p'), (20, 'p')], 'and 把两件事连起来：study … and have gym；一串东西，and 放在最后一项前面')
c(p, 20, 'vpres', '/hæv/', '上（课）', '谓语', [(10, 's'), (19, 'cj'), (21, 'o')], 'have + 课：上……课（have gym 上体育课）')
c(p, 21, 'subj_n', '/dʒɪm/', '体育课', '宾语', [(20, 'p')], 'gym 体育课（= PE）；也指体育馆')
c(p, 22, 'poss', '/maɪ/', '我的', '限定词', [(24, 's')])
c(p, 23, 'adj', '/ˈfeɪvərɪt/', '最喜欢的', '定语', [(24, 's'), (22, 'det')], 'favourite subject 最喜欢的科目', FAVW)
c(p, 24, 'n', '/ˈsʌbdʒɪkt/', '科目', '主语', [(22, 'det'), (23, 'at'), (25, 'lv'), (26, 'pv')], 'My favourite subject is … 我最喜欢的科目是……')
c(p, 25, 'linkpres', '/ɪz/', '是', '系动词', [(24, 's', 'My favourite subject', 's'), (26, 'pv')], 'subject 是单数，be 用 is')
c(p, 26, 'subj_n', '/ˈmjuːzɪk/', '音乐', '表语', [(25, 'lv'), (24, 's', 'My favourite subject', 's')])
c(p, 27, 'sconj', '/bɪˈkɒz/', '因为', '连词', [(31, 'acl', 'because the class is fun', 'acl'), (26, 'pv')], 'because + 理由：因为……（回答 Why?）')
c(p, 28, 'the', '/ðə/', '（指音乐课）', '冠词', [(29, 's')], 'the class：前面说到的那门课，就是音乐课')
c(p, 29, 'n', '/klɑːs/', '课', '主语', [(28, 'art'), (30, 'lv'), (31, 'pv'), (31, 'acl', 'because the class is fun', 'acl')], 'the class 这门课（音乐课）')
c(p, 30, 'linkpres', '/ɪz/', '是', '系动词', [(29, 's', 'the class', 's'), (31, 'pv')])
c(p, 31, 'adj', '/fʌn/', '有趣的', '表语', [(30, 'lv'), (29, 's', 'the class', 's'), (31, 'acl', 'because the class is fun', 'acl')], 'be fun 很有趣')
c(p, 32, 'conj', '/ənd/', '而且', '连词', [(31, 'pv'), (34, 'p')], 'and 连起两个理由：the class is fun 和 we learn a lot of new songs')
c(p, 33, 'subj', '/wiː/', '我们（Mike 和同学们）', '主语', [(34, 'p')])
c(p, 34, 'vpres', '/lɜːn/', '学', '谓语', [(33, 's'), (39, 'o', 'a lot of new songs', 'o')], 'learn songs 学歌')
LOT = 'a lot of 许多（后面跟可数名词复数或不可数名词）'
c(p, 35, 'a', '/ə/', '（a lot of 许多）', '定语', [(37, 'at', 'a lot of', 'at'), (39, 'o')], LOT)
c(p, 36, 'n', '/lɒt/', '（a lot of 许多）', '定语', [(37, 'at', 'a lot of', 'at'), (39, 'o')], LOT)
c(p, 37, 'prep', '/əv/', '（a lot of 许多）', '定语', [(37, 'at', 'a lot of', 'at'), (39, 'o')], LOT)
c(p, 38, 'adj', '/njuː/', '新的', '定语', [(39, 'o')], 'new songs 新歌')
c(p, 39, 'np', '/sɒŋz/', '歌曲（复数）', '宾语', [(34, 'p'), (37, 'at', 'a lot of', 'at'), (38, 'at')], wb='song → songs（加 -s）')
c(p, 40, 'subj_n', '/ˈmjuːzɪk/', '音乐', '主语', [(42, 'p')])
c(p, 41, 'advf', '/ˈɔːlweɪz/', '总是', '状语', [(42, 'p')], 'always 放在实义动词前面：always makes')
c(p, 42, 'vpres', '/meɪks/', '使；让', '谓语', [(40, 's'), (43, 'o'), (44, 'oc')], 'make sb happy 使某人快乐（主语 Music 是第三人称单数，make 加 -s）')
c(p, 43, 'obj', '/miː/', '我（Mike）', '宾语', [(42, 'p'), (44, 'oc')], 'I → me（宾格）')
c(p, 44, 'adj', '/ˈhæpi/', '快乐的', '宾语补足语', [(42, 'p'), (43, 'o')], 'make sb happy 使某人快乐')
c(p, 45, 'poss', '/maɪ/', '我的', '限定词', [(47, 's')])
c(p, 46, 'subj_n', '/ˈmjuːzɪk/', '音乐（课的）', '定语', [(47, 's')], 'music teacher 音乐老师（名词放在前面，说是哪一科的老师）')
c(p, 47, 'n', '/ˈtiːtʃə/', '老师', '主语', [(45, 'det'), (46, 'at'), (48, 'lv'), (49, 'pv')])
c(p, 48, 'linkpres', '/ɪz/', '是', '系动词', [(47, 's', 'My music teacher', 's'), (49, 'pv')])
c(p, 49, 'adj', '/ˈeksələnt/', '极好的；优秀的', '表语', [(48, 'lv'), (47, 's', 'My music teacher', 's')], 'excellent 非常好（比 good 程度高）')
c(p, 50, 'subj', '/hiː/', '他（音乐老师）', '主语', [(51, 'p'), (47, 'ref', 'teacher', 'ref')])
c(p, 51, 'vpres', '/lets/', '让', '谓语', [(50, 's'), (52, 'o'), (58, 'oc', 'play all kinds of interesting instruments', 'oc')], 'let sb do sth 让某人做某事（do 用原形，不加 to）')
c(p, 52, 'obj', '/ʌs/', '我们（Mike 和同学们）', '宾语', [(51, 'p'), (53, 'oc')], 'we → us（宾格）')
c(p, 53, 'vlet', '/pleɪ/', '演奏', '宾语补足语', [(51, 'p'), (52, 'o'), (58, 'o', 'all kinds of interesting instruments', 'o')], 'play + 乐器：演奏……')
KIND = 'all kinds of 各种各样的'
c(p, 54, 'quant', '/ɔːl/', '所有的', '定语', [(56, 'at', 'all kinds of', 'at'), (58, 'o')], KIND)
c(p, 55, 'np', '/kaɪndz/', '种类（复数）', '定语', [(56, 'at', 'all kinds of', 'at'), (58, 'o')], KIND, 'kind → kinds（加 -s）')
c(p, 56, 'prep', '/əv/', '（all kinds of 各种各样的）', '定语', [(56, 'at', 'all kinds of', 'at'), (58, 'o')], KIND)
c(p, 57, 'adj', '/ˈɪntrəstɪŋ/', '有趣的', '定语', [(58, 'o')], 'interesting instruments 有趣的乐器')
c(p, 58, 'np', '/ˈɪnstrəmənts/', '乐器（复数）', '宾语', [(53, 'oc'), (56, 'at', 'all kinds of', 'at'), (57, 'at')], 'play instruments 演奏乐器', 'instrument → instruments（加 -s）')
c(p, 59, 'subj', '/aɪ/', '我（Mike）', '主语', [(60, 'p')])
c(p, 60, 'vpres', '/wɒnt/', '想要', '谓语', [(59, 's'), (64, 'o', 'to be a singer', 'o')], 'want to do 想要做某事')
c(p, 61, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(62, 'lv'), (64, 'o', 'to be a singer', 'o')], 'want to be … 想成为……')
c(p, 62, 'linkbase', '/biː/', '成为；当', '系动词', [(61, 'inf'), (64, 'pv', 'a singer', 'pv')], 'be a singer 当歌手')
c(p, 63, 'a', '/ə/', '一（名）', '冠词', [(64, 'pv')])
c(p, 64, 'n', '/ˈsɪŋə/', '歌手', '表语', [(62, 'lv'), (63, 'art')], 'be a singer 当歌手', 'sing（唱）+ -er（……的人）→ singer 歌手')
c(p, 65, 'prep', '/ɪn/', '在（将来）', '介词', [(67, 'po'), (67, 'ta', 'in the future', 'ta')], FUT)
c(p, 66, 'the', '/ðə/', '（the future 将来）', '冠词', [(67, 'po')], FUT)
c(p, 67, 'n', '/ˈfjuːtʃə/', '将来', '介词宾语', [(65, 'pr'), (66, 'art'), (67, 'ta', 'in the future', 'ta')], FUT)
c(p, 68, 'whadv', '/haʊ/', '（How about …? ……怎么样？）', '状语', [(69, 'pr'), (70, 'po')], 'How about you? 你呢？（把同样的问题反过来问对方）')
c(p, 69, 'prep', '/əˈbaʊt/', '（How about …? ……怎么样？）', '介词', [(70, 'po'), (68, 'ad')], 'How about + 人或事？……怎么样？')
c(p, 70, 'obj', '/juː/', '你（读帖子的人）', '介词宾语', [(69, 'pr')], ASK)
c(p, 71, 'whpron', '/wɒt/', '什么', '宾语', [(74, 'p'), (72, 'aux')], 'What do you …? 你……什么？（what 放在句首）')
c(p, 72, 'doaux', '/duː/', '（帮着提问，本身不译出来）', '助动词', [(73, 's'), (74, 'p')], 'What do you study? 特殊疑问句：疑问词 + do + 主语 + 动词原形')
c(p, 73, 'subj', '/juː/', '你（读帖子的人）', '主语', [(72, 'aux'), (74, 'p')], ASK)
c(p, 74, 'vdo', '/ˈstʌdi/', '学习', '谓语', [(72, 'aux'), (73, 's'), (71, 'o')], 'What do you study? 你学什么（课）？')
c(p, 75, 'whats', '/wɒts/', '什么是', '表语＋系动词', [(78, 's', 'your favourite class', 's')], 'What’s = What is')
c(p, 76, 'poss', '/jɔː/', '你的', '限定词', [(78, 's')], 'you → your（你 → 你的）')
c(p, 77, 'adj', '/ˈfeɪvərɪt/', '最喜欢的', '定语', [(78, 's'), (76, 'det')], 'favourite class 最喜欢的课', FAVW)
c(p, 78, 'n', '/klɑːs/', '课', '主语', [(76, 'det'), (77, 'at'), (75, 'pvlv')], 'your favourite class 你最喜欢的课（问的是读帖子的人）')
c(p, 79, 'conj', '/ənd/', '还有', '连词', [(75, 'pvlv'), (80, 'ra')], 'and why? 还有为什么？（问完是什么，再问为什么）')
c(p, 80, 'whadv', '/waɪ/', '为什么', '原因状语', [(79, 'cj')], 'Why? 为什么？回答用 because …')
# ── 第 2 段（Binbin）
p = 'p2'
c(p, 0, 'im', '/aɪm/', '我是', '主语＋系动词', [(2, 'pv', 'from China', 'pv')], 'I’m from … 我来自……（be from 说从哪里来）')
c(p, 1, 'prep', '/frɒm/', '来自', '介词', [(2, 'po'), (0, 'slv'), (2, 'pv', 'from China', 'pv')], 'be from + 地方：来自某地')
c(p, 2, 'country', '/ˈtʃaɪnə/', '中国', '介词宾语', [(1, 'pr')])
c(p, 3, 'demo', '/ðɪs/', '这；本', '限定词', [(4, 'ta', 'This term', 'ta')], 'this term 这学期（前面不加 in）')
c(p, 4, 'n', '/tɜːm/', '学期', '时间状语', [(3, 'det'), (4, 'ta', 'This term', 'ta')], 'this term 这学期（前面不加 in）')
c(p, 5, 'subj', '/aɪ/', '我（Binbin）', '主语', [(6, 'p')])
c(p, 6, 'vpres', '/hæv/', '有（课）', '谓语', [(5, 's'), (7, 'o'), (4, 'ta', 'This term', 'ta')], 'have + 科目：（这学期）有……课')
c(p, 7, 'np', '/ˈsʌbdʒɪkts/', '科目（复数）', '宾语', [(6, 'p'), (15, 'at', LIST6, 'at')], 'subjects like … 像……这样的科目', 'subject → subjects（加 -s）')
c(p, 8, 'prep', '/laɪk/', '像；比如', '介词', [(15, 'po', 'Chinese history maths English PE and IT', 'po'), (7, 'o'), (15, 'at', LIST6, 'at')], 'like + 例子：像……；比如……（这里 like 不是“喜欢”）')
c(p, 9, 'lang', '/ˌtʃaɪˈniːz/', '语文', '介词宾语', [(8, 'pr'), (15, 'po', 'Chinese history maths English PE and IT', 'po')], 'Chinese 在这里是科目名称：语文；也指汉语、中国的')
for i, (ipa, zh, ch) in {10: ('/ˈhɪstri/', '历史', SUBJ), 11: ('/mæθs/', '数学', SUBJ), 13: ('/ˌpiː ˈiː/', '体育', 'PE = physical education 体育（字母一个个读：P-E）；Mike 说的 gym 也是体育课'), 15: ('/ˌaɪ ˈtiː/', '信息技术', 'IT = information technology 信息技术')}.items():
    c(p, i, 'subj_n', ipa, zh, '介词宾语', [(8, 'pr'), (15, 'po', 'Chinese history maths English PE and IT', 'po')], ch)
c(p, 12, 'lang', '/ˈɪŋɡlɪʃ/', '英语', '介词宾语', [(8, 'pr'), (15, 'po', 'Chinese history maths English PE and IT', 'po')], 'English 英语（语言名称首字母大写）')
c(p, 14, 'conj', '/ənd/', '和', '连词', [(13, 'po'), (15, 'po')], '一串东西：A, B, … and C（and 放在最后一项前面）')
c(p, 16, 'subj', '/aɪ/', '我（Binbin）', '主语', [(17, 'p')])
c(p, 17, 'vpres', '/laɪk/', '喜欢', '谓语', [(16, 's'), (20, 'o', 'all the subjects', 'o')], 'like + 名词：喜欢……')
c(p, 18, 'quant', '/ɔːl/', '所有的', '限定词', [(20, 'o')], 'all the + 复数名词：所有的……（all 放在 the 前面）')
c(p, 19, 'the', '/ðə/', '（定冠词）', '冠词', [(20, 'o')], 'all the subjects 指他前面说的那六门课')
c(p, 20, 'np', '/ˈsʌbdʒɪkts/', '科目（复数）', '宾语', [(17, 'p'), (18, 'det'), (19, 'art')])
c(p, 21, 'conj', '/bət/', '但是', '连词', [(17, 'p'), (24, 'lv')], 'but 表示转折：前面说都喜欢，后面一转，最喜欢的只有一门')
c(p, 22, 'poss', '/maɪ/', '我的', '限定词', [(23, 's')])
c(p, 23, 'nfav', '/ˈfeɪvərɪt/', '最喜欢的（科目）', '主语', [(22, 'det'), (24, 'lv'), (25, 'pv')], 'my favourite = my favourite subject（favourite 在这里当名词用，指最喜欢的那一个）', FAVW)
c(p, 24, 'linkpres', '/ɪz/', '是', '系动词', [(23, 's', 'my favourite', 's'), (25, 'pv')])
c(p, 25, 'subj_n', '/mæθs/', '数学', '表语', [(24, 'lv'), (23, 's', 'my favourite', 's')])
c(p, 26, 'subj', '/aɪ/', '我（Binbin）', '主语', [(27, 'p')])
c(p, 27, 'vpres', '/laɪk/', '喜欢', '谓语', [(26, 's'), (28, 'o')])
c(p, 28, 'obj', '/ɪt/', '它（指数学）', '宾语', [(27, 'p'), (25, 'ref', 'maths', 'ref')])
GOOD = 'because I’m good with numbers'
c(p, 29, 'sconj', '/bɪˈkɒz/', '因为', '连词', [(33, 'acl', GOOD, 'acl'), (27, 'p')], 'because + 理由：因为……（回答 Why?）')
c(p, 30, 'im', '/aɪm/', '我是', '主语＋系动词', [(31, 'pv'), (33, 'acl', GOOD, 'acl')], IM)
c(p, 31, 'adj', '/ɡʊd/', '擅长的', '表语', [(30, 'slv'), (32, 'pr'), (33, 'acl', GOOD, 'acl')], 'be good with … 擅长和……打交道（be good with numbers 对数字在行）')
c(p, 32, 'prep', '/wɪð/', '（be good with 擅长……）', '介词', [(33, 'po'), (31, 'pv')], 'be good with numbers 对数字在行')
c(p, 33, 'np', '/ˈnʌmbəz/', '数字（复数）', '介词宾语', [(32, 'pr')], wb='number → numbers（加 -s）')
c(p, 34, 'subj', '/wiː/', '我们（Binbin 和同学们）', '主语', [(35, 'p')])
HOW = 'how to work out maths problems'
c(p, 35, 'vpres', '/lɜːn/', '学', '谓语', [(34, 's'), (41, 'o', HOW, 'o')], 'learn how to do sth 学怎样做某事')
c(p, 36, 'whadv', '/haʊ/', '怎样', '宾语', [(41, 'o', HOW, 'o'), (35, 'p')], 'how to do sth 怎样做某事')
c(p, 37, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '宾语', [(38, 'inf'), (41, 'o', HOW, 'o')], 'how to do sth 怎样做某事')
c(p, 38, 'vinf', '/wɜːk/', '（work out 算出）', '宾语', [(39, 'ptl'), (41, 'o', HOW, 'o')], 'work out 算出；解出（work out maths problems 解数学题）')
c(p, 39, 'ptl', '/aʊt/', '（work out 算出）', '宾语', [(38, 'inf'), (41, 'o', HOW, 'o')], 'work out 算出；解出')
c(p, 40, 'subj_n', '/mæθs/', '数学（的）', '宾语', [(41, 'o', HOW, 'o')], 'maths problems 数学题（maths 放在前面说是哪一科的题）')
c(p, 41, 'np', '/ˈprɒbləmz/', '题；问题（复数）', '宾语', [(38, 'inf'), (41, 'o', HOW, 'o')], 'work out maths problems 解数学题', 'problem → problems（加 -s）')
c(p, 42, 'prep', '/ɪn/', '在……（上）', '介词', [(43, 'po'), (43, 'ad', 'in class', 'ad')], 'in class 在课上')
c(p, 43, 'n', '/klɑːs/', '课；上课', '介词宾语', [(42, 'pr'), (43, 'ad', 'in class', 'ad')], 'in class 在课上（class 前不加 the）')
c(p, 44, 'subj', '/ɪt/', '它（指在课上解数学题）', '主语', [(45, 'lv'), (41, 'ref', HOW, 'ref')])
c(p, 45, 'linkpres', '/fiːlz/', '感觉（像）', '系动词', [(44, 's'), (47, 'pv', 'like magic', 'pv')], 'feel like + 名词：感觉像……（主语 It 是第三人称单数，feel 加 -s）')
c(p, 46, 'prep', '/laɪk/', '像', '介词', [(47, 'po'), (47, 'pv', 'like magic', 'pv'), (45, 'lv')], 'feel like magic 感觉像魔法一样（like 是介词：像）')
c(p, 47, 'nu', '/ˈmædʒɪk/', '魔法；魔术', '介词宾语', [(46, 'pr'), (47, 'pv', 'like magic', 'pv')], 'feel like magic 像变魔术一样')
c(p, 48, 'conj', '/ənd/', '而且', '连词', [(45, 'lv'), (49, 'lv')], 'and 连起两个谓语：feels like magic 和 is really fun（主语都是 It）')
c(p, 49, 'linkpres', '/ɪz/', '是', '系动词', [(44, 's'), (51, 'pv')])
c(p, 50, 'adv', '/ˈriːəli/', '真正地；确实', '状语', [(51, 'pv')], 'really fun 真的很有趣')
c(p, 51, 'adj', '/fʌn/', '有趣的', '表语', [(49, 'lv'), (50, 'ad')], 'be fun 很有趣')
c(p, 52, 'subj_n', '/mæθs/', '数学', '主语', [(53, 'lv'), (55, 'pv')])
c(p, 53, 'linkpres', '/ɪz/', '是', '系动词', [(52, 's'), (55, 'pv')])
c(p, 54, 'adv', '/ˈveri/', '很；非常', '状语', [(55, 'pv')])
c(p, 55, 'adj', '/ˈjuːsfl/', '有用的', '表语', [(53, 'lv'), (54, 'ad'), (58, 'ad', 'in our life', 'ad')], 'be useful in our life 在生活中很有用', 'use（用）+ -ful（有……的）→ useful 有用的')
c(p, 56, 'prep', '/ɪn/', '在……里', '介词', [(58, 'po', 'our life', 'po'), (58, 'ad', 'in our life', 'ad')], 'in our life 在我们的生活中')
c(p, 57, 'poss', '/ˈaʊə/', '我们的', '限定词', [(58, 'po')], 'we → our（我们 → 我们的）')
c(p, 58, 'nu', '/laɪf/', '生活', '介词宾语', [(56, 'pr'), (57, 'det')], 'in our life 在我们的生活中')
c(p, 59, 'conj', '/ənd/', '而且', '连词', [(53, 'lv'), (61, 'p')], 'and 连起两个分句：数学很有用，而且我将来想当科学家')
c(p, 60, 'subj', '/aɪ/', '我（Binbin）', '主语', [(61, 'p')])
c(p, 61, 'vpres', '/wɒnt/', '想要', '谓语', [(60, 's'), (65, 'o', 'to be a scientist', 'o')], 'want to do 想要做某事')
c(p, 62, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(63, 'lv'), (65, 'o', 'to be a scientist', 'o')], 'want to be … 想成为……')
c(p, 63, 'linkbase', '/biː/', '成为；当', '系动词', [(62, 'inf'), (65, 'pv', 'a scientist', 'pv')], 'be a scientist 当科学家')
c(p, 64, 'a', '/ə/', '一（名）', '冠词', [(65, 'pv')])
c(p, 65, 'n', '/ˈsaɪəntɪst/', '科学家', '表语', [(63, 'lv'), (64, 'art')], 'be a scientist 当科学家', 'science（科学）+ -ist（从事……的人）→ scientist 科学家')
c(p, 66, 'prep', '/ɪn/', '在（将来）', '介词', [(68, 'po'), (68, 'ta', 'in the future', 'ta')], FUT)
c(p, 67, 'the', '/ðə/', '（the future 将来）', '冠词', [(68, 'po')], FUT)
c(p, 68, 'n', '/ˈfjuːtʃə/', '将来', '介词宾语', [(66, 'pr'), (67, 'art'), (68, 'ta', 'in the future', 'ta')], FUT)
# 检查：每个词都有卡，词头和原文对得上，显示文字和原文对得上
cl = lambda s: ''.join(ch for ch in s if ch not in '.,!?;:“”"')
for pk in P:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
        assert cl(d.get('head') or d['w']).lower() == cl(P[pk]['note'][P[pk]['noteOf'][int(i)]][0]).lower(), (pk, i, d['w'])
        for r in d['lk']:
            assert 0 <= r[0] < len(ws), (pk, i, r)
            if len(r) > 2:
                txt = r[2].split(); j = r[0]; ok = any(' '.join(cl(w) for w in ws[a:a + len(txt)]) == r[2] for a in range(max(0, j - len(txt) + 1), j + 1))
                assert ok, (pk, i, r)
json.dump(WC, open(os.path.join(D, 'wordcards.json'), 'w'), ensure_ascii=False, indent=1)
# ── 旧格式词卡（按 note key）
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'modal': 'verb', 'part.': 'part', 'interj.': 'interj'}
CARDS = {pk: {k: {'pos': PM[v[2]], 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
exec(open(os.path.join(D, 'mk_ent.py')).read())
