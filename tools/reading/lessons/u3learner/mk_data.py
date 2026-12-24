"""u3learner 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u3learner/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 25 页）：宾语从句。课文里：Experts … will tell you that …、Studies show that …、Research also shows that …、studies show that …（that 引导）；choose … what and how you study（what、how 引导）。
书后词汇表（PDF 第 117–118 页 Vocabulary in Each Unit，课文在印刷 26–27 页）在 PDF 上核对过字体：
  黑体、要会用：growth、material、guidance（26 页），advantage（27 页），learner（21 页），speed（23 页）；
  不是黑体：mindset、in part、feedback、addition、in addition、resource、textbook（26 页），take advantage of、efficiently、valley（27 页）。
  黑体词在 wb 里注明“词汇表黑体词，要会用”。"""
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
      'part': ('part', 'Infinitive Marker · 不定式符号'), 'prt': ('part', 'Particle · 小品词'), 'interj': ('interj', 'Interjection · 感叹词'),
      'pp': ('verb', 'Verb (Past Participle) · 动词过去分词'), 'ive': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（I have 的缩写）'), 'weve': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（we have 的缩写）'),
      'hasaux': ('aux', 'Auxiliary Verb · 助动词 has（构成现在完成时）'), 'arent': ('aux', 'Auxiliary Verb · 助动词 be（are not 的缩写）'), 'iwill': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（I will 的缩写）'),
      'weare': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（we are 的缩写）'), 'hadto': ('aux', 'Modal Verb Phrase · 情态动词短语 had to（不得不；have to 的过去式）')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语', 'ta': 'time adverbial · 时间状语',
     'rea': 'reason adverbial · 原因状语', 'ma': 'manner adverbial · 方式状语', 'pua': 'purpose adverbial · 目的状语', 'oc': 'object complement · 宾语补足语', 'sc': 'subject complement · 主语补足语', 'lv': 'linking verb · 系动词',
     'aux': 'auxiliary verb · 助动词', 'mv': 'modal verb · 情态动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词',
     'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'fs': 'formal subject · 形式主语', 'rs': 'real subject · 真正的主语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语',
     'ocl': 'object clause · 宾语从句', 'avcl': 'adverbial clause · 状语从句', 'prt': 'particle · 小品词', 'ie': 'independent element · 独立成分', 'ap': 'appositive · 同位语',
     'ref': 'referent · 指代对象', 'voc': 'vocative · 呼语', 'exc': 'exclamation · 感叹语', 'ds': 'direct speech · 直接引语', 'pa': 'place adverbial · 地点状语', 'fo': 'formal object · 形式宾语', 'gr': 'greeting · 问候语', 'rcl': 'relative clause · 定语从句', 'qw': 'question word · 疑问词'}
ZH = {k: v.split(' · ')[1] for k, v in S.items()}
WC = {}
PL.update({'haveaux': ('aux', 'Auxiliary Verb · 助动词 have（构成现在完成时）'), 'used': ('aux', 'Modal Verb Phrase · 情态动词短语 used to（过去常常）'), 'to_used': ('aux', 'Part of used to · used to 的一部分'),
           'doesnt': ('aux', 'Auxiliary Verb · 助动词（does not 的缩写）'), 'rel': ('pron', 'Relative Pronoun · 关系代词'), 'recip': ('pron', 'Reciprocal Pronoun · 相互代词（each other 的一部分）'),
           'howcl': ('adv', 'Wh-word · 连接副词（引导宾语从句）'), 'cadj': ('adj', 'Adjective · 复合形容词（数词 + 名词）'), 'conjadv': ('adv', 'Adverb · 副词（表转折，连接上文）'),
           'nnum': ('noun', 'Noun (Plural) · 可数名词复数（hundreds of 成百上千的）'), 'pres3': ('verb', 'Verb (Present Tense, Third Person Singular) · 动词第三人称单数（一般现在时）'),
           'linkpres3': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'adjp': ('adj', 'Adjective · 形容词（作表语）'), 'beenpp': ('verb', 'Linking Verb (Past Participle) · 系动词过去分词')})
S.update({'pp': 'prepositional phrase · 介词短语', 'spk': 'speaker · 说话人'}); ZH = {k: v.split(' · ')[1] for k, v in S.items()}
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
def name(p, i0, i1, pos, ipa, mean, head, se, lk, ch=None, wb=None):
    for i in range(i0, i1 + 1): c(p, i, pos, ipa, mean, se, lk, ch, wb, grp=list(range(i0, i1 + 1)), head=head)
PL.update({'will': ('aux', 'Auxiliary Verb · 助动词 will（一般将来时）'), 'doaux': ('aux', 'Auxiliary Verb · 助动词 do（构成否定句）'), 'ord': ('num', 'Ordinal Numeral · 序数词'),
           'theadv': ('adv', 'Adverb · 副词（the + 比较级，……越……越）'), 'advcmp': ('adv', 'Adverb (Comparative) · 副词比较级'), 'advsup': ('adv', 'Adverb (Superlative) · 副词最高级'),
           'detcmp': ('det', 'Determiner (Comparative) · 限定词（much 的比较级）'), 'beenaux': ('aux', 'Auxiliary Verb · 助动词 been（现在完成时的被动语态）'),
           'there': ('adv', 'Introductory there · 引导词 there（there be 句型）'), 'bepres': ('verb', 'Verb (Present Tense) · be 动词（there be：有）'), 'nattr2': ('noun', 'Noun · 名词（作定语）')})
S.update({'ante': 'antecedent · 先行词', 'intro': 'introductory word · 引导词', 'qw': 'question word · 疑问词'}); ZH = {k: v.split(' · ')[1] for k, v in S.items()}
BOLD = '词汇表黑体词，要会用'
LRN = BOLD + '（learner 学习者 = learn + -er，印刷 21 页）'
ABIL = 'have the ability to do sth 有能力做某事'
EXP = 'experts on sth ……方面的专家'
SCI = 'the science of learning 学习科学（研究人怎样学习的学问）'
TELL = 'tell sb that … 告诉某人……'
TROUB = 'have trouble (in) doing sth 做某事有困难'
SHOW = 'Studies show that … 研究表明……'
KEY = 'the key to (doing) sth ……的关键'
GM = 'growth mindset 成长型思维（相信能力能通过努力和学习提高）'
MEAN = 'mean doing sth 意味着（做）某事'
INPART = 'in part 在某种程度上；部分地（书后词汇表，印刷 26 页）'
BELIEVE = 'believe in yourself 相信自己'
SEEAS = 'see A as B 把 A 看作 B'
TEACH = 'teach sb how to do sth 教某人怎样做某事'
RSHOW = 'Research shows that … 研究表明……'
IMPF = 'be important for … 对……重要'
THEMORE = 'the more …, the better … 越……，就越……'
BYDO = 'by doing sth 通过做某事'
ITIMP = 'It is important to do sth 做某事很重要（it 是形式主语）'
GUID = 'get guidance from sb 得到某人的指导'
SHOWSB = 'show sb sth 给某人展示某物'
WAY = 'the right way to do sth 做某事的正确方法'
FA = 'feedback and advice 反馈和建议'
INADD = 'in addition 另外；此外（书后词汇表，印刷 26 页）'
HANG = 'hang out with sb 和某人一起待着、常在一起'
SER = 'be serious about sth 对某事认真'
EACH = 'each other 互相；彼此'
LFEO = 'learn from each other 互相学习'
CHAL = 'challenge sb to do sth 激励（促使）某人做某事；be challenged to do sth 被激励去做某事'
PROV = 'be proven to do sth 被证明能做某事'
LM = 'learning materials 学习材料'
C21 = 'in the 21st century 在 21 世纪'
NOTJ = 'not just … 不仅仅是……'
SOMANY = 'so many … 那么多的……'
ONLINE = 'on the internet 在网上'
TA = 'take advantage of sth 利用某物（书后词汇表，印刷 27 页）'
DAILY = 'part of daily life 日常生活的一部分'
LEAVE = 'leave school 离开学校；毕业'
CONT = 'continue on your learning journey 在学习的路上继续往前走'
TRYTO = 'try to do sth 努力做某事'
SPEED = 'at your own speed 按你自己的速度'
LOSE = 'lose heart 灰心；丧失信心'
AHEAD = 'ahead of sb 在某人前面'
MV = 'mountains and valleys 山和山谷'
FINDJ = 'find joy in doing sth 在做某事中找到快乐'
LIVE = 'live a life 过一种生活'
STU = 'study 作名词“研究”时可数，复数 studies'

# ── 第 1 段
p = 'p1'
OC1 = 'that anyone can become a successful learner'
c(p, 0, 'indef', '/ˈevriwʌn/', '每个人', '主语', [(1, 'p')], wb='everyone 作主语，谓语动词用单数（has）')
c(p, 1, 'vpres3', '/hæz/', '有', '谓语', [(0, 's'), (3, 'o', 'the ability', 'o')], ABIL)
c(p, 2, 'the', '/ði/', '（特指）', '冠词', [(3, 'o')], wb='the 在元音开头的词前读 /ði/')
c(p, 3, 'n', '/əˈbɪləti/', '能力', '宾语', [(1, 'p'), (5, 'at', 'to learn', 'at')], ABIL)
c(p, 4, 'part', '/tə/', '（不定式符号）', '不定式', [(5, 'at', 'to learn', 'at')])
c(p, 5, 'vinf', '/lɜːn/', '学习', '定语', [(4, 'inf'), (3, 'o')], ABIL, 'to learn 放在 ability 后面作定语：学习的能力')
c(p, 6, 'np', '/ˈekspɜːts/', '专家', '主语', [(13, 'p', 'will tell', 'p'), (11, 'at', 'on the science of learning', 'at')], EXP)
c(p, 7, 'prep', '/ɒn/', '关于；在……方面', '介词', [(9, 'po', 'the science', 'po'), (6, 's')], EXP)
c(p, 8, 'the', '/ðə/', '（特指）', '冠词', [(9, 'po')])
c(p, 9, 'n', '/ˈsaɪəns/', '科学', '介词宾语', [(7, 'pr'), (11, 'at', 'of learning', 'at')], SCI)
c(p, 10, 'prep', '/əv/', '……的', '介词', [(11, 'po'), (9, 'po')], SCI)
c(p, 11, 'ger', '/ˈlɜːnɪŋ/', '学习', '介词宾语', [(10, 'pr')], SCI, 'learn 的动名词，放在介词 of 后面')
c(p, 12, 'will', '/wɪl/', '会；将', '助动词', [(13, 'p', 'will tell', 'p')])
c(p, 13, 'v', '/tel/', '告诉', '谓语', [(6, 's'), (12, 'aux'), (14, 'io'), (15, 'ocl', OC1, 'ocl')], TELL, 'tell 后面先是间接宾语 you，再是 that 引导的宾语从句（直接宾语）')
c(p, 14, 'obj', '/juː/', '你（泛指每个人）', '间接宾语', [(13, 'p')], wb='you 泛指读这篇文章的每个人')
c(p, 15, 'sub', '/ðət/', '（引导宾语从句，不译；后面是所告诉的内容）', '连词', [(13, 'p'), (15, 'ocl', OC1, 'ocl')], TELL, 'that 引导宾语从句，从句是专家告诉你的内容；这个 that 可以省略')
c(p, 16, 'indef', '/ˈeniwʌn/', '任何人', '主语', [(18, 'p', 'can become', 'p'), (15, 'cj')], wb='宾语从句的主语；在肯定句里 anyone 是“任何人都……”')
c(p, 17, 'modal', '/kən/', '能；能够', '情态动词', [(18, 'p', 'can become', 'p')])
c(p, 18, 'link', '/bɪˈkʌm/', '成为', '系动词', [(16, 's'), (17, 'mv'), (21, 'pv', 'a successful learner', 'pv')])
c(p, 19, 'a', '/ə/', '一个', '冠词', [(21, 'pv')])
c(p, 20, 'adj', '/səkˈsesfl/', '成功的', '定语', [(21, 'pv')], 'a successful learner 成功的学习者')
c(p, 21, 'n', '/ˈlɜːnə/', '学习者', '表语', [(18, 'lv'), (20, 'at')], 'a successful learner 成功的学习者', LRN)
c(p, 22, 'conjadv', '/haʊˈevə/', '然而；可是', '状语', [(27, 'p', 'do not realize', 'p')], wb='和前一句对比：人人都能学好，可是很多学生没有意识到')
c(p, 23, 'adj', '/ˈmeni/', '许多', '定语', [(24, 's')])
c(p, 24, 'np', '/ˈstjuːdnts/', '学生', '主语', [(27, 'p', 'do not realize', 'p'), (23, 'at')])
c(p, 25, 'doaux', '/duː/', '（构成否定）', '助动词', [(27, 'p', 'do not realize', 'p')])
c(p, 26, 'adv', '/nɒt/', '不', '状语', [(25, 'aux'), (27, 'p')])
c(p, 27, 'v', '/ˈrɪəlaɪz/', '意识到', '谓语', [(24, 's'), (25, 'aux'), (28, 'o')], wb='英式英语也拼作 realise')
c(p, 28, 'dempr', '/ðɪs/', '这一点（指上一句：任何人都能成为成功的学习者）', '宾语', [(27, 'p'), (21, 'ref', 'anyone can become a successful learner', 'ref')])
c(p, 29, 'conj', '/ənd/', '而且', '连词', [(27, 'p'), (31, 'p')])
c(p, 30, 'subj', '/ðeɪ/', '他们（指这些学生）', '主语', [(31, 'p'), (24, 'ref')])
c(p, 31, 'vpres', '/hæv/', '有', '谓语', [(30, 's'), (32, 'o')], TROUB)
c(p, 32, 'nu', '/ˈtrʌbl/', '困难；麻烦', '宾语', [(31, 'p'), (33, 'ad')], TROUB)
c(p, 33, 'ger', '/ˈlɜːnɪŋ/', '学习', '状语', [(32, 'o')], TROUB, 'have trouble (in) doing：介词 in 常省略，所以 learning 用 -ing 形式')

# ── 第 2 段
p = 'p2'
c(p, 0, 'np', '/ˈstʌdiz/', '研究', '主语', [(1, 'p'), (2, 'cj')], SHOW, STU)
c(p, 1, 'vpres', '/ʃəʊ/', '表明', '谓语', [(0, 's'), (2, 'cj')], SHOW, 'show 后面是 that 引导的宾语从句，一直到 mindset')
c(p, 2, 'sub', '/ðət/', '（引导宾语从句，不译；后面是研究表明的内容）', '连词', [(1, 'p'), (5, 's', 'the first key', 's'), (11, 'lv')], SHOW, 'that 引导宾语从句，从句是研究表明的内容：the first key … is to have a growth mindset')
c(p, 3, 'the', '/ðə/', '（特指）', '冠词', [(5, 's')])
c(p, 4, 'ord', '/fɜːst/', '第一', '定语', [(5, 's')], KEY, '文章组织：the first key 是第一条建议，后面几段用 also、In addition、also、Finally 接下去')
c(p, 5, 'n', '/kiː/', '关键', '主语', [(4, 'at'), (6, 'at', 'to becoming a successful learner', 'at'), (11, 'lv')], KEY, 'key to 里的 to 是介词，后面接动名词 becoming')
c(p, 6, 'prep', '/tə/', '（the key to …）……的', '介词', [(7, 'po'), (5, 's')], KEY, '这个 to 是介词，不是不定式符号，所以后面用 becoming')
c(p, 7, 'ger', '/bɪˈkʌmɪŋ/', '成为', '介词宾语', [(6, 'pr'), (10, 'pv', 'a successful learner', 'pv')], KEY)
c(p, 8, 'a', '/ə/', '一个', '冠词', [(10, 'pv')])
c(p, 9, 'adj', '/səkˈsesfl/', '成功的', '定语', [(10, 'pv')], 'a successful learner 成功的学习者')
c(p, 10, 'n', '/ˈlɜːnə/', '学习者', '表语', [(7, 'po'), (9, 'at')], wb=LRN)
c(p, 11, 'linkpres', '/ɪz/', '是', '系动词', [(5, 's', 'the first key', 's'), (13, 'pv', 'to have', 'pv')])
c(p, 12, 'part', '/tə/', '（不定式符号）', '不定式', [(13, 'pv', 'to have', 'pv')])
c(p, 13, 'vinf', '/hæv/', '有；具备', '表语', [(12, 'inf'), (11, 'lv'), (16, 'o', 'a growth mindset', 'o')], wb='to have … 不定式作表语，说“第一把钥匙”是什么')
c(p, 14, 'a', '/ə/', '一种', '冠词', [(16, 'o')])
c(p, 15, 'n', '/ɡrəʊθ/', '成长', '定语', [(16, 'o')], GM, BOLD + '（印刷 26 页）；growth 在这里修饰 mindset')
c(p, 16, 'n', '/ˈmaɪndset/', '思维模式；观念模式', '宾语', [(13, 'pv'), (15, 'at')], GM, '书后词汇表（印刷 26 页）；growth mindset 是心理学家卡罗尔·德韦克（Carol Dweck）提出的说法')
c(p, 17, 'dempr', '/ðɪs/', '这（指成长型思维）', '主语', [(18, 'p'), (16, 'ref', 'a growth mindset', 'ref')])
c(p, 18, 'vpres3', '/miːnz/', '意味着', '谓语', [(17, 's'), (21, 'o', 'believing in yourself', 'o')], MEAN)
c(p, 19, 'prep', '/ɪn/', '（in part 在某种程度上）', '介词', [(20, 'po'), (19, 'ad', 'in part', 'ad')], INPART)
c(p, 20, 'n', '/pɑːt/', '部分', '介词宾语', [(19, 'pr'), (19, 'ad', 'in part', 'ad')], INPART, 'in part 是插入语，前后用逗号隔开')
c(p, 21, 'ger', '/bɪˈliːvɪŋ/', '相信', '宾语', [(18, 'p'), (22, 'pr'), (23, 'po')], BELIEVE)
c(p, 22, 'prep', '/ɪn/', '（believe in 相信）', '介词', [(21, 'o'), (23, 'po')], BELIEVE, 'believe in sb 相信某人（相信他的能力）；believe sb 是相信某人说的话')
c(p, 23, 'refl', '/jɔːˈself/', '你自己', '介词宾语', [(22, 'pr'), (21, 'o')], BELIEVE, '反身代词；这里的 you 泛指每个学习的人')
c(p, 24, 'itp', '/ɪt/', '它（指成长型思维）', '主语', [(26, 'p'), (16, 'ref', 'a growth mindset', 'ref')])
c(p, 25, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(26, 'p')])
c(p, 26, 'vpres3', '/miːnz/', '意味着', '谓语', [(24, 's'), (27, 'o'), (29, 'o'), (32, 'o')], MEAN, '后面三个 -ing 短语并列，都是 means 的宾语')
c(p, 27, 'ger', '/ˈsetɪŋ/', '设定', '宾语', [(26, 'p'), (28, 'o')], 'set goals 设定目标')
c(p, 28, 'np', '/ɡəʊlz/', '目标', '宾语', [(27, 'o')], 'set goals 设定目标')
c(p, 29, 'ger', '/ˈteɪkɪŋ/', '采取', '宾语', [(26, 'p'), (30, 'o')], 'take action 采取行动')
c(p, 30, 'nu', '/ˈækʃn/', '行动', '宾语', [(29, 'o')], 'take action 采取行动')
c(p, 31, 'conj', '/ənd/', '和', '连词', [(29, 'o'), (32, 'o')])
c(p, 32, 'ger', '/ˈmiːtɪŋ/', '迎接；应对', '宾语', [(26, 'p'), (33, 'o')], 'meet challenges 迎接挑战')
c(p, 33, 'np', '/ˈtʃælɪndʒɪz/', '挑战', '宾语', [(32, 'o')], 'meet challenges 迎接挑战')
c(p, 34, 'np', '/ˈpiːpl/', '人们', '主语', [(39, 'p'), (38, 'at', 'with a growth mindset', 'at')], 'people with … 有……的人')
c(p, 35, 'prep', '/wɪð/', '有；具有', '介词', [(38, 'po', 'a growth mindset', 'po'), (34, 's')], 'people with … 有……的人')
c(p, 36, 'a', '/ə/', '一种', '冠词', [(38, 'po')])
c(p, 37, 'n', '/ɡrəʊθ/', '成长', '定语', [(38, 'po')], GM, BOLD + '（印刷 26 页）')
c(p, 38, 'n', '/ˈmaɪndset/', '思维模式；观念模式', '介词宾语', [(35, 'pr'), (37, 'at')], GM)
c(p, 39, 'vpres', '/siː/', '把……看作', '谓语', [(34, 's'), (40, 'o'), (42, 'oc', 'as chances', 'oc')], SEEAS)
c(p, 40, 'np', '/mɪˈsteɪks/', '错误', '宾语', [(39, 'p'), (42, 'oc', 'as chances', 'oc')], SEEAS)
c(p, 41, 'prep', '/əz/', '作为；当作', '介词', [(39, 'p'), (42, 'po')], SEEAS)
c(p, 42, 'np', '/ˈtʃɑːnsɪz/', '机会', '介词宾语', [(41, 'pr'), (44, 'at', 'for learning', 'at')], 'chances for learning 学习的机会')
c(p, 43, 'prep', '/fə/', '为了；……的', '介词', [(44, 'po'), (42, 'po')])
c(p, 44, 'ger', '/ˈlɜːnɪŋ/', '学习', '介词宾语', [(43, 'pr')])
c(p, 45, 'sub', '/əz/', '因为', '连词', [(47, 'p'), (39, 'p')], wb='as 在这里引导原因状语从句，意思是“因为”（和前面 see … as 里的 as 不一样）')
c(p, 46, 'subj', '/ðeɪ/', '它们（指错误）', '主语', [(47, 'p'), (40, 'ref')])
c(p, 47, 'vpres', '/tiːtʃ/', '教', '谓语', [(46, 's'), (48, 'io'), (51, 'do', 'how to improve', 'do')], TEACH)
c(p, 48, 'obj', '/əs/', '我们', '间接宾语', [(47, 'p')])
c(p, 49, 'whadv', '/haʊ/', '怎样', '状语', [(51, 'do', 'how to improve', 'do')], TEACH, '疑问词 + 不定式：how to do 怎样做')
c(p, 50, 'part', '/tə/', '（不定式符号）', '不定式', [(51, 'do', 'how to improve', 'do')])
c(p, 51, 'vinf', '/ɪmˈpruːv/', '改进；进步', '直接宾语', [(50, 'inf'), (49, 'qw'), (47, 'p')], TEACH)

# ── 第 3 段
p = 'p3'
c(p, 0, 'nu', '/rɪˈsɜːtʃ/', '研究', '主语', [(2, 'p'), (3, 'cj')], RSHOW, '不可数名词，所以谓语用 shows')
c(p, 1, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(2, 'p')], wb='文章组织：also 接着上一段，说下一条')
c(p, 2, 'pres3', '/ʃəʊz/', '表明', '谓语', [(0, 's'), (3, 'cj')], RSHOW, 'shows 后面是 that 引导的宾语从句，说明研究表明的内容：practice is important for learning')
c(p, 3, 'sub', '/ðət/', '（引导宾语从句，不译；后面是研究表明的内容）', '连词', [(2, 'p'), (3, 'ocl', 'that practice is important for learning', 'ocl')], RSHOW, 'that 引导宾语从句，从句是研究表明的内容：practice is important for learning')
c(p, 4, 'nu', '/ˈpræktɪs/', '练习', '主语', [(5, 'lv'), (6, 'pv')], wb='英式英语里 practice 是名词，practise 是动词')
c(p, 5, 'linkpres', '/ɪz/', '是', '系动词', [(4, 's'), (6, 'pv')])
c(p, 6, 'adj', '/ɪmˈpɔːtnt/', '重要的', '表语', [(5, 'lv'), (8, 'ad', 'for learning', 'ad')], IMPF)
c(p, 7, 'prep', '/fə/', '对……来说', '介词', [(8, 'po'), (6, 'pv')], IMPF)
c(p, 8, 'ger', '/ˈlɜːnɪŋ/', '学习', '介词宾语', [(7, 'pr')], IMPF)
c(p, 9, 'theadv', '/ðə/', '（the + 比较级：越……）', '状语', [(10, 'ad'), (13, 'ad')], THEMORE)
c(p, 10, 'advcmp', '/mɔː/', '更多', '状语', [(9, 'ad'), (12, 'p')], THEMORE, 'much 的比较级，修饰动词 practise：练得越多')
c(p, 11, 'subj', '/wiː/', '我们', '主语', [(12, 'p')])
c(p, 12, 'vpres', '/ˈpræktɪs/', '练习', '谓语', [(11, 's'), (10, 'ad')], THEMORE, '动词（英式拼写 practise，名词是 practice）')
c(p, 13, 'theadv', '/ðə/', '（the + 比较级：就越……）', '状语', [(14, 'ad'), (9, 'ad')], THEMORE)
c(p, 14, 'advcmp', '/ˈbetə/', '更好', '状语', [(13, 'ad'), (16, 'p')], THEMORE, 'well 的比较级（well → better → best）')
c(p, 15, 'subj', '/wiː/', '我们', '主语', [(16, 'p')])
c(p, 16, 'vpres', '/lɜːn/', '学', '谓语', [(15, 's'), (14, 'ad')], THEMORE)
c(p, 17, 'subj', '/wiː/', '我们', '主语', [(18, 'p')])
c(p, 18, 'vpres', '/lɜːn/', '学', '谓语', [(17, 's'), (19, 'ad'), (21, 'ma', 'by practising', 'ma')])
c(p, 19, 'advsup', '/best/', '最好', '状语', [(18, 'p')], wb='well 的最高级')
c(p, 20, 'prep', '/baɪ/', '通过（……方式）', '介词', [(21, 'po'), (18, 'p')], BYDO)
c(p, 21, 'ger', '/ˈpræktɪsɪŋ/', '练习', '介词宾语', [(20, 'pr'), (25, 'o', 'new and difficult things', 'o')], BYDO)
c(p, 22, 'adj', '/njuː/', '新的', '定语', [(25, 'o')])
c(p, 23, 'conj', '/ənd/', '和', '连词', [(22, 'at'), (24, 'at')])
c(p, 24, 'adj', '/ˈdɪfɪkəlt/', '困难的', '定语', [(25, 'o')])
c(p, 25, 'np', '/θɪŋz/', '事情；东西', '宾语', [(21, 'po'), (22, 'at'), (24, 'at')])
c(p, 26, 'adv', '/ˈsʌmtaɪmz/', '有时', '状语', [(28, 'lv')])
c(p, 27, 'itp', '/ɪt/', '（形式主语，真正的主语是后面的 to get guidance …）', '形式主语', [(28, 'lv'), (33, 'rs', 'to get guidance', 'rs')], ITIMP)
c(p, 28, 'linkpres', '/ɪz/', '是', '系动词', [(27, 'fs'), (30, 'pv')])
c(p, 29, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(28, 'lv')])
c(p, 30, 'adj', '/ɪmˈpɔːtnt/', '重要的', '表语', [(28, 'lv'), (27, 'fs')], ITIMP)
c(p, 31, 'part', '/tə/', '（不定式符号）', '不定式', [(33, 'rs', 'to get guidance', 'rs')])
c(p, 32, 'vinf', '/ɡet/', '得到', '真正的主语', [(31, 'inf'), (33, 'o'), (27, 'fs')], GUID)
c(p, 33, 'nu', '/ˈɡaɪdns/', '指导', '宾语', [(32, 'rs'), (39, 'at', 'from a teacher or a coach', 'at')], GUID, BOLD + '（印刷 26 页）')
c(p, 34, 'prep', '/frəm/', '来自；从', '介词', [(36, 'po'), (39, 'po')], GUID)
c(p, 35, 'a', '/ə/', '一位', '冠词', [(36, 'po')])
c(p, 36, 'n', '/ˈtiːtʃə/', '老师', '介词宾语', [(34, 'pr'), (37, 'cj')])
c(p, 37, 'conj', '/ɔː/', '或者', '连词', [(36, 'po'), (39, 'po')])
c(p, 38, 'a', '/ə/', '一位', '冠词', [(39, 'po')])
c(p, 39, 'n', '/kəʊtʃ/', '教练', '介词宾语', [(34, 'pr'), (37, 'cj')])
c(p, 40, 'subj', '/ðeɪ/', '他们（指老师或教练）', '主语', [(42, 'p', 'can show', 'p'), (39, 'ref', 'a teacher or a coach', 'ref')])
c(p, 41, 'modal', '/kən/', '能；能够', '情态动词', [(42, 'p', 'can show', 'p')])
c(p, 42, 'v', '/ʃəʊ/', '给……看；教', '谓语', [(40, 's'), (41, 'mv'), (43, 'io'), (46, 'do', 'the right way', 'do')], SHOWSB)
c(p, 43, 'obj', '/əs/', '我们', '间接宾语', [(42, 'p')])
c(p, 44, 'the', '/ðə/', '（特指）', '冠词', [(46, 'do')])
c(p, 45, 'adj', '/raɪt/', '正确的', '定语', [(46, 'do')], WAY)
c(p, 46, 'n', '/weɪ/', '方法', '直接宾语', [(42, 'p'), (45, 'at'), (48, 'at', 'to practise', 'at')], WAY)
c(p, 47, 'part', '/tə/', '（不定式符号）', '不定式', [(48, 'at', 'to practise', 'at')])
c(p, 48, 'vinf', '/ˈpræktɪs/', '练习', '定语', [(47, 'inf'), (46, 'do')], WAY, 'to practise 不定式作定语，修饰 way')
c(p, 49, 'conj', '/ənd/', '和', '连词', [(42, 'p'), (50, 'p')])
c(p, 50, 'v', '/ɡɪv/', '给', '谓语', [(40, 's'), (41, 'mv'), (51, 'io'), (55, 'do', 'important feedback and advice', 'do')], FA, 'can 同时管 show 和 give：can show … and (can) give …')
c(p, 51, 'obj', '/əs/', '我们', '间接宾语', [(50, 'p')])
c(p, 52, 'adj', '/ɪmˈpɔːtnt/', '重要的', '定语', [(53, 'do'), (55, 'do')])
c(p, 53, 'nu', '/ˈfiːdbæk/', '反馈的意见', '直接宾语', [(50, 'p'), (52, 'at')], FA, '书后词汇表（印刷 26 页）')
c(p, 54, 'conj', '/ənd/', '和', '连词', [(53, 'do'), (55, 'do')])
c(p, 55, 'nu', '/ədˈvaɪs/', '建议', '直接宾语', [(50, 'p')], FA, '不可数名词（一条建议 a piece of advice）；动词是 advise')

# ── 第 4 段
p = 'p4'
c(p, 0, 'prep', '/ɪn/', '（in addition 此外）', '介词', [(0, 'ad', 'In addition', 'ad')], INADD)
c(p, 1, 'n', '/əˈdɪʃn/', '添加；补充', '介词宾语', [(0, 'pr'), (0, 'ad', 'In addition', 'ad')], INADD, '文章组织：In addition 接着前面两段，再说一条')
c(p, 2, 'np', '/ˈstʌdiz/', '研究', '主语', [(3, 'p'), (4, 'cj')], SHOW, STU)
c(p, 3, 'vpres', '/ʃəʊ/', '表明', '谓语', [(2, 's'), (4, 'cj')], SHOW, 'show 后面是 that 引导的宾语从句，说明研究表明的内容，一直到 study')
c(p, 4, 'sub', '/ðət/', '（引导宾语从句，不译；后面是研究表明的内容）', '连词', [(3, 'p'), (6, 'p')], SHOW, 'that 引导宾语从句，从句是研究表明的内容：students learn more when …，一直到 study')
c(p, 5, 'np', '/ˈstjuːdnts/', '学生', '主语', [(6, 'p')])
c(p, 6, 'vpres', '/lɜːn/', '学', '谓语', [(5, 's'), (7, 'ad'), (8, 'cj')])
c(p, 7, 'advcmp', '/mɔː/', '更多', '状语', [(6, 'p')], wb='much 的比较级，修饰 learn：学得更多')
c(p, 8, 'sub', '/wen/', '当……的时候', '连词', [(10, 'p', 'hang out', 'p'), (6, 'p')], wb='when 引导时间状语从句（在宾语从句里面）')
c(p, 9, 'subj', '/ðeɪ/', '他们（指学生）', '主语', [(10, 'p', 'hang out', 'p'), (5, 'ref')])
c(p, 10, 'v', '/hæŋ/', '（hang out with 和……待在一起）', '谓语', [(9, 's'), (11, 'prt'), (14, 'po', 'other students', 'po')], HANG)
c(p, 11, 'prt', '/aʊt/', '（hang out）', '小品词', [(10, 'p', 'hang out', 'p')], HANG)
c(p, 12, 'prep', '/wɪð/', '和', '介词', [(14, 'po', 'other students', 'po'), (10, 'p')], HANG)
c(p, 13, 'adj', '/ˈʌðə/', '别的', '定语', [(14, 'po')])
c(p, 14, 'np', '/ˈstjuːdnts/', '学生', '介词宾语', [(12, 'pr'), (13, 'at'), (19, 'at', 'who are serious about study', 'rcl')])
c(p, 15, 'rel', '/huː/', '（关系代词，指前面的 students）', '主语', [(14, 'ante'), (16, 'lv')], wb='who 引导定语从句，修饰前面的 students，在从句里作主语')
c(p, 16, 'linkpres', '/ə/', '是', '系动词', [(15, 's'), (17, 'pv')])
c(p, 17, 'adj', '/ˈsɪəriəs/', '认真的', '表语', [(16, 'lv'), (19, 'ad', 'about study', 'ad')], SER)
c(p, 18, 'prep', '/əˈbaʊt/', '对于；关于', '介词', [(19, 'po'), (17, 'pv')], SER)
c(p, 19, 'nu', '/ˈstʌdi/', '学习', '介词宾语', [(18, 'pr')], SER, 'study 在这里是名词')
c(p, 20, 'adv', '/fɜːst/', '第一；首先', '状语', [(27, 'p', 'can easily learn', 'p')], wb='文章组织：First、Second 把这一段里的两个理由分开说')
c(p, 21, 'prep', '/baɪ/', '通过', '介词', [(22, 'po'), (27, 'p')], BYDO)
c(p, 22, 'ger', '/ˈbiːɪŋ/', '（be 的动名词：处在）', '介词宾语', [(21, 'pr'), (23, 'pv')], 'by being together 通过待在一起')
c(p, 23, 'adv', '/təˈɡeðə/', '在一起', '表语', [(22, 'po')], 'be together 在一起')
c(p, 24, 'np', '/ˈstjuːdnts/', '学生', '主语', [(27, 'p', 'can easily learn', 'p')])
c(p, 25, 'modal', '/kən/', '能；能够', '情态动词', [(27, 'p', 'can easily learn', 'p')])
c(p, 26, 'adv', '/ˈiːzəli/', '容易地', '状语', [(27, 'p')])
c(p, 27, 'v', '/lɜːn/', '学', '谓语', [(24, 's'), (25, 'mv'), (30, 'ad', 'from each other', 'ad')], LFEO)
c(p, 28, 'prep', '/frəm/', '从；向', '介词', [(30, 'po', 'each other', 'po'), (27, 'p')], LFEO)
c(p, 29, 'recip', '/iːtʃ/', '（each other 互相）', '介词宾语', [(30, 'po', 'each other', 'po'), (28, 'pr')], EACH)
c(p, 30, 'recip', '/ˈʌðə/', '（each other 彼此）', '介词宾语', [(29, 'po', 'each other', 'po'), (28, 'pr')], EACH)
c(p, 31, 'adv', '/ˈsekənd/', '第二；其次', '状语', [(34, 'p', 'are challenged', 'p')], wb='文章组织：接着 First 说第二个理由')
c(p, 32, 'np', '/ˈstjuːdnts/', '学生', '主语', [(34, 'p', 'are challenged', 'p')])
c(p, 33, 'auxbe', '/ə/', '（构成被动语态）', '助动词', [(34, 'p', 'are challenged', 'p')], wb='are + 过去分词：一般现在时的被动语态')
c(p, 34, 'pp', '/ˈtʃælɪndʒd/', '被激励；被促使', '谓语', [(32, 's'), (33, 'aux'), (36, 'sc', 'to do better', 'sc'), (40, 'po', 'each other', 'po')], CHAL, 'challenge 在这里是动词“激励、促使”；被动句里 to do better 是主语补足语（主动句 challenge sb to do sth 里它是 sb 的宾语补足语）')
c(p, 35, 'part', '/tə/', '（不定式符号）', '不定式', [(36, 'sc', 'to do better', 'sc')])
c(p, 36, 'vinf', '/duː/', '做', '主语补足语', [(35, 'inf'), (37, 'ad'), (34, 'p')], 'do better 做得更好', '被动句里 to do better 是主语补足语（主动句 challenge sb to do sth 里它是 sb 的宾语补足语），补充说明主语 students')
c(p, 37, 'advcmp', '/ˈbetə/', '更好', '状语', [(36, 'sc')], 'do better 做得更好', 'well 的比较级')
c(p, 38, 'prep', '/baɪ/', '被；由', '介词', [(40, 'po', 'each other', 'po'), (34, 'p')], wb='被动语态里 by 引出动作的执行者：被彼此激励')
c(p, 39, 'recip', '/iːtʃ/', '（each other 互相）', '介词宾语', [(40, 'po', 'each other', 'po'), (38, 'pr')], EACH)
c(p, 40, 'recip', '/ˈʌðə/', '（each other 彼此）', '介词宾语', [(39, 'po', 'each other', 'po'), (38, 'pr')], EACH)
c(p, 41, 'dempr', '/ðɪs/', '这（指同学之间互相学习、互相激励）', '主语', [(44, 'p', 'has been proven', 'p')])
c(p, 42, 'hasaux', '/həz/', '（构成现在完成时）', '助动词', [(44, 'p', 'has been proven', 'p')])
c(p, 43, 'beenaux', '/biːn/', '（构成被动语态）', '助动词', [(44, 'p', 'has been proven', 'p')], wb='has been + 过去分词：现在完成时的被动语态')
c(p, 44, 'pp', '/ˈpruːvn/', '被证明', '谓语', [(41, 's'), (42, 'aux'), (43, 'aux'), (46, 'sc', 'to encourage', 'sc')], PROV, 'prove 的过去分词有 proved 和 proven 两种；被动句里 to encourage 是主语补足语（主动句 prove sth to do 里它是宾语补足语），补充说明主语 This')
c(p, 45, 'part', '/tə/', '（不定式符号）', '不定式', [(46, 'sc', 'to encourage', 'sc')])
c(p, 46, 'vinf', '/ɪnˈkʌrɪdʒ/', '促进；鼓励', '主语补足语', [(45, 'inf'), (48, 'o', 'learner growth', 'o'), (44, 'p')], PROV)
c(p, 47, 'n', '/ˈlɜːnə/', '学习者', '定语', [(48, 'o')], 'learner growth 学习者的成长', LRN)
c(p, 48, 'nu', '/ɡrəʊθ/', '成长', '宾语', [(46, 'sc'), (47, 'at')], 'learner growth 学习者的成长', BOLD + '（印刷 26 页）')

# ── 第 5 段
p = 'p5'
c(p, 0, 'adj', '/səkˈsesfl/', '成功的', '定语', [(1, 's')])
c(p, 1, 'np', '/ˈlɜːnəz/', '学习者', '主语', [(3, 'p'), (0, 'at')], wb=LRN)
c(p, 2, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(3, 'p')], wb='文章组织：also 接着前面，说又一条')
c(p, 3, 'vpres', '/juːz/', '使用', '谓语', [(1, 's'), (7, 'o', 'the best learning materials', 'o')])
c(p, 4, 'the', '/ðə/', '（特指）', '冠词', [(7, 'o')])
c(p, 5, 'adjsup', '/best/', '最好的', '定语', [(7, 'o')], wb='good 的最高级')
c(p, 6, 'nattr', '/ˈlɜːnɪŋ/', '学习（用的）', '定语', [(7, 'o')], LM)
c(p, 7, 'np', '/məˈtɪəriəlz/', '材料', '宾语', [(3, 'p'), (6, 'at'), (10, 'at', 'they can find', 'rcl')], LM, BOLD + '（material，印刷 26 页）；后面 they can find 是省略了关系代词 that 的定语从句')
c(p, 8, 'subj', '/ðeɪ/', '他们（指成功的学习者）', '主语', [(10, 'p', 'can find', 'p'), (1, 'ref')])
c(p, 9, 'modal', '/kən/', '能；能够', '情态动词', [(10, 'p', 'can find', 'p')])
c(p, 10, 'v', '/faɪnd/', '找到', '谓语', [(8, 's'), (9, 'mv'), (7, 'ante')], wb='定语从句里 find 的宾语就是前面的 materials')
c(p, 11, 'prep', '/ɪn/', '在', '介词', [(14, 'po', 'the 21st century', 'po')], C21)
c(p, 12, 'the', '/ðə/', '（特指）', '冠词', [(14, 'po')])
c(p, 13, 'ord', '/ˌtwenti ˈfɜːst/', '第二十一', '定语', [(14, 'po')], C21, '读作 twenty-first')
c(p, 14, 'n', '/ˈsentʃəri/', '世纪', '介词宾语', [(11, 'pr'), (13, 'at')], C21)
c(p, 15, 'dempr', '/ðɪs/', '这（指使用最好的学习材料）', '主语', [(16, 'p')])
c(p, 16, 'vpres3', '/miːnz/', '意味着', '谓语', [(15, 's'), (17, 'o')], MEAN)
c(p, 17, 'ger', '/ˈjuːzɪŋ/', '使用', '宾语', [(16, 'p'), (19, 'o', 'new technology', 'o'), (21, 'o')], MEAN)
c(p, 18, 'adj', '/njuː/', '新的', '定语', [(19, 'o')], 'new technology 新技术')
c(p, 19, 'nu', '/tekˈnɒlədʒi/', '技术', '宾语', [(17, 'o'), (18, 'at')], 'new technology 新技术')
c(p, 20, 'conj', '/ənd/', '和', '连词', [(19, 'o'), (21, 'o')])
c(p, 21, 'np', '/rɪˈsɔːsɪz/', '资源；资料', '宾语', [(17, 'o')], wb='书后词汇表（resource，印刷 26 页）')
c(p, 22, 'adv', '/nɒt/', '不', '状语', [(24, 'o')], NOTJ)
c(p, 23, 'adv', '/dʒʌst/', '仅仅；只', '状语', [(24, 'o')], NOTJ)
c(p, 24, 'np', '/ˈtekstbʊks/', '教科书；课本', '宾语', [(17, 'o'), (22, 'ad'), (23, 'ad')], NOTJ, '书后词汇表（印刷 26 页）；text + book')
c(p, 25, 'sub', '/sɪns/', '既然；因为', '连词', [(29, 'avcl', 'Since there are so many learning materials on the internet', '原因状语从句')], wb='since 在这里引导原因状语从句（不是“自从”）')
c(p, 26, 'there', '/ðeə/', '（there be 句型的引导词）', '引导词', [(27, 'p'), (31, 's', 'so many learning materials', 's')], 'there be 有（某物存在）')
c(p, 27, 'bepres', '/ɑː/', '有；存在', '谓语', [(26, 'intro'), (31, 's', 'so many learning materials', 's')], 'there be 有（某物存在）', '主语 materials 是复数，所以用 are')
c(p, 28, 'adv', '/səʊ/', '那么；如此', '状语', [(29, 'at')], SOMANY)
c(p, 29, 'adj', '/ˈmeni/', '许多', '定语', [(31, 's')], SOMANY)
c(p, 30, 'nattr', '/ˈlɜːnɪŋ/', '学习（用的）', '定语', [(31, 's')], LM)
c(p, 31, 'np', '/məˈtɪəriəlz/', '材料', '主语', [(26, 'intro'), (27, 'p'), (34, 'at', 'on the internet', 'at')], LM, BOLD + '（material，印刷 26 页）')
c(p, 32, 'prep', '/ɒn/', '在（网上）', '介词', [(34, 'po', 'the internet', 'po')], ONLINE)
c(p, 33, 'the', '/ði/', '（特指）', '冠词', [(34, 'po')])
c(p, 34, 'n', '/ˈɪntənet/', '互联网', '介词宾语', [(32, 'pr')], ONLINE)
c(p, 35, 'itp', '/ɪt/', '（形式主语，真正的主语是后面的 to think … and choose …）', '形式主语', [(36, 'lv'), (39, 'rs', 'to think carefully', 'rs')], ITIMP)
c(p, 36, 'linkpres', '/ɪz/', '是', '系动词', [(35, 'fs'), (37, 'pv')])
c(p, 37, 'adj', '/ɪmˈpɔːtnt/', '重要的', '表语', [(36, 'lv'), (35, 'fs')], ITIMP)
c(p, 38, 'part', '/tə/', '（不定式符号）', '不定式', [(39, 'rs', 'to think carefully', 'rs')])
c(p, 39, 'vinf', '/θɪŋk/', '思考', '真正的主语', [(38, 'inf'), (40, 'ma'), (42, 'rs'), (35, 'fs')], ITIMP)
c(p, 40, 'adv', '/ˈkeəfəli/', '认真地；仔细地', '方式状语', [(39, 'rs')], 'think carefully 认真思考')
c(p, 41, 'conj', '/ənd/', '和', '连词', [(39, 'rs'), (42, 'rs')], wb='and 连接两个不定式 to think … and (to) choose …，第二个省略了 to')
c(p, 42, 'vinf', '/tʃuːz/', '选择', '真正的主语', [(39, 'rs'), (43, 'ma'), (48, 'ocl', 'what and how you study', 'ocl')], 'choose wisely 明智地选择')
c(p, 43, 'adv', '/ˈwaɪzli/', '明智地', '方式状语', [(42, 'rs')], 'choose wisely 明智地选择')
c(p, 44, 'whpron', '/wɒt/', '什么', '宾语', [(48, 'ocl', 'what and how you study', 'ocl'), (48, 'p')], wb='what 引导宾语从句（choose 的宾语，也就是要选的内容），在从句里作 study 的宾语：学什么')
c(p, 45, 'conj', '/ənd/', '和', '连词', [(44, 'qw'), (46, 'qw')])
c(p, 46, 'howcl', '/haʊ/', '怎样', '方式状语', [(48, 'ocl', 'what and how you study', 'ocl'), (48, 'p')], wb='how 也引导这个宾语从句，在从句里作方式状语：怎么学')
c(p, 47, 'subj', '/juː/', '你（泛指学习的人）', '主语', [(48, 'p')])
c(p, 48, 'vpres', '/ˈstʌdi/', '学习', '谓语', [(47, 's'), (44, 'qw'), (46, 'qw')], wb='宾语从句用陈述语序：what / how + 主语 + 谓语')
c(p, 49, 'vimp', '/teɪk/', '（take advantage of 利用）', '谓语', [(50, 'o'), (54, 'po', 'the best tools', 'po')], TA, '祈使句：省略了主语 you')
c(p, 50, 'n', '/ədˈvɑːntɪdʒ/', '优势；优点', '宾语', [(49, 'p')], TA, BOLD + '（印刷 27 页）')
c(p, 51, 'prep', '/əv/', '（take advantage of）', '介词', [(54, 'po', 'the best tools', 'po'), (56, 'po')], TA)
c(p, 52, 'the', '/ðə/', '（特指）', '冠词', [(54, 'po')])
c(p, 53, 'adjsup', '/best/', '最好的', '定语', [(54, 'po'), (56, 'po')], wb='good 的最高级')
c(p, 54, 'np', '/tuːlz/', '工具', '介词宾语', [(51, 'pr'), (53, 'at')], 'tools and resources 工具和资源')
c(p, 55, 'conj', '/ənd/', '和', '连词', [(54, 'po'), (56, 'po')])
c(p, 56, 'np', '/rɪˈsɔːsɪz/', '资源；资料', '介词宾语', [(51, 'pr')], 'tools and resources 工具和资源', '书后词汇表（resource，印刷 26 页）')
c(p, 57, 'part', '/tə/', '（不定式符号）', '不定式', [(58, 'pua', 'to learn', 'pua')])
c(p, 58, 'vinf', '/lɜːn/', '学习', '目的状语', [(57, 'inf'), (59, 'ma'), (61, 'ma'), (49, 'p')], wb='to learn … 不定式作目的状语：利用这些工具，为的是学得聪明、高效')
c(p, 59, 'adv', '/ˈwaɪzli/', '明智地', '方式状语', [(58, 'pua')])
c(p, 60, 'conj', '/ənd/', '和', '连词', [(59, 'ma'), (61, 'ma')])
c(p, 61, 'adv', '/ɪˈfɪʃntli/', '效率高地', '方式状语', [(58, 'pua')], wb='书后词汇表（印刷 27 页）')

# ── 第 6 段
p = 'p6'
c(p, 0, 'adv', '/ˈfaɪnəli/', '最后', '状语', [(3, 'p')], wb='文章组织：Finally 引出最后一条建议')
c(p, 1, 'adj', '/səkˈsesfl/', '成功的', '定语', [(2, 's')])
c(p, 2, 'np', '/ˈlɜːnəz/', '学习者', '主语', [(3, 'p'), (1, 'at')], wb=LRN)
c(p, 3, 'vpres', '/siː/', '把……看作', '谓语', [(2, 's'), (4, 'o'), (6, 'oc', 'as part of daily life', 'oc')], SEEAS)
c(p, 4, 'ger', '/ˈlɜːnɪŋ/', '学习', '宾语', [(3, 'p')], SEEAS)
c(p, 5, 'prep', '/əz/', '作为；当作', '介词', [(3, 'p'), (6, 'po')], SEEAS)
c(p, 6, 'n', '/pɑːt/', '部分', '介词宾语', [(5, 'pr'), (9, 'at', 'of daily life', 'at')], DAILY)
c(p, 7, 'prep', '/əv/', '……的', '介词', [(9, 'po'), (6, 'po')], DAILY)
c(p, 8, 'adj', '/ˈdeɪli/', '日常的', '定语', [(9, 'po')], DAILY)
c(p, 9, 'nu', '/laɪf/', '生活', '介词宾语', [(7, 'pr'), (8, 'at')], DAILY)
c(p, 10, 'itp', '/ɪt/', '它（指学习）', '主语', [(11, 'lv'), (4, 'ref')])
c(p, 11, 'linkpres', '/ɪz/', '是', '系动词', [(10, 's'), (12, 'pv')])
c(p, 12, 'indef', '/ˈsʌmθɪŋ/', '某件事', '表语', [(11, 'lv'), (15, 'at', 'they will do', 'rcl')], wb='后面 they will do … 是省略了关系代词 that 的定语从句，修饰 something')
c(p, 13, 'subj', '/ðeɪ/', '他们（指成功的学习者）', '主语', [(15, 'p', 'will do', 'p'), (2, 'ref')])
c(p, 14, 'will', '/wɪl/', '会；将', '助动词', [(15, 'p', 'will do', 'p')])
c(p, 15, 'v', '/duː/', '做', '谓语', [(13, 's'), (14, 'aux'), (12, 'ante')])
c(p, 16, 'adv', '/ˈiːvn/', '甚至', '状语', [(17, 'cj')], wb='even 加强语气：连……的时候也……')
c(p, 17, 'sub', '/ˈɑːftə/', '在……之后', '连词', [(19, 'p'), (15, 'p')], wb='after 引导时间状语从句')
c(p, 18, 'subj', '/ðeɪ/', '他们', '主语', [(19, 'p')])
c(p, 19, 'vpres', '/liːv/', '离开', '谓语', [(18, 's'), (20, 'o')], LEAVE)
c(p, 20, 'nu', '/skuːl/', '学校', '宾语', [(19, 'p')], LEAVE)
c(p, 21, 'conj', '/ənd/', '而且', '连词', [(17, 'cj'), (23, 'cj')])
c(p, 22, 'adv', '/ˈiːvn/', '甚至', '状语', [(23, 'cj')])
c(p, 23, 'sub', '/wen/', '当……的时候', '连词', [(25, 'lv'), (15, 'p')], wb='when 引导时间状语从句')
c(p, 24, 'subj', '/ðeɪ/', '他们', '主语', [(25, 'lv')])
c(p, 25, 'linkpres', '/ɑː/', '是', '系动词', [(24, 's'), (26, 'pv')])
c(p, 26, 'adj', '/əʊld/', '年老的', '表语', [(25, 'lv')])
c(p, 27, 'sub', '/æz/', '当……的时候；随着', '连词', [(29, 'p'), (36, 'p', 'should try', 'p')], wb='as 在这里引导时间状语从句')
c(p, 28, 'subj', '/juː/', '你（泛指学习的人）', '主语', [(29, 'p')])
c(p, 29, 'vpres', '/kənˈtɪnjuː/', '继续', '谓语', [(28, 's'), (33, 'ad', 'on your learning journey', 'ad')], CONT)
c(p, 30, 'prep', '/ɒn/', '（继续）往前', '介词', [(33, 'po'), (29, 'p')], CONT)
c(p, 31, 'poss', '/jɔː/', '你的', '限定词', [(33, 'po')])
c(p, 32, 'nattr', '/ˈlɜːnɪŋ/', '学习（的）', '定语', [(33, 'po')], 'learning journey 学习之旅')
c(p, 33, 'n', '/ˈdʒɜːni/', '旅程', '介词宾语', [(30, 'pr'), (32, 'at')], 'learning journey 学习之旅', '课文把学习比作一段旅程')
c(p, 34, 'subj', '/juː/', '你', '主语', [(36, 'p', 'should try', 'p')])
c(p, 35, 'modal', '/ʃʊd/', '应该', '情态动词', [(36, 'p', 'should try', 'p')])
c(p, 36, 'v', '/traɪ/', '努力；尽量', '谓语', [(34, 's'), (35, 'mv'), (38, 'o', 'to walk', 'o'), (44, 'o')], TRYTO, 'to walk … and (to) enjoy … 两个不定式都是 try 的宾语')
c(p, 37, 'part', '/tə/', '（不定式符号）', '不定式', [(38, 'o', 'to walk', 'o')])
c(p, 38, 'vinf', '/wɔːk/', '走', '宾语', [(37, 'inf'), (42, 'ad', 'at your own speed', 'ad'), (36, 'p')], TRYTO)
c(p, 39, 'prep', '/ət/', '以（某种速度）', '介词', [(42, 'po', 'your own speed', 'po'), (38, 'o')], SPEED)
c(p, 40, 'poss', '/jɔː/', '你的', '限定词', [(42, 'po')])
c(p, 41, 'adj', '/əʊn/', '自己的', '定语', [(42, 'po')], SPEED, 'one’s own … 某人自己的……')
c(p, 42, 'n', '/spiːd/', '速度', '介词宾语', [(39, 'pr'), (41, 'at')], SPEED, BOLD + '（印刷 23 页）')
c(p, 43, 'conj', '/ənd/', '和', '连词', [(38, 'o'), (44, 'o')])
c(p, 44, 'vinf', '/ɪnˈdʒɔɪ/', '享受；喜爱', '宾语', [(36, 'p'), (46, 'o', 'the trip', 'o')], 'enjoy the trip 享受旅途', '前面省略了 to（and enjoy = and to enjoy）')
c(p, 45, 'the', '/ðə/', '（特指）', '冠词', [(46, 'o')])
c(p, 46, 'n', '/trɪp/', '旅途；旅行', '宾语', [(44, 'o')], 'enjoy the trip 享受旅途')
c(p, 47, 'adv', '/ˈnevə/', '永远不', '状语', [(48, 'p')], LOSE, '祈使句的否定：Never + 动词原形')
c(p, 48, 'vimp', '/luːz/', '失去', '谓语', [(47, 'ad'), (49, 'o')], LOSE, '祈使句：省略了主语 you')
c(p, 49, 'nu', '/hɑːt/', '信心；勇气', '宾语', [(48, 'p')], LOSE)
c(p, 50, 'the', '/ðə/', '（特指）', '冠词', [(51, 's')])
c(p, 51, 'n', '/rəʊd/', '路', '主语', [(57, 'p', 'may be long', 'p'), (54, 'at', 'ahead of you', 'at')], wb='这条路指学习之路（课文把学习比作旅程）')
c(p, 52, 'adv', '/əˈhed/', '在前面', '定语', [(51, 's'), (54, 'po', 'of you', 'pp')], AHEAD, 'ahead of you 放在 road 后面作定语：你前面的路')
c(p, 53, 'prep', '/əv/', '（ahead of 在……前面）', '介词', [(54, 'po'), (52, 'at')], AHEAD)
c(p, 54, 'obj', '/juː/', '你', '介词宾语', [(53, 'pr')], AHEAD)
c(p, 55, 'modal', '/meɪ/', '可能', '情态动词', [(57, 'p', 'may be long', 'p')], wb='may 表示可能（不一定）')
c(p, 56, 'link', '/bi/', '是', '系动词', [(55, 'mv'), (57, 'pv')])
c(p, 57, 'adj', '/lɒŋ/', '长的', '表语', [(56, 'lv'), (51, 's')])
c(p, 58, 'conj', '/ənd/', '而且', '连词', [(57, 'pv'), (60, 'p')], wb='and 连接两个谓语：may be long and may have …')
c(p, 59, 'modal', '/meɪ/', '可能', '情态动词', [(60, 'p', 'may have', 'p')])
c(p, 60, 'v', '/hæv/', '有', '谓语', [(51, 's'), (59, 'mv'), (64, 'o', 'many mountains and valleys', 'o')], MV)
c(p, 61, 'adj', '/ˈmeni/', '许多', '定语', [(62, 'o'), (64, 'o')])
c(p, 62, 'np', '/ˈmaʊntənz/', '山', '宾语', [(60, 'p'), (61, 'at')], MV)
c(p, 63, 'conj', '/ənd/', '和', '连词', [(62, 'o'), (64, 'o')], MV)
c(p, 64, 'np', '/ˈvæliz/', '山谷', '宾语', [(60, 'p')], MV, '书后词汇表（valley，印刷 27 页）；元音字母 + y 结尾，复数直接加 s')
c(p, 65, 'but', '/bət/', '但是', '连词', [(68, 'p'), (60, 'p')], wb='but 表转折：路可能长、可能难，但也有宝贵的收获')
c(p, 66, 'itp', '/ɪt/', '它（指前面的路）', '主语', [(68, 'p'), (51, 'ref', 'The road', 'ref')])
c(p, 67, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(68, 'p')])
c(p, 68, 'pres3', '/hæz/', '有', '谓语', [(66, 's'), (70, 'o', 'great treasure', 'o')])
c(p, 69, 'adj', '/ɡreɪt/', '巨大的；极好的', '定语', [(70, 'o')], 'great treasure 巨大的财富')
c(p, 70, 'nu', '/ˈtreʒə/', '财富；宝藏', '宾语', [(68, 'p'), (69, 'at')], 'great treasure 巨大的财富', '比喻学习带来的收获')
c(p, 71, 'subj', '/juː/', '你', '主语', [(73, 'p', 'will find', 'p')])
c(p, 72, 'will', '/wɪl/', '会；将', '助动词', [(73, 'p', 'will find', 'p')])
c(p, 73, 'v', '/faɪnd/', '找到；发现', '谓语', [(71, 's'), (72, 'aux'), (75, 'o', 'more joy', 'o'), (77, 'ad', 'in living a life with learning', 'ad')], FINDJ)
c(p, 74, 'detcmp', '/mɔː/', '更多的', '定语', [(75, 'o')], FINDJ)
c(p, 75, 'nu', '/dʒɔɪ/', '快乐；喜悦', '宾语', [(73, 'p'), (74, 'at')], FINDJ)
c(p, 76, 'prep', '/ɪn/', '在……中', '介词', [(77, 'po'), (73, 'p')], FINDJ)
c(p, 77, 'ger', '/ˈlɪvɪŋ/', '过（生活）', '介词宾语', [(76, 'pr'), (79, 'o', 'a life', 'o')], LIVE)
c(p, 78, 'a', '/ə/', '一种', '冠词', [(79, 'o')])
c(p, 79, 'n', '/laɪf/', '生活', '宾语', [(77, 'po'), (81, 'at', 'with learning', 'at')], LIVE)
c(p, 80, 'prep', '/wɪð/', '有；带着', '介词', [(81, 'po'), (79, 'o')], 'a life with learning 有学习相伴的生活')
c(p, 81, 'ger', '/ˈlɜːnɪŋ/', '学习', '介词宾语', [(80, 'pr')], 'a life with learning 有学习相伴的生活')

# 检查：每个词都有卡，显示文字和原文对得上
cl = lambda s: re.sub(r'^[.,;:!?”“"()]+|[.,;:!?”“"()]+$', '', s)          # 和引擎 wcStrip 的 clean 一样：只去掉两头的标点
for pk in W:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
        for r in d['lk']:
            assert 0 <= r[0] < len(ws), (pk, i, r)
            if len(r) > 2:
                txt = r[2].split(); j = r[0]; ok = any(' '.join(cl(w) for w in ws[a:a + len(txt)]) == r[2] for a in range(max(0, j - 6, j - len(txt) + 1), j + 1) if a + len(txt) - 1 <= j + 6)
                assert ok, (pk, i, r)
json.dump(WC, open(os.path.join(D, 'wordcards.json'), 'w'), ensure_ascii=False, indent=1)
# ── 旧格式词卡（按 note key）：note 由 paras_def.py 从刚写好的 wordcards.json 生成，重新读一遍
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'part.': 'part', 'interj.': 'interj'}
CARDS = {pk: {k: {'pos': PM[v[2]], 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
exec(open(os.path.join(D, 'mk_ent.py')).read())
