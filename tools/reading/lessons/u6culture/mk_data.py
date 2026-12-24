"""u6culture 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u6culture/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：so … that（结果）、unless（条件）、as soon as（时间）引导的状语从句；-ed / -ing 形容词（surprised / surprising、embarrassed / embarrassing）。连词标“连词”，整个从句在 lk 第 4 项标“状语从句”。
书后词汇表（PDF 第 128–129 页，印刷 120–121 页；课文所在的印刷 56–57 页）在 PDF 上核对过字体：黑体、要会用的有 nicely、blouse、private、whether、married（印刷 56 页），
课文里还用到前面几页的黑体词 unless（54 页）、surprising（55 页）；不是黑体的：hear from、custom、occasion、merci、go a long way、au revoir（56–57 页），embarrassed（52 页）、embarrassing（55 页）。黑体词在 wb 里注明“词汇表黑体词，要会用”。"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(D, '..', '..', '..', '..'))          # 仓库根目录（paras_def.py 从这里找 wordcards.json）
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'nposs': ('noun', 'Noun (Possessive) · 名词所有格'),
      'nattr': ('noun', 'Noun · 名词（作定语）'), 'prop': ('noun', 'Proper Noun · 专有名词'), 'person': ('noun', 'Proper Noun · 专有名词（人名）'),
      'vpast': ('verb', 'Verb (Past Tense) · 动词过去式'), 'v': ('verb', 'Verb · 动词原形'), 'vinf': ('verb', 'Verb · 动词原形（不定式）'), 'vbare': ('verb', 'Verb · 动词原形（不带 to 的不定式）'),
      'ving': ('verb', 'Verb (-ing Form) · 动词 -ing 形式（现在分词）'), 'ger': ('verb', 'Gerund · 动名词'), 'vpres3': ('verb', 'Verb (Present Tense, Third Person Singular) · 动词第三人称单数（一般现在时）'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'vimp': ('verb', 'Verb · 动词原形（祈使句）'),
      'linkpast': ('verb', 'Linking Verb (Past Tense) · 系动词过去式'), 'linkpres': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'link': ('verb', 'Linking Verb · 系动词原形'),
      'auxbe': ('aux', 'Auxiliary Verb · 助动词 be'), 'didnt': ('aux', 'Auxiliary Verb · 助动词（did not 的缩写）'), 'dont': ('aux', 'Auxiliary Verb · 助动词（do not 的缩写）'),
      'wasnt': ('verb', 'Linking Verb (Past Tense) · 系动词过去式（was not 的缩写）'), 'couldnt': ('aux', 'Modal Verb · 情态动词（could not 的缩写）'), 'cant': ('aux', 'Modal Verb · 情态动词（cannot 的缩写）'),
      'modal': ('aux', 'Modal Verb · 情态动词'), 'have': ('aux', 'Modal Verb Phrase · 情态动词短语 have to（必须；不得不）'), 'to_': ('aux', 'Part of have to · have to 的一部分'),
      'adj': ('adj', 'Adjective · 形容词'), 'adjsup': ('adj', 'Adjective (Superlative) · 形容词最高级'), 'adjcmp': ('adj', 'Adjective (Comparative) · 形容词比较级'), 'adv': ('adv', 'Adverb · 副词'), 'whadv': ('adv', 'Wh-word · 疑问副词'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'refl': ('pron', 'Reflexive Pronoun · 反身代词'),
      'itp': ('pron', 'Pronoun · 代词'), 'indef': ('pron', 'Indefinite Pronoun · 不定代词'), 'dempr': ('pron', 'Demonstrative Pronoun · 指示代词'),
      'im': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（I am 的缩写）'), 'fsbe': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（it is 的缩写）'), 'youare': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（you are 的缩写）'),
      'wewill': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（we will 的缩写）'), 'youwill': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（you will 的缩写）'), 'imaux': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（I am 的缩写）'),
      'iwould': ('pron', 'Pronoun + Modal Verb · 代词 + 情态动词（I would 的缩写）'), 'thatis': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（that is 的缩写）'), 'itis': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（it is 的缩写）'),
      'shouldnt': ('aux', 'Modal Verb · 情态动词（should not 的缩写）'), 'nn': ('noun', 'Noun · 名词'), 'whpron': ('pron', 'Wh-word · 疑问代词（引导宾语从句）'), 'fr': ('interj', 'French Phrase · 法语短语'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'dem': ('det', 'Demonstrative Determiner · 指示限定词'),
      'detd': ('det', 'Determiner · 限定词'), 'num': ('num', 'Numeral · 数词'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）'), 'sub': ('conj', 'Subordinating Conjunction · 从属连词'),
      'part': ('part', 'Infinitive Marker · 不定式符号'), 'prt': ('part', 'Particle · 小品词'), 'interj': ('interj', 'Interjection · 感叹词')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语', 'ta': 'time adverbial · 时间状语',
     'rea': 'reason adverbial · 原因状语', 'ma': 'manner adverbial · 方式状语', 'pua': 'purpose adverbial · 目的状语', 'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词',
     'aux': 'auxiliary verb · 助动词', 'mv': 'modal verb · 情态动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词',
     'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'fs': 'formal subject · 形式主语', 'rs': 'real subject · 真正的主语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语',
     'ocl': 'object clause · 宾语从句', 'avcl': 'adverbial clause · 状语从句', 'prt': 'particle · 小品词', 'ie': 'independent element · 独立成分', 'ap': 'appositive · 同位语',
     'ref': 'referent · 指代对象', 'voc': 'vocative · 呼语', 'exc': 'exclamation · 感叹语', 'ds': 'direct speech · 直接引语', 'pa': 'place adverbial · 地点状语', 'fo': 'formal object · 形式宾语', 'gr': 'greeting · 问候语'}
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
BOLD = '词汇表黑体词，要会用'
HEARF = 'hear from sb 收到某人的来信；得到某人的消息'
ALITTLE = 'a little 有点儿；稍微'
ATFIRST = 'at first 起初；起先'
MAKEF = 'make friends 交朋友'
HELP = 'help sb (to) do sth 帮助某人做某事'
LEARNA = 'learn about … 了解……'
LASTM = 'last month 上个月'
IDLIKE = 'I’d like to do sth 我想做某事（比 I want to 客气）'
SHARE = 'share sth with sb 和某人分享某物'
ARRE = 'arrive early 早到'
ONTIME = 'on time 准时'
AFEW = 'a few 几个（修饰可数名词复数）'
GETR = 'get sth ready 把某物准备好'
ELSE = 'everyone else 其他每个人'
THANKF = 'thank sb for sth 为某事感谢某人'
DRESSF = 'dress for the occasion 穿得适合场合'
BED = 'be dressed 穿着；打扮'
SOTHAT = 'so … that … 如此……以至于……'
PQ = 'personal questions 私人问题'
KNOWW = 'know sb well 和某人很熟'
ASKA = 'ask sb about sth 问某人关于某事'
HOWM = 'how much money 多少钱'
CONV = 'conversation topics 谈话的话题'
LBNL = 'Last but not least 最后但同样重要的是'
MAKES = 'make sure … 确保……；一定要……'
LOTS = 'lots of 许多'
DEVW = 'develop a relationship with sb 和某人建立关系'
GOLW = 'go a long way 很管用；帮助很大'
ASSOON = 'as soon as 一……就……'
EDING = '-ed 形容词说“人觉得怎样”；-ing 形容词说“事情让人怎样”'

# ── 第 1 段
p = 'p1'
H2Y = 'to hear from you'
c(p, 0, 'fsbe', '/ɪts/', '（它）是', '形式主语＋系动词', [(4, 'rs', H2Y, 'rs'), (2, 'pv')], 'It’s great to do sth 做某事真好', 'it 是形式主语，真正的主语是后面的 to hear from you')
c(p, 1, 'adv', '/səʊ/', '这么；非常', '状语', [(2, 'pv')], wb='so + 形容词：加强语气（这里后面没有 that，不是 so … that）')
c(p, 2, 'adj', '/ɡreɪt/', '好极了的', '表语', [(0, 'fs'), (1, 'ad')])
c(p, 3, 'part', '/tə/', '（不定式符号）', '不定式', [(4, 'rs', H2Y, 'rs')])
c(p, 4, 'vinf', '/hɪə/', '听到；收到（消息）', '真正的主语', [(3, 'inf'), (5, 'pr'), (6, 'po'), (0, 'fs')], HEARF)
c(p, 5, 'prep', '/frəm/', '从（某人那里）', '介词', [(6, 'po'), (4, 'rs')], HEARF)
c(p, 6, 'obj', '/juː/', '你（Diana，收信的人）', '介词宾语', [(5, 'pr')])
c(p, 7, 'nu', '/laɪf/', '生活', '主语', [(9, 'at', 'in Paris', 'at'), (10, 'lv')])
c(p, 8, 'prep', '/ɪn/', '在', '介词', [(9, 'po'), (7, 's')])
c(p, 9, 'prop', '/ˈpærɪs/', '巴黎（法国首都）', '介词宾语', [(8, 'pr'), (7, 's')], wb='Life in Paris：in Paris 修饰 life，在巴黎的生活')
c(p, 10, 'linkpres', '/ɪz/', '是', '系动词', [(7, 's'), (12, 'pv')])
c(p, 11, 'adv', '/ˈprɪti/', '相当；挺', '状语', [(12, 'pv')], 'pretty good 挺好的', 'pretty 作副词修饰形容词，意思是“相当”，不是“漂亮”')
c(p, 12, 'adj', '/ɡʊd/', '好的', '表语', [(10, 'lv'), (11, 'ad')])
c(p, 13, 'subj', '/aɪ/', '我（Nancy，写信的人）', '主语', [(14, 'lv')])
c(p, 14, 'linkpast', '/wɒz/', '是', '系动词', [(13, 's'), (17, 'pv')])
c(p, 15, 'a', '/ə/', '（a little 有点儿）', '状语', [(16, 'ad', 'a little', 'ad'), (17, 'pv')], ALITTLE)
c(p, 16, 'adv', '/ˈlɪtl/', '（a little 有点儿）', '状语', [(15, 'ad', 'a little', 'ad'), (17, 'pv')], ALITTLE)
c(p, 17, 'adj', '/ˈləʊnli/', '孤单的；寂寞的', '表语', [(14, 'lv'), (16, 'ad', 'a little', 'ad'), (19, 'ta', 'at first', 'ta')], wb='lone（单独的）+ -ly → 形容词 lonely')
c(p, 18, 'prep', '/ət/', '（at first 起初）', '介词', [(19, 'ta', 'at first', 'ta'), (17, 'pv')], ATFIRST)
c(p, 19, 'nn', '/fɜːst/', '（at first 起初）', '介词宾语', [(18, 'pr'), (17, 'pv')], ATFIRST, '说的是刚到巴黎那一阵；后面的 but 转到现在')
c(p, 20, 'but', '/bət/', '但是', '连词', [(17, 'pv'), (22, 'p')], wb='but 连接前后两个分句：一开始孤单，但现在开始交朋友了')
c(p, 21, 'imaux', '/aɪm/', '我（正在）', '主语＋助动词', [(22, 'p')], wb='I’m starting …：现在进行时，说眼下正开始的事')
c(p, 22, 'ving', '/ˈstɑːtɪŋ/', '开始', '谓语', [(21, 's'), (24, 'o', 'to make some friends', 'o')], 'start to do sth 开始做某事')
c(p, 23, 'part', '/tə/', '（不定式符号）', '不定式', [(24, 'o', 'to make some friends', 'o')])
c(p, 24, 'vinf', '/meɪk/', '交（朋友）', '宾语', [(23, 'inf'), (26, 'o'), (22, 'p')], MAKEF)
c(p, 25, 'detd', '/səm/', '一些', '限定词', [(26, 'o')])
c(p, 26, 'np', '/frendz/', '朋友', '宾语', [(24, 'o'), (25, 'det')], MAKEF)
c(p, 27, 'subj', '/ðeɪ/', '他们（她新交的朋友）', '主语', [(28, 'p'), (26, 'ref')])
c(p, 28, 'vpast', '/helpt/', '帮助', '谓语', [(27, 's'), (29, 'o'), (31, 'oc', 'to learn more', 'oc')], HELP)
c(p, 29, 'obj', '/miː/', '我（Nancy）', '宾语', [(28, 'p'), (31, 'oc', 'to learn more', 'oc')])
c(p, 30, 'part', '/tə/', '（不定式符号）', '不定式', [(31, 'oc', 'to learn more', 'oc')], HELP)
c(p, 31, 'vinf', '/lɜːn/', '了解；学到', '宾语补足语', [(30, 'inf'), (32, 'o'), (35, 'po', 'the customs here', 'po'), (29, 'o')], LEARNA)
c(p, 32, 'indef', '/mɔː/', '更多（的东西）', '宾语', [(31, 'oc')])
c(p, 33, 'prep', '/əˈbaʊt/', '关于', '介词', [(35, 'po', 'the customs here', 'po'), (31, 'oc')], LEARNA)
c(p, 34, 'the', '/ðə/', '（特指这里的）', '冠词', [(35, 'po')])
c(p, 35, 'np', '/ˈkʌstəmz/', '习俗；风俗', '介词宾语', [(33, 'pr'), (34, 'art'), (36, 'at')], wb='custom 习俗；复数 customs 说一个地方的种种风俗习惯')
c(p, 36, 'adv', '/hɪə/', '这里的（巴黎、法国的）', '定语', [(35, 'po')], wb='副词放在名词后面作定语：the customs here 这里的习俗')
AFT = 'after I had some embarrassing experiences'
c(p, 37, 'sub', '/ˈɑːftə/', '在……以后', '连词', [(42, 'avcl', AFT, 'avcl'), (28, 'p')], wb='after 引导时间状语从句：先在聚会上出了几次丑，后来朋友们才帮她了解这里的习俗')
c(p, 38, 'subj', '/aɪ/', '我', '主语', [(39, 'p')])
c(p, 39, 'vpast', '/hæd/', '有；经历', '谓语', [(38, 's'), (42, 'o')], 'have an experience 有过一次经历', 'have → had')
c(p, 40, 'detd', '/səm/', '一些', '限定词', [(42, 'o')])
c(p, 41, 'adj', '/ɪmˈbærəsɪŋ/', '让人难堪的；令人尴尬的', '定语', [(42, 'o')], 'embarrassing experiences 难堪的经历', EDING + '：embarrassing 说经历让人难堪；她自己觉得难为情用 embarrassed（第 3 段）')
c(p, 42, 'np', '/ɪkˈspɪəriənsɪz/', '经历', '宾语', [(39, 'p'), (41, 'at'), (45, 'po', 'a party', 'po')], wb='experience 作“一次经历”讲是可数名词')
c(p, 43, 'prep', '/ət/', '在（聚会上）', '介词', [(45, 'po', 'a party', 'po'), (42, 'o')], 'at a party 在聚会上')
c(p, 44, 'a', '/ə/', '一个', '冠词', [(45, 'po')])
c(p, 45, 'n', '/ˈpɑːti/', '聚会', '介词宾语', [(43, 'pr'), (44, 'art'), (47, 'ta', 'last month', 'ta')])
c(p, 46, 'adj', '/lɑːst/', '上一个的', '定语', [(47, 'ta')], LASTM)
c(p, 47, 'n', '/mʌnθ/', '月', '时间状语', [(46, 'at'), (39, 'p')], LASTM)
c(p, 48, 'iwould', '/aɪd/', '我想', '主语＋情态动词', [(49, 'p')], IDLIKE)
c(p, 49, 'v', '/laɪk/', '想要', '谓语', [(48, 's'), (51, 'o', 'to share some tips', 'o')], IDLIKE)
c(p, 50, 'part', '/tə/', '（不定式符号）', '不定式', [(51, 'o', 'to share some tips', 'o')])
c(p, 51, 'vinf', '/ʃeə/', '分享', '宾语', [(50, 'inf'), (53, 'o'), (55, 'po', 'with you', 'ad'), (49, 'p')], SHARE)
c(p, 52, 'detd', '/səm/', '一些', '限定词', [(53, 'o')])
c(p, 53, 'np', '/tɪps/', '建议；小窍门', '宾语', [(51, 'o'), (52, 'det')], wb='tip 实用的小建议；下面五段就是她的五条 tips')
c(p, 54, 'prep', '/wɪð/', '和', '介词', [(55, 'po'), (51, 'o')], SHARE)
c(p, 55, 'obj', '/juː/', '你（Diana）', '介词宾语', [(54, 'pr')])

# ── 第 2 段
p = 'p2'
c(p, 0, 'adv', '/fɜːst/', '第一；首先', '状语', [(3, 'p')], wb='序数词 first 放在句首，引出第一条建议（这一段的主题句）')
c(p, 1, 'subj', '/juː/', '你；（泛指）去参加聚会的人', '主语', [(2, 'mv'), (3, 'p')], wb='这里的 you 泛指在法国参加聚会的人')
c(p, 2, 'shouldnt', '/ˈʃʊdnt/', '不应该', '情态动词', [(3, 'p')], wb='should not 的缩写；should / shouldn’t 用来提建议')
c(p, 3, 'v', '/əˈraɪv/', '到达', '谓语', [(1, 's'), (2, 'mv'), (4, 'ad'), (7, 'pa', 'to a party', 'pa')], ARRE)
c(p, 4, 'adv', '/ˈɜːli/', '早', '状语', [(3, 'p')], ARRE)
c(p, 5, 'prep', '/tə/', '到', '介词', [(7, 'po', 'a party', 'po'), (3, 'p')])
c(p, 6, 'a', '/ə/', '一个', '冠词', [(7, 'po')])
c(p, 7, 'n', '/ˈpɑːti/', '聚会', '介词宾语', [(5, 'pr'), (6, 'art')])
TBOT = 'to be on time'
c(p, 8, 'fsbe', '/ɪts/', '（它）是', '形式主语＋系动词', [(11, 'rs', TBOT, 'rs'), (9, 'pv')], 'It’s normal to do sth 做某事很正常', 'it 是形式主语，真正的主语是后面的 to be on time or a few minutes late')
c(p, 9, 'adj', '/ˈnɔːml/', '正常的；平常的', '表语', [(8, 'fs')])
c(p, 10, 'part', '/tə/', '（不定式符号）', '不定式', [(11, 'rs', TBOT, 'rs')])
c(p, 11, 'link', '/bi/', '是；处于（某种状态）', '系动词', [(10, 'inf'), (13, 'pv', 'on time', 'pv'), (18, 'pv'), (8, 'fs')])
c(p, 12, 'prep', '/ɒn/', '（on time 准时）', '介词', [(13, 'pv', 'on time', 'pv'), (11, 'rs')], ONTIME)
c(p, 13, 'nu', '/taɪm/', '（on time 准时）', '介词宾语', [(12, 'pr'), (11, 'rs')], ONTIME)
c(p, 14, 'conj', '/ɔː/', '或者', '连词', [(13, 'pv', 'on time', 'pv'), (18, 'pv')])
c(p, 15, 'a', '/ə/', '（a few 几个）', '限定词', [(17, 'ad', 'a few minutes', 'ad')], AFEW)
c(p, 16, 'detd', '/fjuː/', '几个', '限定词', [(17, 'ad', 'a few minutes', 'ad')], AFEW)
c(p, 17, 'np', '/ˈmɪnɪts/', '分钟', '状语', [(16, 'det'), (18, 'pv')], 'a few minutes late 晚几分钟', 'a few minutes 放在 late 前面，说晚了多少')
c(p, 18, 'adj', '/leɪt/', '晚的；迟到的', '表语', [(11, 'rs'), (17, 'ad', 'a few minutes', 'ad')])
c(p, 19, 'but', '/bət/', '但是', '连词', [(18, 'pv'), (23, 'p')])
c(p, 20, 'ger', '/əˈraɪvɪŋ/', '到达', '主语', [(21, 's', 'arriving early', 's'), (23, 'p')], ARRE, '动名词作主语：arriving early（早到这件事）')
c(p, 21, 'adv', '/ˈɜːli/', '早', '状语', [(20, 's', 'arriving early', 's')], ARRE)
c(p, 22, 'modal', '/kən/', '会；可能', '情态动词', [(23, 'p')], wb='can 在这里表示可能（会造成）')
c(p, 23, 'v', '/kɔːz/', '引起；造成', '谓语', [(20, 's', 'arriving early', 's'), (22, 'mv'), (24, 'o')], 'cause problems 引起麻烦')
c(p, 24, 'np', '/ˈprɒbləmz/', '问题；麻烦', '宾语', [(23, 'p')], 'cause problems 引起麻烦')
c(p, 25, 'adv', '/wʌns/', '有一次；曾经', '时间状语', [(27, 'p')], wb='once 放在句首：（过去）有一次；下面开始讲她自己的例子')
c(p, 26, 'subj', '/aɪ/', '我（Nancy）', '主语', [(27, 'p')])
c(p, 27, 'vpast', '/əˈraɪvd/', '到达', '谓语', [(26, 's'), (29, 'ad', '10 minutes', 'ad'), (30, 'ad'), (33, 'pa', 'to a party', 'pa')], 'arrive early 早到')
c(p, 28, 'num', '/ten/', '十', '定语', [(29, 'ad')])
c(p, 29, 'np', '/ˈmɪnɪts/', '分钟', '状语', [(28, 'at'), (30, 'ad')], '10 minutes early 早 10 分钟', '10 minutes 放在 early 前面，说早了多少')
c(p, 30, 'adv', '/ˈɜːli/', '早', '状语', [(27, 'p'), (29, 'ad', '10 minutes', 'ad')])
c(p, 31, 'prep', '/tə/', '到', '介词', [(33, 'po', 'a party', 'po'), (27, 'p')])
c(p, 32, 'a', '/ə/', '一个', '冠词', [(33, 'po')])
c(p, 33, 'n', '/ˈpɑːti/', '聚会', '介词宾语', [(31, 'pr'), (32, 'art')])
c(p, 34, 'adv', '/ˈjuːʒuəli/', '通常', '状语', [(35, 's')])
c(p, 35, 'thatis', '/ðæts/', '那是', '主语＋系动词', [(38, 'pv', 'the polite thing', 'pv')], wb='that 指“提前一点到”这件事')
c(p, 36, 'the', '/ðə/', '（特指）', '冠词', [(38, 'pv')])
c(p, 37, 'adj', '/pəˈlaɪt/', '有礼貌的', '定语', [(38, 'pv')], 'the polite thing to do 有礼貌的做法')
c(p, 38, 'n', '/θɪŋ/', '事情', '表语', [(35, 's'), (37, 'at'), (40, 'at', 'to do', 'at')], 'the polite thing to do 有礼貌的做法')
c(p, 39, 'part', '/tə/', '（不定式符号）', '不定式', [(40, 'at', 'to do', 'at')])
c(p, 40, 'vinf', '/duː/', '做', '定语', [(39, 'inf'), (38, 'pv')], wb='不定式 to do 放在 thing 后面作定语：该做的事')
c(p, 41, 'adj', '/raɪt/', '对吧？（加在句末问对方）', '独立成分', [], wb='句末加 right? 请对方表示同意——她在问 Diana')
c(p, 42, 'but', '/bət/', '但是', '连词', [(45, 'lv')])
c(p, 43, 'poss', '/maɪ/', '我的', '限定词', [(44, 's')])
c(p, 44, 'n', '/frend/', '朋友（聚会的主人）', '主语', [(43, 'det'), (45, 'lv')])
c(p, 45, 'linkpast', '/lʊkt/', '看起来', '系动词', [(44, 's'), (47, 'pv')], wb='look 作系动词，后面跟形容词：looked surprised 看起来很吃惊')
c(p, 46, 'adv', '/səʊ/', '那么；非常', '状语', [(47, 'pv')], wb='so + 形容词：加强语气（后面没有 that）')
c(p, 47, 'adj', '/səˈpraɪzd/', '吃惊的；感到意外的', '表语', [(45, 'lv'), (46, 'ad'), (49, 'rea', 'to see me', 'rea')], 'be surprised to do sth 做某事感到吃惊', EDING + '：surprised 说他自己觉得吃惊；让人吃惊的事用 surprising（第 4 段）')
c(p, 48, 'part', '/tə/', '（不定式符号）', '不定式', [(49, 'rea', 'to see me', 'rea')])
c(p, 49, 'vinf', '/siː/', '看见', '原因状语', [(48, 'inf'), (50, 'o'), (47, 'pv')], wb='to see me 说明他为什么吃惊')
c(p, 50, 'obj', '/miː/', '我', '宾语', [(49, 'rea')])
c(p, 51, 'subj', '/hiː/', '他（我的朋友）', '主语', [(52, 'aux'), (54, 'p'), (44, 'ref')])
c(p, 52, 'auxbe', '/wəz/', '（助动词，和 getting 一起构成过去进行时）', '助动词', [(54, 'p')], wb='was getting：过去进行时，她到的时候他正在准备')
c(p, 53, 'adv', '/stɪl/', '还；仍然', '状语', [(54, 'p')])
c(p, 54, 'ving', '/ˈɡetɪŋ/', '使（处于某种状态）', '谓语', [(51, 's'), (52, 'aux'), (55, 'o'), (56, 'oc')], GETR)
c(p, 55, 'indef', '/ˈevriθɪŋ/', '所有的东西', '宾语', [(54, 'p'), (56, 'oc')], GETR)
c(p, 56, 'adj', '/ˈredi/', '准备好的', '宾语补足语', [(55, 'o'), (54, 'p')], GETR)

# ── 第 3 段
p = 'p3'
TBG = 'to bring a gift'
c(p, 0, 'adv', '/ˈsekənd/', '第二；其次', '状语', [(4, 'rs')], wb='序数词 second 放在句首，引出第二条建议（这一段的主题句）')
c(p, 1, 'fsbe', '/ɪts/', '（它）是', '形式主语＋系动词', [(4, 'rs', TBG, 'rs'), (2, 'pv')], 'It’s important to do sth 做某事很重要', 'it 是形式主语，真正的主语是后面的 to bring a gift')
c(p, 2, 'adj', '/ɪmˈpɔːtnt/', '重要的', '表语', [(1, 'fs')])
c(p, 3, 'part', '/tə/', '（不定式符号）', '不定式', [(4, 'rs', TBG, 'rs')])
c(p, 4, 'vinf', '/brɪŋ/', '带来', '真正的主语', [(3, 'inf'), (6, 'o'), (1, 'fs')], 'bring a gift 带礼物')
c(p, 5, 'a', '/ə/', '一份', '冠词', [(6, 'o')])
c(p, 6, 'n', '/ɡɪft/', '礼物', '宾语', [(4, 'rs'), (5, 'art')], 'bring a gift 带礼物')
WYV = 'when you visit someone'
c(p, 7, 'sub', '/wen/', '当……的时候', '连词', [(9, 'avcl', WYV, 'avcl')], wb='when 引导时间状语从句：去别人家做客的时候')
c(p, 8, 'subj', '/juː/', '你（泛指）', '主语', [(9, 'p')])
c(p, 9, 'v', '/ˈvɪzɪt/', '拜访；看望', '谓语', [(8, 's'), (10, 'o'), (7, 'cj')])
c(p, 10, 'indef', '/ˈsʌmwʌn/', '某人', '宾语', [(9, 'p')])
WIA = 'When I attended my friend’s party'
c(p, 11, 'sub', '/wen/', '当……的时候', '连词', [(13, 'avcl', WIA, 'avcl'), (19, 'p')], wb='when 引导时间状语从句：她去朋友的聚会那一次')
c(p, 12, 'subj', '/aɪ/', '我（Nancy）', '主语', [(13, 'p')])
c(p, 13, 'vpast', '/əˈtendɪd/', '参加；出席', '谓语', [(12, 's'), (16, 'o', 'my friend’s party', 'o')], 'attend a party 参加聚会')
c(p, 14, 'poss', '/maɪ/', '我的', '限定词', [(15, 'at')])
c(p, 15, 'nposs', '/frendz/', '朋友的', '定语', [(14, 'det'), (16, 'o')], wb='名词所有格：friend + ’s')
c(p, 16, 'n', '/ˈpɑːti/', '聚会', '宾语', [(13, 'p'), (15, 'at')])
c(p, 17, 'subj', '/aɪ/', '我', '主语', [(18, 'aux'), (19, 'p')])
c(p, 18, 'didnt', '/ˈdɪdnt/', '没有（构成否定）', '助动词', [(19, 'p')])
c(p, 19, 'v', '/brɪŋ/', '带', '谓语', [(17, 's'), (18, 'aux'), (20, 'o')])
c(p, 20, 'indef', '/ˈeniθɪŋ/', '任何东西', '宾语', [(19, 'p')], wb='didn’t bring anything = brought nothing：什么也没带（否定句里用 anything）')
c(p, 21, 'itp', '/ɪt/', '那（天）', '主语', [(22, 'lv')], wb='it 指她去聚会的那一天')
c(p, 22, 'wasnt', '/ˈwɒznt/', '不是', '系动词', [(21, 's'), (24, 'pv')])
c(p, 23, 'poss', '/hɪz/', '他的（主人的）', '限定词', [(24, 'pv')])
c(p, 24, 'n', '/ˈbɜːθdeɪ/', '生日', '表语', [(22, 'lv'), (23, 'det')], wb='不是生日，大家还是带了礼物：在法国去别人家做客就该带')
c(p, 25, 'but', '/bət/', '但是', '连词', [(22, 'lv'), (28, 'p')])
c(p, 26, 'indef', '/ˈevriwʌn/', '每个人', '主语', [(27, 'at'), (28, 'p')], ELSE)
c(p, 27, 'adv', '/els/', '别的；其他的', '定语', [(26, 's')], ELSE, 'else 放在 everyone、someone 这类词后面')
c(p, 28, 'vpast', '/brɔːt/', '带来', '谓语', [(26, 's', 'everyone else', 's'), (29, 'o'), (35, 'pua', 'to thank him', 'pua')], wb='bring → brought → brought')
c(p, 29, 'np', '/ɡɪfts/', '礼物', '宾语', [(28, 'p'), (31, 'at', 'like chocolates or flowers', 'at')])
c(p, 30, 'prep', '/laɪk/', '像；比如', '介词', [(31, 'po', 'chocolates or flowers', 'po'), (29, 'o')], wb='like 举例：gifts like chocolates or flowers 巧克力或花这样的礼物')
c(p, 31, 'np', '/ˈtʃɒkləts/', '巧克力', '介词宾语', [(30, 'pr'), (32, 'cj'), (33, 'po')])
c(p, 32, 'conj', '/ɔː/', '或者', '连词', [(31, 'po'), (33, 'po')])
c(p, 33, 'np', '/ˈflaʊəz/', '花', '介词宾语', [(30, 'pr'), (32, 'cj'), (31, 'po')])
c(p, 34, 'part', '/tə/', '（不定式符号）', '不定式', [(35, 'pua', 'to thank him', 'pua')])
c(p, 35, 'vinf', '/θæŋk/', '感谢', '目的状语', [(34, 'inf'), (36, 'o'), (39, 'po', 'the party', 'po'), (28, 'p')], THANKF, '不定式 to thank him 说他们带礼物是为了感谢主人')
c(p, 36, 'obj', '/hɪm/', '他（主人）', '宾语', [(35, 'pua')])
c(p, 37, 'prep', '/fə/', '为了；因为', '介词', [(39, 'po', 'the party', 'po'), (35, 'pua')], THANKF)
c(p, 38, 'the', '/ðə/', '（特指这场）', '冠词', [(39, 'po')])
c(p, 39, 'n', '/ˈpɑːti/', '聚会', '介词宾语', [(37, 'pr'), (38, 'art')])
c(p, 40, 'subj', '/aɪ/', '我', '主语', [(41, 'lv')])
c(p, 41, 'linkpast', '/wɒz/', '是', '系动词', [(40, 's'), (43, 'pv')])
c(p, 42, 'adv', '/səʊ/', '那么；非常', '状语', [(43, 'pv')], wb='so + 形容词：加强语气（后面没有 that）')
c(p, 43, 'adj', '/ɪmˈbærəst/', '尴尬的；难为情的', '表语', [(41, 'lv'), (42, 'ad')], 'be embarrassed 感到尴尬', EDING + '：embarrassed 说她自己觉得难为情；让人难堪的事用 embarrassing（第 1 段）')

# ── 第 4 段
p = 'p4'
TDO = 'to dress for the occasion'
c(p, 0, 'adv', '/θɜːd/', '第三', '状语', [(4, 'p')], wb='序数词 third 放在句首，引出第三条建议（这一段的主题句）')
c(p, 1, 'subj', '/juː/', '你（泛指）', '主语', [(2, 'mv'), (4, 'p')])
c(p, 2, 'modal', '/ʃʊd/', '应该', '情态动词', [(4, 'p')], wb='should 用来提建议')
c(p, 3, 'adv', '/ˈɔːlweɪz/', '总是', '状语', [(4, 'p')])
c(p, 4, 'v', '/traɪ/', '努力；尽力', '谓语', [(1, 's'), (2, 'mv'), (6, 'o', TDO, 'o')], 'try to do sth 尽力做某事')
c(p, 5, 'part', '/tə/', '（不定式符号）', '不定式', [(6, 'o', TDO, 'o')])
c(p, 6, 'vinf', '/dres/', '穿衣；打扮', '宾语', [(5, 'inf'), (9, 'po', 'the occasion', 'po'), (4, 'p')], DRESSF)
c(p, 7, 'prep', '/fə/', '为了；适合', '介词', [(9, 'po', 'the occasion', 'po'), (6, 'o')], DRESSF)
c(p, 8, 'the', '/ðə/', '（特指所去的那个）', '冠词', [(9, 'po')])
c(p, 9, 'n', '/əˈkeɪʒn/', '场合', '介词宾语', [(7, 'pr'), (8, 'art')], DRESSF)
c(p, 10, 'prep', '/ət/', '在', '介词', [(12, 'po', 'that party', 'po')], 'at a party 在聚会上')
c(p, 11, 'dem', '/ðæt/', '那个', '限定词', [(12, 'po')])
c(p, 12, 'n', '/ˈpɑːti/', '聚会', '介词宾语', [(10, 'pr'), (11, 'det')])
TSH = 'to see how nicely everyone was dressed'
c(p, 13, 'itp', '/ɪt/', '（它，形式主语）', '形式主语', [(17, 'rs', TSH, 'rs'), (15, 'pv')], wb='it 是形式主语，真正的主语是后面的 to see how nicely everyone was dressed')
c(p, 14, 'linkpast', '/wɒz/', '是', '系动词', [(13, 'fs'), (15, 'pv')])
c(p, 15, 'adj', '/səˈpraɪzɪŋ/', '令人吃惊的；出人意料的', '表语', [(14, 'lv'), (17, 'rs', TSH, 'rs')], 'It’s surprising to do sth 做某事让人吃惊', EDING + '：surprising 说“看到大家穿得那么讲究”这件事让人吃惊；人自己觉得吃惊用 surprised（第 2 段）；' + BOLD)
c(p, 16, 'part', '/tə/', '（不定式符号）', '不定式', [(17, 'rs', TSH, 'rs')])
c(p, 17, 'vinf', '/siː/', '看到', '真正的主语', [(16, 'inf'), (22, 'ocl', 'how nicely everyone was dressed', 'ocl'), (13, 'fs')])
c(p, 18, 'whadv', '/haʊ/', '多么', '状语', [(19, 'ma'), (22, 'ocl', 'how nicely everyone was dressed', 'ocl')], wb='how 引导宾语从句：看到大家穿得多么漂亮')
c(p, 19, 'adv', '/ˈnaɪsli/', '漂亮地；好看地', '方式状语', [(18, 'ad'), (22, 'pv')], wb='nice + -ly → 副词；' + BOLD)
c(p, 20, 'indef', '/ˈevriwʌn/', '每个人', '主语', [(21, 'lv')], wb='everyone 作主语，谓语用单数 was')
c(p, 21, 'linkpast', '/wɒz/', '是', '系动词', [(20, 's'), (22, 'pv')])
c(p, 22, 'adj', '/drest/', '穿着……的', '表语', [(21, 'lv'), (19, 'ma')], BED)
c(p, 23, 'itp', '/ɪt/', '（指时间）', '主语', [(24, 'lv')], wb='it 指时间、季节：It was summer. 那时是夏天')
c(p, 24, 'linkpast', '/wɒz/', '是', '系动词', [(23, 's'), (25, 'pv')])
c(p, 25, 'nu', '/ˈsʌmə/', '夏天', '表语', [(24, 'lv')])
c(p, 26, 'conj', '/səʊ/', '所以', '连词', [(25, 'pv'), (30, 'p')], wb='so 连接两个分句，表示结果：是夏天，所以她穿得很简单（这里的 so 不是 so … that）')
c(p, 27, 'subj', '/aɪ/', '我', '主语', [(28, 'aux'), (30, 'p')])
c(p, 28, 'auxbe', '/wəz/', '（助动词，和 wearing 一起构成过去进行时）', '助动词', [(30, 'p')])
c(p, 29, 'adv', '/dʒʌst/', '只是；仅仅', '状语', [(30, 'p')])
c(p, 30, 'ving', '/ˈweərɪŋ/', '穿着', '谓语', [(27, 's'), (28, 'aux'), (33, 'o', 'a simple blouse', 'o'), (35, 'o')], wb='wear 说穿着的状态；dress 说打扮、穿衣这件事')
c(p, 31, 'a', '/ə/', '一件', '冠词', [(33, 'o')])
c(p, 32, 'adj', '/ˈsɪmpl/', '简单的；朴素的', '定语', [(33, 'o')])
c(p, 33, 'n', '/blaʊz/', '（女式）衬衫', '宾语', [(30, 'p'), (32, 'at'), (34, 'cj'), (35, 'o')], wb=BOLD)
c(p, 34, 'conj', '/ənd/', '和', '连词', [(33, 'o'), (35, 'o')])
c(p, 35, 'np', '/ʃɔːts/', '短裤', '宾语', [(30, 'p'), (34, 'cj'), (33, 'o')], wb='shorts 总是用复数（两条裤腿），一条短裤是 a pair of shorts')
SWT = 'that I felt silly'
c(p, 36, 'but', '/bət/', '但是', '连词', [(39, 'lv')])
c(p, 37, 'indef', '/ˈevriwʌn/', '每个人', '主语', [(38, 'at'), (39, 'lv')], ELSE)
c(p, 38, 'adv', '/els/', '别的；其他的', '定语', [(37, 's')], ELSE)
c(p, 39, 'linkpast', '/wɒz/', '是', '系动词', [(37, 's', 'everyone else', 's'), (40, 'pv')])
c(p, 40, 'adj', '/drest/', '穿着……的', '表语', [(39, 'lv'), (42, 'ad', 'so well', 'ad')], BED)
c(p, 41, 'adv', '/səʊ/', '如此；那么', '状语', [(42, 'ad', 'so well', 'ad'), (43, 'cj')], SOTHAT, 'so 后面是原因（穿得那么好），that 后面是结果（我觉得自己傻）')
c(p, 42, 'adv', '/wel/', '好', '状语', [(41, 'ad'), (40, 'pv')], SOTHAT)
c(p, 43, 'sub', '/ðət/', '以至于', '连词', [(46, 'avcl', SWT, 'avcl'), (41, 'ad')], SOTHAT, 'that 引导结果状语从句')
c(p, 44, 'subj', '/aɪ/', '我', '主语', [(45, 'lv')])
c(p, 45, 'linkpast', '/felt/', '感觉', '系动词', [(44, 's'), (46, 'pv')], wb='feel → felt；这里 feel 是系动词，后面跟形容词')
c(p, 46, 'adj', '/ˈsɪli/', '傻的；愚蠢的', '表语', [(45, 'lv'), (43, 'cj')])

# ── 第 5 段
p = 'p5'
NTA = 'not to ask personal questions'
UYK = 'unless you know the person well'
c(p, 0, 'adv', '/fɔːθ/', '第四', '状语', [(5, 'rs')], wb='序数词 fourth 放在句首，引出第四条建议（这一段的主题句）')
c(p, 1, 'fsbe', '/ɪts/', '（它）是', '形式主语＋系动词', [(5, 'rs', NTA, 'rs'), (2, 'pv')], 'It’s best (not) to do sth 最好（不要）做某事', 'it 是形式主语，真正的主语是后面的 not to ask personal questions')
c(p, 2, 'adj', '/best/', '最好的', '表语', [(1, 'fs')], 'It’s best (not) to do sth 最好（不要）做某事', 'good → better → best')
c(p, 3, 'adv', '/nɒt/', '不', '状语', [(5, 'rs', NTA, 'rs')], wb='不定式的否定：not 放在 to 前面（not to ask）')
c(p, 4, 'part', '/tə/', '（不定式符号）', '不定式', [(5, 'rs', NTA, 'rs')])
c(p, 5, 'vinf', '/ɑːsk/', '问', '真正的主语', [(3, 'ad'), (4, 'inf'), (7, 'o', 'personal questions', 'o'), (1, 'fs')])
c(p, 6, 'adj', '/ˈpɜːsənl/', '个人的；私人的', '定语', [(7, 'o')], PQ, 'person（人）+ -al → 形容词')
c(p, 7, 'np', '/ˈkwestʃənz/', '问题', '宾语', [(5, 'rs'), (6, 'at')], PQ)
c(p, 8, 'sub', '/ənˈles/', '除非；如果不', '连词', [(10, 'avcl', UYK, 'avcl'), (5, 'rs')], wb='unless 引导条件状语从句：unless you know the person well = if you don’t know the person well（不熟就别问，熟了才可以）；' + BOLD)
c(p, 9, 'subj', '/juː/', '你（泛指）', '主语', [(10, 'p')])
c(p, 10, 'v', '/nəʊ/', '了解；认识', '谓语', [(9, 's'), (12, 'o', 'the person', 'o'), (13, 'ad'), (8, 'cj')], KNOWW)
c(p, 11, 'the', '/ðə/', '（特指你问的那个）', '冠词', [(12, 'o')])
c(p, 12, 'n', '/ˈpɜːsn/', '人', '宾语', [(10, 'p'), (11, 'art')], KNOWW)
c(p, 13, 'adv', '/wel/', '很好地；（熟）', '状语', [(10, 'p')], KNOWW)
c(p, 14, 'detd', '/ˈmeni/', '许多', '限定词', [(16, 's')])
c(p, 15, 'adj', '/frentʃ/', '法国的', '定语', [(16, 's')])
c(p, 16, 'np', '/ˈpiːpl/', '人', '主语', [(14, 'det'), (15, 'at'), (17, 'lv')], wb='people 本身就是复数，谓语用 are')
c(p, 17, 'linkpres', '/ɑː/', '是', '系动词', [(16, 's'), (19, 'pv')])
c(p, 18, 'adv', '/kwaɪt/', '相当；很', '状语', [(19, 'pv')])
c(p, 19, 'adj', '/ˈpraɪvət/', '不愿谈论私事的；注重隐私的', '表语', [(17, 'lv'), (18, 'ad')], wb=BOLD)
WOA = 'when others ask them'
c(p, 20, 'subj', '/ðeɪ/', '他们（很多法国人）', '主语', [(21, 'aux'), (22, 'p'), (16, 'ref')])
c(p, 21, 'dont', '/dəʊnt/', '不（构成否定）', '助动词', [(22, 'p')])
c(p, 22, 'v', '/laɪk/', '喜欢', '谓语', [(20, 's'), (21, 'aux'), (23, 'fo')], 'don’t like it when … 不喜欢（别人）……')
c(p, 23, 'itp', '/ɪt/', '（指后面 when 说的那种情况）', '形式宾语', [(22, 'p'), (26, 'avcl', WOA, 'avcl')], wb='it 先占住宾语的位置，具体指什么由后面的 when 从句说出来')
c(p, 24, 'sub', '/wen/', '当……的时候', '连词', [(26, 'avcl', WOA, 'avcl')], wb='when 引导的从句，说的就是前面 it 指的那种情况')
c(p, 25, 'indef', '/ˈʌðəz/', '别人', '主语', [(26, 'p')])
c(p, 26, 'v', '/ɑːsk/', '问', '谓语', [(25, 's'), (27, 'o'), (30, 'po', 'their age', 'po')], ASKA)
c(p, 27, 'obj', '/ðəm/', '他们', '宾语', [(26, 'p')])
c(p, 28, 'prep', '/əˈbaʊt/', '关于', '介词', [(30, 'po', 'their age', 'po'), (26, 'p')], ASKA, 'about 后面跟了四样：their age、their family、whether …、how much …')
c(p, 29, 'poss', '/ðeə/', '他们的', '限定词', [(30, 'po')])
c(p, 30, 'n', '/eɪdʒ/', '年龄', '介词宾语', [(28, 'pr'), (29, 'det')])
c(p, 31, 'poss', '/ðeə/', '他们的', '限定词', [(32, 'po')])
c(p, 32, 'n', '/ˈfæməli/', '家庭；家人', '介词宾语', [(28, 'pr'), (31, 'det')])
WTA = 'whether they are married'
c(p, 33, 'sub', '/ˈweðə/', '是否', '连词', [(36, 'po', WTA, 'po'), (28, 'pr')], wb='whether 引导从句（是不是……），和 their age 一样作 about 的宾语；' + BOLD)
c(p, 34, 'subj', '/ðeɪ/', '他们', '主语', [(35, 'lv')])
c(p, 35, 'linkpres', '/ɑː/', '是', '系动词', [(34, 's'), (36, 'pv')])
c(p, 36, 'adj', '/ˈmærid/', '已婚的', '表语', [(35, 'lv'), (33, 'cj')], 'be married 已婚', BOLD)
HMM = 'how much money they make'
c(p, 37, 'conj', '/ɔː/', '或者', '连词', [(36, 'po'), (42, 'po', HMM, 'po')])
c(p, 38, 'whadv', '/haʊ/', '多少', '状语', [(39, 'ad'), (42, 'po', HMM, 'po')], HOWM)
c(p, 39, 'detd', '/mʌtʃ/', '多', '限定词', [(40, 'o')], HOWM, 'much 修饰不可数名词 money')
c(p, 40, 'nu', '/ˈmʌni/', '钱', '宾语', [(39, 'det'), (42, 'p')], HOWM, 'how much money 提到从句开头，是 make 的宾语')
c(p, 41, 'subj', '/ðeɪ/', '他们', '主语', [(42, 'p')])
c(p, 42, 'v', '/meɪk/', '挣（钱）', '谓语', [(41, 's'), (40, 'o')], 'make money 挣钱')
c(p, 43, 'nu', '/fuːd/', '食物；吃的', '主语', [(44, 'cj'), (45, 's'), (47, 'lv')])
c(p, 44, 'conj', '/ənd/', '和', '连词', [(43, 's'), (45, 's')])
c(p, 45, 'nu', '/ˈkʌltʃə/', '文化', '主语', [(43, 's'), (47, 'lv')], wb='这里说的是艺术、历史这类话题')
c(p, 46, 'adv', '/haʊˈevə/', '然而；不过', '状语', [(47, 'lv')], wb='however 插在句中，用逗号隔开：和前面说的不能问的事形成对比')
c(p, 47, 'linkpres', '/ɑː/', '是', '系动词', [(43, 's', 'Food and culture', 's'), (50, 'pv')], wb='主语是两样（food and culture），所以用 are')
c(p, 48, 'adj', '/seɪf/', '安全的；稳妥的', '定语', [(50, 'pv')], CONV)
c(p, 49, 'nattr', '/ˌkɒnvəˈseɪʃn/', '谈话（作定语）', '定语', [(50, 'pv')], CONV)
c(p, 50, 'np', '/ˈtɒpɪks/', '话题', '表语', [(47, 'lv'), (48, 'at'), (49, 'at')], CONV)

# ── 第 6 段
p = 'p6'
c(p, 0, 'adv', '/lɑːst/', '最后', '状语', [(0, 'ad', 'Last but not least', 'ad')], LBNL, '列举的最后一条：放在最后，但并不是最不重要的')
c(p, 1, 'but', '/bət/', '但是', '连词', [(0, 'ad', 'Last but not least', 'ad')], LBNL)
c(p, 2, 'adv', '/nɒt/', '并不', '状语', [(0, 'ad', 'Last but not least', 'ad')], LBNL)
c(p, 3, 'adv', '/liːst/', '最不（重要）', '状语', [(0, 'ad', 'Last but not least', 'ad')], LBNL, 'little → less → least；not least 并非最不重要')
YUF = 'you use French'
c(p, 4, 'vimp', '/meɪk/', '使；（make sure 确保）', '谓语', [(5, 'p', 'make sure', 'p'), (8, 'ocl', YUF, 'ocl')], MAKES, '祈使句：省略了主语 you')
c(p, 5, 'adj', '/ʃʊə/', '确信的；（make sure 确保）', '谓语', [(4, 'p', 'make sure', 'p'), (8, 'ocl', YUF, 'ocl')], MAKES, 'make sure 合起来作谓语，后面是宾语从句（省略了 that）')
c(p, 6, 'subj', '/juː/', '你（Diana）', '主语', [(7, 'p'), (8, 'ocl', YUF, 'ocl')])
c(p, 7, 'v', '/juːz/', '使用；说（某种语言）', '谓语', [(6, 's'), (8, 'o')], 'use French 说法语')
c(p, 8, 'prop', '/frentʃ/', '法语', '宾语', [(7, 'p')], wb='French 作名词是“法语”，作形容词是“法国的”')
WYC = 'whenever you can'
c(p, 9, 'sub', '/wenˈevə/', '无论什么时候；只要', '连词', [(11, 'avcl', WYC, 'avcl'), (7, 'p')], wb='when + ever：只要能说就说')
c(p, 10, 'subj', '/juː/', '你', '主语', [(11, 'mv')])
c(p, 11, 'modal', '/kæn/', '能', '情态动词', [(10, 's')], wb='can 后面省略了 use French')
c(p, 12, 'n', '/lɒts/', '许多', '定语', [(14, 's', 'Lots of people', 's')], LOTS)
c(p, 13, 'prep', '/əv/', '（lots of 许多）', '定语', [(14, 's', 'Lots of people', 's')], LOTS)
c(p, 14, 'np', '/ˈpiːpl/', '人', '主语', [(12, 'at', 'Lots of', 'at'), (15, 'p')])
c(p, 15, 'v', '/spiːk/', '说（某种语言）', '谓语', [(14, 's'), (16, 'o'), (17, 'pa')], 'speak English 说英语')
c(p, 16, 'prop', '/ˈɪŋɡlɪʃ/', '英语', '宾语', [(15, 'p')])
c(p, 17, 'adv', '/hɪə/', '在这里（法国）', '地点状语', [(15, 'p')])
c(p, 18, 'but', '/bət/', '但是', '连词', [(15, 'p'), (21, 'p')], wb='but 连接两个分句：说英语也行，但说法语能更亲近')
c(p, 19, 'subj', '/juː/', '你', '主语', [(20, 'mv'), (21, 'p')])
c(p, 20, 'modal', '/kən/', '能；可以', '情态动词', [(21, 'p')])
c(p, 21, 'v', '/dɪˈveləp/', '建立；发展', '谓语', [(19, 's'), (20, 'mv'), (23, 'o', 'closer relationships', 'o')], DEVW)
c(p, 22, 'adjcmp', '/ˈkləʊsə/', '更亲密的', '定语', [(23, 'o')], wb='close（亲密的）→ closer（比较级）：比只说英语时更近')
c(p, 23, 'np', '/rɪˈleɪʃnʃɪps/', '关系', '宾语', [(21, 'p'), (22, 'at'), (25, 'at', 'with them', 'at')], DEVW, 'relation（关系）+ -ship → relationship')
c(p, 24, 'prep', '/wɪð/', '和', '介词', [(25, 'po'), (23, 'o')], DEVW)
c(p, 25, 'obj', '/ðəm/', '他们（这里的人）', '介词宾语', [(24, 'pr'), (14, 'ref')])
IYU = 'if you use French'
c(p, 26, 'sub', '/ɪf/', '如果', '连词', [(28, 'avcl', IYU, 'avcl'), (21, 'p')], wb='if 引导条件状语从句：放在主句后面也可以')
c(p, 27, 'subj', '/juː/', '你', '主语', [(28, 'p')])
c(p, 28, 'v', '/juːz/', '使用；说', '谓语', [(27, 's'), (29, 'o')], 'use French 说法语')
c(p, 29, 'prop', '/frentʃ/', '法语', '宾语', [(28, 'p')])
c(p, 30, 'itis', '/ɪts/', '它是', '主语＋系动词', [(32, 'pv')], wb='it 指“说法语”这件事')
c(p, 31, 'adv', '/ˈveri/', '非常', '状语', [(32, 'pv')])
c(p, 32, 'adj', '/ɪmˈpɔːtnt/', '重要的', '表语', [(30, 's'), (31, 'ad'), (35, 'po', 'their culture', 'po')])
c(p, 33, 'prep', '/ɪn/', '在……里', '介词', [(35, 'po', 'their culture', 'po'), (32, 'pv')])
c(p, 34, 'poss', '/ðeə/', '他们的（法国人的）', '限定词', [(35, 'po')])
c(p, 35, 'nu', '/ˈkʌltʃə/', '文化', '介词宾语', [(33, 'pr'), (34, 'det')])
c(p, 36, 'subj', '/aɪ/', '我（Nancy）', '主语', [(37, 'p')])
c(p, 37, 'vpast', '/faʊnd/', '发现', '谓语', [(36, 's'), (38, 'cj')], wb='find → found；后面 that 引导宾语从句，说她发现了什么')
c(p, 38, 'sub', '/ðət/', '（引导宾语从句）', '连词', [(37, 'p'), (43, 'p')])
c(p, 39, 'adv', '/ˈiːvn/', '甚至；即使', '状语', [(42, 's')], wb='even 强调：哪怕只是一句简单的 merci')
c(p, 40, 'a', '/ə/', '一句', '冠词', [(42, 's')])
c(p, 41, 'adj', '/ˈsɪmpl/', '简单的', '定语', [(42, 's')])
c(p, 42, 'n', '/meəˈsiː/', '（法语）谢谢', '主语', [(40, 'art'), (41, 'at'), (43, 'p')], wb='法语词，引号说明是原话；这里当名词用：a simple “merci” 一句简单的“谢谢”', head='merci')
c(p, 43, 'vpres3', '/ɡəʊz/', '走（go a long way 很管用）', '谓语', [(42, 's'), (46, 'ad', 'a long way', 'ad')], GOLW, '字面是“走很远的路”：一句谢谢能起很大的作用')
c(p, 44, 'a', '/ə/', '（go a long way）', '冠词', [(46, 'ad', 'a long way', 'ad')], GOLW)
c(p, 45, 'adj', '/lɒŋ/', '长的', '定语', [(46, 'ad', 'a long way', 'ad')], GOLW)
c(p, 46, 'n', '/weɪ/', '路', '状语', [(45, 'at'), (43, 'p')], GOLW)
ASY = 'as soon as you get here'
c(p, 47, 'youwill', '/juːl/', '你将', '主语＋助动词', [(48, 'p')], wb='will 表示将来：等你来了就会明白')
c(p, 48, 'v', '/siː/', '明白；理解', '谓语', [(47, 's'), (51, 'ocl', 'what I mean', 'ocl')], wb='see 在这里是“明白”')
c(p, 49, 'whpron', '/wɒt/', '……的东西（我说的话）', '宾语', [(51, 'ocl', 'what I mean', 'ocl'), (48, 'p')], 'what I mean 我的意思', 'what 引导宾语从句，同时在从句里作 mean 的宾语')
c(p, 50, 'subj', '/aɪ/', '我', '主语', [(51, 'p')])
c(p, 51, 'v', '/miːn/', '意思是；指', '谓语', [(50, 's'), (49, 'o')], 'what I mean 我的意思')
c(p, 52, 'sub', '/əz/', '（as soon as 一……就……）', '连词', [(54, 'cj', 'as soon as', 'cj'), (56, 'avcl', ASY, 'avcl')], ASSOON, 'as soon as 引导时间状语从句：一到这里，马上就会明白')
c(p, 53, 'adv', '/suːn/', '（as soon as 一……就……）', '连词', [(54, 'cj', 'as soon as', 'cj'), (56, 'avcl', ASY, 'avcl')], ASSOON)
c(p, 54, 'sub', '/əz/', '（as soon as 一……就……）', '连词', [(54, 'cj', 'as soon as', 'cj'), (56, 'avcl', ASY, 'avcl')], ASSOON)
c(p, 55, 'subj', '/juː/', '你（Diana）', '主语', [(56, 'p')])
c(p, 56, 'v', '/ɡet/', '到达', '谓语', [(55, 's'), (57, 'pa')], 'get here 到这里', 'as soon as 引导的从句用一般现在时（get）表示将来')
c(p, 57, 'adv', '/hɪə/', '这里（巴黎）', '地点状语', [(56, 'p')], 'get here 到这里')
for i in (58, 59): c(p, i, 'fr', '/ˌəʊ rəˈvwɑː/', '再见（法语）', '问候语', [], wb='法语的“再见”；她用法语收尾，正好是这一段说的 use French', grp=[58, 59], head='Au revoir')
# 检查：每个词都有卡，显示文字和原文对得上
cl = lambda s: re.sub(r'^[.,;:!?”“"()]+|[.,;:!?”“"()]+$', '', s)          # 和引擎 wcStrip 的 clean 一样：只去掉两头的标点
for pk in W:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
        for r in d['lk']:
            assert 0 <= r[0] < len(ws), (pk, i, r)
            if len(r) > 2:
                txt = r[2].split(); j = r[0]; ok = any(' '.join(cl(w) for w in ws[a:a + len(txt)]) == r[2] for a in range(max(0, j - 5, j - len(txt) + 1), j + 1) if a + len(txt) - 1 <= j + 5)
                assert ok, (pk, i, r)
json.dump(WC, open(os.path.join(D, 'wordcards.json'), 'w'), ensure_ascii=False, indent=1)
# ── 旧格式词卡（按 note key）：note 由 paras_def.py 从刚写好的 wordcards.json 生成，重新读一遍
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'part.': 'part', 'interj.': 'interj'}
CARDS = {pk: {k: {'pos': PM[v[2]], 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
exec(open(os.path.join(D, 'mk_ent.py')).read())
