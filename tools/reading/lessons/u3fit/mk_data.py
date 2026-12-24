"""u3fit 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：名词性物主代词（mine、yours、his、hers、ours、theirs：= 形容词性物主代词 + 名词，后面不再接名词）；频度（twice a week、three times a week、every day、usually、quite often）。七年级：词卡写到够用就停。
书后词汇表（印刷 22–23 页）里黑体、要会用的：encourage、succeed、goal、app、progress、match、team、lose；不是黑体的：skateboard、trick、skateboarding、sit-up、work out（短语不加黑）。
本课里前面几课的黑体词：fit（17 页）、baseball、once（18 页）、theirs、ours、jog（20 页）、practise、spirit、build、better（Unit 2）；twice（18 页）不是黑体。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'nmod': ('noun', 'Noun as Modifier · 名词作定语'), 'nposs': ('noun', 'Noun (Possessive) · 名词所有格'),
      'im': ('pron', 'Pronoun + be · I am 的缩写'), 'its': ('pron', 'Pronoun + be · it is 的缩写'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'v3': ('verb', 'Verb (Present Tense, Third Person Singular) · 动词第三人称单数（一般现在时）'),
      'vbase': ('verb', 'Verb · 动词原形（跟在 can 后面）'), 'vinf': ('verb', 'Verb · 动词原形（不定式）'), 'vbare': ('verb', 'Verb · 动词原形（help sb do sth）'), 'gerund': ('verb', 'Gerund · 动名词'),
      'linkpres': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'linkinf': ('verb', 'Linking Verb · 系动词原形（不定式）'),
      'can': ('aux', 'Modal Verb · 情态动词（能）'),
      'adj': ('adj', 'Adjective · 形容词'), 'adjsup': ('adj', 'Adjective (Superlative) · 形容词最高级'), 'adv': ('adv', 'Adverb · 副词'), 'advc': ('adv', 'Adverb (Comparative) · 副词比较级'), 'advf': ('adv', 'Adverb of Frequency · 频度副词'), 'partp': ('adv', 'Particle · 小品词'),
      'soadv': ('adv', 'Adverb · 副词（so + be + 主语：……也一样）'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'pron': ('pron', 'Pronoun · 代词'), 'ppos': ('pron', 'Possessive Pronoun · 名词性物主代词'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'quant': ('det', 'Quantifier · 数量限定词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'this': ('det', 'Demonstrative Determiner · 指示限定词'),
      'num': ('num', 'Number · 数词'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）'), 'or': ('conj', 'Coordinating Conjunction · 并列连词（表选择）'), 'so': ('conj', 'Coordinating Conjunction · 并列连词（表结果）'), 'both': ('conj', 'Correlative Conjunction · 关联连词（both … and …）'),
      'because': ('conj', 'Subordinating Conjunction · 从属连词（引出原因状语从句）'), 'when': ('conj', 'Subordinating Conjunction · 从属连词（引出时间状语从句）'), 'once': ('conj', 'Subordinating Conjunction · 从属连词（引出时间状语从句：一旦）'),
      'part': ('part', 'Infinitive Marker · 不定式符号')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'pla': 'place adverbial · 地点状语', 'ra': 'reason adverbial · 原因状语', 'pua': 'purpose adverbial · 目的状语', 'ma': 'manner adverbial · 方式状语',
     'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词', 'mv': 'modal verb · 情态动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语',
     'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'pt': 'particle · 小品词', 'ref': 'referent · 指代对象',
     'slv': 'subject + linking verb · 主语＋系动词', 'ocl': 'object clause · 宾语从句'}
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
PRAC = 'practise 是英式拼写（动词）；美式写作 practice'
BECAUSE = 'because 引出原因，回答 Why'
KEEPO = 'keep sb fit 让某人保持健康（keep + 宾语 + 形容词）'
THEIRS = 'theirs = their skateboards（名词性物主代词 = 形容词性物主代词 + 名词，后面不再接名词）'
OURS = 'ours = our team（名词性物主代词 = 形容词性物主代词 + 名词，后面不再接名词）'
WO = 'work out 锻炼；健身'
p = 'p1'          # ── Xia Tian：滑板
c(p, 0, 'subj', '我（Xia Tian）', '主语', [(1, 'p')])
c(p, 1, 'vpres', '喜欢', '谓语', [(0, 's'), (2, 'o'), (4, 'ad', 'very much', 'ad')], 'like … very much 非常喜欢……')
c(p, 2, 'nu', '滑板运动', '宾语', [(1, 'p')], wb='skateboard（滑板）+ -ing → skateboarding 滑板运动')
c(p, 3, 'adv', '非常', '状语', [(4, 'ad', 'very much', 'ad'), (1, 'p')], 'very much 非常（放在句末）')
c(p, 4, 'adv', '（very much：非常）', '状语', [(3, 'ad', 'very much', 'ad'), (1, 'p')], 'very much 非常（放在句末）')
c(p, 5, 'poss', '我的（Xia Tian 的）', '限定词', [(6, 's')])
c(p, 6, 'np', '朋友（复数）', '主语', [(5, 'det'), (6, 's', 'My friends and I', 's'), (9, 'p')], 'my friends and I 我和我的朋友们（I 放在最后）', 'friend → friends（名词复数：加 -s）')
c(p, 7, 'conj', '和', '连词', [(6, 's', 'My friends and I', 's')], 'my friends and I 我和我的朋友们（I 放在最后）')
c(p, 8, 'subj', '我（Xia Tian）', '主语', [(6, 's', 'My friends and I', 's'), (9, 'p')], 'my friends and I 我和我的朋友们（I 放在最后）')
c(p, 9, 'vpres', '练习', '谓语', [(6, 's', 'My friends and I', 's'), (13, 'pla', 'at a special park', 'pla'), (16, 'ad', 'twice a week', 'ad')], 'practise at … 在……练习', PRAC)
c(p, 10, 'prep', '在（某地）', '介词', [(13, 'po', 'a special park', 'po'), (9, 'p')], 'at a special park 在一个专门的场地')
c(p, 11, 'a', '一个', '冠词', [(13, 'po')])
c(p, 12, 'adj', '专门的', '定语', [(13, 'po')], 'a special park 专门的场地（这里是滑板场）')
c(p, 13, 'n', '场地；公园', '介词宾语', [(10, 'pr'), (12, 'at'), (11, 'art')], 'a special park 专门的场地（这里是滑板场）')
c(p, 14, 'adv', '两次', '状语', [(16, 'ad', 'twice a week', 'ad'), (9, 'p')], 'twice a week 每周两次（说多久一次）', 'once 一次 → twice 两次 → three times 三次')
c(p, 15, 'a', '每一（twice a week：每周两次）', '冠词', [(16, 'ad', 'twice a week', 'ad')], 'twice a week 每周两次（a 在这里是“每一”）')
c(p, 16, 'n', '周；星期', '状语', [(14, 'ad', 'twice a week', 'ad'), (9, 'p')], 'twice a week 每周两次')
c(p, 17, 'poss', '我的（Xia Tian 的）', '限定词', [(18, 's')])
c(p, 18, 'n', '滑板', '主语', [(17, 'det'), (19, 'lv'), (21, 'pv')], wb='skate（滑行）+ board（板）→ skateboard 滑板')
c(p, 19, 'linkpres', '是', '系动词', [(18, 's'), (21, 'pv')])
c(p, 20, 'adv', '真的；非常', '状语', [(21, 'pv')], 'really cool 真的很酷')
c(p, 21, 'adj', '酷的；很棒的', '表语', [(19, 'lv'), (20, 'ad')], 'really cool 真的很酷')
c(p, 22, 'conj', '而且', '连词', [(21, 'pv'), (25, 's')])
c(p, 23, 'soadv', '也（so are theirs：他们的也是）', '状语', [(24, 'lv'), (25, 's')], 'so + be 动词 + 主语：……也是这样（so are theirs 他们的也很酷）')
c(p, 24, 'linkpres', '是（主语 theirs 指几块滑板，用 are）', '系动词', [(25, 's'), (23, 'ad')], 'so are theirs 他们的也很酷')
c(p, 25, 'ppos', '他们的（滑板）', '主语', [(24, 'lv'), (18, 'ref', 'skateboard', 'ref'), (6, 'ref', 'friends', 'ref')], THEIRS, 'their（他们的，后面接名词）→ theirs（他们的那些，后面不接名词）')
c(p, 26, 'subj', '我们（Xia Tian 和朋友们）', '主语', [(27, 'p')])
c(p, 27, 'vpres', '鼓励', '谓语', [(26, 's'), (29, 'o', 'one another', 'o'), (32, 'oc', 'to do tricks', 'oc')], 'encourage sb to do sth 鼓励某人做某事')
c(p, 28, 'pron', '（one another：互相）', '宾语', [(29, 'o', 'one another', 'o'), (27, 'p')], 'one another 互相；彼此')
c(p, 29, 'pron', '（one another：互相）', '宾语', [(28, 'o', 'one another', 'o'), (27, 'p')], 'one another 互相；彼此')
c(p, 30, 'part', '（不定式符号）', '不定式', [(32, 'oc', 'to do tricks', 'oc'), (27, 'p')], 'encourage sb to do sth 鼓励某人做某事')
c(p, 31, 'vinf', '做', '宾语补足语', [(30, 'inf'), (32, 'oc', 'to do tricks', 'oc'), (28, 'o', 'one another', 'o')], 'do tricks 做技巧动作')
c(p, 32, 'np', '技巧；花样动作（复数）', '宾语', [(31, 'oc'), (32, 'oc', 'to do tricks', 'oc')], 'do tricks 做技巧动作')
c(p, 33, 'quant', '有些', '限定词', [(34, 's')], 'some … 有些……（不是全部）')
c(p, 34, 'np', '技巧（复数）', '主语', [(33, 'det'), (35, 'lv'), (36, 'pv')])
c(p, 35, 'linkpres', '是', '系动词', [(34, 's'), (36, 'pv')])
c(p, 36, 'adj', '困难的', '表语', [(35, 'lv')], wb='difficult 难的 ↔ easy 容易的')
c(p, 37, 'but', '但是', '连词', [(36, 'pv'), (43, 'pv')], 'but 表示转折：技巧很难，但是成功了就很棒')
c(p, 38, 'once', '一旦', '连词', [(40, 'ta', 'once you succeed', 'ta'), (42, 'lv')], 'once + 句子：一旦……（就）')
c(p, 39, 'subj', '你（泛指：任何人）', '主语', [(40, 'p'), (38, 'cj')])
c(p, 40, 'vpres', '成功', '谓语', [(39, 's'), (38, 'cj'), (40, 'ta', 'once you succeed', 'ta')], wb='succeed（动词）→ success（名词：成功）')
c(p, 41, 'subj', '你（泛指：任何人）', '主语', [(42, 'lv'), (43, 'pv')])
c(p, 42, 'linkpres', '感觉', '系动词', [(41, 's'), (43, 'pv')], 'feel great 感觉好极了（feel + 形容词）')
c(p, 43, 'adj', '很棒的', '表语', [(42, 'lv')], 'feel great 感觉好极了')
c(p, 44, 'subj', '我（Xia Tian）', '主语', [(45, 'p')])
c(p, 45, 'vpres', '喜欢', '谓语', [(44, 's'), (46, 'o'), (51, 'ra', 'because it keeps me fit', 'ra')])
c(p, 46, 'nu', '滑板运动', '宾语', [(45, 'p')])
c(p, 47, 'because', '因为', '连词', [(51, 'ra', 'because it keeps me fit', 'ra'), (45, 'p')], BECAUSE)
c(p, 48, 'subj', '它（滑板运动）', '主语', [(49, 'p'), (46, 'ref', 'skateboarding', 'ref')])
c(p, 49, 'v3', '使保持', '谓语', [(48, 's'), (50, 'o'), (51, 'oc')], KEEPO)
c(p, 50, 'obj', '我（Xia Tian）', '宾语', [(49, 'p'), (51, 'oc')], KEEPO)
c(p, 51, 'adj', '健康的；强健的', '宾语补足语', [(50, 'o'), (49, 'p')], KEEPO)
p = 'p2'          # ── Jenny：健身 app
c(p, 0, 'this', '今（this year：今年）', '限定词', [(1, 'ta', 'This year', 'ta')], 'this year 今年（前面不加 in）')
c(p, 1, 'n', '年', '时间状语', [(0, 'det'), (0, 'ta', 'This year', 'ta')], 'this year 今年（前面不加 in）')
c(p, 2, 'poss', '我的（Jenny 的）', '限定词', [(3, 's')])
c(p, 3, 'n', '目标', '主语', [(2, 'det'), (4, 'lv'), (8, 'pv', 'to be really fit', 'pv')], 'my goal is to do …：我的目标是……')
c(p, 4, 'linkpres', '是', '系动词', [(3, 's'), (8, 'pv', 'to be really fit', 'pv')])
c(p, 5, 'part', '（不定式符号）', '不定式', [(8, 'pv', 'to be really fit', 'pv'), (4, 'lv')], 'my goal is to do …：我的目标是……')
c(p, 6, 'linkinf', '是；成为', '系动词', [(5, 'inf'), (8, 'pv'), (8, 'pv', 'to be really fit', 'pv')], 'be fit 身体健康')
c(p, 7, 'adv', '真的；非常', '状语', [(8, 'pv')])
c(p, 8, 'adj', '健康的；强健的', '表语', [(6, 'lv'), (7, 'ad')], 'be fit 身体健康')
c(p, 9, 'subj', '我（Jenny）', '主语', [(10, 'p'), (11, 'p'), (13, 'p')])
c(p, 10, 'vpres', '慢跑', '谓语', [(9, 's'), (12, 'cj')], 'jog, swim, and do sit-ups：三件事，最后一件前面用 and')
c(p, 11, 'vpres', '游泳', '谓语', [(9, 's'), (12, 'cj')], 'jog, swim, and do sit-ups：三件事，最后一件前面用 and')
c(p, 12, 'conj', '和', '连词', [(10, 'p'), (11, 'p'), (13, 'p')], 'A, B, and C：三件事，最后一件前面用 and')
c(p, 13, 'vpres', '做', '谓语', [(9, 's'), (14, 'o')], 'do sit-ups 做仰卧起坐')
c(p, 14, 'np', '仰卧起坐（复数）', '宾语', [(13, 'p')], 'do sit-ups 做仰卧起坐', 'sit（坐）+ up（起来）→ sit-up 仰卧起坐')
c(p, 15, 'but', '但是', '连词', [(18, 's')], 'But 转折：这些都做，但最喜欢的是另一种')
c(p, 16, 'poss', '我的（Jenny 的）', '限定词', [(18, 's')])
c(p, 17, 'adj', '最喜欢的', '定语', [(18, 's')], wb='favourite 是英式拼写；美式写作 favorite')
c(p, 18, 'n', '方式；方法', '主语', [(16, 'det'), (17, 'at'), (21, 'at', 'of keeping fit', 'at'), (22, 'lv'), (27, 'pv', 'to use an exercise app', 'pv')], 'the way of doing sth 做某事的方式')
c(p, 19, 'prep', '（way of doing：做……的方式）', '介词', [(21, 'po', 'keeping fit', 'po'), (18, 's')], 'the way of doing sth 做某事的方式')
c(p, 20, 'gerund', '保持（动名词）', '介词宾语', [(19, 'pr'), (21, 'po', 'keeping fit', 'po')], 'keep fit 保持健康', 'keep → keeping（介词后面用动名词）')
c(p, 21, 'adj', '健康的', '表语', [(20, 'po'), (21, 'po', 'keeping fit', 'po')], 'keep fit 保持健康')
c(p, 22, 'linkpres', '是', '系动词', [(18, 's'), (27, 'pv', 'to use an exercise app', 'pv')])
c(p, 23, 'part', '（不定式符号）', '不定式', [(27, 'pv', 'to use an exercise app', 'pv'), (22, 'lv')])
c(p, 24, 'vinf', '使用', '表语', [(23, 'inf'), (27, 'pv', 'to use an exercise app', 'pv'), (27, 'o', 'an exercise app', 'o'), (30, 'pua', 'to work out', 'pua')], 'use … to do：用……来做')
c(p, 25, 'a', '一个（exercise 读音以元音开头，用 an）', '冠词', [(27, 'o')])
c(p, 26, 'nmod', '锻炼；健身（作定语）', '定语', [(27, 'o')], 'an exercise app 一个健身 app')
c(p, 27, 'n', '应用程序；app', '宾语', [(24, 'pv'), (26, 'at'), (25, 'art')], 'an exercise app 一个健身 app', 'app = application（应用程序）的简写')
c(p, 28, 'part', '（不定式：为了）', '不定式', [(30, 'pua', 'to work out', 'pua'), (24, 'pv')], 'to do 放在后面说目的：用 app 来锻炼')
c(p, 29, 'vinf', '（work out：锻炼）', '目的状语', [(28, 'inf'), (30, 'pt'), (30, 'pua', 'to work out', 'pua')], WO)
c(p, 30, 'partp', '（work out：锻炼）', '小品词', [(29, 'pua'), (30, 'pua', 'to work out', 'pua')], WO)
c(p, 31, 'the', '这个（上一句说的那个 app）', '冠词', [(32, 's')])
c(p, 32, 'n', '应用程序；app', '主语', [(31, 'art'), (33, 'p')])
c(p, 33, 'v3', '给', '谓语', [(32, 's'), (34, 'io'), (35, 'do')], 'give sb sth 给某人某物')
c(p, 34, 'obj', '我（Jenny）', '间接宾语', [(33, 'p')], 'give sb sth 给某人某物')
c(p, 35, 'np', '练习；锻炼动作（复数）', '直接宾语', [(33, 'p'), (37, 'at', 'to do', 'at')], 'exercises to do 要做的练习（to do 放在后面修饰 exercises）', 'exercise 作“锻炼动作、练习”讲可数：exercises')
c(p, 36, 'part', '（不定式符号）', '不定式', [(37, 'at', 'to do', 'at'), (35, 'do')], 'exercises to do 要做的练习')
c(p, 37, 'vinf', '做', '定语', [(36, 'inf'), (35, 'do'), (39, 'ad', 'every day', 'ad')], 'exercises to do 要做的练习')
c(p, 38, 'quant', '每个', '限定词', [(39, 'ad', 'every day', 'ad')], 'every day 每天（前面不加 on）')
c(p, 39, 'n', '天', '状语', [(38, 'det'), (38, 'ad', 'every day', 'ad')], 'every day 每天（前面不加 on）', 'every day（每天，两个词）≠ everyday（日常的）')
c(p, 40, 'subj', '它（这个 app）', '主语', [(41, 'mv'), (42, 'p'), (32, 'ref', 'app', 'ref')])
c(p, 41, 'can', '能', '情态动词', [(40, 's'), (42, 'p')], 'can + 动词原形：能做……')
c(p, 42, 'vbase', '显示；展示', '谓语', [(41, 'mv'), (44, 'o', 'my progress', 'o')], 'show my progress 显示我的进步')
c(p, 43, 'poss', '我的（Jenny 的）', '限定词', [(44, 'o')])
c(p, 44, 'nu', '进步；进展', '宾语', [(42, 'p'), (43, 'det')], 'show my progress 显示我的进步', 'progress 作名词不可数，不加 -es')
c(p, 45, 'poss', '我的（Jenny 的）', '限定词', [(46, 's')])
c(p, 46, 'np', '朋友（复数）', '主语', [(45, 'det'), (47, 'p')])
c(p, 47, 'vpres', '使用', '谓语', [(46, 's'), (49, 'o', 'the app', 'o'), (50, 'ad')])
c(p, 48, 'the', '这个（同一个 app）', '冠词', [(49, 'o')])
c(p, 49, 'n', '应用程序；app', '宾语', [(47, 'p'), (48, 'art')])
c(p, 50, 'adv', '也', '状语', [(47, 'p')], 'too 放在肯定句末：也')
c(p, 51, 'subj', '我们（Jenny 和朋友们）', '主语', [(52, 'p')])
c(p, 52, 'vpres', '有（have fun：玩得开心）', '谓语', [(51, 's'), (53, 'o'), (58, 'ta', 'when we keep fit together', 'ta')], 'have fun 玩得开心')
c(p, 53, 'nu', '乐趣', '宾语', [(52, 'p')], 'have fun 玩得开心')
c(p, 54, 'when', '当……的时候', '连词', [(58, 'ta', 'when we keep fit together', 'ta'), (52, 'p')], 'when 引出时间状语从句：一起健身的时候')
c(p, 55, 'subj', '我们（Jenny 和朋友们）', '主语', [(56, 'lv'), (57, 'pv')])
c(p, 56, 'linkpres', '保持', '系动词', [(55, 's'), (57, 'pv')], 'keep fit 保持健康')
c(p, 57, 'adj', '健康的', '表语', [(56, 'lv')], 'keep fit 保持健康')
c(p, 58, 'adv', '一起', '状语', [(56, 'lv')], 'keep fit together 一起健身')
p = 'p3'          # ── Steve：棒球
c(p, 0, 'im', '我是（I am 的缩写）', '主语＋系动词', [(5, 'pla', 'in my school’s baseball club', 'pla')], 'be in a club 是俱乐部的成员', 'I’m = I am')
c(p, 1, 'prep', '在……里（是其中一员）', '介词', [(5, 'po', 'my school’s baseball club', 'po'), (0, 'slv')], 'be in a club 是俱乐部的成员')
c(p, 2, 'poss', '我的（Steve 的）', '限定词', [(3, 'at')])
c(p, 3, 'nposs', '学校的', '定语', [(2, 'det'), (5, 'po')], wb='名词 + ’s 表示“……的”：school’s 学校的')
c(p, 4, 'nmod', '棒球（作定语）', '定语', [(5, 'po')], 'baseball club 棒球俱乐部', 'base（垒）+ ball（球）→ baseball 棒球')
c(p, 5, 'n', '俱乐部；社团', '介词宾语', [(1, 'pr'), (3, 'at'), (4, 'at')], 'baseball club 棒球俱乐部')
c(p, 6, 'so', '所以', '连词', [(0, 'slv'), (8, 'p')], 'so 引出结果：在棒球俱乐部，所以常打棒球')
c(p, 7, 'subj', '我（Steve）', '主语', [(8, 'p')])
c(p, 8, 'vpres', '打（球）', '谓语', [(7, 's'), (9, 'o'), (11, 'ad', 'quite often', 'ad')], 'play baseball 打棒球（球类前不加 the）')
c(p, 9, 'nu', '棒球（运动）', '宾语', [(8, 'p')], 'play baseball 打棒球（球类前不加 the）')
c(p, 10, 'adv', '相当；很', '状语', [(11, 'ad')], 'quite often 相当经常')
c(p, 11, 'advf', '经常', '状语', [(10, 'ad'), (8, 'p')], 'quite often 相当经常（说多久一次）')
c(p, 12, 'its', '它是（it is 的缩写）', '主语＋系动词', [(15, 'pv', 'my favourite sport', 'pv'), (9, 'ref', 'baseball', 'ref')], wb='It’s = It is')
c(p, 13, 'poss', '我的（Steve 的）', '限定词', [(15, 'pv')])
c(p, 14, 'adj', '最喜欢的', '定语', [(15, 'pv')], 'my favourite sport 我最喜欢的运动')
c(p, 15, 'n', '体育运动', '表语', [(12, 'slv'), (14, 'at'), (13, 'det')], 'my favourite sport 我最喜欢的运动')
c(p, 16, 'subj', '我们（Steve 的球队）', '主语', [(17, 'p')])
c(p, 17, 'vpres', '进行（比赛）', '谓语', [(16, 's'), (19, 'o', 'many matches', 'o')], 'play a match 进行一场比赛')
c(p, 18, 'quant', '许多', '限定词', [(19, 'o')], 'many + 可数名词复数：许多……')
c(p, 19, 'np', '比赛（复数）', '宾语', [(17, 'p'), (18, 'det')], 'play many matches 打很多比赛', 'match → matches（以 ch 结尾，复数加 -es）')
c(p, 20, 'the', '（the other：其余的那些）', '冠词', [(22, 's')], 'the other + 复数名词：其余的那些……')
c(p, 21, 'adj', '别的；其他的', '定语', [(22, 's')], 'the other teams 别的那些队')
c(p, 22, 'np', '队（复数）', '主语', [(20, 'art'), (21, 'at'), (23, 'lv'), (24, 'pv')], 'the other teams 别的那些队')
c(p, 23, 'linkpres', '是', '系动词', [(22, 's'), (24, 'pv')])
c(p, 24, 'adj', '很棒的', '表语', [(23, 'lv')])
c(p, 25, 'but', '但是', '连词', [(24, 'pv'), (27, 'p')], 'but 表示转折：别的队很棒，但是……')
c(p, 26, 'subj', '我（Steve）', '主语', [(27, 'p')])
c(p, 27, 'vpres', '认为', '谓语', [(26, 's'), (31, 'ocl', 'ours is the best', 'ocl')], 'I think (that) …：我认为……（that 省略了）')
c(p, 28, 'ppos', '我们的（队）', '主语', [(29, 'lv'), (31, 'pv', 'the best', 'pv')], OURS, 'our（我们的，后面接名词）→ ours（我们的那个，后面不接名词）')
c(p, 29, 'linkpres', '是（ours 指一个队，用 is）', '系动词', [(28, 's'), (31, 'pv', 'the best', 'pv')])
c(p, 30, 'the', '（最高级前用 the）', '冠词', [(31, 'pv')], 'the best 最好的')
c(p, 31, 'adjsup', '最好的', '表语', [(29, 'lv'), (30, 'art')], 'the best 最好的', 'good → better → best（最高级）')
c(p, 32, 'subj', '我们（Steve 的球队）', '主语', [(34, 'p')])
c(p, 33, 'advf', '通常', '状语', [(34, 'p')], '频度副词放在实义动词前面：usually practise')
c(p, 34, 'vpres', '练习；训练', '谓语', [(32, 's'), (33, 'ad'), (38, 'ad', 'three times a week', 'ad'), (40, 'ta', 'after school', 'ta')], wb=PRAC)
c(p, 35, 'num', '三', '定语', [(36, 'ad')], 'three times a week 每周三次')
c(p, 36, 'np', '次（复数）', '状语', [(35, 'at'), (38, 'ad', 'three times a week', 'ad'), (34, 'p')], 'three times a week 每周三次', 'once 一次、twice 两次，三次以上说 … times')
c(p, 37, 'a', '每一', '冠词', [(38, 'ad', 'three times a week', 'ad')], 'three times a week 每周三次（a 在这里是“每一”）')
c(p, 38, 'n', '周', '状语', [(36, 'ad', 'three times a week', 'ad'), (34, 'p')], 'three times a week 每周三次')
c(p, 39, 'prep', '在……以后', '介词', [(40, 'po'), (34, 'p')], 'after school 放学后')
c(p, 40, 'nu', '上学（after school：放学后）', '介词宾语', [(39, 'pr'), (39, 'ta', 'after school', 'ta')], 'after school 放学后（不加 the）')
c(p, 41, 'subj', '我们（Steve 的球队）', '主语', [(43, 'p')])
c(p, 42, 'adv', '也；还', '状语', [(43, 'p')])
c(p, 43, 'vpres', '锻炼', '谓语', [(41, 's'), (45, 'ad', 'a lot', 'ad'), (55, 'ra', 'because it keeps us fit and helps us play better', 'ra')], wb='exercise 作动词：锻炼')
c(p, 44, 'a', '（a lot：很多）', '状语', [(45, 'ad', 'a lot', 'ad'), (43, 'p')], 'a lot 很多（放在动词后面）')
c(p, 45, 'n', '（a lot：很多）', '状语', [(44, 'ad', 'a lot', 'ad'), (43, 'p')], 'a lot 很多（放在动词后面）')
c(p, 46, 'because', '因为', '连词', [(55, 'ra', 'because it keeps us fit and helps us play better', 'ra'), (43, 'p')], BECAUSE)
c(p, 47, 'subj', '它（多锻炼这件事）', '主语', [(48, 'p'), (52, 'p'), (43, 'ref', 'exercise', 'ref')])
c(p, 48, 'v3', '使保持', '谓语', [(47, 's'), (49, 'o'), (50, 'oc')], KEEPO)
c(p, 49, 'obj', '我们（Steve 的球队）', '宾语', [(48, 'p'), (50, 'oc')], KEEPO)
c(p, 50, 'adj', '健康的', '宾语补足语', [(49, 'o'), (48, 'p')], KEEPO)
c(p, 51, 'conj', '而且', '连词', [(48, 'p'), (52, 'p')], 'and 连起两件事：keeps us fit、helps us play better')
c(p, 52, 'v3', '帮助', '谓语', [(47, 's'), (53, 'o'), (55, 'oc', 'play better', 'oc')], 'help sb do sth 帮助某人做某事')
c(p, 53, 'obj', '我们（Steve 的球队）', '宾语', [(52, 'p'), (55, 'oc', 'play better', 'oc')], 'help sb do sth 帮助某人做某事')
c(p, 54, 'vbare', '打（球）', '宾语补足语', [(53, 'o'), (55, 'ad'), (55, 'oc', 'play better', 'oc')], 'help sb do sth 帮助某人做某事')
c(p, 55, 'advc', '更好地', '状语', [(54, 'oc')], 'play better 打得更好', 'well → better（比较级）')
c(p, 56, 'nu', '棒球（运动）', '主语', [(58, 'p')])
c(p, 57, 'adv', '也；还', '状语', [(58, 'p')])
c(p, 58, 'v3', '培养；建立', '谓语', [(56, 's'), (60, 'o', 'team spirit', 'o')], 'build team spirit 培养团队精神')
c(p, 59, 'nmod', '队（作定语）', '定语', [(60, 'o')], 'team spirit 团队精神')
c(p, 60, 'nu', '精神', '宾语', [(58, 'p'), (59, 'at')], 'team spirit 团队精神')
c(p, 61, 'pron', '全部（all of us：我们所有人）', '主语', [(63, 's', 'All of us', 's'), (64, 'lv')], 'all of us 我们所有人')
c(p, 62, 'prep', '（all of：……当中的全部）', '介词', [(63, 'po'), (61, 's')], 'all of us 我们所有人')
c(p, 63, 'obj', '我们（Steve 的球队）', '介词宾语', [(62, 'pr'), (61, 's', 'All of us', 's')], 'all of us 我们所有人')
c(p, 64, 'linkpres', '是', '系动词', [(61, 's', 'All of us', 's'), (66, 'pv', 'good friends', 'pv')])
c(p, 65, 'adj', '好的', '定语', [(66, 'pv')], 'good friends 好朋友')
c(p, 66, 'np', '朋友（复数）', '表语', [(64, 'lv'), (65, 'at'), (72, 'ad', 'both on and off the field', 'ad')], 'good friends 好朋友')
c(p, 67, 'both', '（both … and …：……和……都）', '连词', [(69, 'cj'), (72, 'ad', 'both on and off the field', 'ad')], 'both A and B：A 和 B 都')
c(p, 68, 'prep', '在……上', '介词', [(72, 'po', 'the field', 'po'), (67, 'cj')], 'on the field 在场上（比赛、训练时）')
c(p, 69, 'conj', '和（both … and …）', '连词', [(67, 'cj')], 'both A and B：A 和 B 都')
c(p, 70, 'prep', '离开（off the field：在场外）', '介词', [(72, 'po', 'the field', 'po'), (68, 'pr')], 'off the field 在场外（比赛、训练以外）')
c(p, 71, 'the', '（特指球场）', '冠词', [(72, 'po')])
c(p, 72, 'n', '运动场；球场', '介词宾语', [(68, 'pr'), (70, 'pr'), (71, 'art')], 'on and off the field 在场上和场下')
c(p, 73, 'subj', '我们（Steve 的球队）', '主语', [(74, 'p')])
c(p, 74, 'vpres', '合作', '谓语', [(73, 's'), (77, 'ma', 'as a team', 'ma')], 'work as a team 作为一个团队合作')
c(p, 75, 'prep', '作为', '介词', [(77, 'po', 'a team', 'po'), (74, 'p')], 'as a team 作为一个团队')
c(p, 76, 'a', '一个', '冠词', [(77, 'po')])
c(p, 77, 'n', '队', '介词宾语', [(75, 'pr'), (76, 'art')], 'work as a team 作为一个团队合作')
c(p, 78, 'conj', '而且', '连词', [(74, 'p'), (80, 'p')])
c(p, 79, 'subj', '我们（Steve 的球队）', '主语', [(80, 'p'), (82, 'p')])
c(p, 80, 'vpres', '赢', '谓语', [(79, 's'), (81, 'cj'), (85, 'ma', 'as a team', 'ma')], 'win or lose 赢或者输（不管输赢）', 'win 赢 ↔ lose 输')
c(p, 81, 'or', '或者', '连词', [(80, 'p'), (82, 'p')], 'win or lose 赢或者输（不管输赢）')
c(p, 82, 'vpres', '输', '谓语', [(79, 's'), (81, 'cj'), (85, 'ma', 'as a team', 'ma')], 'win or lose 赢或者输（不管输赢）', 'lose 输 ↔ win 赢')
c(p, 83, 'prep', '作为', '介词', [(85, 'po', 'a team', 'po'), (82, 'p')], 'as a team 作为一个团队；一起')
c(p, 84, 'a', '一个', '冠词', [(85, 'po')])
c(p, 85, 'n', '队', '介词宾语', [(83, 'pr'), (84, 'art')], 'as a team 作为一个团队；一起')
# 检查：每个词都有卡，显示文字和原文对得上
cl = lambda s: ''.join(ch for ch in s if ch not in '.,!?;:“”"')
for pk in P:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
        assert cl(d['w']).lower() == cl(P[pk]['note'][P[pk]['noteOf'][int(i)]][0]).lower(), (pk, i, d['w'])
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
