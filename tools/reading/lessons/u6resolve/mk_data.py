"""u6resolve 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u6resolve/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 55 页）：be going to 说将来的打算、计划。课文里：they are going to take up a hobby；So what resolutions are you going to make? How are you going to keep them?
书后词汇表（PDF 第 126–127 页 Vocabulary in Each Unit，课文在印刷 56 页）在 PDF 上核对过字体：
  黑体、要会用：physical、health、healthily、photography、confident、organized、wisely、achieve、possible（56 页）；
  不是黑体：resolution、have (…) to do with sb / sth、mini-goal、take up、self-improvement（56 页），make sure（53 页）。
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
PL.update({'will': ('aux', 'Auxiliary Verb · 助动词 will（一般将来时）'), 'doaux': ('aux', 'Auxiliary Verb · 助动词 do（构成一般疑问句）'), 'ord': ('num', 'Ordinal Numeral · 序数词'),
           'theadv': ('adv', 'Adverb · 副词（the + 比较级，……越……越）'), 'advcmp': ('adv', 'Adverb (Comparative) · 副词比较级'), 'advsup': ('adv', 'Adverb (Superlative) · 副词最高级'),
           'detcmp': ('det', 'Determiner (Comparative) · 限定词（much 的比较级）'), 'beenaux': ('aux', 'Auxiliary Verb · 助动词 been（现在完成时的被动语态）'),
           'there': ('adv', 'Introductory there · 引导词 there（there be 句型）'), 'bepres': ('verb', 'Verb (Present Tense) · be 动词（there be：有）'), 'nattr2': ('noun', 'Noun · 名词（作定语）')})
S.update({'ante': 'antecedent · 先行词', 'intro': 'introductory word · 引导词', 'qw': 'question word · 疑问词'}); ZH = {k: v.split(' · ')[1] for k, v in S.items()}

PL.update({'goaux': ('aux', 'Auxiliary Verb · 助动词 be（be going to 的一部分）'), 'going': ('aux', 'Part of be going to · be going to 的一部分'), 'goto': ('aux', 'Part of be going to · be going to 的一部分'),
           'whdet': ('det', 'Wh-word · 疑问限定词（修饰后面的名词）'), 'howq': ('adv', 'Wh-word · 疑问副词'), 'soadv': ('adv', 'Adverb · 副词（那么；引出下面的问题）'),
           'ncom': ('noun', 'Noun · 名词（in common 共有）'), 'muchp': ('pron', 'Pronoun · 代词（too much 太多）'), 'sure': ('adj', 'Adjective · 形容词（make sure 的一部分）'),
           'htdw_to': ('part', 'Part of have to do with · have to do with 的一部分'), 'htdw_do': ('verb', 'Verb · 动词原形（have to do with 的一部分）'), 'indefall': ('pron', 'Pronoun · 代词（after all 的一部分）')})
BOLD = '词汇表黑体词，要会用'
GOING = 'be going to do sth 打算、计划做某事（还没做；单元语法，印刷 55 页）'
HTDW = 'have (…) to do with sb / sth 与……有关系（书后词汇表，印刷 56 页）'
FEX = 'for example 例如'
AFT = 'after all 毕竟；终究'
NYR = 'New Year’s resolution 新年决心'
MAKEP = 'make a promise to sb 向某人做出承诺'
MAKER = 'make a resolution 下决心'
HIC = 'have … in common 有共同之处'
HEV = 'hardly ever 几乎从不'
TOOTO = 'too … to do sth 太……而不能做某事'
SETG = 'set a goal 定目标'
WD = 'write sth down 把某事写下来'
REM = 'remind sb of sth 提醒某人某事'
TAKEUP = 'take up a hobby 开始一项爱好（take up 开始学、开始从事，书后词汇表，印刷 56 页）'
MSURE = 'make sure (that) … 确保……（书后词汇表，印刷 53 页）'

# ── 第 1 段
p = 'p1'
WRI = 'what a resolution is'
c(p, 0, 'doaux', '/duː/', '（构成一般疑问句）', '助动词', [(2, 'p')], wb='一般疑问句：Do + 主语 + 动词原形')
c(p, 1, 'subj', '/juː/', '你（读文章的人）', '主语', [(2, 'p')], wb='问读这篇文章的你')
c(p, 2, 'v', '/nəʊ/', '知道', '谓语', [(1, 's'), (3, 'ocl', WRI, 'ocl')])
c(p, 3, 'whpron', '/wɒt/', '什么', '表语', [(6, 'lv'), (5, 's'), (3, 'ocl', WRI, 'ocl')], wb='宾语从句用陈述语序：what a resolution is（不说 what is a resolution）')
c(p, 4, 'a', '/ə/', '一个', '冠词', [(5, 's')])
c(p, 5, 'n', '/ˌrezəˈluːʃn/', '决心；决定', '主语', [(6, 'lv'), (4, 'art')], wb='书后词汇表（resolution，印刷 56 页）；动词 resolve 下决心 → 名词 resolution')
c(p, 6, 'linkpres3', '/ɪz/', '是', '系动词', [(5, 's'), (3, 'pv')])
c(p, 7, 'a', '/ə/', '一个（泛指任何一个）', '冠词', [(8, 's')])
c(p, 8, 'n', '/ˌrezəˈluːʃn/', '决心', '主语', [(9, 'lv'), (11, 'pv', 'a promise', 'pv')])
c(p, 9, 'linkpres3', '/ɪz/', '是', '系动词', [(8, 's'), (11, 'pv', 'a promise', 'pv')])
c(p, 10, 'a', '/ə/', '一个', '冠词', [(11, 'pv')])
c(p, 11, 'n', '/ˈprɒmɪs/', '承诺；诺言', '表语', [(9, 'lv'), (12, 'at', 'that you make to yourself', 'rcl')], MAKEP)
c(p, 12, 'rel', '/ðət/', '（关系代词，指 promise）', '宾语', [(11, 'ante'), (14, 'p')], wb='that 引导定语从句修饰 promise，在从句里作 make 的宾语（可以省略）')
c(p, 13, 'subj', '/juː/', '你（泛指任何人）', '主语', [(14, 'p')])
c(p, 14, 'vpres', '/meɪk/', '做出（承诺）', '谓语', [(13, 's'), (12, 'o'), (16, 'ad', 'to yourself', 'pp')], MAKEP)
c(p, 15, 'prep', '/tə/', '向；对', '介词', [(16, 'po'), (14, 'p')], MAKEP)
c(p, 16, 'refl', '/jɔːˈself/', '你自己', '介词宾语', [(15, 'pr'), (13, 'ref')], MAKEP, BOLD + '（yourself，印刷 51 页）；对自己做出的承诺——自己跟自己的约定')
c(p, 17, 'np', '/ˈpiːpl/', '人们', '主语', [(18, 'p')], wb='people 本身就是复数（人们）')
c(p, 18, 'vpres', '/meɪk/', '下（决心）', '谓语', [(17, 's'), (19, 'o'), (21, 'pua', 'to improve their life', 'pua')], MAKER)
c(p, 19, 'np', '/ˌrezəˈluːʃnz/', '决心', '宾语', [(18, 'p')], MAKER)
c(p, 20, 'part', '/tə/', '（不定式符号）', '不定式', [(21, 'pua', 'to improve their life', 'pua')])
c(p, 21, 'vinf', '/ɪmˈpruːv/', '改善；提高', '目的状语', [(20, 'inf'), (23, 'o', 'their life', 'o')], 'improve one’s life 改善生活', 'to improve their life 说下决心的目的：让生活变得更好')
c(p, 22, 'poss', '/ðeə/', '他们的', '限定词', [(23, 'o'), (17, 'ref')])
c(p, 23, 'n', '/laɪf/', '生活', '宾语', [(21, 'pua'), (22, 'det')], 'improve one’s life 改善生活')
c(p, 24, 'the', '/ðə/', '（特指）', '冠词', [(27, 's', 'The most common kind', 's')])
c(p, 25, 'advsup', '/məʊst/', '最', '状语', [(26, 'at')], 'the most common 最常见的')
c(p, 26, 'adj', '/ˈkɒmən/', '常见的；普遍的', '定语', [(27, 's'), (25, 'ad')], 'the most common 最常见的')
c(p, 27, 'n', '/kaɪnd/', '种类', '主语', [(28, 'lv'), (32, 'pv', 'a New Year’s resolution', 'pv')])
c(p, 28, 'linkpres3', '/ɪz/', '是', '系动词', [(27, 's'), (32, 'pv', 'a New Year’s resolution', 'pv')])
c(p, 29, 'a', '/ə/', '一个', '冠词', [(32, 'pv')])
name(p, 30, 31, 'nposs', '/ˌnjuː ˈjɪəz/', '新年的', 'New Year’s', '定语', [(32, 'pv')], NYR, 'New Year 新年；’s 是名词所有格')
c(p, 32, 'n', '/ˌrezəˈluːʃn/', '决心', '表语', [(28, 'lv'), (31, 'at', 'New Year’s', 'at')], NYR, '新年决心：新的一年开始时给自己定下的打算')
c(p, 33, 'prep', '/ˈɑːftə/', '（after all 毕竟）', '状语', [(34, 'ad', 'After all', 'ad')], AFT, 'after all 放在句首，补一条理由：毕竟、要知道')
c(p, 34, 'indefall', '/ɔːl/', '（after all 毕竟）', '状语', [(34, 'ad', 'After all', 'ad')], AFT)
c(p, 35, 'the', '/ðə/', '（特指）', '冠词', [(36, 's')])
c(p, 36, 'n', '/stɑːt/', '开始；开端', '主语', [(40, 'lv'), (44, 'pv', 'a perfect time', 'pv'), (39, 'at', 'of the year', 'pp')], 'the start of the year 一年的开始')
c(p, 37, 'prep', '/əv/', '……的', '介词', [(39, 'po', 'the year', 'po'), (36, 's')], 'the start of the year 一年的开始')
c(p, 38, 'the', '/ðə/', '（特指）', '冠词', [(39, 'po')])
c(p, 39, 'n', '/jɪə/', '年', '介词宾语', [(37, 'pr')], 'the start of the year 一年的开始')
c(p, 40, 'linkpres3', '/ɪz/', '是', '系动词', [(36, 's'), (44, 'pv', 'a perfect time', 'pv')])
c(p, 41, 'adv', '/ˈɒfn/', '常常；往往', '状语', [(40, 'lv')])
c(p, 42, 'a', '/ə/', '一个', '冠词', [(44, 'pv')])
c(p, 43, 'adj', '/ˈpɜːfɪkt/', '最合适的；完美的', '定语', [(44, 'pv')], 'a perfect time for (doing) sth 做某事的最好时机')
c(p, 44, 'n', '/taɪm/', '时候；时机', '表语', [(40, 'lv'), (43, 'at'), (47, 'at', 'for making resolutions', 'pp')], 'a perfect time for (doing) sth 做某事的最好时机')
c(p, 45, 'prep', '/fə/', '为了；用于', '介词', [(47, 'po', 'making resolutions', 'po'), (44, 'pv')])
c(p, 46, 'ger', '/ˈmeɪkɪŋ/', '下（决心）', '介词宾语', [(45, 'pr'), (47, 'o')], MAKER, 'make 的动名词，放在介词 for 后面')
c(p, 47, 'np', '/ˌrezəˈluːʃnz/', '决心', '宾语', [(46, 'po')], MAKER)

# ── 第 2 段
p = 'p2'
c(p, 0, 'np', '/ˌrezəˈluːʃnz/', '决心', '主语', [(1, 'mv'), (2, 'lv'), (4, 'pv', 'about anything', 'pp')])
c(p, 1, 'modal', '/kən/', '可以；可能', '情态动词', [(2, 'lv')])
c(p, 2, 'link', '/bi/', '是', '系动词', [(0, 's'), (1, 'mv'), (4, 'pv', 'about anything', 'pp')], 'be about sth 关于某事')
c(p, 3, 'prep', '/əˈbaʊt/', '关于', '介词', [(4, 'po'), (2, 'lv')], 'be about sth 关于某事')
c(p, 4, 'indef', '/ˈeniθɪŋ/', '任何事', '介词宾语', [(3, 'pr')], wb='anything 用在肯定句里：任何事都（可以）')
c(p, 5, 'indef', '/sʌm/', '有些（决心）', '主语', [(6, 'lv'), (9, 'pv', 'about physical health', 'pp')], wb='some 后面省了 resolutions：Some (resolutions) are about …')
c(p, 6, 'linkpres', '/ɑː/', '是', '系动词', [(5, 's'), (9, 'pv', 'about physical health', 'pp')])
c(p, 7, 'prep', '/əˈbaʊt/', '关于', '介词', [(9, 'po', 'physical health', 'po'), (6, 'lv')])
c(p, 8, 'adj', '/ˈfɪzɪkl/', '身体的', '定语', [(9, 'po')], 'physical health 身体健康', BOLD + '（physical，印刷 56 页）')
c(p, 9, 'nu', '/helθ/', '健康', '介词宾语', [(7, 'pr'), (8, 'at')], 'physical health 身体健康', BOLD + '（health，印刷 56 页）')
c(p, 10, 'prep', '/fə/', '（for example 例如）', '介词', [(11, 'ie', 'For example', 'ie')], FEX)
c(p, 11, 'n', '/ɪɡˈzɑːmpl/', '例子', '介词宾语', [(10, 'pr'), (11, 'ie', 'For example', 'ie')], FEX)
c(p, 12, 'detd', '/səm/', '一些', '限定词', [(13, 's')])
c(p, 13, 'np', '/ˈpiːpl/', '人', '主语', [(15, 'p', 'may promise', 'p'), (12, 'det')])
c(p, 14, 'modal', '/meɪ/', '可能', '情态动词', [(15, 'p', 'may promise', 'p')], wb='may 表示可能（不一定）')
c(p, 15, 'v', '/ˈprɒmɪs/', '承诺；答应', '谓语', [(13, 's'), (14, 'mv'), (17, 'o', 'to exercise more or eat more healthily', 'o')], 'promise to do sth 答应做某事', '这里 promise 是动词；第 1 段 a promise 是名词')
c(p, 16, 'part', '/tʊ/', '（不定式符号）', '不定式', [(17, 'o', 'to exercise more or eat more healthily', 'o')])
c(p, 17, 'vinf', '/ˈeksəsaɪz/', '锻炼', '宾语', [(16, 'inf'), (18, 'ad'), (15, 'p')], 'exercise more 多锻炼', 'promise to do：to exercise more 作 promise 的宾语')
c(p, 18, 'advcmp', '/mɔː/', '更多', '状语', [(17, 'o')], 'exercise more 多锻炼')
c(p, 19, 'conj', '/ɔː/', '或者', '连词', [(17, 'o'), (20, 'o')], wb='or 连接两件并列的事：to exercise more / (to) eat more healthily')
c(p, 20, 'vinf', '/iːt/', '吃', '宾语', [(19, 'cj'), (22, 'ad', 'more healthily', 'ad')], 'eat more healthily 吃得更健康', 'eat 前面省了 to（和 to exercise 并列）')
c(p, 21, 'advcmp', '/mɔː/', '更', '状语', [(22, 'ad')], 'eat more healthily 吃得更健康')
c(p, 22, 'adv', '/ˈhelθɪli/', '健康地', '状语', [(20, 'o'), (21, 'ad')], 'eat more healthily 吃得更健康', BOLD + '（healthily，印刷 56 页）；health 健康 → healthy 健康的 → healthily 健康地')
c(p, 23, 'detd', '/sʌm/', '有些', '限定词', [(24, 's')], wb='引出第二类决心：学新东西')
c(p, 24, 'np', '/ˌrezəˈluːʃnz/', '决心', '主语', [(25, 'p', 'have to do with', 'p')])
c(p, 25, 'vpres', '/hæv/', '（have to do with 与……有关）', '谓语', [(24, 's'), (25, 'p', 'have to do with', 'p'), (29, 'po', 'learning new things', 'po')], HTDW)
c(p, 26, 'htdw_to', '/tə/', '（have to do with 与……有关）', '谓语', [(25, 'p', 'have to do with', 'p')], HTDW)
c(p, 27, 'htdw_do', '/duː/', '（have to do with 与……有关）', '谓语', [(25, 'p', 'have to do with', 'p')], HTDW)
c(p, 28, 'prep', '/wɪð/', '（have to do with 与……有关）', '介词', [(29, 'po', 'learning new things', 'po'), (25, 'p', 'have to do with', 'p')], HTDW)
c(p, 29, 'ger', '/ˈlɜːnɪŋ/', '学习', '介词宾语', [(28, 'pr'), (31, 'o', 'new things', 'o')], wb='learn 的动名词，放在介词 with 后面')
c(p, 30, 'adj', '/njuː/', '新的', '定语', [(31, 'o')])
c(p, 31, 'np', '/θɪŋz/', '东西；事情', '宾语', [(29, 'po'), (30, 'at')])
c(p, 32, 'np', '/ˈpiːpl/', '人们', '主语', [(34, 'p', 'might decide', 'p')])
c(p, 33, 'modal', '/maɪt/', '可能', '情态动词', [(34, 'p', 'might decide', 'p')], wb='might 也表示可能，语气比 may 更不确定')
c(p, 34, 'v', '/dɪˈsaɪd/', '决定', '谓语', [(32, 's'), (33, 'mv'), (39, 'ocl', 'they are going to take up a hobby', 'ocl')], 'decide (that) … 决定……', '后面是省略了 that 的宾语从句')
c(p, 35, 'subj', '/ðeɪ/', '他们（指这些人）', '主语', [(39, 'p', 'are going to take up', 'p'), (32, 'ref')])
c(p, 36, 'goaux', '/ɑː/', '（be going to 打算）', '助动词', [(39, 'p', 'are going to take up', 'p'), (35, 's')], GOING, 'be 随主语变化：they are going to …')
c(p, 37, 'going', '/ˈɡəʊɪŋ/', '（be going to 打算）', '助动词', [(39, 'p', 'are going to take up', 'p')], GOING, '说已经打算好、还没去做的事')
c(p, 38, 'goto', '/tə/', '（be going to 打算）', '助动词', [(39, 'p', 'are going to take up', 'p')], GOING)
c(p, 39, 'vbare', '/teɪk/', '（take up 开始学；开始从事）', '谓语', [(35, 's'), (36, 'aux'), (42, 'o', 'a hobby', 'o')], TAKEUP, 'be going to 后面用动词原形')
c(p, 40, 'prt', '/ʌp/', '（take up 开始学；开始从事）', '小品词', [(39, 'p')], TAKEUP)
c(p, 41, 'a', '/ə/', '一个', '冠词', [(42, 'o')])
c(p, 42, 'n', '/ˈhɒbi/', '爱好', '宾语', [(39, 'p'), (46, 'at', 'like painting or photography', 'pp')], TAKEUP)
c(p, 43, 'prep', '/laɪk/', '比如；像', '介词', [(44, 'po'), (46, 'po'), (42, 'o')], wb='like 在这里是介词，意思是“比如”（= such as）')
c(p, 44, 'nu', '/ˈpeɪntɪŋ/', '绘画', '介词宾语', [(43, 'pr'), (46, 'po')])
c(p, 45, 'conj', '/ɔː/', '或者', '连词', [(44, 'po'), (46, 'po')])
c(p, 46, 'nu', '/fəˈtɒɡrəfi/', '摄影', '介词宾语', [(43, 'pr'), (44, 'po')], wb=BOLD + '（photography，印刷 56 页）；photograph 照片 → photography 摄影 → photographer 摄影师')
c(p, 47, 'conj', '/ənd/', '还有；而且', '连词', [(50, 'p', 'have to do with', 'p')], wb='再加上第三类决心：提升自己')
c(p, 48, 'detd', '/səm/', '有些', '限定词', [(49, 's')])
c(p, 49, 'np', '/ˌrezəˈluːʃnz/', '决心', '主语', [(50, 'p', 'have to do with', 'p')])
c(p, 50, 'vpres', '/hæv/', '（have to do with 与……有关）', '谓语', [(49, 's'), (50, 'p', 'have to do with', 'p'), (54, 'po')], HTDW)
c(p, 51, 'htdw_to', '/tə/', '（have to do with 与……有关）', '谓语', [(50, 'p', 'have to do with', 'p')], HTDW)
c(p, 52, 'htdw_do', '/duː/', '（have to do with 与……有关）', '谓语', [(50, 'p', 'have to do with', 'p')], HTDW)
c(p, 53, 'prep', '/wɪð/', '（have to do with 与……有关）', '介词', [(54, 'po'), (50, 'p', 'have to do with', 'p')], HTDW)
c(p, 54, 'nu', '/ˌself ɪmˈpruːvmənt/', '自我提高；自我改进', '介词宾语', [(53, 'pr'), (56, 'at', 'like becoming more confident or organized', 'pp')], wb='书后词汇表（self-improvement，印刷 56 页）；self 自己 + improvement 改进（improve 的名词）')
c(p, 55, 'prep', '/laɪk/', '比如；像', '介词', [(56, 'po', 'becoming more confident or organized', 'po'), (54, 'po')], wb='like 在这里是介词，意思是“比如”')
c(p, 56, 'ger', '/bɪˈkʌmɪŋ/', '变得', '介词宾语', [(55, 'pr'), (58, 'pv', 'more confident', 'pv'), (60, 'pv')], 'become + 形容词 变得……', 'become 的动名词，放在介词 like 后面')
c(p, 57, 'advcmp', '/mɔː/', '更', '状语', [(58, 'pv'), (60, 'pv')], wb='more 同时修饰 confident 和 organized：更自信、更有条理')
c(p, 58, 'adj', '/ˈkɒnfɪdənt/', '自信的', '表语', [(56, 'po'), (57, 'ad')], wb=BOLD + '（confident，印刷 56 页）')
c(p, 59, 'conj', '/ɔː/', '或者', '连词', [(58, 'pv'), (60, 'pv')])
c(p, 60, 'adj', '/ˈɔːɡənaɪzd/', '有条理的', '表语', [(56, 'po'), (57, 'ad')], wb=BOLD + '（organized，印刷 56 页；英式也拼作 organised）')
c(p, 61, 'prep', '/fə/', '（for example 例如）', '介词', [(62, 'ie', 'For example', 'ie')], FEX, '给“提升自己”举个例子')
c(p, 62, 'n', '/ɪɡˈzɑːmpl/', '例子', '介词宾语', [(61, 'pr'), (62, 'ie', 'For example', 'ie')], FEX)
c(p, 63, 'a', '/ə/', '一个', '冠词', [(64, 's')])
c(p, 64, 'n', '/ˈstjuːdnt/', '学生', '主语', [(66, 'p', 'may decide', 'p'), (63, 'art')])
c(p, 65, 'modal', '/meɪ/', '可能', '情态动词', [(66, 'p', 'may decide', 'p')])
c(p, 66, 'v', '/dɪˈsaɪd/', '决定', '谓语', [(64, 's'), (65, 'mv'), (68, 'o', 'to start a new study plan', 'o')], 'decide to do sth 决定做某事')
c(p, 67, 'part', '/tə/', '（不定式符号）', '不定式', [(68, 'o', 'to start a new study plan', 'o')], 'decide to do sth 决定做某事')
c(p, 68, 'vinf', '/stɑːt/', '开始', '宾语', [(67, 'inf'), (66, 'p'), (72, 'o', 'a new study plan', 'o')], 'decide to do sth 决定做某事')
c(p, 69, 'a', '/ə/', '一个', '冠词', [(72, 'o')])
c(p, 70, 'adj', '/njuː/', '新的', '定语', [(72, 'o')])
c(p, 71, 'nattr', '/ˈstʌdi/', '学习', '定语', [(72, 'o')], 'study plan 学习计划')
c(p, 72, 'n', '/plæn/', '计划', '宾语', [(68, 'o'), (70, 'at'), (71, 'at')], 'study plan 学习计划')

# ── 第 3 段
p = 'p3'
c(p, 0, 'sub', '/ɔːlˈðəʊ/', '虽然', '连词', [(3, 'avcl', 'Although there are differences', 'avcl'), (6, 'p')], wb='although 引导让步状语从句；英语里 although 和 but 不能同时用')
c(p, 1, 'there', '/ðeə/', '（there be 有）', '引导词', [(2, 'p'), (3, 's')])
c(p, 2, 'bepres', '/ɑː/', '有', '谓语', [(1, 'intro'), (3, 's')], 'there be 有')
c(p, 3, 'np', '/ˈdɪfrənsɪz/', '不同之处；差别', '主语', [(2, 'p'), (1, 'intro')], wb='different 不同的 → difference 不同之处')
c(p, 4, 'detd', '/məʊst/', '大多数', '限定词', [(5, 's')])
c(p, 5, 'np', '/ˌrezəˈluːʃnz/', '决心', '主语', [(6, 'p'), (4, 'det')])
c(p, 6, 'vpres', '/hæv/', '有', '谓语', [(5, 's'), (8, 'o', 'one thing', 'o'), (10, 'ad', 'in common', 'ad')], HIC)
c(p, 7, 'num', '/wʌn/', '一个', '定语', [(8, 'o')], HIC)
c(p, 8, 'n', '/θɪŋ/', '事情；（共同的）一点', '宾语', [(6, 'p'), (7, 'at')], HIC, '冒号后面说明这一个共同点是什么')
c(p, 9, 'prep', '/ɪn/', '（in common 共同）', '介词', [(10, 'po'), (6, 'p')], HIC)
c(p, 10, 'ncom', '/ˈkɒmən/', '（in common 共有）', '介词宾语', [(9, 'pr'), (10, 'ad', 'in common', 'ad')], HIC, '冒号后面那句就是共同点：People hardly ever keep them!')
c(p, 11, 'np', '/ˈpiːpl/', '人们', '主语', [(14, 'p')])
c(p, 12, 'adv', '/ˈhɑːdli/', '几乎不', '状语', [(14, 'p'), (13, 'ad')], HEV, 'hardly 本身就带否定意思，句子里不再用 not')
c(p, 13, 'adv', '/ˈevə/', '曾经；任何时候', '状语', [(12, 'ad'), (14, 'p')], HEV)
c(p, 14, 'vpres', '/kiːp/', '坚持；遵守', '谓语', [(11, 's'), (12, 'ad'), (15, 'o')], 'keep a resolution 坚持决心')
c(p, 15, 'obj', '/ðəm/', '它们（指这些决心）', '宾语', [(14, 'p'), (5, 'ref')])
c(p, 16, 'but', '/bət/', '但是', '连词', [(18, 'p')], wb='转折：坚持不下来，可是有原因')
c(p, 17, 'there', '/ðeə/', '（there be 有）', '引导词', [(18, 'p'), (20, 's', 'good reasons', 's')])
c(p, 18, 'bepres', '/ɑː/', '有', '谓语', [(17, 'intro'), (20, 's', 'good reasons', 's')], 'there be 有')
c(p, 19, 'adj', '/ɡʊd/', '充分的；好的', '定语', [(20, 's')])
c(p, 20, 'np', '/ˈriːznz/', '理由；原因', '主语', [(18, 'p'), (19, 'at'), (22, 'at', 'for this', 'pp')], 'a reason for sth ……的原因')
c(p, 21, 'prep', '/fə/', '……的（原因）', '介词', [(22, 'po'), (20, 's')], 'a reason for sth ……的原因')
c(p, 22, 'dempr', '/ðɪs/', '这（指人们几乎从来坚持不下来这件事）', '介词宾语', [(21, 'pr'), (14, 'ref', 'People hardly ever keep them', 'ref')])
c(p, 23, 'adv', '/ˈsʌmtaɪmz/', '有时', '状语', [(26, 'mv')], wb='Sometimes … And sometimes …：一个一个说原因')
c(p, 24, 'the', '/ðə/', '（特指）', '冠词', [(25, 's')])
c(p, 25, 'np', '/ˌrezəˈluːʃnz/', '决心', '主语', [(26, 'mv'), (27, 'lv')])
c(p, 26, 'modal', '/meɪ/', '可能', '情态动词', [(27, 'lv')])
c(p, 27, 'link', '/bi/', '是', '系动词', [(25, 's'), (26, 'mv'), (29, 'pv', 'too difficult', 'pv')])
c(p, 28, 'adv', '/tuː/', '太', '状语', [(29, 'pv')], TOOTO)
c(p, 29, 'adj', '/ˈdɪfɪkəlt/', '困难的', '表语', [(27, 'lv'), (28, 'ad'), (31, 'ad', 'to keep', 'ad')], TOOTO)
c(p, 30, 'part', '/tə/', '（不定式符号）', '不定式', [(31, 'ad', 'to keep', 'ad')], TOOTO)
c(p, 31, 'vinf', '/kiːp/', '坚持', '状语', [(30, 'inf'), (29, 'pv')], TOOTO, 'too difficult to keep：难到坚持不下去')
c(p, 32, 'conj', '/ənd/', '而且', '连词', [(36, 'p')])
c(p, 33, 'adv', '/ˈsʌmtaɪmz/', '有时', '状语', [(36, 'p')])
c(p, 34, 'np', '/ˈpiːpl/', '人们', '主语', [(36, 'p')])
c(p, 35, 'adv', '/dʒʌst/', '只是；干脆', '状语', [(36, 'p')])
c(p, 36, 'vpres', '/fəˈɡet/', '忘记', '谓语', [(34, 's'), (35, 'ad'), (37, 'pr'), (38, 'po')], 'forget about sth 把某事忘了')
c(p, 37, 'prep', '/əˈbaʊt/', '（forget about 忘了）', '介词', [(38, 'po'), (36, 'p')], 'forget about sth 把某事忘了')
c(p, 38, 'obj', '/ðəm/', '它们（指这些决心）', '介词宾语', [(37, 'pr'), (25, 'ref')])

# ── 第 4 段
p = 'p4'
TM = 'To make your resolutions work'
c(p, 0, 'part', '/tə/', '（不定式符号）', '不定式', [(0, 'pua', TM, 'pua'), (6, 'p')], wb='不定式放在句首表示目的：为了……')
c(p, 1, 'vinf', '/meɪk/', '使', '目的状语', [(0, 'inf'), (3, 'o', 'your resolutions', 'o'), (4, 'oc')], 'make sth work 让某事起作用', 'make + 宾语 + 动词原形：使……做……')
c(p, 2, 'poss', '/jɔː/', '你的', '限定词', [(3, 'o')])
c(p, 3, 'np', '/ˌrezəˈluːʃnz/', '决心', '宾语', [(1, 'pua'), (4, 'oc')])
c(p, 4, 'vbare', '/wɜːk/', '起作用；奏效', '宾语补足语', [(3, 'o'), (1, 'pua')], 'make sth work 让某事起作用', 'work 在这里是“起作用、行得通”；make 后面用不带 to 的不定式')
c(p, 5, 'subj', '/juː/', '你（泛指下决心的人）', '主语', [(6, 'p')])
c(p, 6, 'vpres', '/niːd/', '需要', '谓语', [(5, 's'), (8, 'o', 'to plan them wisely', 'o')], 'need to do sth 需要做某事')
c(p, 7, 'part', '/tə/', '（不定式符号）', '不定式', [(8, 'o', 'to plan them wisely', 'o')], 'need to do sth 需要做某事')
c(p, 8, 'vinf', '/plæn/', '计划；规划', '宾语', [(7, 'inf'), (9, 'o'), (10, 'ad')], 'plan … wisely 聪明地计划')
c(p, 9, 'obj', '/ðəm/', '它们（指你的决心）', '宾语', [(8, 'o'), (3, 'ref')])
c(p, 10, 'adv', '/ˈwaɪzli/', '聪明地；明智地', '状语', [(8, 'o')], 'plan … wisely 聪明地计划', BOLD + '（wisely，印刷 56 页）；wise 聪明的 → wisely 聪明地')
c(p, 11, 'adv', '/ˈɔːlweɪz/', '总是；一定', '状语', [(12, 'p', 'make sure', 'p')])
c(p, 12, 'vimp', '/meɪk/', '（make sure 确保）', '谓语', [(12, 'p', 'make sure', 'p'), (14, 'ocl', 'your resolution is possible to achieve', 'ocl')], MSURE, '祈使句：省略了主语 you；后面是省略了 that 的宾语从句')
c(p, 13, 'sure', '/ʃɔː/', '（make sure 确保）', '谓语', [(12, 'p', 'make sure', 'p')], MSURE)
c(p, 14, 'poss', '/jɔː/', '你的', '限定词', [(15, 's')])
c(p, 15, 'n', '/ˌrezəˈluːʃn/', '决心', '主语', [(16, 'lv'), (17, 'pv')])
c(p, 16, 'linkpres3', '/ɪz/', '是', '系动词', [(15, 's'), (17, 'pv')])
c(p, 17, 'adj', '/ˈpɒsəbl/', '可能的；能做到的', '表语', [(16, 'lv'), (19, 'ad', 'to achieve', 'ad')], 'be possible to do 能做到', BOLD + '（possible，印刷 56 页）')
c(p, 18, 'part', '/tʊ/', '（不定式符号）', '不定式', [(19, 'ad', 'to achieve', 'ad')])
c(p, 19, 'vinf', '/əˈtʃiːv/', '（经过努力）达到；实现', '状语', [(18, 'inf'), (17, 'pv')], 'be possible to achieve 能够实现', BOLD + '（achieve，印刷 56 页）')
c(p, 20, 'dont', '/dəʊnt/', '不要', '助动词', [(21, 'p')], wb='否定的祈使句：Don’t + 动词原形')
c(p, 21, 'vimp', '/set/', '设定；定下', '谓语', [(20, 'aux'), (23, 'o', 'a goal', 'o')], SETG)
c(p, 22, 'a', '/ə/', '一个', '冠词', [(23, 'o')])
c(p, 23, 'n', '/ɡəʊl/', '目标', '宾语', [(21, 'p'), (24, 'at', 'that is too difficult', 'rcl')], SETG)
c(p, 24, 'rel', '/ðət/', '（关系代词，指 goal）', '主语', [(23, 'ante'), (25, 'lv')], wb='that 引导定语从句修饰 goal，在从句里作主语')
c(p, 25, 'linkpres3', '/ɪz/', '是', '系动词', [(24, 's'), (27, 'pv', 'too difficult', 'pv'), (30, 'pv', 'too much', 'pv')])
c(p, 26, 'adv', '/tuː/', '太', '状语', [(27, 'pv')])
c(p, 27, 'adj', '/ˈdɪfɪkəlt/', '困难的', '表语', [(25, 'lv'), (26, 'ad')])
c(p, 28, 'conj', '/ɔː/', '或者', '连词', [(27, 'pv'), (30, 'pv', 'too much', 'pv')])
c(p, 29, 'adv', '/tuː/', '太', '状语', [(30, 'pv')], 'too much for sb 对某人来说太多')
c(p, 30, 'muchp', '/mʌtʃ/', '多；大量', '表语', [(25, 'lv'), (29, 'ad'), (32, 'ad', 'for you', 'pp')], 'too much for sb 对某人来说太多')
c(p, 31, 'prep', '/fə/', '对……来说', '介词', [(32, 'po'), (30, 'pv')], 'too much for sb 对某人来说太多')
c(p, 32, 'obj', '/juː/', '你', '介词宾语', [(31, 'pr')])
c(p, 33, 'vimp', '/traɪ/', '尽量；努力', '谓语', [(36, 'o', 'to set mini-goals', 'o')], 'try to do sth 尽力做某事', '祈使句；目标太大，就拆成小目标')
c(p, 34, 'part', '/tə/', '（不定式符号）', '不定式', [(36, 'o', 'to set mini-goals', 'o')])
c(p, 35, 'vinf', '/set/', '设定；定下', '宾语', [(34, 'inf'), (33, 'p'), (36, 'o')], 'set a goal 定目标')
c(p, 36, 'np', '/ˈmɪniɡəʊlz/', '小目标', '宾语', [(35, 'o'), (38, 'pua', 'to help you achieve your resolution', 'pua')], wb='书后词汇表（mini-goal，印刷 56 页）；mini 小 + goal 目标')
c(p, 37, 'part', '/tə/', '（不定式符号）', '不定式', [(38, 'pua', 'to help you achieve your resolution', 'pua')])
c(p, 38, 'vinf', '/help/', '帮助', '目的状语', [(37, 'inf'), (39, 'o'), (40, 'oc', 'achieve your resolution', 'oc')], 'help sb (to) do sth 帮助某人做某事', 'to help … 说设小目标的目的')
c(p, 39, 'obj', '/juː/', '你', '宾语', [(38, 'pua'), (40, 'oc')])
c(p, 40, 'vbare', '/əˈtʃiːv/', '（经过努力）达到；实现', '宾语补足语', [(39, 'o'), (42, 'o', 'your resolution', 'o')], 'help sb (to) do sth 帮助某人做某事', BOLD + '（achieve，印刷 56 页）；help sb do 里 do 前面的 to 可以省略')
c(p, 41, 'poss', '/jɔː/', '你的', '限定词', [(42, 'o')])
c(p, 42, 'n', '/ˌrezəˈluːʃn/', '决心', '宾语', [(40, 'oc'), (41, 'det')])
c(p, 43, 'conj', '/ənd/', '而且', '连词', [(52, 'p')])
c(p, 44, 'sub', '/ɪf/', '如果', '连词', [(47, 'p', 'don’t want', 'p'), (52, 'p')], wb='if 引导条件状语从句')
c(p, 45, 'subj', '/juː/', '你', '主语', [(47, 'p', 'don’t want', 'p')])
c(p, 46, 'dont', '/dəʊnt/', '（构成否定）', '助动词', [(47, 'p')])
c(p, 47, 'vpres', '/wɒnt/', '想要', '谓语', [(45, 's'), (46, 'aux'), (49, 'o', 'to forget your resolutions', 'o')], 'want to do sth 想要做某事')
c(p, 48, 'part', '/tə/', '（不定式符号）', '不定式', [(49, 'o', 'to forget your resolutions', 'o')])
c(p, 49, 'vinf', '/fəˈɡet/', '忘记', '宾语', [(48, 'inf'), (51, 'o', 'your resolutions', 'o')])
c(p, 50, 'poss', '/jɔː/', '你的', '限定词', [(51, 'o')])
c(p, 51, 'np', '/ˌrezəˈluːʃnz/', '决心', '宾语', [(49, 'o'), (50, 'det')])
c(p, 52, 'vimp', '/raɪt/', '写', '谓语', [(53, 'o'), (54, 'prt')], WD, '祈使句；代词 them 放在 write 和 down 中间')
c(p, 53, 'obj', '/ðəm/', '它们（指你的决心）', '宾语', [(52, 'p'), (51, 'ref')], WD)
c(p, 54, 'prt', '/daʊn/', '（write down 写下）', '小品词', [(52, 'p')], WD)
c(p, 55, 'adv', '/ˈɔːlsəʊ/', '还有；另外', '状语', [(56, 'p')])
c(p, 56, 'vimp', '/tɔːk/', '谈；谈论', '谓语', [(58, 'po', 'about them', 'pp'), (63, 'ad', 'with your family and friends', 'pp')], 'talk about sth with sb 和某人谈论某事', '祈使句')
c(p, 57, 'prep', '/əˈbaʊt/', '关于', '介词', [(58, 'po'), (56, 'p')], 'talk about sth with sb 和某人谈论某事')
c(p, 58, 'obj', '/ðəm/', '它们（指你的决心）', '介词宾语', [(57, 'pr'), (53, 'ref')])
c(p, 59, 'prep', '/wɪð/', '和；跟', '介词', [(61, 'po'), (63, 'po'), (56, 'p')], 'talk about sth with sb 和某人谈论某事')
c(p, 60, 'poss', '/jɔː/', '你的', '限定词', [(61, 'po'), (63, 'po')])
c(p, 61, 'n', '/ˈfæməli/', '家人；家庭', '介词宾语', [(59, 'pr'), (63, 'po')])
c(p, 62, 'conj', '/ənd/', '和', '连词', [(61, 'po'), (63, 'po')])
c(p, 63, 'np', '/frendz/', '朋友', '介词宾语', [(59, 'pr'), (61, 'po')])
c(p, 64, 'vimp', '/ɪnˈkʌrɪdʒ/', '鼓励', '谓语', [(65, 'o'), (67, 'oc', 'to remind you of your goals', 'oc')], 'encourage sb to do sth 鼓励某人做某事', '祈使句')
c(p, 65, 'obj', '/ðəm/', '他们（指你的家人和朋友）', '宾语', [(64, 'p'), (61, 'ref', 'your family and friends', 'ref')])
c(p, 66, 'part', '/tə/', '（不定式符号）', '不定式', [(67, 'oc', 'to remind you of your goals', 'oc')])
c(p, 67, 'vinf', '/rɪˈmaɪnd/', '提醒', '宾语补足语', [(66, 'inf'), (68, 'o'), (71, 'ad', 'of your goals', 'pp')], REM)
c(p, 68, 'obj', '/juː/', '你', '宾语', [(67, 'oc')], REM)
c(p, 69, 'prep', '/əv/', '（remind sb of sth 提醒某人某事）', '介词', [(71, 'po', 'your goals', 'po'), (67, 'oc')], REM)
c(p, 70, 'poss', '/jɔː/', '你的', '限定词', [(71, 'po')])
c(p, 71, 'np', '/ɡəʊlz/', '目标', '介词宾语', [(69, 'pr'), (70, 'det')], REM)
c(p, 72, 'soadv', '/səʊ/', '那么', '状语', [(79, 'p')], wb='引出最后两个问题，转过来问读文章的你')
c(p, 73, 'whdet', '/wɒt/', '什么（样的）', '限定词', [(74, 'o')], wb='what 修饰 resolutions：什么样的决心')
c(p, 74, 'np', '/ˌrezəˈluːʃnz/', '决心', '宾语', [(79, 'p'), (73, 'det')], MAKER)
c(p, 75, 'goaux', '/ɑː/', '（be going to 打算）', '助动词', [(76, 's'), (79, 'p')], GOING, '特殊疑问句：疑问词 + are + 主语 + going to + 动词原形')
c(p, 76, 'subj', '/juː/', '你（读文章的人）', '主语', [(75, 'aux'), (79, 'p')], wb='问读这篇文章的你')
c(p, 77, 'going', '/ˈɡəʊɪŋ/', '（be going to 打算）', '助动词', [(76, 's'), (79, 'p')], GOING, '说已经打算好、还没去做的事')
c(p, 78, 'goto', '/tə/', '（be going to 打算）', '助动词', [(76, 's'), (79, 'p')], GOING)
c(p, 79, 'vbare', '/meɪk/', '下（决心）', '谓语', [(76, 's'), (75, 'aux'), (74, 'o')], MAKER, '问打算：你打算下什么决心？')
c(p, 80, 'howq', '/haʊ/', '怎样', '状语', [(85, 'p')])
c(p, 81, 'goaux', '/ɑː/', '（be going to 打算）', '助动词', [(82, 's'), (85, 'p')], GOING)
c(p, 82, 'subj', '/juː/', '你（读文章的人）', '主语', [(81, 'aux'), (85, 'p')])
c(p, 83, 'going', '/ˈɡəʊɪŋ/', '（be going to 打算）', '助动词', [(82, 's'), (85, 'p')], GOING, '说已经打算好、还没去做的事')
c(p, 84, 'goto', '/tə/', '（be going to 打算）', '助动词', [(82, 's'), (85, 'p')], GOING)
c(p, 85, 'vbare', '/kiːp/', '坚持；遵守', '谓语', [(82, 's'), (81, 'aux'), (86, 'o')], 'keep a resolution 坚持决心')
c(p, 86, 'obj', '/ðəm/', '它们（指你的决心）', '宾语', [(85, 'p'), (74, 'ref')])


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
