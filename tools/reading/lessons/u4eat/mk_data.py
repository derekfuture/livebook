"""u4eat 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：可数名词和不可数名词（hamburgers、meals、an apple、sweets 可数；salt、fat、sugar、food、fruit、breakfast、energy、ice cream、chocolate 在这里不可数）。名词卡的词性行写清可数、不可数。七年级：词卡写到够用就停。
书后词汇表（印刷 30–31 页）里黑体、要会用的：newsletter、improve、habit、salt、fat、weight、hamburger、cause、heart、balanced、sleepy、away（印刷 30 页）；poor、result、article、common、among、soft、enough、thirsty（印刷 31 页，课文里没有）。
不是黑体的：fast food、too … to、after all（短语在词汇表里都不加黑）。
本课里前面几课的黑体词：sugar、instead（印刷 29 页）、meal（28 页）、anything（27 页）；focus（Unit 2）、energy、maybe（Unit 3）、sweet、snack（Unit 1）。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun (Countable) · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'nmod': ('noun', 'Noun as Modifier · 名词作定语'),
      'ger': ('noun', 'Gerund · 动名词（作名词用）'), 'gerv': ('verb', 'Gerund · 动名词'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'v3': ('verb', 'Verb (Present Tense, Third Person Singular) · 动词第三人称单数（一般现在时）'),
      'vbase': ('verb', 'Verb · 动词原形（跟在情态动词或 don’t 后面）'), 'vinf': ('verb', 'Verb · 动词原形（不定式）'), 'vbare': ('verb', 'Verb · 动词原形（make sb do sth）'), 'imp': ('verb', 'Verb · 动词原形（祈使句）'),
      'linkpres': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'linkbase': ('verb', 'Linking Verb · 系动词原形'), 'linkinf': ('verb', 'Linking Verb · 系动词原形（不定式）'),
      'modal': ('aux', 'Modal Verb · 情态动词'), 'dont': ('aux', 'Auxiliary Verb · 助动词（don’t = do not）'),
      'adj': ('adj', 'Adjective · 形容词'), 'adv': ('adv', 'Adverb · 副词'), 'advf': ('adv', 'Adverb of Frequency · 频度副词'), 'advq': ('adv', 'Question Adverb · 疑问副词'), 'advp': ('adv', 'Adverb · 副词（短语里的小品词）'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'pron': ('pron', 'Pronoun · 代词'), 'dem': ('pron', 'Demonstrative Pronoun · 指示代词'),
      'it': ('pron', 'Pronoun · 代词（it 作形式主语）'), 'whatc': ('pron', 'Pronoun · 代词（what 引出从句：……的东西）'), 'howc': ('adv', 'Adverb · 副词（how 引出从句：怎样……）'), 'indef': ('pron', 'Indefinite Pronoun · 不定代词'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'quant': ('det', 'Quantifier · 数量限定词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'),
      'num': ('num', 'Number · 数词'), 'lots': ('noun', 'Noun · 名词（lots of 许多）'),
      'and': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）'), 'or': ('conj', 'Coordinating Conjunction · 并列连词（表选择）'), 'both': ('conj', 'Correlative Conjunction · 关联连词（both … and …）'),
      'if': ('conj', 'Subordinating Conjunction · 从属连词（引出条件状语从句）'), 'when': ('conj', 'Subordinating Conjunction · 从属连词（引出时间状语从句）'),
      'part': ('part', 'Infinitive Marker · 不定式符号')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词', 'mv': 'modal verb · 情态动词', 'av': 'auxiliary verb · 助动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语',
     'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'pt': 'particle · 小品词', 'ref': 'referent · 指代对象',
     'fs': 'formal subject · 形式主语', 'rs': 'real subject · 真正的主语', 'acl': 'adverbial clause · 状语从句', 'pcl': 'predicative clause · 表语从句', 'qw': 'question word · 疑问词'}
ZH = {k: v.split(' · ')[1] for k, v in S.items()}
WC = {}
def c(p, i, pos, mean, se, lk=(), ch=None, wb=None, ipa=None, **kw):
    pk, pl = PL[pos]; note = P[p]['note'][P[p]['noteOf'][i]]
    d = {'w': W[p]['words'][i]['w'], 'pos': pk, 'posL': pl, 'ipa': ipa or note[1], 'mean': mean, 'se': se, 'lk': []}
    for q in lk:
        r = [q[0], S[q[1]]]
        if len(q) > 2: r += [q[2]] + ([ZH[q[3]] if q[3] in ZH else q[3]] if len(q) > 3 else [])
        d['lk'].append(r)
    if ch: d['ch'] = ch
    if wb: d['wb'] = wb
    d.update(kw); WC.setdefault(p, {})[str(i)] = d
LOTS = 'lots of + 不可数名词或可数名词复数：许多（lots of salt 许多盐）'
CAUSE = 'cause … problems 造成……问题'
IFC = 'if 引出条件：先有这件事（if 从句），才有后面的结果（主句）'
p = 'p1'          # ── 总起
c(p, 0, 'adj', '健康的', '定语', [(1, 's')], 'healthy eating 健康饮食')
c(p, 1, 'ger', '饮食；吃（动名词，像名词一样用）', '主语', [(0, 'at'), (2, 'lv'), (3, 'pv')], 'healthy eating 健康饮食', 'eat（吃）+ -ing → eating 饮食；吃')
c(p, 2, 'linkpres', '是', '系动词', [(1, 's'), (3, 'pv')])
c(p, 3, 'adj', '重要的', '表语', [(2, 'lv'), (9, 'ad', 'for a healthy body and mind', 'ad')], 'be important for … 对……重要')
c(p, 4, 'prep', '对……来说', '介词', [(7, 'po'), (9, 'po'), (3, 'pv')], 'be important for … 对……重要')
c(p, 5, 'a', '一个', '冠词', [(7, 'po')])
c(p, 6, 'adj', '健康的', '定语', [(7, 'po'), (9, 'po')], 'a healthy body and mind 健康的身体和头脑')
c(p, 7, 'n', '身体', '介词宾语', [(4, 'pr'), (6, 'at'), (9, 'po', 'body and mind', 'po')], 'a healthy body and mind 健康的身心')
c(p, 8, 'and', '和', '连词', [(7, 'po'), (9, 'po')])
c(p, 9, 'n', '头脑；精神', '介词宾语', [(4, 'pr'), (7, 'po', 'body and mind', 'po')], 'body and mind 身心（身体和精神）')
c(p, 10, 'both', '（both … and …：……和……都）', '连词', [(14, 'cj'), (13, 's', 'what we eat', 's'), (17, 's', 'how we eat', 's')], 'both A and B：A 和 B 都（作主语时谓语用复数 are）')
c(p, 11, 'whatc', '……的东西（what we eat：我们吃的东西）', '宾语', [(13, 's', 'what we eat', 's'), (18, 'lv')], 'what we eat 我们吃什么（吃的东西）')
c(p, 12, 'subj', '我们（泛指：大家）', '主语', [(13, 'p'), (13, 's', 'what we eat', 's')])
c(p, 13, 'vpres', '吃', '谓语', [(12, 's'), (11, 'o'), (13, 's', 'what we eat', 's')], 'what we eat 我们吃的东西')
c(p, 14, 'and', '和（both … and …）', '连词', [(10, 'cj')], 'both A and B：A 和 B 都')
c(p, 15, 'howc', '怎样（how we eat：我们怎么吃）', '状语', [(17, 's', 'how we eat', 's'), (17, 'p')], 'how we eat 我们怎么吃（吃饭的方式、习惯）')
c(p, 16, 'subj', '我们（泛指：大家）', '主语', [(17, 'p'), (17, 's', 'how we eat', 's')])
c(p, 17, 'vpres', '吃', '谓语', [(16, 's'), (15, 'ad'), (17, 's', 'how we eat', 's')], 'how we eat 我们怎么吃')
c(p, 18, 'linkpres', '是（两件事一起作主语，用 are）', '系动词', [(13, 's', 'what we eat', 's'), (17, 's', 'how we eat', 's'), (19, 'pv')])
c(p, 19, 'adj', '重要的', '表语', [(18, 'lv')])
p = 'p2'          # ── 快餐
c(p, 0, 'prep', '（for example：例如）', '状语', [(1, 'ad', 'For example', 'ad')], 'for example 例如（举例子）')
c(p, 1, 'n', '例子（for example：例如）', '状语', [(0, 'ad', 'For example', 'ad')], 'for example 例如（举例子）')
c(p, 2, 'quant', '有些', '限定词', [(3, 's')], 'some people 有些人')
c(p, 3, 'np', '人；人们（people 本身就是复数）', '主语', [(2, 'det'), (4, 'p')], 'some people 有些人', 'person 一个人 → people 人们')
c(p, 4, 'vpres', '吃', '谓语', [(3, 's'), (6, 'o', 'fast food', 'o'), (8, 'ta', 'every week', 'ta')], 'have fast food 吃快餐（have 在这里是“吃”）')
c(p, 5, 'adj', '快的（fast food：快餐）', '定语', [(6, 'o', 'fast food', 'o')], 'fast food 快餐')
c(p, 6, 'nu', '食物（fast food：快餐）', '宾语', [(4, 'p'), (5, 'at'), (6, 'o', 'fast food', 'o')], 'fast food 快餐（不可数）')
c(p, 7, 'quant', '每个', '限定词', [(8, 'ta', 'every week', 'ta')], 'every week 每周')
c(p, 8, 'n', '周；星期', '时间状语', [(7, 'det'), (8, 'ta', 'every week', 'ta'), (4, 'p')], 'every week 每周（说多久一次）')
c(p, 9, 'subj', '它（快餐）', '主语', [(10, 'lv'), (6, 'ref', 'food', 'ref')])
c(p, 10, 'linkpres', '是', '系动词', [(9, 's'), (11, 'pv'), (13, 'pv')])
c(p, 11, 'adj', '容易的；方便的', '表语', [(10, 'lv'), (12, 'cj')], 'easy and delicious 方便又好吃')
c(p, 12, 'and', '和；又', '连词', [(11, 'pv'), (13, 'pv')])
c(p, 13, 'adj', '美味的；好吃的', '表语', [(10, 'lv'), (12, 'cj')], 'easy and delicious 方便又好吃')
c(p, 14, 'but', '但是', '连词', [(13, 'pv'), (17, 'p')], 'But 转折：方便好吃，但是……')
c(p, 15, 'subj', '它（快餐）', '主语', [(17, 'p'), (6, 'ref', 'food', 'ref')])
c(p, 16, 'advf', '经常', '状语', [(17, 'p')], '频度副词放在实义动词前面：often has')
c(p, 17, 'v3', '有；含有', '谓语', [(15, 's'), (16, 'ad'), (20, 'o'), (21, 'o'), (23, 'o')], 'have lots of … 含有许多……')
c(p, 18, 'lots', '（lots of：许多）', '定语', [(19, 'at', 'lots of', 'at'), (20, 'o'), (23, 'o')], LOTS)
c(p, 19, 'prep', '（lots of：许多）', '定语', [(18, 'at', 'lots of', 'at'), (20, 'o')], LOTS)
c(p, 20, 'nu', '盐', '宾语', [(17, 'p'), (19, 'at', 'lots of', 'at'), (21, 'o'), (23, 'o')], 'lots of salt 许多盐（不可数：说多少，不说几个）')
c(p, 21, 'nu', '脂肪', '宾语', [(17, 'p'), (19, 'at', 'lots of', 'at'), (20, 'o'), (23, 'o')], 'lots of fat 许多脂肪（fat 作名词不可数；作形容词是“胖的”）')
c(p, 22, 'and', '和', '连词', [(21, 'o'), (23, 'o')], 'salt, fat, and sugar：三样并列，最后一样前用 and')
c(p, 23, 'nu', '糖', '宾语', [(17, 'p'), (19, 'at', 'lots of', 'at'), (20, 'o'), (21, 'o')], 'lots of sugar 许多糖（不可数）')
c(p, 24, 'dem', '那（指上一句：快餐里盐、脂肪、糖多）', '主语', [(25, 'p'), (23, 'ref', 'lots of salt, fat, and sugar', 'ref')])
c(p, 25, 'v3', '使；让', '谓语', [(24, 's'), (26, 'o'), (29, 'oc', 'put on weight', 'oc')], 'make sb do sth 让某人做某事（do 用原形）')
c(p, 26, 'obj', '我们（泛指：大家）', '宾语', [(25, 'p'), (29, 'oc', 'put on weight', 'oc')], 'make us put on weight 让我们长胖')
c(p, 27, 'vbare', '（put on weight：长胖）', '宾语补足语', [(29, 'oc', 'put on weight', 'oc'), (26, 'o')], 'put on weight 体重增加；长胖')
c(p, 28, 'advp', '（put on weight：长胖）', '宾语补足语', [(29, 'oc', 'put on weight', 'oc')], 'put on weight 体重增加；长胖')
c(p, 29, 'nu', '体重', '宾语补足语', [(27, 'oc'), (29, 'oc', 'put on weight', 'oc')], 'put on weight 长胖（weight 不可数）')
c(p, 30, 'gerv', '吃（动名词，带着后面的词一起作主语）', '主语', [(32, 'o', 'fast food', 'o'), (38, 'ad', 'too often', 'ad'), (40, 'p')], 'eating fast food too often 太常吃快餐（动名词短语作主语）', 'eat + -ing → eating')
c(p, 31, 'adj', '快的（fast food：快餐）', '定语', [(32, 'o', 'fast food', 'o')], 'fast food 快餐')
c(p, 32, 'nu', '食物（fast food：快餐）', '宾语', [(30, 's'), (31, 'at'), (36, 'at', 'like pizza and hamburgers', 'at')], 'fast food like pizza and hamburgers 像比萨、汉堡这样的快餐')
c(p, 33, 'prep', '像；比如', '介词', [(34, 'po'), (36, 'po'), (32, 'o')], 'like pizza and hamburgers 像比萨和汉堡这样的（举例）')
c(p, 34, 'nu', '比萨饼', '介词宾语', [(33, 'pr'), (36, 'po')], 'pizza 泛指这种食物时不可数（like pizza）；整个饼可数（a pizza），一块说 a piece of pizza')
c(p, 35, 'and', '和', '连词', [(34, 'po'), (36, 'po')])
c(p, 36, 'np', '汉堡包（复数）', '介词宾语', [(33, 'pr'), (34, 'po')], 'hamburger 可数：a hamburger、two hamburgers', 'hamburger → hamburgers（加 -s）')
c(p, 37, 'adv', '太', '状语', [(38, 'ad', 'too often', 'ad')], 'too often 太经常')
c(p, 38, 'advf', '经常', '状语', [(37, 'ad'), (38, 'ad', 'too often', 'ad'), (30, 's')], 'too often 太经常；太频繁')
c(p, 39, 'modal', '可能', '情态动词', [(40, 'p'), (30, 's')], 'may + 动词原形：可能会……（不是一定）')
c(p, 40, 'vbase', '造成；导致', '谓语', [(39, 'mv'), (30, 's'), (42, 'o', 'heart problems', 'o')], CAUSE)
c(p, 41, 'nmod', '心脏（作定语）', '定语', [(42, 'o', 'heart problems', 'o')], 'heart problems 心脏问题；心脏病')
c(p, 42, 'np', '问题（复数）', '宾语', [(40, 'p'), (41, 'at')], 'heart problems 心脏问题')
c(p, 43, 'adv', '以后；后来', '时间状语', [(40, 'p')], '可能不是现在，而是以后')
c(p, 44, 'if', '如果', '连词', [(50, 'acl', 'If you cook your own meals instead', 'acl'), (53, 'p')], IFC)
c(p, 45, 'subj', '你（泛指：任何人）', '主语', [(46, 'p'), (50, 'acl', 'If you cook your own meals instead', 'acl')])
c(p, 46, 'vpres', '做饭；烹调', '谓语', [(45, 's'), (49, 'o', 'your own meals', 'o'), (50, 'ad')], 'cook your own meals 自己做饭')
c(p, 47, 'poss', '你的', '限定词', [(49, 'o')], 'your own … 你自己的……')
c(p, 48, 'adj', '自己的', '定语', [(49, 'o'), (47, 'det')], 'your own meals 你自己的饭菜')
c(p, 49, 'np', '一餐；一顿饭（复数）', '宾语', [(46, 'p'), (48, 'at')], 'meal 可数：a meal、three meals')
c(p, 50, 'adv', '代替；（换成）这样做', '状语', [(46, 'p')], 'instead 代替：不吃快餐，换成自己做饭')
c(p, 51, 'subj', '你（泛指：任何人）', '主语', [(52, 'mv'), (53, 'p')])
c(p, 52, 'modal', '能', '情态动词', [(53, 'p')], 'can + 动词原形')
c(p, 53, 'vbase', '做（饭菜）', '谓语', [(51, 's'), (52, 'mv'), (56, 'o', 'healthy balanced meals', 'o'), (50, 'acl', 'If you cook your own meals instead', 'acl')], 'make meals 做饭菜')
c(p, 54, 'adj', '健康的', '定语', [(56, 'o')], 'healthy balanced meals 健康均衡的饭菜')
c(p, 55, 'adj', '均衡的；搭配合理的', '定语', [(56, 'o')], 'balanced meals 均衡的饭菜（荤素、主食搭配好）', 'balance（平衡）+ -ed → balanced 均衡的')
c(p, 56, 'np', '一餐；一顿饭（复数）', '宾语', [(53, 'p'), (54, 'at'), (55, 'at')], 'meal 可数：a meal、meals')
p = 'p3'          # ── 不吃早饭
c(p, 0, 'gerv', '吃（动名词，带着后面的词一起作主语）', '主语', [(4, 's', 'Eating three meals a day', 's'), (5, 'lv')], 'eating three meals a day 一日三餐（动名词短语作主语，谓语用 is）')
c(p, 1, 'num', '三', '定语', [(2, 'o')], 'three meals 三顿饭')
c(p, 2, 'np', '一餐；一顿饭（复数）', '宾语', [(0, 's'), (1, 'at')], 'three meals a day 一日三餐（meal 可数）')
c(p, 3, 'a', '每一（a day：每天）', '冠词', [(4, 'ad', 'a day', 'ad')], 'three meals a day 一天三顿（a 在这里是“每一”）')
c(p, 4, 'n', '天', '状语', [(3, 'art'), (4, 'ad', 'a day', 'ad'), (0, 's')], 'a day 每天；一天')
c(p, 5, 'linkpres', '是（动名词短语作主语，用 is）', '系动词', [(4, 's', 'Eating three meals a day', 's'), (6, 'pv')])
c(p, 6, 'adj', '重要的', '表语', [(5, 'lv')])
c(p, 7, 'but', '但是', '连词', [(6, 'pv'), (11, 'p')], 'But 转折：三餐重要，但是有人……')
c(p, 8, 'quant', '有些', '限定词', [(9, 's')], 'some people 有些人')
c(p, 9, 'np', '人；人们', '主语', [(8, 'det'), (11, 'p')], 'some people 有些人')
c(p, 10, 'dont', '不（don’t = do not）', '助动词', [(11, 'p')], '否定句：don’t + 动词原形')
c(p, 11, 'vbase', '吃（have breakfast：吃早饭）', '谓语', [(9, 's'), (10, 'av'), (12, 'o')], 'have breakfast 吃早饭（不加 the 或 a）')
c(p, 12, 'nu', '早饭', '宾语', [(11, 'p')], 'have breakfast 吃早饭（三餐名词前一般不加冠词）', 'break（打破）+ fast（禁食）→ breakfast 早饭')
c(p, 13, 'adv', '也许', '状语', [(16, 'p')], 'maybe 也许（放在句首）')
c(p, 14, 'subj', '他们（不吃早饭的人）', '主语', [(16, 'lv'), (9, 'ref', 'people', 'ref')])
c(p, 15, 'dont', '不（don’t = do not）', '助动词', [(16, 'lv')], '否定句：don’t + 动词原形')
c(p, 16, 'linkbase', '感觉', '系动词', [(14, 's'), (15, 'av'), (17, 'pv')], 'feel hungry 觉得饿（feel + 形容词）')
c(p, 17, 'adj', '饿的', '表语', [(16, 'lv')], 'feel hungry 觉得饿')
c(p, 18, 'prep', '在（in the morning：在早上）', '介词', [(20, 'po'), (20, 'ta', 'in the morning', 'ta')], 'in the morning 在早上')
c(p, 19, 'the', '（in the morning：在早上）', '冠词', [(20, 'po')], 'in the morning 在早上')
c(p, 20, 'n', '早上', '介词宾语', [(18, 'pr'), (19, 'art'), (18, 'ta', 'in the morning', 'ta')], 'in the morning 在早上')
c(p, 21, 'or', '或者', '连词', [(16, 'lv'), (23, 'lv')], 'or 连接两个可能的原因：不饿，或者太忙')
c(p, 22, 'subj', '他们（不吃早饭的人）', '主语', [(23, 'lv'), (9, 'ref', 'people', 'ref')])
c(p, 23, 'linkpres', '是', '系动词', [(22, 's'), (25, 'pv')])
c(p, 24, 'adv', '太（too … to：太……而不能）', '状语', [(25, 'pv'), (26, 'inf')], 'too + 形容词 + to do：太……而不能做……')
c(p, 25, 'adj', '忙的', '表语', [(23, 'lv'), (24, 'ad'), (28, 'ad', 'to eat anything', 'ad')], 'too busy to eat 忙得顾不上吃')
c(p, 26, 'part', '（不定式符号；too … to）', '不定式', [(28, 'ad', 'to eat anything', 'ad'), (24, 'ad')], 'too … to …：太……而不能……')
c(p, 27, 'vinf', '吃', '状语', [(26, 'inf'), (28, 'o'), (28, 'ad', 'to eat anything', 'ad')], 'too busy to eat anything 忙得什么都顾不上吃')
c(p, 28, 'indef', '任何东西', '宾语', [(27, 'ad')], 'not … anything 什么都不（这里 too … to 已经是否定的意思）')
c(p, 29, 'but', '但是', '连词', [(31, 'p')], 'But 转折：不吃有原因，但是……')
c(p, 30, 'nu', '食物', '主语', [(31, 'p')], 'food 一般不可数（指吃的东西）')
c(p, 31, 'v3', '给', '谓语', [(30, 's'), (32, 'io'), (33, 'do')], 'give sb sth 给某人某物')
c(p, 32, 'obj', '我们（泛指：大家）', '间接宾语', [(31, 'p'), (33, 'do')], 'give us energy 给我们能量')
c(p, 33, 'nu', '能量；精力', '直接宾语', [(31, 'p'), (32, 'io')], 'give sb energy 给某人能量（energy 不可数）')
c(p, 34, 'if', '如果', '连词', [(38, 'acl', 'If we don’t eat breakfast', 'acl'), (40, 'lv')], IFC)
c(p, 35, 'subj', '我们（泛指：大家）', '主语', [(37, 'p'), (38, 'acl', 'If we don’t eat breakfast', 'acl')])
c(p, 36, 'dont', '不（don’t = do not）', '助动词', [(37, 'p')], '否定句：don’t + 动词原形')
c(p, 37, 'vbase', '吃', '谓语', [(35, 's'), (36, 'av'), (38, 'o')], 'eat breakfast 吃早饭')
c(p, 38, 'nu', '早饭', '宾语', [(37, 'p')], 'eat / have breakfast 吃早饭')
c(p, 39, 'it', '（形式主语，真正的主语是 to feel sleepy）', '形式主语', [(40, 'lv'), (44, 'rs', 'to feel sleepy', 'rs')], 'It is easy to do …：做……很容易（it 先占主语的位置）')
c(p, 40, 'linkpres', '是', '系动词', [(39, 'fs'), (41, 'pv')])
c(p, 41, 'adj', '容易的', '表语', [(40, 'lv'), (44, 'rs', 'to feel sleepy', 'rs')], 'It is easy to … 很容易……')
c(p, 42, 'part', '（不定式符号）', '不定式', [(44, 'rs', 'to feel sleepy', 'rs')], 'It is easy to do …')
c(p, 43, 'linkinf', '感觉', '真正的主语', [(42, 'inf'), (44, 'pv'), (44, 'rs', 'to feel sleepy', 'rs')], 'feel sleepy 犯困（feel + 形容词）')
c(p, 44, 'adj', '困倦的；想睡的', '表语', [(43, 'rs')], 'feel sleepy 觉得困', 'sleep（睡觉）+ -y → sleepy 困倦的')
c(p, 45, 'it', '（形式主语，真正的主语是 to focus on …）', '形式主语', [(46, 'lv'), (55, 'rs', 'to focus on our work or studies', 'rs')], 'It is hard to do …：做……很难')
c(p, 46, 'linkpres', '是', '系动词', [(45, 'fs'), (48, 'pv')])
c(p, 47, 'adv', '也', '状语', [(48, 'pv')], 'also 放在 be 动词后面')
c(p, 48, 'adj', '难的', '表语', [(46, 'lv'), (55, 'rs', 'to focus on our work or studies', 'rs')], 'It is hard to … 很难……')
c(p, 49, 'part', '（不定式符号）', '不定式', [(55, 'rs', 'to focus on our work or studies', 'rs')], 'It is hard to do …')
c(p, 50, 'vinf', '集中注意力（focus on：专心于）', '真正的主语', [(49, 'inf'), (51, 'pr'), (55, 'rs', 'to focus on our work or studies', 'rs')], 'focus on … 专心于……；集中注意力于……')
c(p, 51, 'prep', '（focus on：专心于）', '介词', [(50, 'rs'), (53, 'po'), (55, 'po')], 'focus on … 专心于……')
c(p, 52, 'poss', '我们的', '限定词', [(53, 'po'), (55, 'po')])
c(p, 53, 'nu', '工作', '介词宾语', [(51, 'pr'), (52, 'det'), (55, 'po')], 'our work or studies 我们的工作或学习（work 作“工作”讲不可数）')
c(p, 54, 'or', '或者', '连词', [(53, 'po'), (55, 'po')])
c(p, 55, 'np', '学习；学业（复数）', '介词宾语', [(51, 'pr'), (52, 'det'), (53, 'po')], 'studies 学业（常用复数）', 'study → studies（辅音字母 + y：变 y 为 i 加 -es）')
p = 'p4'          # ── 甜食
c(p, 0, 'quant', '有些', '限定词', [(1, 's')], 'some people 有些人')
c(p, 1, 'np', '人；人们', '主语', [(0, 'det'), (3, 'p')], 'some people 有些人')
c(p, 2, 'adv', '也', '状语', [(3, 'p')], 'also 放在实义动词前面')
c(p, 3, 'vpres', '吃', '谓语', [(1, 's'), (2, 'ad'), (7, 'o', 'too many sweet things', 'o')])
c(p, 4, 'adv', '太', '状语', [(5, 'at')], 'too many 太多（后接可数名词复数）')
c(p, 5, 'quant', '许多（修饰可数名词复数）', '定语', [(4, 'ad'), (7, 'o')], 'too many + 可数名词复数；too much + 不可数名词')
c(p, 6, 'adj', '甜的', '定语', [(7, 'o')], 'sweet things 甜的东西')
c(p, 7, 'np', '东西（复数）', '宾语', [(3, 'p'), (5, 'at'), (6, 'at')], 'too many sweet things 太多甜食（thing 可数）')
for i in (8, 9): c(p, i, 'nu', '冰激凌', '主语', [(13, 'lv')], 'ice cream 冰激凌（不可数；一个说 an ice cream 也可以）', ipa='/aɪs kriːm/', grp=[8, 9], head='ice cream')          # 一个整体：点 ice 或 cream 两个词一起亮，词卡、朗读都是 ice cream
c(p, 10, 'np', '糖果（复数）', '主语', [(13, 'lv')], 'sweet 作名词“糖果”可数：a sweet、sweets', 'sweet 甜的 → sweets 糖果（作名词，加 -s）')
c(p, 11, 'and', '和', '连词', [(10, 's'), (12, 's')], '三样并列：ice cream, sweets, and chocolate')
c(p, 12, 'nu', '巧克力', '主语', [(13, 'lv')], 'chocolate 作巧克力（食物）讲不可数；一块说 a piece / bar of chocolate')
c(p, 13, 'linkpres', '是（三样东西作主语，用 are）', '系动词', [(9, 's', 'Ice cream', 's'), (10, 's'), (12, 's'), (14, 'pv')])
c(p, 14, 'adj', '美味的；好吃的', '表语', [(13, 'lv')])
c(p, 15, 'but', '但是', '连词', [(14, 'pv'), (18, 'p')], 'but 转折：好吃，但是……')
c(p, 16, 'subj', '它们（冰激凌、糖果、巧克力）', '主语', [(18, 'p'), (12, 'ref', 'Ice cream, sweets, and chocolate', 'ref')])
c(p, 17, 'advf', '通常', '状语', [(18, 'p')], '频度副词放在实义动词前面：usually have')
c(p, 18, 'vpres', '有；含有', '谓语', [(16, 's'), (17, 'ad'), (21, 'o')], 'have lots of sugar 含有许多糖')
c(p, 19, 'lots', '（lots of：许多）', '定语', [(20, 'at', 'lots of', 'at'), (21, 'o')], LOTS)
c(p, 20, 'prep', '（lots of：许多）', '定语', [(19, 'at', 'lots of', 'at'), (21, 'o')], LOTS)
c(p, 21, 'nu', '糖', '宾语', [(18, 'p'), (20, 'at', 'lots of', 'at')], 'lots of sugar 许多糖（不可数）')
c(p, 22, 'dem', '这（指上一句：糖多）', '主语', [(24, 'p'), (21, 'ref', 'lots of sugar', 'ref')])
c(p, 23, 'modal', '能；会', '情态动词', [(24, 'p')], 'can + 动词原形：会……（可能这样）')
c(p, 24, 'vbase', '造成；导致', '谓语', [(22, 's'), (23, 'mv'), (26, 'o', 'tooth problems', 'o')], CAUSE)
c(p, 25, 'nmod', '牙齿（作定语）', '定语', [(26, 'o', 'tooth problems', 'o')], 'tooth problems 牙齿问题', 'tooth 一颗牙 → teeth 牙齿（复数）')
c(p, 26, 'np', '问题（复数）', '宾语', [(24, 'p'), (25, 'at')], 'tooth problems 牙齿问题')
c(p, 27, 'when', '当……的时候', '连词', [(31, 'acl', 'When you want a snack', 'acl'), (35, 'p')], 'when 引出时间状语从句：……的时候')
c(p, 28, 'subj', '你（泛指：任何人）', '主语', [(29, 'p')])
c(p, 29, 'vpres', '想要', '谓语', [(28, 's'), (31, 'o')], 'want a snack 想吃零食')
c(p, 30, 'a', '一份', '冠词', [(31, 'o')])
c(p, 31, 'n', '零食；小吃', '宾语', [(29, 'p'), (30, 'art')], 'a snack 一份零食（snack 可数）')
c(p, 32, 'advq', '为什么（why don’t you …?：何不……？）', '状语', [(35, 'p'), (34, 's')], 'Why don’t you …? 你为什么不……？（提建议）')
c(p, 33, 'dont', '不（don’t = do not）', '助动词', [(35, 'p'), (32, 'ad')], 'Why don’t you + 动词原形？提建议')
c(p, 34, 'subj', '你', '主语', [(35, 'p')])
c(p, 35, 'vbase', '吃', '谓语', [(34, 's'), (33, 'av'), (37, 'o'), (38, 'ad')], 'have some fruit 吃点水果')
c(p, 36, 'quant', '一些', '限定词', [(37, 'o')], 'some fruit 一些水果（提建议的问句里用 some）')
c(p, 37, 'nu', '水果', '宾语', [(35, 'p'), (36, 'det')], 'fruit 泛指水果时不可数：some fruit')
c(p, 38, 'adv', '代替；（换成）这样', '状语', [(35, 'p')], 'instead 代替：不吃甜食，换成水果')
c(p, 39, 'prep', '（after all：毕竟）', '状语', [(40, 'ad', 'After all', 'ad')], 'after all 毕竟；终归')
c(p, 40, 'pron', '（after all：毕竟）', '状语', [(39, 'ad', 'After all', 'ad')], 'after all 毕竟；终归')
c(p, 41, 'a', '一个（apple 以元音音素开头，用 an）', '冠词', [(42, 's')], 'an apple 一个苹果')
c(p, 42, 'n', '苹果', '主语', [(41, 'art'), (45, 'p')], 'an apple 一个苹果（apple 可数）')
c(p, 43, 'a', '每一（a day：每天）', '冠词', [(44, 'ad', 'a day', 'ad')], 'an apple a day 一天一个苹果')
c(p, 44, 'n', '天', '状语', [(43, 'art'), (44, 'ad', 'a day', 'ad')], 'a day 每天')
c(p, 45, 'v3', '使……保持（keep … away：使……远离）', '谓语', [(42, 's'), (47, 'o'), (48, 'oc')], 'keep sb away 让某人走开；使……远离')
c(p, 46, 'the', '（特指：医生）', '冠词', [(47, 'o')])
c(p, 47, 'n', '医生', '宾语', [(45, 'p'), (46, 'art'), (48, 'oc')], 'An apple a day keeps the doctor away. 一天一苹果，医生远离我。')
c(p, 48, 'advp', '离开；在别处', '宾语补足语', [(45, 'p'), (47, 'o')], 'keep the doctor away 让医生走开（不用去看病）')
p = 'p5'          # ── 收尾
c(p, 0, 'imp', '记住', '谓语', [(5, 'o', 'You are what you eat', 'o')], 'Remember: … 记住：……（祈使句，没有主语）')
c(p, 1, 'subj', '你（泛指：任何人）', '主语', [(2, 'lv')], 'You are what you eat. 吃什么，就成为什么样的人。')
c(p, 2, 'linkpres', '是', '系动词', [(1, 's'), (5, 'pv', 'what you eat', 'pcl')])
c(p, 3, 'whatc', '……的东西（what you eat：你吃的东西）', '宾语', [(5, 'pv', 'what you eat', 'pcl'), (5, 'p')], 'what you eat 你吃的东西')
c(p, 4, 'subj', '你（泛指：任何人）', '主语', [(5, 'p'), (5, 'pv', 'what you eat', 'pcl')])
c(p, 5, 'vpres', '吃', '谓语', [(4, 's'), (3, 'o'), (5, 'pv', 'what you eat', 'pcl')], 'what you eat 你吃的东西')
c(p, 6, 'adj', '健康的', '定语', [(7, 's')], 'healthy eating 健康饮食')
c(p, 7, 'ger', '饮食（动名词，像名词一样用）', '主语', [(6, 'at'), (8, 'p')], 'healthy eating 健康饮食')
c(p, 8, 'v3', '意思是；意味着', '谓语', [(7, 's'), (11, 'o', 'eating healthy food', 'o'), (16, 'o', 'having good eating habits', 'o')], 'mean doing sth 意味着做某事')
c(p, 9, 'gerv', '吃（动名词，带着后面的词一起作宾语）', '宾语', [(8, 'p'), (11, 'o', 'eating healthy food', 'o')], 'eating healthy food 吃健康的食物')
c(p, 10, 'adj', '健康的', '定语', [(11, 'o')], 'healthy food 健康的食物')
c(p, 11, 'nu', '食物', '宾语', [(9, 'o'), (10, 'at')], 'healthy food 健康的食物（food 不可数）')
c(p, 12, 'and', '和', '连词', [(11, 'o', 'eating healthy food', 'o'), (16, 'o', 'having good eating habits', 'o')], 'and 连起两件事：吃健康的食物、有好的饮食习惯')
c(p, 13, 'gerv', '有（动名词，带着后面的词一起作宾语）', '宾语', [(8, 'p'), (16, 'o', 'having good eating habits', 'o')], 'have good habits 有好习惯', 'have → having（去 e 加 -ing）')
c(p, 14, 'adj', '好的', '定语', [(16, 'o')], 'good eating habits 好的饮食习惯')
c(p, 15, 'nmod', '饮食（作定语）', '定语', [(16, 'o')], 'eating habits 饮食习惯')
c(p, 16, 'np', '习惯（复数）', '宾语', [(13, 'o'), (14, 'at'), (15, 'at')], 'eating habits 饮食习惯（habit 可数）')
# 检查：每个词都有卡，显示文字和原文对得上
cl = lambda s: ''.join(ch for ch in s if ch not in '.,!?;:“”"')
for pk in P:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
        assert cl(d.get('head') or d['w']).lower() == cl(P[pk]['note'][P[pk]['noteOf'][int(i)]][0]).lower(), (pk, i, d['w'])
        for r in d['lk']:
            assert 0 <= r[0] < len(ws), (pk, i, r)
            if len(r) > 2:
                txt = r[2].split(); j = r[0]; ok = any(' '.join(cl(w) for w in ws[a:a + len(txt)]) == cl(r[2]) for a in range(max(0, j - len(txt) + 1), j + 1))
                assert ok, (pk, i, r)
json.dump(WC, open(os.path.join(D, 'wordcards.json'), 'w'), ensure_ascii=False, indent=1)
# ── 旧格式词卡（按 note key）
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'part.': 'part', 'interj.': 'interj'}
CARDS = {pk: {k: {'pos': PM[v[2]], 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
exec(open(os.path.join(D, 'mk_ent.py')).read())
