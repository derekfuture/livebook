"""u3same 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u3same/mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：形容词、副词比较级（-er than、more … than、as … as、less … than）。
书后词汇表（PDF 第 122–123 页 Vocabulary in Each Unit，课文所在的印刷 26–27 页）在 PDF 上核对过字体：
  黑体、要会用：difference、mirror、interest、novel（26 页），sense、humour、opinion、less、honest（27 页）；
  不是黑体：forum、alike（26 页），straightforward（27 页）；短语 thanks to、make a mistake（27 页）；
  人名：Matt、Stephen（26 页），Diana（27 页）。课文里用到本单元前面的黑体词：shy、outgoing（22 页）、serious（24 页）；短语 as … as …（23 页）。"""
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
     'rea': 'reason adverbial · 原因状语', 'ma': 'manner adverbial · 方式状语', 'pua': 'purpose adverbial · 目的状语', 'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词',
     'aux': 'auxiliary verb · 助动词', 'mv': 'modal verb · 情态动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词',
     'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'fs': 'formal subject · 形式主语', 'rs': 'real subject · 真正的主语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语',
     'ocl': 'object clause · 宾语从句', 'avcl': 'adverbial clause · 状语从句', 'prt': 'particle · 小品词', 'ie': 'independent element · 独立成分', 'ap': 'appositive · 同位语',
     'ref': 'referent · 指代对象', 'voc': 'vocative · 呼语', 'exc': 'exclamation · 感叹语', 'ds': 'direct speech · 直接引语', 'pa': 'place adverbial · 地点状语', 'fo': 'formal object · 形式宾语', 'gr': 'greeting · 问候语', 'rcl': 'relative clause · 定语从句', 'qw': 'question word · 疑问词'}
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
def name(p, i0, i1, pos, ipa, mean, head, se, lk, ch=None, wb=None):
    for i in range(i0, i1 + 1): c(p, i, pos, ipa, mean, se, lk, ch, wb, grp=list(range(i0, i1 + 1)), head=head)
PL.update({'ord': ('num', 'Ordinal Numeral · 序数词'), 'auxdoes': ('aux', 'Auxiliary Verb · 助动词 does（构成否定）'), 'conjlike': ('conj', 'Conjunction · 连词（like = as if）'), 'prepin': ('prep', 'Preposition · 介词')})
S.update({'pcl': 'predicative clause · 表语从句'}); ZH.update({'pcl': '表语从句'})
PL.update({'advcmp': ('adv', 'Adverb (Comparative) · 副词比较级'), 'adjcmp': ('adj', 'Adjective (Comparative) · 形容词比较级'),
           'advmore': ('adv', 'Adverb · 副词（more + 形容词：构成比较级）'), 'detmore': ('det', 'Determiner (Comparative) · 限定词（many 的比较级：更多的）'),
           'advless': ('adv', 'Adverb · 副词（less + 形容词：没那么……）'), 'than': ('conj', 'Subordinating Conjunction · 从属连词（引导比较状语从句）'),
           'asadv': ('adv', 'Adverb · 副词（as … as 里的第一个 as）'), 'asprep': ('prep', 'Preposition · 介词（as … as 里的第二个 as）'),
           'rel': ('pron', 'Relative Pronoun · 关系代词（引导定语从句）'), 'recip': ('pron', 'Reciprocal Pronoun · 相互代词'), 'recipposs': ('pron', 'Reciprocal Pronoun (Possessive) · 相互代词所有格'),
           'linking': ('verb', 'Linking Verb (-ing Form) · 系动词 -ing 形式（现在进行时）'), 'whq': ('pron', 'Wh-word · 疑问代词'), 'kindof': ('adv', 'Adverb Phrase · 副词短语 kind of 的一部分'),
           'thanksto': ('prep', 'Preposition Phrase · 介词短语 thanks to 的一部分'), 'genyou': ('pron', 'Subject Pronoun · 主格代词（泛指任何人）'), 'aux_do': ('aux', 'Auxiliary Verb · 助动词 do（构成疑问句）'),
           'dosub': ('aux', 'Auxiliary Verb · 助动词（代替前面的动词）'), 'vprog': ('verb', 'Verb (-ing Form) · 动词 -ing 形式（现在进行时）'), 'isaux': ('aux', 'Auxiliary Verb · 助动词 be（构成现在进行时）'),
           'both': ('pron', 'Pronoun · 代词'), 'auxis': ('verb', 'Linking Verb · 系动词（is 后面省略了 straightforward）')})
S.update({'ger_s': 'subject · 主语'}); ZH.update({'ger_s': '主语'})
BOLD = '词汇表黑体词，要会用'

# ── 第 1 段（Tom）
p = 'p1'
c(p, 0, 'detd', '/sʌm/', '有些；一些', '限定词', [(1, 's')], 'some people … some other people … 有些人……另一些人……')
c(p, 1, 'n', '/ˈpiːpl/', '人', '主语', [(0, 'det'), (2, 'p')], 'some people 有些人', 'people 是 person 的复数，后面的动词用复数形式')
c(p, 2, 'vpres', '/θɪŋk/', '认为', '谓语', [(1, 's'), (4, 'ocl', 'that friends should be alike', 'ocl')], 'think that … 认为……')
c(p, 3, 'sub', '/ðət/', '（引导宾语从句）', '连词', [(4, 'ocl', 'that friends should be alike', 'ocl'), (2, 'p')], wb='that 引出 think 的内容，口语里常常省略')
c(p, 4, 'np', '/frendz/', '朋友', '主语', [(5, 'mv'), (6, 'lv'), (7, 'pv')], wb='friend 的复数')
c(p, 5, 'modal', '/ʃʊd/', '应该', '情态动词', [(4, 's'), (6, 'lv')], wb='should 后面用动词原形')
c(p, 6, 'link', '/bi/', '是', '系动词', [(4, 's'), (5, 'mv'), (7, 'pv')], wb='should 后面用原形 be')
c(p, 7, 'adj', '/əˈlaɪk/', '相像的；相似的', '表语', [(4, 's'), (6, 'lv')], 'be alike 相像', 'alike 只放在 be 后面作表语，不放在名词前面')
c(p, 8, 'but', '/bʌt/', '但是', '连词', [(12, 'p'), (2, 'p')], wb='but 连接两种相反的看法')
c(p, 9, 'detd', '/sʌm/', '有些；一些', '限定词', [(11, 's')], 'some other people 另一些人')
c(p, 10, 'adj', '/ˈʌðə/', '另外的；其他的', '定语', [(11, 's')], 'some other people 另一些人')
c(p, 11, 'n', '/ˈpiːpl/', '人', '主语', [(9, 'det'), (10, 'at'), (12, 'p')], 'some other people 另一些人')
c(p, 12, 'vpres', '/θɪŋk/', '认为', '谓语', [(11, 's'), (14, 'ocl', 'that friends should be different', 'ocl')], 'think that … 认为……')
c(p, 13, 'sub', '/ðət/', '（引导宾语从句）', '连词', [(14, 'ocl', 'that friends should be different', 'ocl'), (12, 'p')])
c(p, 14, 'np', '/frendz/', '朋友', '主语', [(15, 'mv'), (16, 'lv'), (17, 'pv')])
c(p, 15, 'modal', '/ʃʊd/', '应该', '情态动词', [(14, 's'), (16, 'lv')])
c(p, 16, 'link', '/bi/', '是', '系动词', [(14, 's'), (15, 'mv'), (17, 'pv')])
c(p, 17, 'adj', '/ˈdɪfrənt/', '不同的；不一样的', '表语', [(14, 's'), (16, 'lv')], 'be different 不一样', 'different → difference 差异（' + BOLD + '）')
c(p, 18, 'whq', '/wɒt/', '什么', '宾语', [(19, 'aux'), (21, 'p')], wb='What do you think? 你怎么想？（中文说“怎么想”，英语用 what）')
c(p, 19, 'aux_do', '/duː/', '（构成疑问句）', '助动词', [(20, 's'), (21, 'p')])
c(p, 20, 'subj', '/juː/', '你（读帖子的人）', '主语', [(19, 'aux'), (21, 'p')], wb='Tom 在论坛上问读到帖子的每一个人')
c(p, 21, 'v', '/θɪŋk/', '认为；想', '谓语', [(20, 's'), (18, 'o'), (19, 'aux')], 'What do you think? 你怎么想？', 'do 后面用动词原形')
c(p, 22, 'modal', '/ʃʊd/', '应该', '情态动词', [(23, 's'), (24, 'lv')], wb='情态动词放到主语前面，构成一般疑问句')
c(p, 23, 'np', '/frendz/', '朋友', '主语', [(22, 'mv'), (24, 'lv'), (25, 'pv')])
c(p, 24, 'link', '/bi/', '是', '系动词', [(23, 's'), (25, 'pv'), (27, 'pv')])
c(p, 25, 'adj', '/ˈsɪmələ/', '相似的', '表语', [(23, 's'), (24, 'lv'), (26, 'cj'), (27, 'pv')], 'be similar 相似', 'similar 和 alike 意思相近')
c(p, 26, 'conj', '/ɔː/', '还是', '连词', [(25, 'pv'), (27, 'pv')], wb='选择疑问句：similar or different？回答时选一个，不用 yes / no')
c(p, 27, 'adj', '/ˈdɪfrənt/', '不同的', '表语', [(23, 's'), (24, 'lv'), (26, 'cj')])

# ── 第 2 段（Matt）
p = 'p2'
c(p, 0, 'subj', '/aɪ/', '我（Matt）', '主语', [(1, 'p')])
c(p, 1, 'vpres', '/θɪŋk/', '认为', '谓语', [(0, 's'), (4, 'ocl', 'a good friend is like a mirror', 'ocl')], wb='think 后面的宾语从句省略了 that')
c(p, 2, 'a', '/ə/', '一个', '冠词', [(4, 's')])
c(p, 3, 'adj', '/ɡʊd/', '好的', '定语', [(4, 's')], 'a good friend 一个好朋友')
c(p, 4, 'n', '/frend/', '朋友', '主语', [(2, 'art'), (3, 'at'), (5, 'lv')])
c(p, 5, 'linkpres', '/ɪz/', '是', '系动词', [(4, 's'), (8, 'pv', 'like a mirror', 'pv')])
c(p, 6, 'prep', '/laɪk/', '像', '介词', [(8, 'po', 'a mirror', 'po'), (5, 'lv')], 'be like … 像……', 'like 在这里是介词：像')
c(p, 7, 'a', '/ə/', '一面', '冠词', [(8, 'po')])
c(p, 8, 'n', '/ˈmɪrə/', '镜子', '介词宾语', [(6, 'pr'), (7, 'art')], 'be like a mirror 像一面镜子', BOLD)
c(p, 9, 'genyou', '/juː/', '你；人们（泛指任何人）', '主语', [(10, 'mv'), (11, 'p')], wb='这里的 you 不是指哪一个人，是泛指“任何人”')
c(p, 10, 'modal', '/kən/', '能；可以', '情态动词', [(9, 's'), (11, 'p')])
c(p, 11, 'v', '/ˌʌndəˈstænd/', '理解；了解', '谓语', [(9, 's'), (10, 'mv'), (12, 'o'), (14, 'ma', 'by knowing their friends', 'ma')], 'understand people 了解一个人')
c(p, 12, 'n', '/ˈpiːpl/', '人', '宾语', [(11, 'p')])
c(p, 13, 'prep', '/baɪ/', '通过（……的方式）', '介词', [(14, 'po', 'knowing their friends', 'po'), (11, 'p')], 'by doing sth 通过做某事')
c(p, 14, 'ger', '/ˈnəʊɪŋ/', '了解；认识', '介词宾语', [(13, 'pr'), (16, 'o', 'their friends', 'o')], 'by knowing … 通过了解……', '介词 by 后面用动名词')
c(p, 15, 'poss', '/ðeə/', '他们的（那些人的）', '限定词', [(16, 'o'), (12, 'ref')])
c(p, 16, 'np', '/frendz/', '朋友', '宾语', [(14, 'po'), (15, 'det')])
c(p, 17, 'poss', '/maɪ/', '我的', '限定词', [(18, 's')])
c(p, 18, 'n', '/frend/', '朋友', '主语', [(17, 'det'), (19, 'ap'), (20, 'lv')], 'my friend, Stephen 我的朋友 Stephen')
c(p, 19, 'person', '/ˈstiːvən/', 'Stephen（斯蒂芬，人名）', '同位语', [(18, 's')], wb='Stephen 和 my friend 说的是同一个人；ph 读 /v/；书后词汇表人名（印刷 26 页）')
c(p, 20, 'linkpres', '/ɪz/', '是', '系动词', [(18, 's'), (23, 'pv', 'a great example', 'pv')])
c(p, 21, 'a', '/ə/', '一个', '冠词', [(23, 'pv')])
c(p, 22, 'adj', '/ɡreɪt/', '很好的；极好的', '定语', [(23, 'pv')], 'a great example 一个很好的例子')
c(p, 23, 'n', '/ɪɡˈzɑːmpl/', '例子', '表语', [(18, 's'), (20, 'lv'), (21, 'art'), (22, 'at')], 'a great example 一个很好的例子')
c(p, 24, 'subj', '/wiː/', '我们（Matt 和 Stephen）', '主语', [(26, 'p')])
c(p, 25, 'adv', '/ˈɒfn/', '常常', '状语', [(26, 'p')], wb='频度副词放在行为动词前面')
c(p, 26, 'vpres', '/hæŋ/', '闲逛；待在一起', '谓语', [(24, 's'), (27, 'prt'), (28, 'ad'), (25, 'ad')], 'hang out (together) （一起）出去玩；待在一起')
c(p, 27, 'prt', '/aʊt/', '（hang out 出去玩）', '小品词', [(26, 'p')], 'hang out 出去玩；闲逛')
c(p, 28, 'adv', '/təˈɡeðə/', '一起', '状语', [(26, 'p')], 'hang out together 一起出去玩')
c(p, 29, 'sub', '/bɪˈkɒz/', '因为', '连词', [(31, 'p'), (26, 'p')], wb='because 引导原因状语从句：为什么常常一起玩')
c(p, 30, 'subj', '/wiː/', '我们', '主语', [(31, 'p')])
c(p, 31, 'vpres', '/hæv/', '有', '谓语', [(30, 's'), (33, 'o', 'similar hobbies', 'o'), (35, 'o')])
c(p, 32, 'adj', '/ˈsɪmələ/', '相似的', '定语', [(33, 'o'), (35, 'o')], 'similar hobbies and interests 相似的爱好和兴趣')
c(p, 33, 'np', '/ˈhɒbiz/', '爱好', '宾语', [(31, 'p'), (32, 'at'), (34, 'cj'), (35, 'o')], wb='hobby 的复数（y → ies）')
c(p, 34, 'conj', '/ənd/', '和', '连词', [(33, 'o'), (35, 'o')])
c(p, 35, 'np', '/ˈɪntrəsts/', '兴趣', '宾语', [(31, 'p'), (32, 'at'), (33, 'o')], 'hobbies and interests 爱好和兴趣', BOLD)
c(p, 36, 'prep', '/fə/', '（for example 例如）', '介词', [(37, 'po')], 'for example 例如')
c(p, 37, 'n', '/ɪɡˈzɑːmpl/', '例子（for example 例如）', '介词宾语', [(36, 'pr'), (37, 'ie', 'For example', 'ie')], 'for example 例如', 'For example 在句首，引出前面那句话的例子')
c(p, 38, 'subj', '/wiː/', '我们', '主语', [(40, 'p'), (39, 'ap')])
c(p, 39, 'both', '/bəʊθ/', '两个都', '同位语', [(38, 's'), (40, 'p')], wb='both 放在主语 we 后面：我们两个都……')
c(p, 40, 'vpres', '/lʌv/', '热爱；喜欢', '谓语', [(38, 's'), (41, 'o')], 'love sport 热爱运动')
c(p, 41, 'nu', '/spɔːt/', '体育运动', '宾语', [(40, 'p')], 'love sport 热爱运动', '英式英语说 sport，美式常说 sports')
c(p, 42, 'subj', '/hiː/', '他（Stephen）', '主语', [(43, 'p'), (19, 'ref')])
c(p, 43, 'vpres3', '/pleɪz/', '打（球）', '谓语', [(42, 's'), (44, 'o'), (45, 'ad', 'better than I do', 'ad')], 'play badminton 打羽毛球', '球类运动前面不加 the')
c(p, 44, 'nu', '/ˈbædmɪntən/', '羽毛球（运动）', '宾语', [(43, 'p')], 'play badminton 打羽毛球')
c(p, 45, 'advcmp', '/ˈbetə/', '（打得）更好：Stephen 比 Matt 好', '状语', [(43, 'p'), (46, 'cj'), (47, 's')], 'better than … 比……好', 'well → better → best；修饰动词 plays，是副词')
c(p, 46, 'than', '/ðən/', '比', '连词', [(45, 'ad'), (47, 'ad', 'than I do', 'ad')], 'better than … 比……好', 'than 引出被比的一方：这里是 I（Matt）；Stephen 打得好，Matt 差一些')
c(p, 47, 'subj', '/aɪ/', '我（Matt）', '主语', [(48, 'aux'), (46, 'cj')])
c(p, 48, 'dosub', '/duː/', '（代替 play badminton）', '助动词', [(47, 's'), (43, 'p')], wb='than I do = than I play badminton，do 代替前面的动词短语，不再重复')
c(p, 49, 'conj', '/səʊ/', '所以', '连词', [(52, 'p')], wb='so 引出结果：他打得更好，所以总是他赢')
c(p, 50, 'subj', '/hiː/', '他（Stephen）', '主语', [(52, 'p')])
c(p, 51, 'adv', '/ˈɔːlweɪz/', '总是', '状语', [(52, 'p')], wb='频度副词：每一次都')
c(p, 52, 'vpres3', '/wɪnz/', '赢', '谓语', [(50, 's'), (51, 'ad'), (54, 'o', 'our matches', 'o')], 'win a match 赢一场比赛')
c(p, 53, 'poss', '/ˈaʊə/', '我们的', '限定词', [(54, 'o')])
c(p, 54, 'np', '/ˈmætʃɪz/', '比赛', '宾语', [(52, 'p'), (53, 'det')], wb='match 的复数（-ch 后面加 es）')
c(p, 55, 'prep', '/bɪˈkɒz/', '因为（because of）', '介词', [(57, 'po'), (59, 'p')], 'because of … 因为……', 'because of 后面跟名词、代词；because 后面跟句子')
c(p, 56, 'prep', '/əv/', '（because of 因为）', '介词', [(55, 'pr'), (57, 'po')], 'because of … 因为……')
c(p, 57, 'dempr', '/ðæt/', '那（指上一句：总是他赢）', '介词宾语', [(55, 'pr'), (52, 'ref')], 'because of that 因为这个')
c(p, 58, 'subj', '/aɪ/', '我（Matt）', '主语', [(59, 'p')])
c(p, 59, 'vpres', '/traɪ/', '努力；尽力', '谓语', [(58, 's'), (60, 'ad'), (63, 'avcl', 'when I practise', 'avcl')], 'try hard 努力', 'try harder 更努力')
c(p, 60, 'advcmp', '/ˈhɑːdə/', '更努力地（比以前的 Matt 更努力）', '状语', [(59, 'p')], 'try harder 更努力', 'hard → harder → hardest；修饰动词 try，是副词；没有 than，比的是 Matt 自己：以前和现在')
c(p, 61, 'sub', '/wen/', '当……的时候', '连词', [(63, 'avcl', 'when I practise', 'avcl'), (59, 'p')], wb='when 引导时间状语从句')
c(p, 62, 'subj', '/aɪ/', '我', '主语', [(63, 'p')])
c(p, 63, 'vpres', '/ˈpræktɪs/', '练习', '谓语', [(62, 's'), (61, 'cj')], wb='英式拼写 practise 是动词，practice 是名词；美式都写 practice')
c(p, 64, 'conj', '/ənd/', '而且', '连词', [(59, 'p'), (67, 'lv')])
c(p, 65, 'adv', '/naʊ/', '现在', '时间状语', [(67, 'lv')])
c(p, 66, 'imaux', '/aɪm/', '我（Matt）+ 正在（I am）', '主语＋助动词', [(67, 'lv', 'I’m getting', 'lv'), (68, 'pv')], wb='I’m = I am；am + getting 构成现在进行时：正在变得')
c(p, 67, 'linking', '/ˈɡetɪŋ/', '变得', '系动词', [(66, 's'), (68, 'pv'), (70, 'po', 'at badminton', 'ad')], 'get better at … 在……方面变得更好', 'get 在这里是系动词，后面跟形容词：变得……')
c(p, 68, 'adjcmp', '/ˈbetə/', '更好的（比以前的 Matt 更好）', '表语', [(67, 'lv'), (70, 'ad', 'at badminton', 'ad')], 'get better at … 在……方面变得更好', 'good → better → best；跟在系动词 get 后面，是形容词；没有 than，比的是 Matt 自己：以前和现在')
c(p, 69, 'prep', '/ət/', '在……方面', '介词', [(70, 'po'), (68, 'pv')], 'be good at / get better at … 擅长／越来越擅长……')
c(p, 70, 'nu', '/ˈbædmɪntən/', '羽毛球（运动）', '介词宾语', [(69, 'pr')])

# ── 第 3 段（Matt）
p = 'p3'
c(p, 0, 'person', '/ˈstiːvən/', 'Stephen（斯蒂芬，人名）', '主语', [(1, 'cj'), (2, 's'), (3, 'lv')], wb='书后词汇表人名（印刷 26 页）')
c(p, 1, 'conj', '/ənd/', '和', '连词', [(0, 's'), (2, 's')], wb='Stephen and I：说到自己和别人时，礼貌上把 I 放在后面')
c(p, 2, 'subj', '/aɪ/', '我（Matt）', '主语', [(0, 's'), (3, 'lv')])
c(p, 3, 'linkpres', '/ɑː/', '是', '系动词', [(0, 's'), (2, 's'), (4, 'pv')])
c(p, 4, 'adj', '/ˈsɪmələ/', '相似的', '表语', [(3, 'lv'), (7, 'ad', 'in other ways', 'ad')], 'be similar in … 在……方面相似')
c(p, 5, 'prep', '/ɪn/', '在……方面', '介词', [(7, 'po', 'other ways', 'po'), (4, 'pv')], 'in other ways 在其他方面')
c(p, 6, 'adj', '/ˈʌðə/', '其他的', '定语', [(7, 'po')], 'in other ways 在其他方面')
c(p, 7, 'np', '/weɪz/', '方面', '介词宾语', [(5, 'pr'), (6, 'at')], 'in other ways 在其他方面', 'way 在这里是“方面”，不是“路”')
c(p, 8, 'subj', '/hiː/', '他（Stephen）', '主语', [(9, 'lv'), (0, 'ref')])
c(p, 9, 'linkpres', '/ɪz/', '是', '系动词', [(8, 's'), (11, 'pv')])
c(p, 10, 'asadv', '/əz/', '一样（地）', '状语', [(11, 'pv'), (12, 'pr')], 'as + 形容词 + as … 和……一样……', '第一个 as 是副词，说程度')
c(p, 11, 'adj', '/ˈsɪəriəs/', '认真的；严肃的', '表语', [(8, 's'), (9, 'lv'), (10, 'ad'), (12, 'pr')], 'as serious as me 和我一样认真', '本单元的黑体词（印刷 24 页）；as … as 中间用形容词原级；Stephen 和 Matt 一样认真，两人程度相同，没有谁更认真')
c(p, 12, 'asprep', '/əz/', '和……（一样）', '介词', [(13, 'po'), (10, 'ad')], 'as + 形容词 + as … 和……一样……', '第二个 as 引出比较的对象 me（Matt）；后面跟宾格 me，也可以说 as serious as I am')
c(p, 13, 'obj', '/miː/', '我（Matt）', '介词宾语', [(12, 'pr')])
c(p, 14, 'sub', '/wen/', '当……的时候', '连词', [(17, 'avcl', 'When we aren’t playing sport', 'avcl'), (20, 'p')], wb='when 引导时间状语从句')
c(p, 15, 'subj', '/wiː/', '我们', '主语', [(16, 'aux'), (17, 'p')])
c(p, 16, 'arent', '/ɑːnt/', '（构成现在进行时的否定）', '助动词', [(17, 'p')], wb='aren’t = are not；are not + playing：不在打（球）的时候')
c(p, 17, 'vprog', '/ˈpleɪɪŋ/', '做（运动）', '谓语', [(15, 's'), (16, 'aux'), (18, 'o')], 'play sport 做运动')
c(p, 18, 'nu', '/spɔːt/', '体育运动', '宾语', [(17, 'p')])
c(p, 19, 'subj', '/wiː/', '我们', '主语', [(20, 'p')])
c(p, 20, 'vpres', '/ɪnˈdʒɔɪ/', '喜欢；享受', '谓语', [(19, 's'), (21, 'o'), (22, 'ad')], 'enjoy doing sth 喜欢做某事', 'enjoy 后面用动词 -ing 形式')
c(p, 21, 'ger', '/ˈriːdɪŋ/', '读书；阅读', '宾语', [(20, 'p'), (22, 'ad')], 'enjoy reading 喜欢读书')
c(p, 22, 'adv', '/təˈɡeðə/', '一起', '状语', [(21, 'o')], 'read together 一起读书')
c(p, 23, 'subj', '/aɪ/', '我（Matt）', '主语', [(24, 'p')])
c(p, 24, 'vpres', '/riːd/', '读', '谓语', [(23, 's'), (27, 'o', 'more history books', 'o'), (28, 'ad', 'than he does', 'ad')], wb='一般现在时：平时的习惯')
c(p, 25, 'detmore', '/mɔː/', '更多的（Matt 读得比 Stephen 多）', '定语', [(27, 'o'), (28, 'cj')], 'more … than … 比……多', 'many / much → more → most')
c(p, 26, 'nattr', '/ˈhɪstri/', '历史（的）', '定语', [(27, 'o')], 'history book 历史书')
c(p, 27, 'np', '/bʊks/', '书', '宾语', [(24, 'p'), (25, 'at'), (26, 'at')], 'history books 历史书')
c(p, 28, 'than', '/ðən/', '比', '连词', [(25, 'at'), (29, 'ad', 'than he does', 'ad')], 'more … than … 比……多', 'than 引出被比的一方：这里是 he（Stephen）；Matt 的历史书多，Stephen 的少')
c(p, 29, 'subj', '/hiː/', '他（Stephen）', '主语', [(30, 'aux'), (28, 'cj')])
c(p, 30, 'dosub', '/dʌz/', '（代替 reads history books）', '助动词', [(29, 's'), (24, 'p')], wb='than he does = than he reads history books；主语是 he，所以用 does')
c(p, 31, 'conj', '/ənd/', '而', '连词', [(24, 'p'), (33, 'p')], wb='and 连接两个分句：我读历史书多，他读小说多')
c(p, 32, 'subj', '/hiː/', '他（Stephen）', '主语', [(33, 'p')])
c(p, 33, 'vpres3', '/riːdz/', '读', '谓语', [(32, 's'), (37, 'o', 'a lot of novels', 'o')])
c(p, 34, 'a', '/ə/', '（a lot of 许多）', '冠词', [(35, 'at')], 'a lot of … 许多……')
c(p, 35, 'n', '/lɒt/', '许多（a lot of）', '定语', [(34, 'art'), (36, 'pr'), (37, 'o')], 'a lot of … 许多……', 'a lot of 后面可以跟可数名词复数，也可以跟不可数名词')
c(p, 36, 'prep', '/əv/', '（a lot of 许多）', '介词', [(35, 'at'), (37, 'o')], 'a lot of … 许多……')
c(p, 37, 'np', '/ˈnɒvlz/', '小说', '宾语', [(33, 'p'), (35, 'at')], 'a lot of novels 很多小说', BOLD)
c(p, 38, 'subj', '/wiː/', '我们', '主语', [(40, 'p')])
c(p, 39, 'adv', '/ˈɒfn/', '常常', '状语', [(40, 'p')])
c(p, 40, 'vpres', '/ʃeə/', '分享', '谓语', [(38, 's'), (39, 'ad'), (42, 'o', 'interesting books', 'o'), (44, 'ad', 'with each other', 'ad')], 'share sth with sb 和某人分享某物')
c(p, 41, 'adj', '/ˈɪntrəstɪŋ/', '有趣的', '定语', [(42, 'o')], wb='-ing 形容词说事物：有趣的（interested 说人：感兴趣的）')
c(p, 42, 'np', '/bʊks/', '书', '宾语', [(40, 'p'), (41, 'at')])
c(p, 43, 'prep', '/wɪð/', '和；同', '介词', [(44, 'po', 'each other', 'po'), (40, 'p')], 'share sth with sb 和某人分享某物')
c(p, 44, 'recip', '/iːtʃ ˈʌðə/', '彼此；互相', '介词宾语', [(43, 'pr')], 'each other 互相；彼此', 'each other 是一个相互代词：你给我、我给你')
c(p, 45, 'recip', '/iːtʃ ˈʌðə/', '彼此；互相', '介词宾语', [(43, 'pr')], 'each other 互相；彼此')

# ── 第 4 段（Diana）
p = 'p4'
c(p, 0, 'subj', '/aɪ/', '我（Diana）', '主语', [(1, 'aux'), (2, 'p')])
c(p, 1, 'dont', '/dəʊnt/', '不（do not）', '助动词', [(0, 's'), (2, 'p')], wb='don’t = do not；后面用动词原形')
c(p, 2, 'v', '/əˈɡriː/', '同意', '谓语', [(0, 's'), (1, 'aux')], 'I don’t agree. 我不同意。', 'Diana 不同意上面 Matt 的看法')
c(p, 3, 'prep', '/fə/', '对……来说', '介词', [(4, 'po')], 'for me 对我来说')
c(p, 4, 'obj', '/miː/', '我（Diana）', '介词宾语', [(3, 'pr'), (4, 'ad', 'For me', 'ad')], 'for me 对我来说')
c(p, 5, 'np', '/frendz/', '朋友', '主语', [(8, 'rcl', 'who are different', 'rcl'), (9, 'p')], wb='后面的 who are different 修饰 friends：说的是哪样的朋友')
c(p, 6, 'rel', '/huː/', '（指 friends）', '主语', [(5, 'at'), (7, 'lv'), (8, 'rcl', 'who are different', 'rcl')], wb='who 引导定语从句，指人；在从句里作主语')
c(p, 7, 'linkpres', '/ɑː/', '是', '系动词', [(6, 's'), (8, 'pv')])
c(p, 8, 'adj', '/ˈdɪfrənt/', '不同的；不一样的', '表语', [(6, 's'), (7, 'lv')], 'be different from … 和……不一样')
c(p, 9, 'vpres', '/meɪk/', '使；让', '谓语', [(5, 's'), (10, 'o'), (11, 'oc')], 'make sb + 形容词 使某人……')
c(p, 10, 'obj', '/miː/', '我', '宾语', [(9, 'p'), (11, 'oc')], 'make me better 让我变得更好')
c(p, 11, 'adjcmp', '/ˈbetə/', '更好的（比以前的 Diana 更好）', '宾语补足语', [(9, 'p'), (10, 'o')], 'make sb better 让某人变得更好', 'good → better → best；说宾语 me 变成什么样；没有 than，比的是 Diana 自己：以前和现在')
c(p, 12, 'subj', '/aɪ/', '我', '主语', [(13, 'p')])
c(p, 13, 'vpres', '/θɪŋk/', '认为', '谓语', [(12, 's'), (16, 'ocl', 'we should respect', 'ocl')], wb='think 后面的宾语从句省略了 that')
c(p, 14, 'subj', '/wiː/', '我们（所有人）', '主语', [(15, 'mv'), (16, 'p')])
c(p, 15, 'modal', '/ʃʊd/', '应该', '情态动词', [(14, 's'), (16, 'p')])
c(p, 16, 'v', '/rɪˈspekt/', '尊重', '谓语', [(14, 's'), (15, 'mv'), (19, 'o', 'each other’s differences', 'o')], 'respect each other’s differences 尊重彼此的差异')
c(p, 17, 'recipposs', '/iːtʃ ˈʌðəz/', '彼此的', '定语', [(19, 'o')], 'each other’s 彼此的')
c(p, 18, 'recipposs', '/iːtʃ ˈʌðəz/', '彼此的', '定语', [(19, 'o')], 'each other’s 彼此的', 'other’s 是所有格：彼此的')
c(p, 19, 'np', '/ˈdɪfrənsɪz/', '差异；不同之处', '宾语', [(16, 'p'), (18, 'at')], 'respect each other’s differences 尊重彼此的差异', 'different → difference；' + BOLD)
c(p, 20, 'conj', '/ənd/', '和；并且', '连词', [(16, 'p'), (21, 'p')])
c(p, 21, 'v', '/lɜːn/', '学习', '谓语', [(14, 's'), (15, 'mv'), (23, 'ad', 'from each other', 'ad')], 'learn from sb 向某人学习', 'should 后面的两个动词 respect 和 learn 由 and 连接')
c(p, 22, 'prep', '/frəm/', '向；从', '介词', [(23, 'po', 'each other', 'po'), (21, 'p')], 'learn from each other 互相学习')
c(p, 23, 'recip', '/iːtʃ ˈʌðə/', '彼此；互相', '介词宾语', [(22, 'pr')], 'learn from each other 互相学习')
c(p, 24, 'recip', '/iːtʃ ˈʌðə/', '彼此；互相', '介词宾语', [(22, 'pr')], 'learn from each other 互相学习')
c(p, 25, 'prep', '/fə/', '（for example 例如）', '介词', [(26, 'po')], 'for example 例如')
c(p, 26, 'n', '/ɪɡˈzɑːmpl/', '例子（for example 例如）', '介词宾语', [(25, 'pr'), (26, 'ie', 'For example', 'ie')], 'for example 例如')
c(p, 27, 'subj', '/aɪ/', '我（Diana）', '主语', [(28, 'lv')])
c(p, 28, 'linkpres', '/æm/', '是', '系动词', [(27, 's'), (31, 'pv')])
c(p, 29, 'kindof', '/kaɪnd/', '有点儿（kind of）', '状语', [(31, 'pv')], 'kind of 有点儿', '口语说法，放在形容词前面')
c(p, 30, 'kindof', '/əv/', '有点儿（kind of）', '状语', [(31, 'pv')], 'kind of 有点儿')
c(p, 31, 'adj', '/ʃaɪ/', '害羞的', '表语', [(27, 's'), (28, 'lv'), (29, 'ad')], 'kind of shy 有点儿害羞', '本单元的黑体词（印刷 22 页）')
c(p, 32, 'but', '/bʌt/', '但是', '连词', [(31, 'pv'), (39, 'pv')], wb='but 把两个人对比起来：我害羞，她外向')
c(p, 33, 'poss', '/maɪ/', '我的', '限定词', [(35, 's')])
c(p, 34, 'adjsup', '/best/', '最好的', '定语', [(35, 's')], 'best friend 最好的朋友', 'good → better → best')
c(p, 35, 'n', '/frend/', '朋友', '主语', [(33, 'det'), (34, 'at'), (37, 'ap', 'Yuan Lei', 'ap'), (38, 'lv')], 'my best friend 我最好的朋友')
name(p, 36, 37, 'person', 'Yuan Lei（拼音）', 'Yuan Lei（人名）', 'Yuan Lei', '同位语', [(35, 's')], wb='和 my best friend 说的是同一个人；中文人名照拼音读')
c(p, 38, 'linkpres', '/ɪz/', '是', '系动词', [(35, 's'), (39, 'pv')])
c(p, 39, 'adj', '/ˌaʊtˈɡəʊɪŋ/', '外向的', '表语', [(35, 's'), (38, 'lv')], wb='out 向外 + going 走：喜欢和人打交道；本单元的黑体词（印刷 22 页）')
c(p, 40, 'subj', '/ʃiː/', '她（Yuan Lei）', '主语', [(41, 'p'), (37, 'ref')])
c(p, 41, 'vpres3', '/hæz/', '有', '谓语', [(40, 's'), (44, 'o', 'a great sense', 'o')], 'have a sense of humour 有幽默感')
c(p, 42, 'a', '/ə/', '一（种）', '冠词', [(44, 'o')], 'a great sense of humour 很强的幽默感')
c(p, 43, 'adj', '/ɡreɪt/', '很强的；极好的', '定语', [(44, 'o')], 'a great sense of humour 很强的幽默感')
c(p, 44, 'n', '/sens/', '感觉；……感', '宾语', [(41, 'p'), (43, 'at'), (46, 'at', 'of humour', 'at')], 'a sense of humour 幽默感', BOLD)
c(p, 45, 'prep', '/əv/', '（a sense of …）', '介词', [(46, 'po'), (44, 'o')], 'a sense of humour 幽默感')
c(p, 46, 'nu', '/ˈhjuːmə/', '幽默', '介词宾语', [(45, 'pr')], 'a sense of humour 幽默感', '英式拼写 humour，美式 humor；' + BOLD)
c(p, 47, 'adv', '/tuː/', '也', '状语', [(41, 'p')], wb='too 放在句末：也（她外向，也有幽默感）')
c(p, 48, 'thanksto', '/θæŋks/', '多亏；由于', '介词', [(50, 'po'), (53, 'lv')], 'thanks to … 多亏……；由于……', '书后词汇表短语（印刷 27 页）')
c(p, 49, 'thanksto', '/tə/', '（thanks to 多亏）', '介词', [(48, 'pr'), (50, 'po')], 'thanks to … 多亏……')
c(p, 50, 'obj', '/hɜː/', '她（Yuan Lei）', '介词宾语', [(48, 'pr'), (37, 'ref')], 'thanks to her 多亏了她')
c(p, 51, 'subj', '/aɪ/', '我（Diana）', '主语', [(52, 'aux'), (53, 'lv')])
c(p, 52, 'isaux', '/æm/', '正在（构成现在进行时）', '助动词', [(51, 's'), (53, 'lv')])
c(p, 53, 'linking', '/bɪˈkʌmɪŋ/', '变得', '系动词', [(51, 's'), (52, 'aux'), (55, 'pv', 'more outgoing', 'pv')], 'become + 形容词 变得……', 'am becoming 正在一点点变得……')
c(p, 54, 'advmore', '/mɔː/', '更', '状语', [(55, 'pv')], 'more outgoing 更外向', '多音节形容词用 more 构成比较级：outgoing → more outgoing；比的是 Diana 自己：以前不太外向，现在更外向')
c(p, 55, 'adj', '/ˌaʊtˈɡəʊɪŋ/', '外向的', '表语', [(51, 's'), (53, 'lv'), (54, 'ad')], 'become more outgoing 变得更外向')
c(p, 56, 'adv', '/naʊ/', '现在', '时间状语', [(58, 'p')])
c(p, 57, 'subj', '/aɪ/', '我', '主语', [(58, 'p')])
c(p, 58, 'vpres', '/θɪŋk/', '认为', '谓语', [(57, 's'), (59, 'ocl', 'meeting new people is really fun', 'ocl')], wb='think 后面的宾语从句省略了 that')
c(p, 59, 'ger', '/ˈmiːtɪŋ/', '结识；认识（新朋友）', '主语', [(61, 'o', 'new people', 'o'), (62, 'lv')], 'meet new people 结识新朋友', '动名词短语 meeting new people 作主语，看作单数，所以用 is')
c(p, 60, 'adj', '/njuː/', '新的', '定语', [(61, 'o')], 'new people 新认识的人')
c(p, 61, 'n', '/ˈpiːpl/', '人', '宾语', [(59, 's'), (60, 'at')])
c(p, 62, 'linkpres', '/ɪz/', '是', '系动词', [(59, 's'), (64, 'pv')])
c(p, 63, 'adv', '/ˈrɪəli/', '真的；非常', '状语', [(64, 'pv')])
c(p, 64, 'nu', '/fʌn/', '乐趣；有趣的事', '表语', [(59, 's'), (62, 'lv'), (63, 'ad')], 'be really fun 真有趣', 'fun 在这里是不可数名词，前面不加 a')

# ── 第 5 段（Diana）
p = 'p5'
c(p, 0, 'subj', '/aɪ/', '我（Diana）', '主语', [(1, 'p')])
c(p, 1, 'vpres', '/hæv/', '有', '谓语', [(0, 's'), (3, 'o', 'another friend', 'o')])
c(p, 2, 'detd', '/əˈnʌðə/', '另一个', '限定词', [(3, 'o')], 'another friend 另一个朋友', 'an + other：（三个及以上里的）又一个；前面说过 Yuan Lei')
c(p, 3, 'n', '/frend/', '朋友', '宾语', [(1, 'p'), (2, 'det'), (5, 'ap', 'Zhang Yong', 'ap')])
name(p, 4, 5, 'person', 'Zhang Yong（拼音）', 'Zhang Yong（人名）', 'Zhang Yong', '同位语', [(3, 'o')], wb='和 another friend 说的是同一个人；中文人名照拼音读')
c(p, 6, 'subj', '/hiː/', '他（Zhang Yong）', '主语', [(7, 'lv'), (5, 'ref')])
c(p, 7, 'linkpres', '/ɪz/', '是', '系动词', [(6, 's'), (9, 'pv')])
c(p, 8, 'adv', '/nɒt/', '不', '状语', [(9, 'pv')])
c(p, 9, 'adj', '/əˈfreɪd/', '害怕的', '表语', [(6, 's'), (7, 'lv'), (11, 'rea', 'to give his opinion', 'rea')], 'be (not) afraid to do sth （不）害怕做某事')
c(p, 10, 'part', '/tə/', '（不定式符号）', '不定式', [(11, 'inf')], 'be afraid to do sth 害怕做某事')
c(p, 11, 'vinf', '/ɡɪv/', '给出；说出', '原因状语', [(10, 'inf'), (13, 'o', 'his opinion', 'o'), (9, 'pv')], 'give one’s opinion 发表看法', '不定式 to give his opinion 跟在 afraid 后面，说怕做什么')
c(p, 12, 'poss', '/hɪz/', '他的', '限定词', [(13, 'o')])
c(p, 13, 'n', '/əˈpɪnjən/', '看法；意见', '宾语', [(11, 'rea'), (12, 'det')], 'give one’s opinion 发表看法', BOLD)
c(p, 14, 'adv', '/ɪˈspeʃəli/', '尤其；特别', '状语', [(17, 'avcl', 'when he thinks', 'avcl')], wb='especially 放在 when 从句前面：尤其是在……的时候')
c(p, 15, 'sub', '/wen/', '当……的时候', '连词', [(17, 'avcl', 'when he thinks', 'avcl')], wb='when 引导时间状语从句')
c(p, 16, 'subj', '/hiː/', '他', '主语', [(17, 'p')])
c(p, 17, 'vpres3', '/θɪŋks/', '认为', '谓语', [(16, 's'), (20, 'ocl', 'I am making a mistake', 'ocl')], wb='think 后面的宾语从句省略了 that')
c(p, 18, 'subj', '/aɪ/', '我（Diana）', '主语', [(19, 'aux'), (20, 'p')])
c(p, 19, 'isaux', '/æm/', '正在（构成现在进行时）', '助动词', [(18, 's'), (20, 'p')])
c(p, 20, 'vprog', '/ˈmeɪkɪŋ/', '犯（错）', '谓语', [(18, 's'), (19, 'aux'), (22, 'o', 'a mistake', 'o')], 'make a mistake 犯错误', 'am making：正在犯错——话说到一半、题做到一半')
c(p, 21, 'a', '/ə/', '一个', '冠词', [(22, 'o')])
c(p, 22, 'n', '/mɪˈsteɪk/', '错误', '宾语', [(20, 'p'), (21, 'art')], 'make a mistake 犯错误', '书后词汇表短语 make a mistake（印刷 27 页）')
c(p, 23, 'subj', '/aɪ/', '我（Diana）', '主语', [(24, 'lv')])
c(p, 24, 'linkpres', '/æm/', '是', '系动词', [(23, 's'), (26, 'pv')])
c(p, 25, 'advless', '/les/', '较少地；没那么（Diana 不如 Zhang Yong 直率）', '状语', [(26, 'pv'), (27, 'cj')], 'less + 形容词 + than … 不如……那么……', 'less 和 more 相反：less straightforward 没那么直率；' + BOLD)
c(p, 26, 'adj', '/ˌstreɪtˈfɔːwəd/', '直率的；坦率的', '表语', [(23, 's'), (24, 'lv'), (25, 'ad')], 'less straightforward than … 不如……直率', 'straight 直的 + forward 向前：有话直说')
c(p, 27, 'than', '/ðən/', '比', '连词', [(25, 'ad'), (28, 'ad', 'than he is', 'ad')], 'less … than … 不如……', 'than 引出被比的一方：这里是 he（Zhang Yong）；他更直率，Diana 没他那么直率')
c(p, 28, 'subj', '/hiː/', '他（Zhang Yong）', '主语', [(29, 'lv'), (27, 'cj')])
c(p, 29, 'auxis', '/ɪz/', '是', '系动词', [(28, 's')], wb='than he is = than he is straightforward，后面省略了 straightforward')
c(p, 30, 'but', '/bʌt/', '但是', '连词', [(26, 'pv'), (33, 'pv')], wb='but 表转折：我没他那么直率，但我很高兴有他这个朋友')
c(p, 31, 'subj', '/aɪ/', '我', '主语', [(32, 'lv')])
c(p, 32, 'linkpres', '/æm/', '是', '系动词', [(31, 's'), (33, 'pv')])
c(p, 33, 'adj', '/ɡlæd/', '高兴的', '表语', [(31, 's'), (32, 'lv'), (35, 'rea', 'to have', 'rea')], 'be glad to do sth 很高兴做某事')
c(p, 34, 'part', '/tə/', '（不定式符号）', '不定式', [(35, 'inf')])
c(p, 35, 'vinf', '/hæv/', '有', '原因状语', [(34, 'inf'), (38, 'o', 'an honest friend', 'o'), (33, 'pv')], 'be glad to have … 很高兴有……', '不定式跟在 glad 后面，说为什么高兴')
c(p, 36, 'a', '/ən/', '一个', '冠词', [(38, 'o')], wb='honest 的 h 不发音，以元音开头，用 an')
c(p, 37, 'adj', '/ˈɒnɪst/', '诚实的；坦诚的', '定语', [(38, 'o')], 'an honest friend 一个诚实的朋友', 'h 不发音；' + BOLD)
c(p, 38, 'n', '/frend/', '朋友', '宾语', [(35, 'rea'), (36, 'art'), (37, 'at')])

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

