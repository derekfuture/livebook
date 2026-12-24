"""u2rules 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：祈使句；情态动词 can / can’t（能做 / 不能做）、have to / must（必须做）、mustn’t（禁止做）。七年级：词卡写到够用就停，不展开。
书后词汇表（印刷 14–15 页）里黑体、要会用的：either、practise、hang、weekday、awful、become、better、person、focus、build、spirit、relax、advice（unhappy、understand、untidy 不在这两封信里）；
不是黑体的：Dr、make the bed、hang out、focus on、think about（短语在词汇表里都不加黑）。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'nmod': ('noun', 'Noun as Modifier · 名词作定语'),
      'interj': ('interj', 'Interjection · 感叹词'), 'im': ('pron', 'Pronoun + be · I am 的缩写'), 'its': ('pron', 'Pronoun + be · it is 的缩写'),
      'there': ('adv', 'There be · 引导词（there be 句型）'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'v3': ('verb', 'Verb (Present Tense, Third Person Singular) · 动词第三人称单数（一般现在时）'),
      'vbase': ('verb', 'Verb · 动词原形（跟在情态动词后面）'), 'vinf': ('verb', 'Verb · 动词原形（不定式）'), 'vimp': ('verb', 'Verb · 动词原形（祈使句）'),
      'be': ('verb', 'Be Verb · be 动词（一般现在时）'), 'bebase': ('verb', 'Linking Verb · 系动词原形（跟在情态动词后面）'), 'linkpres': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'linkinf': ('verb', 'Linking Verb · 系动词原形（不定式）'),
      'can': ('aux', 'Modal Verb · 情态动词（能做：可以）'), 'cant': ('aux', 'Modal Verb · 情态动词（不能做：不可以）'), 'mustnt': ('aux', 'Modal Verb · 情态动词（不许做：禁止）'),
      'have': ('aux', 'Modal Verb Phrase · 情态动词短语 have to（必须做：不得不）'), 'to_': ('aux', 'Part of have to · have to 的一部分'),
      'adj': ('adj', 'Adjective · 形容词'), 'adjc': ('adj', 'Adjective (Comparative) · 形容词比较级'), 'adv': ('adv', 'Adverb · 副词'), 'partp': ('adv', 'Particle · 小品词'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'dem': ('pron', 'Demonstrative Pronoun · 指示代词'), 'wh': ('pron', 'Question Word · 疑问代词'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'quant': ('det', 'Quantifier · 数量限定词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'no': ('det', 'Determiner · 限定词（no：没有）'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）'),
      'because': ('conj', 'Subordinating Conjunction · 从属连词（引出原因状语从句）'), 'when': ('conj', 'Subordinating Conjunction · 从属连词（引出时间状语从句）'), 'after': ('conj', 'Subordinating Conjunction · 从属连词（引出时间状语从句）'),
      'part': ('part', 'Infinitive Marker · 不定式符号'), 'yes': ('adv', 'Adverb · 副词（回答：是的）')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'pla': 'place adverbial · 地点状语', 'ra': 'reason adverbial · 原因状语',
     'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词', 'mv': 'modal verb · 情态动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语',
     'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'pt': 'particle · 小品词', 'ref': 'referent · 指代对象',
     'ind': 'independent element · 独立成分', 'ex': 'exclamation · 感叹语', 'intro': 'introductory word · 引导词', 'slv': 'subject + linking verb · 主语＋系动词',
     'ocl': 'object clause · 宾语从句', 'ant': 'antecedent · 先行词', 'rcl': 'relative clause · 定语从句', 'avcl': 'adverbial clause · 状语从句'}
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
# 情态动词：能做、必须做、不许做（词卡第 4 行写清）
HAVE = 'have to + 动词原形：必须做（不做不行，别的事得等它）'
CANT = 'can’t + 动词原形：不能做（不被允许）'
CAN = 'can + 动词原形：能做；可以做'
MUSTNT = 'mustn’t + 动词原形：禁止做（比 can’t 语气更强）'
MUSTNT_WB = 'mustn’t = must not，第一个 t 不发音'
CANT_WB = 'can’t = can not（cannot）'
BECAUSE = 'because 引出原因，回答 Why'
PRAC = 'practise 是英式拼写（动词）；美式写作 practice'
HANG = 'hang out (with sb) 和（某人）出去玩；闲逛'
ULF = 'uni-（一）+ form（样子）→ 大家一个样子'
p = 'p1'
c(p, 0, 'interj', '救命；帮帮我', '感叹语', [], 'Help! 求助时喊出来的话（单独成句）')
c(p, 1, 'there', '（there be：有）', '引导词', [(2, 'p'), (5, 's', 'too many rules', 's')], 'there are + 复数名词：有……')
c(p, 2, 'be', '有（there are）', '谓语', [(1, 'intro'), (5, 's', 'too many rules', 's')], 'there are + 复数名词：有……')
c(p, 3, 'adv', '太', '状语', [(4, 'det')], 'too many + 可数名词复数：太多的……')
c(p, 4, 'quant', '许多', '限定词', [(3, 'ad'), (5, 's')], 'too many + 可数名词复数：太多的……')
c(p, 5, 'np', '规则；规矩（复数）', '主语', [(2, 'p'), (4, 'det'), (8, 'ad', 'in my life', 'ad')], wb='rule → rules（名词复数：加 -s）')
c(p, 6, 'prep', '在……里', '介词', [(8, 'po', 'my life', 'po'), (5, 's')])
c(p, 7, 'poss', '我的（Alice 的）', '限定词', [(8, 'po')])
c(p, 8, 'nu', '生活', '介词宾语', [(6, 'pr'), (7, 'det')], 'in my life 在我的生活里')
c(p, 9, 'quant', '每个', '限定词', [(10, 'ta')], 'every morning 每天早上（前面不加 in）')
c(p, 10, 'n', '早晨；上午', '时间状语', [(9, 'det'), (9, 'ta', 'Every morning', 'ta'), (14, 'p')], 'every morning 每天早上')
c(p, 11, 'subj', '我（Alice）', '主语', [(12, 'mv', 'have to', 'mv'), (14, 'p')])
c(p, 12, 'have', '必须；不得不', '情态动词', [(11, 's'), (12, 'mv', 'have to', 'mv'), (14, 'p')], HAVE)
c(p, 13, 'to_', '（have to：必须）', '情态动词', [(12, 'mv', 'have to', 'mv'), (14, 'p')], HAVE)
c(p, 14, 'vbase', '整理；铺（床）', '谓语', [(12, 'mv', 'have to', 'mv'), (16, 'o', 'my bed', 'o'), (18, 'ta', 'before breakfast', 'ta')], 'make one’s bed 铺床；整理床铺')
c(p, 15, 'poss', '我的', '限定词', [(16, 'o')], 'make my bed 铺我的床')
c(p, 16, 'n', '床', '宾语', [(14, 'p'), (15, 'det')], 'make my bed 铺床')
c(p, 17, 'prep', '在……之前', '介词', [(18, 'po'), (14, 'p')], 'before breakfast 早饭前（先铺床，再吃早饭）')
c(p, 18, 'nu', '早饭', '介词宾语', [(17, 'pr')], wb='break（打破）+ fast（禁食）→ 打破一夜的空腹：早饭；三餐前不加冠词')
c(p, 19, 'subj', '我（Alice）', '主语', [(20, 'mv', 'have to', 'mv'), (22, 'p')])
c(p, 20, 'have', '必须；不得不', '情态动词', [(19, 's'), (20, 'mv', 'have to', 'mv'), (22, 'p')], HAVE)
c(p, 21, 'to_', '（have to：必须）', '情态动词', [(20, 'mv', 'have to', 'mv'), (22, 'p')], HAVE)
c(p, 22, 'vbase', '赶紧去；匆忙', '谓语', [(20, 'mv', 'have to', 'mv'), (24, 'pla', 'to school', 'pla'), (31, 'ra', 'because I can’t be late for school', 'ra')], 'hurry to + 地点：赶去某地')
c(p, 23, 'prep', '到；去', '介词', [(24, 'po'), (22, 'p')], 'hurry to school 赶去上学')
c(p, 24, 'nu', '学校', '介词宾语', [(23, 'pr')], 'to school 去上学（不加 the）')
c(p, 25, 'because', '因为', '连词', [(22, 'p'), (31, 'ra', 'because I can’t be late for school', 'ra')], BECAUSE)
c(p, 26, 'subj', '我（Alice）', '主语', [(27, 'mv'), (28, 'lv')])
c(p, 27, 'cant', '不能（不被允许）', '情态动词', [(26, 's'), (28, 'lv')], CANT, CANT_WB)
c(p, 28, 'bebase', '是（be late：迟到）', '系动词', [(27, 'mv'), (29, 'pv')], 'be late for … 做……迟到')
c(p, 29, 'adj', '迟到的；晚的', '表语', [(28, 'lv'), (31, 'ad', 'for school', 'ad')], 'be late for school 上学迟到')
c(p, 30, 'prep', '（be late for：做……迟到）', '介词', [(31, 'po'), (29, 'pv')], 'be late for school 上学迟到')
c(p, 31, 'nu', '上学', '介词宾语', [(30, 'pr')], 'be late for school 上学迟到')
c(p, 32, 'when', '当……的时候', '连词', [(35, 'ta', 'When I’m at school', 'ta'), (38, 'p')], 'when 引出时间状语从句：在学校的时候')
c(p, 33, 'im', '我在（I am）', '主语＋系动词', [(35, 'pla', 'at school', 'pla')], 'I’m = I am')
c(p, 34, 'prep', '在', '介词', [(35, 'po'), (33, 'slv')], 'at school 在学校')
c(p, 35, 'nu', '学校', '介词宾语', [(34, 'pr')], 'at school 在学校（不加 the）')
c(p, 36, 'subj', '我（Alice）', '主语', [(37, 'mv'), (38, 'p')])
c(p, 37, 'mustnt', '禁止；一定不要', '情态动词', [(36, 's'), (38, 'p')], MUSTNT, MUSTNT_WB)
c(p, 38, 'vbase', '使用', '谓语', [(37, 'mv'), (40, 'o', 'my phone', 'o'), (42, 'ad', 'in class', 'ad')])
c(p, 39, 'poss', '我的', '限定词', [(40, 'o')])
c(p, 40, 'n', '手机', '宾语', [(38, 'p'), (39, 'det')], wb='phone = mobile phone 手机')
c(p, 41, 'prep', '在（课上）', '介词', [(42, 'po'), (38, 'p')], 'in class 在课上；上课时')
c(p, 42, 'nu', '课；上课', '介词宾语', [(41, 'pr')], 'in class 在课上（不加冠词）')
c(p, 43, 'adv', '也（用在否定句末）', '状语', [(37, 'mv'), (27, 'mv')], '否定句里的“也”用 either，放在句末：前面不能迟到，上课也不许用手机', '肯定句里的“也”用 too')
c(p, 44, 'conj', '而且', '连词', [(48, 'p')])
c(p, 45, 'subj', '我（Alice）', '主语', [(46, 'mv', 'have to', 'mv'), (48, 'p')])
c(p, 46, 'have', '必须；不得不', '情态动词', [(45, 's'), (46, 'mv', 'have to', 'mv'), (48, 'p')], HAVE)
c(p, 47, 'to_', '（have to：必须）', '情态动词', [(46, 'mv', 'have to', 'mv'), (48, 'p')], HAVE)
c(p, 48, 'vbase', '穿', '谓语', [(46, 'mv', 'have to', 'mv'), (50, 'o', 'the uniform', 'o')], 'wear the uniform 穿校服')
c(p, 49, 'the', '（特指学校规定的那一套）', '冠词', [(50, 'o')])
c(p, 50, 'n', '校服', '宾语', [(48, 'p'), (49, 'art')], 'wear the uniform 穿校服', ULF)
p = 'p2'
c(p, 0, 'prep', '在……以后', '介词', [(1, 'po'), (0, 'ta', 'After school', 'ta')], 'after school 放学后')
c(p, 1, 'nu', '学校；上学（after school：放学后）', '介词宾语', [(0, 'pr')], 'after school 放学后')
c(p, 2, 'there', '（there be：有）', '引导词', [(3, 'p'), (6, 's', 'even more rules', 's')], 'there are + 复数名词：有……')
c(p, 3, 'be', '有（there are）', '谓语', [(2, 'intro'), (6, 's', 'even more rules', 's')])
c(p, 4, 'adv', '更；还要', '状语', [(5, 'det')], 'even more 更多')
c(p, 5, 'quant', '更多的', '限定词', [(4, 'ad'), (6, 's')], 'even more rules 更多的规矩', 'many → more（比较级）')
c(p, 6, 'np', '规矩（复数）', '主语', [(3, 'p'), (5, 'det')])
c(p, 7, 'subj', '我（Alice）', '主语', [(8, 'mv', 'have to', 'mv'), (10, 'p')])
c(p, 8, 'have', '必须；不得不', '情态动词', [(7, 's'), (8, 'mv', 'have to', 'mv'), (10, 'p')], HAVE)
c(p, 9, 'to_', '（have to：必须）', '情态动词', [(8, 'mv', 'have to', 'mv'), (10, 'p')], HAVE)
c(p, 10, 'vbase', '完成；做完', '谓语', [(8, 'mv', 'have to', 'mv'), (12, 'o', 'my homework', 'o'), (13, 'ad')], 'finish my homework 做完作业')
c(p, 11, 'poss', '我的', '限定词', [(12, 'o')])
c(p, 12, 'nu', '家庭作业', '宾语', [(10, 'p'), (11, 'det')], 'finish (my) homework 做完作业', 'home（家）+ work（功课）→ homework，不可数，不加 -s')
c(p, 13, 'adv', '先；首先', '状语', [(10, 'p')], 'first 放在句末：先做完这件事（再做别的）')
c(p, 14, 'subj', '我（Alice）', '主语', [(15, 'mv'), (17, 'p')])
c(p, 15, 'can', '能；可以', '情态动词', [(14, 's'), (17, 'p')], CAN)
c(p, 16, 'adv', '只；只有', '状语', [(17, 'p'), (23, 'ta', 'after I practise the piano', 'ta')], 'only … after …：只有在……之后才……')
c(p, 17, 'vbase', '打（球）', '谓语', [(15, 'mv'), (18, 'o'), (23, 'ta', 'after I practise the piano', 'ta')], 'play basketball 打篮球（球类前不加 the）')
c(p, 18, 'nu', '篮球', '宾语', [(17, 'p')], 'play basketball 打篮球', 'basket（篮子）+ ball（球）→ basketball')
c(p, 19, 'after', '在……之后', '连词', [(17, 'p'), (23, 'ta', 'after I practise the piano', 'ta')], 'after 引出时间状语从句：先练琴，才能打篮球')
c(p, 20, 'subj', '我（Alice）', '主语', [(21, 'p')])
c(p, 21, 'vpres', '练习', '谓语', [(20, 's'), (23, 'o', 'the piano', 'o')], 'practise the piano 练钢琴', PRAC)
c(p, 22, 'the', '（乐器前用 the）', '冠词', [(23, 'o')], 'practise / play the piano 练 / 弹钢琴（乐器前加 the）')
c(p, 23, 'n', '钢琴', '宾语', [(21, 'p'), (22, 'art')], 'practise the piano 练钢琴')
c(p, 24, 'subj', '我（Alice）', '主语', [(25, 'mv'), (26, 'p', 'hang out', 'p')])
c(p, 25, 'cant', '不能（不被允许）', '情态动词', [(24, 's'), (26, 'p', 'hang out', 'p')], CANT, CANT_WB)
c(p, 26, 'vbase', '（hang out：出去玩）', '谓语', [(27, 'pt'), (25, 'mv'), (30, 'ad', 'with my friends', 'ad')], HANG)
c(p, 27, 'partp', '（hang out 里的 out：出去）', '小品词', [(26, 'p')], HANG)
c(p, 28, 'prep', '和……一起', '介词', [(30, 'po', 'my friends', 'po'), (26, 'p', 'hang out', 'p')], HANG)
c(p, 29, 'poss', '我的', '限定词', [(30, 'po')])
c(p, 30, 'np', '朋友（复数）', '介词宾语', [(28, 'pr'), (29, 'det')], wb='friend → friends（名词复数：加 -s）')
c(p, 31, 'prep', '在（某几天）', '介词', [(32, 'po'), (26, 'p', 'hang out', 'p')], 'on weekdays 在工作日（具体的日子前用 on）')
c(p, 32, 'np', '工作日（复数：周一到周五）', '介词宾语', [(31, 'pr')], 'on weekdays 在工作日', 'week（周）+ day（天）→ weekday')
c(p, 33, 'subj', '我（Alice）', '主语', [(34, 'p')])
c(p, 34, 'vpres', '知道', '谓语', [(33, 's'), (38, 'ocl', 'some rules are important', 'ocl')], 'I know (that) …：我知道……（that 省略了）')
c(p, 35, 'quant', '一些；有些', '限定词', [(36, 's')])
c(p, 36, 'np', '规矩（复数）', '主语', [(35, 'det'), (37, 'lv'), (38, 'pv')], '整个 some rules are important 是 know 的宾语从句')
c(p, 37, 'linkpres', '是', '系动词', [(36, 's'), (38, 'pv')])
c(p, 38, 'adj', '重要的', '表语', [(37, 'lv')], wb='important → importance（名词：重要性）')
c(p, 39, 'but', '但是', '连词', [(34, 'p'), (42, 'pv')], 'but 表示转折：前面承认规矩重要，后面说“可这太糟了”')
c(p, 40, 'dem', '这（这么多规矩）', '主语', [(41, 'lv'), (42, 'pv'), (6, 'ref', 'rules', 'ref')])
c(p, 41, 'linkpres', '是', '系动词', [(40, 's'), (42, 'pv')])
c(p, 42, 'adj', '糟糕的；讨厌的', '表语', [(41, 'lv'), (40, 's')], 'this is awful! 这太糟了！')
c(p, 43, 'wh', '什么', '宾语', [(46, 'p')], 'What can I do? 我能做什么？（我该怎么办？）')
c(p, 44, 'can', '能', '情态动词', [(45, 's'), (46, 'p')], '疑问句：情态动词 can 放到主语前面')
c(p, 45, 'subj', '我（Alice）', '主语', [(44, 'mv'), (46, 'p')])
c(p, 46, 'vbase', '做', '谓语', [(44, 'mv'), (43, 'o')], 'What can I do? 我能怎么办？')
p = 'p3'
c(p, 0, 'yes', '是的（规矩是很多）', '独立成分', [], 'Yes 回应 Alice 的话：是的')
c(p, 1, 'there', '（there be：有）', '引导词', [(2, 'p'), (4, 's', 'many rules', 's')], 'there are + 复数名词：有……')
c(p, 2, 'be', '有（there are）', '谓语', [(1, 'intro'), (4, 's', 'many rules', 's')])
c(p, 3, 'quant', '许多', '限定词', [(4, 's')], 'many + 可数名词复数')
c(p, 4, 'np', '规矩（复数）', '主语', [(2, 'p'), (3, 'det'), (6, 'ad', 'in life', 'ad')])
c(p, 5, 'prep', '在……里', '介词', [(6, 'po'), (4, 's')], 'in life 在生活中')
c(p, 6, 'nu', '生活', '介词宾语', [(5, 'pr')], 'in life 在生活中')
c(p, 7, 'but', '但是', '连词', [(10, 'p')], 'But 转折：规矩是多，但是……')
c(p, 8, 'subj', '它们（这些规矩）', '主语', [(9, 'mv'), (10, 'p'), (4, 'ref', 'rules', 'ref')])
c(p, 9, 'can', '能', '情态动词', [(8, 's'), (10, 'p')], CAN)
c(p, 10, 'vbase', '帮助', '谓语', [(9, 'mv'), (11, 'o'), (16, 'oc', 'to become a better person', 'oc')], 'help sb (to) do sth 帮助某人做某事')
c(p, 11, 'obj', '你（Alice）', '宾语', [(10, 'p'), (16, 'oc', 'to become a better person', 'oc')])
c(p, 12, 'part', '（不定式符号）', '不定式', [(16, 'oc', 'to become a better person', 'oc'), (13, 'oc')], 'help sb to do sth 帮助某人做某事（to 可以省略）')
c(p, 13, 'linkinf', '成为；变成', '宾语补足语', [(12, 'inf'), (10, 'p'), (16, 'pv', 'a better person', 'pv')], 'become + 名词 / 形容词：成为……；变得……', 'become → became（过去式）')
c(p, 14, 'a', '一个', '冠词', [(16, 'pv')])
c(p, 15, 'adjc', '更好的', '定语', [(16, 'pv'), (14, 'art')], 'a better person 一个更好的人', 'good → better（比较级）')
c(p, 16, 'n', '人', '表语', [(13, 'oc'), (15, 'at')], 'become a better person 成为更好的人')
p = 'p4'
c(p, 0, 'subj', '你（Alice）', '主语', [(1, 'mv'), (2, 'lv')])
c(p, 1, 'mustnt', '禁止；一定不要', '情态动词', [(0, 's'), (2, 'lv')], MUSTNT, MUSTNT_WB)
c(p, 2, 'bebase', '是（be late：迟到）', '系动词', [(1, 'mv'), (3, 'pv')], 'be late for … 做……迟到')
c(p, 3, 'adj', '迟到的', '表语', [(2, 'lv'), (5, 'ad', 'for class', 'ad')], 'be late for class 上课迟到')
c(p, 4, 'prep', '（be late for：做……迟到）', '介词', [(5, 'po'), (3, 'pv')], 'be late for class 上课迟到')
c(p, 5, 'nu', '上课；课', '介词宾语', [(4, 'pr')], 'be late for class 上课迟到（class 前不加冠词）')
c(p, 6, 'dem', '那（指不迟到这件事）', '主语', [(7, 'p')], 'That 指前面那句：不迟到')
c(p, 7, 'v3', '表明；显示', '谓语', [(6, 's'), (8, 'o'), (13, 'at', 'for your class and teacher', 'at')], 'show respect for … 表示对……的尊重', '第三人称单数：show → shows')
c(p, 8, 'nu', '尊重', '宾语', [(7, 'p'), (13, 'at', 'for your class and teacher', 'at')], 'respect for … 对……的尊重')
c(p, 9, 'prep', '对……', '介词', [(13, 'po', 'your class and teacher', 'po'), (8, 'o')], 'respect for sb 对某人的尊重')
c(p, 10, 'poss', '你的', '限定词', [(11, 'po'), (13, 'po')])
c(p, 11, 'n', '班级；全班同学', '介词宾语', [(9, 'pr'), (10, 'det')], '这里的 class 指全班同学（和上一句“上课”的 class 不一样）')
c(p, 12, 'conj', '和', '连词', [(11, 'po'), (13, 'po')])
c(p, 13, 'n', '老师', '介词宾语', [(9, 'pr'), (10, 'det')], wb='teach（教）+ -er（……的人）→ teacher')
c(p, 14, 'subj', '你（Alice）', '主语', [(15, 'mv'), (16, 'p')])
c(p, 15, 'cant', '不能（不被允许）', '情态动词', [(14, 's'), (16, 'p')], CANT, CANT_WB)
c(p, 16, 'vbase', '使用', '谓语', [(15, 'mv'), (18, 'o', 'your phone', 'o'), (20, 'ad', 'in class', 'ad'), (27, 'ra', 'because you need to focus on learning', 'ra')])
c(p, 17, 'poss', '你的', '限定词', [(18, 'o')])
c(p, 18, 'n', '手机', '宾语', [(16, 'p'), (17, 'det')])
c(p, 19, 'prep', '在（课上）', '介词', [(20, 'po'), (16, 'p')], 'in class 在课上')
c(p, 20, 'nu', '课；上课', '介词宾语', [(19, 'pr')], 'in class 在课上')
c(p, 21, 'because', '因为', '连词', [(16, 'p'), (27, 'ra', 'because you need to focus on learning', 'ra')], BECAUSE)
c(p, 22, 'subj', '你（Alice）', '主语', [(23, 'p')])
c(p, 23, 'vpres', '需要', '谓语', [(22, 's'), (25, 'o', 'to focus', 'o')], 'need to do 需要做某事')
c(p, 24, 'part', '（不定式符号）', '不定式', [(25, 'o', 'to focus', 'o'), (23, 'p')], 'need to do 需要做某事')
c(p, 25, 'vinf', '集中（注意力）；专心', '宾语', [(24, 'inf'), (23, 'p'), (27, 'ad', 'on learning', 'ad')], 'focus on … 把注意力集中在……上', '名词也是 focus（焦点）')
c(p, 26, 'prep', '（focus on：集中在……上）', '介词', [(27, 'po'), (25, 'o')], 'focus on learning 专心学习')
c(p, 27, 'nu', '学习', '介词宾语', [(26, 'pr')], 'focus on learning 专心学习', 'learn → learning（学习这件事）')
c(p, 28, 'subj', '你（Alice）', '主语', [(29, 'mv', 'have to', 'mv'), (31, 'p')])
c(p, 29, 'have', '必须；不得不', '情态动词', [(28, 's'), (29, 'mv', 'have to', 'mv'), (31, 'p')], HAVE)
c(p, 30, 'to_', '（have to：必须）', '情态动词', [(29, 'mv', 'have to', 'mv'), (31, 'p')], HAVE)
c(p, 31, 'vbase', '穿', '谓语', [(29, 'mv', 'have to', 'mv'), (33, 'o', 'a uniform', 'o'), (38, 'ra', 'because it builds school spirit', 'ra')], 'wear a uniform 穿校服')
c(p, 32, 'a', '一（套）', '冠词', [(33, 'o')], 'a uniform：uniform 以辅音 /j/ 开头，用 a 不用 an')
c(p, 33, 'n', '校服', '宾语', [(31, 'p'), (32, 'art')], 'wear a uniform 穿校服', ULF)
c(p, 34, 'because', '因为', '连词', [(31, 'p'), (38, 'ra', 'because it builds school spirit', 'ra')], BECAUSE)
c(p, 35, 'subj', '它（校服）', '主语', [(36, 'p'), (33, 'ref', 'uniform', 'ref')])
c(p, 36, 'v3', '建立；培养', '谓语', [(35, 's'), (38, 'o', 'school spirit', 'o')], 'build school spirit 培养学校精神', '第三人称单数：build → builds')
c(p, 37, 'nmod', '学校的', '定语', [(38, 'o')], 'school spirit 学校精神（大家都是这所学校的一员）')
c(p, 38, 'nu', '精神', '宾语', [(36, 'p'), (37, 'at')], 'school spirit 学校精神')
p = 'p5'
c(p, 0, 'subj', '你（Alice）', '主语', [(1, 'mv'), (3, 'p')])
c(p, 1, 'can', '可以；能', '情态动词', [(0, 's'), (3, 'p')], CAN)
c(p, 2, 'adv', '也', '状语', [(3, 'p')], 'also 放在情态动词后、实义动词前')
c(p, 3, 'vbase', '想（think about：想一想）', '谓语', [(1, 'mv'), (6, 'ad', 'about the things', 'ad')], 'think about … 想一想……；考虑……')
c(p, 4, 'prep', '关于', '介词', [(6, 'po', 'the things', 'po'), (3, 'p')], 'think about … 想一想……')
c(p, 5, 'the', '（特指：后面说的你能做的那些）', '冠词', [(6, 'po')])
c(p, 6, 'np', '事情（复数）', '介词宾语', [(4, 'pr'), (5, 'art'), (9, 'rcl', 'you can do', 'rcl')], 'the things (that) you can do 你能做的事（that 省略了）')
c(p, 7, 'subj', '你（Alice）', '主语', [(8, 'mv'), (9, 'p'), (9, 'rcl', 'you can do', 'rcl')], 'you can do 修饰 things：哪些事？你能做的事')
c(p, 8, 'can', '能；可以', '情态动词', [(7, 's'), (9, 'p')], CAN)
c(p, 9, 'vbase', '做', '谓语', [(8, 'mv'), (6, 'ant', 'things', 'ant')], 'the things you can do 你能做的事')
c(p, 10, 'subj', '你（Alice）', '主语', [(11, 'mv'), (12, 'p')])
c(p, 11, 'can', '可以；能', '情态动词', [(10, 's'), (12, 'p')], CAN)
c(p, 12, 'vbase', '使用', '谓语', [(11, 'mv'), (14, 'o', 'your phone', 'o'), (16, 'pla', 'at home', 'pla')])
c(p, 13, 'poss', '你的', '限定词', [(14, 'o')])
c(p, 14, 'n', '手机', '宾语', [(12, 'p'), (13, 'det')])
c(p, 15, 'prep', '在', '介词', [(16, 'po'), (12, 'p')], 'at home 在家')
c(p, 16, 'nu', '家', '介词宾语', [(15, 'pr')], 'at home 在家（home 前不加冠词）')
c(p, 17, 'subj', '你（Alice）', '主语', [(18, 'mv'), (19, 'p')])
c(p, 18, 'can', '可以；能', '情态动词', [(17, 's'), (19, 'p')], CAN)
c(p, 19, 'vbase', '放松；休息', '谓语', [(18, 'mv'), (24, 'ta', 'after you finish your homework', 'ta')], 'relax after … 在……之后放松')
c(p, 20, 'after', '在……之后', '连词', [(19, 'p'), (24, 'ta', 'after you finish your homework', 'ta')], 'after 引出时间状语从句：先写完作业，再放松')
c(p, 21, 'subj', '你（Alice）', '主语', [(22, 'p')])
c(p, 22, 'vpres', '完成；做完', '谓语', [(21, 's'), (24, 'o', 'your homework', 'o')], 'finish your homework 做完作业')
c(p, 23, 'poss', '你的', '限定词', [(24, 'o')])
c(p, 24, 'nu', '家庭作业', '宾语', [(22, 'p'), (23, 'det')])
c(p, 25, 'conj', '而且', '连词', [(28, 'p', 'hang out', 'p')])
c(p, 26, 'subj', '你（Alice）', '主语', [(27, 'mv'), (28, 'p', 'hang out', 'p')])
c(p, 27, 'can', '可以；能', '情态动词', [(26, 's'), (28, 'p', 'hang out', 'p')], CAN)
c(p, 28, 'vbase', '（hang out：出去玩）', '谓语', [(29, 'pt'), (27, 'mv'), (31, 'ad', 'with friends', 'ad'), (33, 'ta', 'at weekends', 'ta')], HANG)
c(p, 29, 'partp', '（hang out 里的 out：出去）', '小品词', [(28, 'p')], HANG)
c(p, 30, 'prep', '和……一起', '介词', [(31, 'po'), (28, 'p', 'hang out', 'p')], HANG)
c(p, 31, 'np', '朋友（复数）', '介词宾语', [(30, 'pr')])
c(p, 32, 'prep', '在（周末）', '介词', [(33, 'po'), (28, 'p', 'hang out', 'p')], 'at weekends 在周末（英式；美式说 on weekends）')
c(p, 33, 'np', '周末（复数）', '介词宾语', [(32, 'pr')], 'at weekends 在周末', 'week（周）+ end（末尾）→ weekend（周六和周日）')
p = 'p6'
c(p, 0, 'subj', '我（Dr Know）', '主语', [(1, 'p')])
c(p, 1, 'vpres', '知道', '谓语', [(0, 's'), (3, 'ocl', 'it’s hard', 'ocl')], 'I know (that) …：我知道……')
c(p, 2, 'its', '它是（it is）', '主语＋系动词', [(3, 'pv')], 'it’s = it is；it 指守这么多规矩这件事')
c(p, 3, 'adj', '难的；不容易的', '表语', [(2, 'slv')], 'it’s hard 这不容易')
c(p, 4, 'but', '但是', '连词', [(1, 'p'), (7, 'p')], 'but 表示转折')
c(p, 5, 'np', '规矩（复数）', '主语', [(6, 'mv'), (7, 'p')])
c(p, 6, 'can', '能', '情态动词', [(5, 's'), (7, 'p')], CAN)
c(p, 7, 'vbase', '帮助', '谓语', [(6, 'mv'), (9, 'o', 'to make', 'o')], 'help (to) do sth 帮助做某事')
c(p, 8, 'part', '（不定式符号）', '不定式', [(9, 'o', 'to make', 'o'), (7, 'p')], 'help to do sth 帮助做某事（to 可以省略）')
c(p, 9, 'vinf', '使；让（变得……）', '宾语', [(8, 'inf'), (11, 'o', 'the world', 'o'), (12, 'oc')], 'make + 宾语 + 形容词：使……变得……')
c(p, 10, 'the', '（the world：世界，前面用 the）', '冠词', [(11, 'o')])
c(p, 11, 'n', '世界', '宾语', [(9, 'o'), (10, 'art'), (12, 'oc')], 'make the world better 让世界变得更好')
c(p, 12, 'adjc', '更好的', '宾语补足语', [(11, 'o'), (9, 'o')], 'make the world better 让世界变得更好', 'good → better（比较级）')
c(p, 13, 'vimp', '记住', '谓语', [(15, 'o', 'No rules no order', 'o')], '祈使句：动词原形开头，叫对方记住；冒号后面是要记住的话')
c(p, 14, 'no', '没有', '限定词', [(15, 'o')], 'No rules, no order! 没有规矩，不成方圆（直译：没有规则，就没有秩序）')
c(p, 15, 'np', '规矩（复数）', '宾语', [(14, 'det'), (13, 'p'), (15, 'o', 'No rules no order', 'o')], 'No rules, no order! 没有规矩，不成方圆')
c(p, 16, 'no', '没有', '限定词', [(17, 'o')], 'No rules, no order! 没有规矩，不成方圆')
c(p, 17, 'nu', '秩序', '宾语', [(16, 'det'), (13, 'p'), (15, 'o', 'No rules no order', 'o')], 'No rules, no order! 没有规矩，不成方圆', 'order 还有“顺序；命令”的意思，这里是“秩序”')
# 检查：每个词都有卡，显示文字和原文对得上
cl = lambda s: ''.join(ch for ch in s if ch not in '.,!?;:“”"')
for pk in P:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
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
