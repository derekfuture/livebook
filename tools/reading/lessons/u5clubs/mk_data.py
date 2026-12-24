"""u5clubs 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 55 页）：can 说能力（Can you …? Yes, I can. / No, I can’t.；can 后面跟动词原形，不随人称变）。七年级上册：词卡写到够用就停。
书后词汇表（印刷 110 页，PDF 第 118 页）Unit 5 p.56 这篇课文的词：act、nature、hike、beef、soon、than、mind、fall、collect、insect、discover 是黑体（要会用）；
wildlife 不加黑；短语 act out、more than、fall in love with、take photos；人名 Bill 比尔、Jenny 珍妮。club、join 在 p.51 也是黑体。Mapo tofu、jiaozi、baozi 词汇表里没有。
邮箱地址（第 1 段 50、第 2 段 49、第 3 段 40）不出词卡、不能点：这里不写卡，entmap 里也不登记。
事实（写进卡里的）：见 词表.md。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
ADDR = {'p1': 50, 'p2': 49, 'p3': 40}
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'nattr': ('noun', 'Noun · 名词（作定语）'),
      'name': ('noun', 'Proper Noun (Name) · 专有名词（人名）'), 'dish': ('noun', 'Noun (Dish) · 名词（菜名）'), 'day': ('noun', 'Proper Noun (Day) · 专有名词（星期几）'), 'days': ('noun', 'Proper Noun (Day, Plural) · 专有名词（星期几，复数）'),
      'room': ('noun', 'Noun (Room Number) · 名词（房间号）'), 'time': ('noun', 'Noun (Time) · 名词（钟点）'),
      'ger': ('noun', 'Gerund · 动名词（当名词用）'), 'pprt': ('noun', 'Present Participle · 现在分词（-ing 形式）'), 'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'vcan': ('verb', 'Verb · 动词原形（跟在 can 后面）'),
      'vdo': ('verb', 'Verb · 动词原形（跟在助动词 do 后面）'), 'imp': ('verb', 'Verb (Imperative) · 动词原形（祈使句）'), 'vbase': ('verb', 'Verb · 动词原形（不定式里）'), 'vbare': ('verb', 'Verb · 动词原形'),
      'lets': ('verb', 'Verb + Pronoun · Let us 的缩写'), 'its': ('pron', 'Pronoun + be · it is 的缩写（一般现在时）'),
      'modal': ('aux', 'Modal Verb · 情态动词'), 'doaux': ('aux', 'Auxiliary Verb · 助动词（do 帮着构成一般疑问句）'),
      'adj': ('adj', 'Adjective · 形容词'), 'adv': ('adv', 'Adverb · 副词'), 'advt': ('adv', 'Adverb of Time · 时间副词'), 'prep': ('prep', 'Preposition · 介词'),
      'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'pron': ('pron', 'Pronoun · 代词'),
      'the': ('det', 'Definite Article · 定冠词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'quant': ('det', 'Quantifier · 限定词'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'part': ('part', 'Infinitive Marker · 不定式符号'), 'prt': ('part', 'Particle · 小品词（和动词连成短语）')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'pla': 'place adverbial · 地点状语', 'lv': 'linking verb · 系动词', 'aux': 'auxiliary verb · 助动词', 'mv': 'modal verb · 情态动词',
     'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式',
     'oc': 'object complement · 宾语补足语', 'ap': 'appositive · 同位语', 'prt': 'particle · 小品词', 'slv': 'subject + linking verb · 主语＋系动词', 'po2': 'predicate + object · 谓语＋宾语'}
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
ASK = '广告直接问读它的人，就是我们'
DOQ = 'Do you …? 一般疑问句：你……吗？'
CANQ = 'can ＋ 动词原形：能、会做某事。Can you …? 你会……吗？回答 Yes, I can. / No, I can’t.'
IMP = '祈使句：动词原形开头，请你做某事'
EMAILCH = 'email sb 给某人发电子邮件（email 也是名词：电子邮件）'
ATCH = 'email sb at + 邮箱地址：按这个地址给某人发邮件；地址里 @ 读作 at，. 读作 dot'
FORCH = 'for more information 想了解更多信息（就……）'
INFOCH = 'information 不可数，不加 -s'
def tail(p, e, n):          # Email … at … for more information. 这一句的卡（e = Email 的序号，n = 名字的词序号列表）
    nm = n[-1]
    c(p, e, 'imp', '/ˈiːmeɪl/', '给……发电子邮件', '谓语', [(nm, 'o', ' '.join(W[p]['words'][i]['w'] for i in n), 'o')], EMAILCH)
    c(p, e + len(n) + 1, 'prep', '/ət/', '（发邮件）到（某个地址）', '介词', [(e, 'p')], ATCH)
    c(p, e + len(n) + 3, 'prep', '/fə/', '为了（得到）', '介词', [(e + len(n) + 5, 'po', 'more information', 'po'), (e, 'p')], FORCH)
    c(p, e + len(n) + 4, 'adj', '/mɔː/', '更多的', '定语', [(e + len(n) + 5, 'po')], 'more 更多的（many / much 的比较级）')
    c(p, e + len(n) + 5, 'nu', '/ˌɪnfəˈmeɪʃn/', '信息；消息', '介词宾语', [(e + len(n) + 3, 'pr'), (e + len(n) + 4, 'at')], INFOCH)
# ── 第 1 段（Cooking Club）
p = 'p1'
c(p, 0, 'doaux', '/duː/', '（帮着提问，本身不译出来）', '助动词', [(1, 's'), (2, 'p')], DOQ)
c(p, 1, 'subj', '/juː/', '你（读广告的人）', '主语', [(0, 'aux'), (2, 'p')], ASK)
c(p, 2, 'vdo', '/lʌv/', '喜爱；热爱', '谓语', [(1, 's'), (4, 'o', 'Chinese food', 'o')], 'love + 名词：很喜欢……（比 like 更强）')
c(p, 3, 'adj', '/ˌtʃaɪˈniːz/', '中国的', '定语', [(4, 'o')], 'Chinese food 中国菜；中餐')
c(p, 4, 'nu', '/fuːd/', '食物；饭菜', '宾语', [(2, 'p'), (3, 'at')], 'food 泛指食物时不可数')
c(p, 5, 'modal', '/kæn/', '能；会', '情态动词', [(6, 's'), (7, 'p')], CANQ)
c(p, 6, 'subj', '/juː/', '你（读广告的人）', '主语', [(5, 'mv'), (7, 'p')], ASK)
c(p, 7, 'vcan', '/kʊk/', '做饭；烹饪', '谓语', [(5, 'mv'), (6, 's')], 'can 后面跟动词原形：can cook 会做饭')
c(p, 8, 'imp', '/dʒɔɪn/', '加入；参加', '谓语', [(11, 'o', 'our cooking club', 'o')], IMP + '（Join our … club! 加入我们的……社吧！）')
c(p, 9, 'poss', '/ˈaʊə/', '我们的', '限定词', [(11, 'o')], 'we → our（我们 → 我们的）')
c(p, 10, 'nattr', '/ˈkʊkɪŋ/', '烹饪（的）', '定语', [(11, 'o'), (9, 'det')], 'cooking club 烹饪社（cooking 说明是什么社）', 'cook → cooking')
c(p, 11, 'n', '/klʌb/', '俱乐部；社团', '宾语', [(8, 'p'), (9, 'det'), (10, 'at')], 'join a club 加入社团')
c(p, 12, 'lets', '/lets/', '让我们（一起）', '谓语＋宾语', [(13, 'oc')], 'Let’s ＋ 动词原形：我们一起……吧（提议大家一起做）')
c(p, 13, 'vbare', '/lɜːn/', '学；学习', '宾语补足语', [(12, 'po2'), (15, 'o', 'to cook', 'o')], 'learn to do 学做某事')
c(p, 14, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(15, 'o', 'to cook', 'o'), (13, 'oc')], 'learn to + 动词原形')
c(p, 15, 'vbase', '/kʊk/', '做（饭菜）', '宾语', [(14, 'inf'), (13, 'oc'), (19, 'o', 'your favourite Chinese food', 'o')], 'cook + 饭菜：做……（cook Chinese food 做中国菜）')
c(p, 16, 'poss', '/jɔː/', '你的', '限定词', [(19, 'o')], 'you → your（你 → 你的）')
c(p, 17, 'adj', '/ˈfeɪvərɪt/', '最喜欢的', '定语', [(19, 'o'), (16, 'det')], 'your favourite … 你最喜欢的……', '英式拼作 favourite，美式拼作 favorite')
c(p, 18, 'adj', '/ˌtʃaɪˈniːz/', '中国的', '定语', [(19, 'o')], 'Chinese food 中国菜')
c(p, 19, 'nu', '/fuːd/', '食物；饭菜', '宾语', [(15, 'o', 'to cook', 'o'), (16, 'det'), (17, 'at'), (18, 'at')], 'cook 做的是什么：your favourite Chinese food')
LIST = '列举中国菜：Mapo tofu, beef noodles, jiaozi, baozi …（省略号：还有很多）'
for i in (20, 21): c(p, i, 'dish', '/ˌmɑːpəʊ ˈtəʊfuː/', '麻婆豆腐', '同位语', [(23, 'ap', 'beef noodles', 'ap'), (24, 'ap')], '麻婆豆腐：四川菜，豆腐块和肉末在红油里，撒上葱花，又麻又辣', 'tofu 豆腐（从汉语来的词）', grp=[20, 21], head='Mapo tofu')
for i in (22, 23): c(p, i, 'dish', '/biːf ˈnuːdlz/', '牛肉面', '同位语', [(21, 'ap', 'Mapo tofu', 'ap'), (24, 'ap')], '牛肉面：一碗汤面，上面放牛肉片，加一点红油和香菜', 'beef 牛肉 ＋ noodles 面条', grp=[22, 23], head='beef noodles')
c(p, 24, 'dish', '/ˈdʒaʊdzɪ/', '饺子', '同位语', [(21, 'ap', 'Mapo tofu', 'ap'), (25, 'ap', 'baozi', 'ap')], '饺子：月牙形，边上捏着褶（英语也叫 dumplings）', '汉语拼音直接进了英语，课本里写成斜体')
c(p, 25, 'dish', '/ˈbaʊdzɪ/', '包子', '同位语', [(24, 'ap'), (21, 'ap', 'Mapo tofu', 'ap')], '包子：圆圆的，顶上一圈褶，放在蒸笼里蒸', LIST, head='baozi')
WC[p]['25']['w'] = 'baozi'          # 词位是“baozi …”（省略号并进来），卡和点画面认的词是 baozi
c(p, 26, 'subj', '/juː/', '你', '主语', [(27, 'p')], 'You name it! 你说得出的（这里）都有')
c(p, 27, 'vpres', '/neɪm/', '说出……的名字', '谓语', [(26, 's'), (28, 'o')], 'name 在这里是动词：说出名字', 'name n. 名字 → v. 说出名字')
c(p, 28, 'obj', '/ɪt/', '它（你想得到的菜）', '宾语', [(27, 'p')], 'You name it! 只要你说得出来，我们这儿就有')
c(p, 29, 'subj', '/juː/', '你（加入烹饪社的人）', '主语', [(30, 'mv'), (32, 'p')], '泛指加入烹饪社的人')
c(p, 30, 'modal', '/kæn/', '能；会', '情态动词', [(29, 's'), (32, 'p')], 'can ＋ 动词原形：能做某事（can 不随人称变：I can / you can / he can）')
c(p, 31, 'adv', '/suːn/', '很快；不久', '状语', [(32, 'p')], 'soon 不久以后（将来很快就能做到）')
c(p, 32, 'vcan', '/kʊk/', '做饭', '谓语', [(30, 'mv'), (35, 'ad', 'for your family', 'ad')], 'cook for sb 给某人做饭')
c(p, 33, 'prep', '/fə/', '为；给', '介词', [(35, 'po', 'your family', 'po'), (32, 'p')], 'cook for … 给……做饭')
c(p, 34, 'poss', '/jɔː/', '你的', '限定词', [(35, 'po')])
c(p, 35, 'n', '/ˈfæməli/', '家；家人', '介词宾语', [(33, 'pr'), (34, 'det')])
c(p, 36, 'imp', '/dʒɔɪn/', '加入', '谓语', [(37, 'o')], 'Join us … 来加入我们……（祈使句）')
c(p, 37, 'obj', '/ʌs/', '我们（烹饪社）', '宾语', [(36, 'p')], 'we → us（作宾语用宾格）')
c(p, 38, 'prep', '/ɪn/', '在（房间）里', '介词', [(40, 'po', 'Room 303', 'po'), (40, 'pla', 'in Room 303', 'pla')], 'in Room 303 在 303 室')
for i in (39, 40): c(p, i, 'room', '/ruːm θriː əʊ θriː/', '303 室', '介词宾语', [(38, 'pr')], '房间号 303 一位一位地读：three oh three（0 读作 oh）', 'Room 首字母大写，后面跟号码', grp=[39, 40], head='Room 303')
c(p, 41, 'prep', '/ət/', '在（几点）', '介词', [(43, 'po'), (42, 'po')], 'at ＋ 钟点：在几点')
for i in (42, 43): c(p, i, 'time', '/ˌfɔː ˈθɜːti ˌpiː ˈem/', '下午四点半', '介词宾语', [(41, 'pr')], '4:30 读作 four thirty；p.m. 下午（a.m. 上午）', grp=[42, 43], head='4:30 p.m.')
c(p, 44, 'prep', '/ɒn/', '在（星期几）', '介词', [(45, 'po'), (45, 'ta', 'on Wednesdays', 'ta')], 'on ＋ 星期几')
c(p, 45, 'days', '/ˈwenzdeɪz/', '（每个）星期三', '介词宾语', [(44, 'pr')], 'on Wednesdays 每个星期三（用复数：每周都这样）', 'Wednesday → Wednesdays；第一个 d 不发音')
c(p, 47, 'name', '/mɑː ʃaʊˈhweɪ/', '马晓慧（人名）', '宾语', [(46, 'p')], '中国人名照汉语的顺序：姓 Ma 在前，名 Xiaohui 在后', grp=[47, 48], head='Ma Xiaohui')
c(p, 48, 'name', '/mɑː ʃaʊˈhweɪ/', '马晓慧（人名）', '宾语', [(46, 'p')], '中国人名照汉语的顺序：姓 Ma 在前，名 Xiaohui 在后', grp=[47, 48], head='Ma Xiaohui')
tail(p, 46, [47, 48])
# ── 第 2 段（Book Club）
p = 'p2'
c(p, 0, 'doaux', '/duː/', '（帮着提问，本身不译出来）', '助动词', [(1, 's'), (2, 'p')], DOQ)
c(p, 1, 'subj', '/juː/', '你（读广告的人）', '主语', [(0, 'aux'), (2, 'p')], ASK)
c(p, 2, 'vdo', '/laɪk/', '喜欢', '谓语', [(1, 's'), (3, 'o')], 'like ＋ 动名词：喜欢做某事（like reading 喜欢读书）')
c(p, 3, 'ger', '/ˈriːdɪŋ/', '阅读；读书', '宾语', [(2, 'p')], wb='read → reading')
c(p, 4, 'imp', '/dʒɔɪn/', '加入；参加', '谓语', [(7, 'o', 'our book club', 'o')], IMP)
c(p, 5, 'poss', '/ˈaʊə/', '我们的', '限定词', [(7, 'o')])
c(p, 6, 'nattr', '/bʊk/', '书（的）', '定语', [(7, 'o'), (5, 'det')], 'book club 读书社（book 说明是什么社）')
c(p, 7, 'n', '/klʌb/', '俱乐部；社团', '宾语', [(4, 'p'), (5, 'det'), (6, 'at')])
c(p, 8, 'its', '/ɪts/', '它是（指读书社）', '主语＋系动词', [(11, 'pv', 'more than reading', 'pv')], 'It’s = It is')
c(p, 9, 'pron', '/mɔː/', '更多', '表语', [(8, 'slv'), (11, 'pv', 'more than reading', 'pv')], 'more than … 不只是……（还有更多）')
c(p, 10, 'prep', '/ðən/', '比', '介词', [(11, 'po'), (9, 'pv')], 'more than reading 不只是读书')
c(p, 11, 'ger', '/ˈriːdɪŋ/', '阅读', '介词宾语', [(10, 'pr')])
c(p, 12, 'subj', '/wiː/', '我们（读书社的人）', '主语', [(13, 'p'), (16, 'p'), (20, 'p')])
c(p, 13, 'vpres', '/ækt/', '表演', '谓语', [(12, 's'), (14, 'prt'), (15, 'o')], 'act out 把……表演出来')
c(p, 14, 'prt', '/aʊt/', '（act out 表演出来）', '小品词', [(13, 'p'), (15, 'o')], 'act out stories 把故事演出来')
c(p, 15, 'np', '/ˈstɔːriz/', '故事', '宾语', [(13, 'p'), (14, 'prt')], wb='story → stories（y 变 i 加 -es）')
c(p, 16, 'vpres', '/tɔːk/', '谈；谈论', '谓语', [(12, 's'), (18, 'ad', 'about books', 'ad')], 'talk about … 谈论……')
c(p, 17, 'prep', '/əˈbaʊt/', '关于', '介词', [(18, 'po'), (16, 'p')])
c(p, 18, 'np', '/bʊks/', '书', '介词宾语', [(17, 'pr')])
c(p, 19, 'conj', '/ənd/', '和；并且', '连词', [(13, 'p'), (16, 'p'), (20, 'p')], '三件事并列：act …, talk …, and make …（and 放在最后一件前面）')
c(p, 20, 'vpres', '/meɪk/', '交（朋友）', '谓语', [(12, 's'), (22, 'o', 'new friends', 'o')], 'make friends 交朋友')
c(p, 21, 'adj', '/njuː/', '新的', '定语', [(22, 'o')])
c(p, 22, 'np', '/frendz/', '朋友', '宾语', [(20, 'p'), (21, 'at')], wb='friend → friends')
c(p, 23, 'np', '/bʊks/', '书', '主语', [(24, 'mv'), (25, 'p'), (29, 'p')], '泛指所有的书：用复数，前面不加 the')
c(p, 24, 'modal', '/kæn/', '能；会', '情态动词', [(23, 's'), (25, 'p'), (29, 'p')], 'can ＋ 动词原形：能、会做某事（open … and make … 两个动词都用原形）')
c(p, 25, 'vcan', '/ˈəʊpən/', '打开', '谓语', [(24, 'mv'), (27, 'o', 'your mind', 'o')], 'open your mind 打开你的思路（让你想到、知道更多）')
c(p, 26, 'poss', '/jɔː/', '你的', '限定词', [(27, 'o')])
c(p, 27, 'n', '/maɪnd/', '头脑；思想', '宾语', [(25, 'p'), (26, 'det')])
c(p, 28, 'conj', '/ənd/', '并且', '连词', [(25, 'p'), (29, 'p')], 'and 连起 can 后面的两个动作')
c(p, 29, 'vcan', '/meɪk/', '使；让', '谓语', [(24, 'mv'), (30, 'o'), (31, 'oc')], 'make sb do 让某人做某事（do 用原形，不加 to）')
c(p, 30, 'obj', '/juː/', '你（读书的人）', '宾语', [(29, 'p'), (31, 'oc')], '泛指读书的人')
c(p, 31, 'vbare', '/θɪŋk/', '思考；想', '宾语补足语', [(29, 'p'), (30, 'o')], 'make you think 让你思考')
c(p, 32, 'imp', '/kʌm/', '来', '谓语', [(35, 'pla', 'to the library', 'pla')], IMP + '（Come to … 来……）')
c(p, 33, 'prep', '/tə/', '到……（去）', '介词', [(35, 'po', 'the library', 'po'), (32, 'p')], 'come to + 地方：来某地')
c(p, 34, 'the', '/ðə/', '（特指这所学校的图书馆）', '冠词', [(35, 'po')])
c(p, 35, 'n', '/ˈlaɪbrəri/', '图书馆', '介词宾语', [(33, 'pr'), (34, 'art')])
c(p, 36, 'prep', '/ɒn/', '在（星期几）', '介词', [(37, 'po'), (37, 'ta', 'on Tuesdays', 'ta')], 'on ＋ 星期几')
c(p, 37, 'days', '/ˈtjuːzdeɪz/', '（每个）星期二', '介词宾语', [(36, 'pr')], 'on Tuesdays 每个星期二（用复数：每周都这样）', 'Tuesday → Tuesdays')
c(p, 38, 'prep', '/ˈɑːftə/', '在……以后', '介词', [(39, 'po'), (39, 'ta', 'after school', 'ta')], 'after school 放学后')
c(p, 39, 'nu', '/skuːl/', '上学；学校', '介词宾语', [(38, 'pr')], 'after school 放学后（school 前不加 the）')
c(p, 40, 'conj', '/ənd/', '并且', '连词', [(32, 'p'), (41, 'p')], 'and 连起两个动作：Come … and fall …')
FALL = 'fall in love with … 爱上……（fall 在这里是“进入某种状态”）'
c(p, 41, 'imp', '/fɔːl/', '进入（某种状态）', '谓语', [(44, 'p', 'fall in love with', 'p'), (45, 'o')], FALL)
c(p, 42, 'prep', '/ɪn/', '（fall in love with 爱上）', '谓语', [(44, 'p', 'fall in love with', 'p'), (45, 'o')], FALL)
c(p, 43, 'nu', '/lʌv/', '爱；喜爱', '谓语', [(44, 'p', 'fall in love with', 'p'), (45, 'o')], FALL, 'love v. 爱 → n. 爱（in love 在恋爱中、着迷）')
c(p, 44, 'prep', '/wɪð/', '（fall in love with 爱上）', '谓语', [(44, 'p', 'fall in love with', 'p'), (45, 'o')], FALL)
c(p, 45, 'np', '/bʊks/', '书', '宾语', [(44, 'p', 'fall in love with', 'p')], 'fall in love with books 爱上书')
c(p, 47, 'name', '/bɪl/', '比尔（人名）', '宾语', [(46, 'p')], 'Bill 是 William 的昵称')
tail(p, 46, [47])
# ── 第 3 段（Nature Club）
p = 'p3'
c(p, 0, 'doaux', '/duː/', '（帮着提问，本身不译出来）', '助动词', [(1, 's'), (2, 'p')], DOQ)
c(p, 1, 'subj', '/juː/', '你（读广告的人）', '主语', [(0, 'aux'), (2, 'p')], ASK)
c(p, 2, 'vdo', '/lʌv/', '喜爱；热爱', '谓语', [(1, 's'), (3, 'o')])
c(p, 3, 'nu', '/ˈneɪtʃə/', '大自然', '宾语', [(2, 'p')], 'nature 大自然（前面不加 the）', 'nature → natural 自然的')
c(p, 4, 'modal', '/kæn/', '能；会', '情态动词', [(5, 's'), (6, 'p')], CANQ)
c(p, 5, 'subj', '/juː/', '你（读广告的人）', '主语', [(4, 'mv'), (6, 'p')], ASK)
c(p, 6, 'vcan', '/teɪk/', '拍（照片）', '谓语', [(4, 'mv'), (8, 'o', 'good photos', 'o')], 'take photos 拍照（take 和 photo 搭配）')
c(p, 7, 'adj', '/ɡʊd/', '好的', '定语', [(8, 'o')])
c(p, 8, 'np', '/ˈfəʊtəʊz/', '照片', '宾语', [(6, 'p'), (7, 'at')], wb='photo → photos（加 -s）')
c(p, 9, 'imp', '/kʌm/', '来', '谓语', [(10, 'ad'), (12, 'ad', 'with us', 'ad')], 'come hiking 来远足（come / go ＋ -ing：来／去做某项活动）')
c(p, 10, 'pprt', '/ˈhaɪkɪŋ/', '远足；徒步旅行', '状语', [(9, 'p')], 'go hiking 去远足', 'hike → hiking（去 e 加 -ing）')
c(p, 11, 'prep', '/wɪð/', '和……一起', '介词', [(12, 'po'), (9, 'p')], 'with us 和我们一起')
c(p, 12, 'obj', '/ʌs/', '我们（自然社）', '介词宾语', [(11, 'pr')], 'we → us（介词后面用宾格）')
c(p, 13, 'quant', '/ˈevri/', '每个', '限定词', [(15, 'ta', 'every Sunday afternoon', 'ta')], 'every ＋ 时间：前面不用 on')
c(p, 14, 'day', '/ˈsʌndeɪ/', '星期天', '定语', [(15, 'ta', 'every Sunday afternoon', 'ta')], 'Sunday afternoon 星期天下午（星期几首字母大写）')
c(p, 15, 'n', '/ˌɑːftəˈnuːn/', '下午', '时间状语', [(13, 'det'), (14, 'at'), (9, 'p')], 'every Sunday afternoon 每个星期天下午', 'after 在……以后 ＋ noon 中午')
c(p, 16, 'subj', '/wiː/', '我们（自然社的人）', '主语', [(17, 'p'), (19, 'p'), (22, 'p')])
c(p, 17, 'vpres', '/wɒtʃ/', '观看；观察', '谓语', [(16, 's'), (18, 'o')], 'watch birds 观鸟')
c(p, 18, 'np', '/bɜːdz/', '鸟', '宾语', [(17, 'p')])
c(p, 19, 'vpres', '/teɪk/', '拍（照片）', '谓语', [(16, 's'), (20, 'o')], 'take photos 拍照')
c(p, 20, 'np', '/ˈfəʊtəʊz/', '照片', '宾语', [(19, 'p')])
c(p, 21, 'conj', '/ənd/', '和；并且', '连词', [(17, 'p'), (19, 'p'), (22, 'p')], '三件事并列：watch …, take …, and collect …')
c(p, 22, 'vpres', '/kəˈlekt/', '收集；采集', '谓语', [(16, 's'), (25, 'o', 'plants and insects', 'o')], 'collect plants 采集植物（夹进本子里做标本）')
c(p, 23, 'np', '/plɑːnts/', '植物', '宾语', [(22, 'p'), (24, 'cj'), (25, 'o')])
c(p, 24, 'conj', '/ənd/', '和', '连词', [(23, 'o'), (25, 'o')], 'plants and insects 植物和昆虫')
c(p, 25, 'np', '/ˈɪnsekts/', '昆虫', '宾语', [(22, 'p'), (24, 'cj')], '昆虫：六条腿，身体分头、胸、腹三部分（蝴蝶、瓢虫、蚂蚁都是）')
c(p, 26, 'subj', '/wiː/', '我们（自然社的人）', '主语', [(28, 'p')])
c(p, 27, 'adv', '/ˈɔːlsəʊ/', '也；还', '状语', [(28, 'p')], 'also 放在实义动词前面')
c(p, 28, 'vpres', '/ˈvɪzɪt/', '参观；游览', '谓语', [(26, 's'), (27, 'ad'), (30, 'o', 'nature parks', 'o')])
for i in (29, 30): c(p, i, 'np', '/ˈneɪtʃə pɑːks/', '自然公园', '宾语', [(28, 'p')], 'nature park 自然公园：保护山林、湖和野生动物，人可以去游览', 'nature 自然 ＋ park 公园', grp=[29, 30], head='nature parks')
c(p, 31, 'imp', '/dɪˈskʌvə/', '发现', '谓语', [(32, 'o')], IMP, 'dis- ＋ cover（盖上）→ 揭开盖子：发现')
c(p, 32, 'nu', '/ˈwaɪldlaɪf/', '野生动物；野生生物', '宾语', [(31, 'p'), (36, 'pla', 'right under your nose', 'pla')], 'wildlife 不可数：所有野生的动物和植物（小虫也算）', 'wild 野生的 ＋ life 生命')
c(p, 33, 'adv', '/raɪt/', '就；正好', '状语', [(36, 'pla', 'under your nose', 'pla')], 'right under … 就在……下面')
c(p, 34, 'prep', '/ˈʌndə/', '在……下面', '介词', [(36, 'po', 'your nose', 'po'), (33, 'ad')], 'right under your nose 就在你鼻子底下：离你很近，一低头就看得到')
c(p, 35, 'poss', '/jɔː/', '你的', '限定词', [(36, 'po')])
c(p, 36, 'n', '/nəʊz/', '鼻子', '介词宾语', [(34, 'pr'), (35, 'det')], 'under your nose 字面是“在你鼻子底下”，意思是“就在眼前”')
c(p, 38, 'name', '/ˈdʒeni/', '珍妮（人名）', '宾语', [(37, 'p')])
tail(p, 37, [38])
# 检查：每个词（地址除外）都有卡，词头和原文对得上，显示文字和原文对得上
cl = lambda s: ''.join(ch for ch in s if ch not in '.,!?;:“”"…').strip()
for pk in P:
    ws = [x['w'] for x in W[pk]['words']]
    want = {str(i) for i in range(len(ws))} - {str(ADDR[pk])}
    assert set(WC[pk]) == want, (pk, want ^ set(WC[pk]))
    for i, d in WC[pk].items():
        assert cl(d.get('head') or d['w']).lower() == cl(P[pk]['note'][P[pk]['noteOf'][int(i)]][0]).lower(), (pk, i, d['w'])
        for r in d['lk']:
            assert 0 <= r[0] < len(ws) and r[0] != ADDR[pk], (pk, i, r)
            if len(r) > 2:
                txt = r[2].split(); j = r[0]; ok = any(' '.join(cl(w) for w in ws[a:a + len(txt)]) == r[2] for a in range(max(0, j - len(txt) + 1), j + 1))
                assert ok, (pk, i, r)
json.dump(WC, open(os.path.join(D, 'wordcards.json'), 'w'), ensure_ascii=False, indent=1)
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'modal': 'verb', 'part.': 'part', 'interj.': 'interj'}
CARDS = {pk: {k: {'pos': PM[v[2]], 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
# ── entmap：每个词 → 画面里的东西（名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后、再演一遍从哪开始、介词的参照物
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
p = 'p1'
e(p, [0, 1], '', 4, **NP); e(p, 2, '', 4, **NP); e(p, [3, 4], '', 4, **NP)
e(p, [5, 6], '', 7, **NP); e(p, 7, 'cooks', 7, **NP)
e(p, 8, 'club1', 11, play=8); e(p, [9, 10, 11], 'club1', 11)
e(p, 12, 'club1', 13, **NP); e(p, 13, 'cooks', 15, play=12); e(p, 14, '', 15, **NP); e(p, 15, 'cooks', 15, play=13); e(p, [16, 17, 18, 19], '', 19, **NP)
e(p, [20, 21], 'mapo', 21); e(p, [22, 23], 'noodles', 23); e(p, 24, 'jiaozi', 24); e(p, 25, 'baozi', 25)
e(p, 26, '', 28, **NP); e(p, 27, 'more', 28, play=26); e(p, 28, 'more', 28)
e(p, 29, 'cookKid', 29); e(p, 30, '', 32, **NP); e(p, 31, 'home', 31, **NP); e(p, 32, 'carry', 35, play=29); e(p, 33, 'carry', 35, ground='family'); e(p, [34, 35], 'family', 35)
e(p, 36, 'maxh', 37, play=36); e(p, 37, 'club1', 37); e(p, 38, 'room', 40, ground='maxh'); e(p, [39, 40], 'room', 40)
e(p, 41, 'clock', 43); e(p, [42, 43], 'clock', 43); e(p, 44, 'wed', 45); e(p, 45, 'wed', 45)
e(p, 46, 'maxh', 48, **NP); e(p, [47, 48], 'maxh', 48); e(p, 49, '', 50, **NP); e(p, [51, 52, 53], '', 53, **NP)
E[p]['pins'] = {'maxh': 'Ma Xiaohui', 'family': 'family', 'mapo': 'Mapo tofu', 'noodles': 'beef noodles', 'jiaozi': 'jiaozi', 'baozi': 'baozi', 'room': 'Room 303', 'clock': '4:30 p.m.', 'wed': 'Wednesdays'}          # 前 4 个会在暂停时当名字标签：只放读到才出现的东西，不剧透
E[p]['pick'] = ['maxh', 'family', 'mapo', 'noodles', 'jiaozi', 'baozi', 'room', 'clock', 'wed']
p = 'p2'
e(p, [0, 1], '', 3, **NP); e(p, 2, 'reader', 3, **NP); e(p, 3, 'reader', 3)
e(p, 4, 'club2', 7, play=4); e(p, [5, 6, 7], 'club2', 7)
e(p, 8, 'club2', 11, **NP); e(p, [9, 10], '', 11, **NP); e(p, 11, 'reader', 11)
e(p, 12, 'club2', 12); e(p, [13, 14], 'actors', 15, play=12); e(p, 15, 'actors', 15)
e(p, 16, 'talkers', 18, play=16); e(p, 17, 'talkers', 18, ground='books'); e(p, 18, 'books', 18)
e(p, 19, '', 20, **NP); e(p, 20, 'shake', 22, play=20); e(p, [21, 22], 'newbie', 22)
e(p, 23, 'bigbook', 23); e(p, 24, '', 25, **NP); e(p, 25, 'bigbook', 25, play=25); e(p, [26, 27], 'story', 27)
e(p, 28, '', 29, **NP); e(p, 29, 'thinker', 31, play=29); e(p, [30, 31], 'thinker', 31)
e(p, 32, 'bill', 35, play=32); e(p, 33, 'bill', 35, ground='library'); e(p, [34, 35], 'library', 35)
e(p, 36, 'tue', 37); e(p, 37, 'tue', 37); e(p, 38, 'bags', 39); e(p, 39, 'bags', 39)
e(p, 40, '', 41, **NP); e(p, [41, 42, 43, 44], 'queen', 45, play=41); e(p, 45, 'hugbook', 45)
e(p, 46, 'bill', 47, **NP); e(p, 47, 'bill', 47); e(p, 48, '', 49, **NP); e(p, [50, 51, 52], '', 52, **NP)
E[p]['pins'] = {'bill': 'Bill', 'newbie': 'friends', 'hugbook': 'books', 'bigbook': 'Books', 'library': 'library', 'tue': 'Tuesdays', 'books': 'books'}
E[p]['pick'] = ['bill', 'bigbook', 'newbie', 'tue', 'hugbook', 'books']
p = 'p3'
e(p, [0, 1, 2], '', 3, **NP); e(p, 3, 'nature', 3)
e(p, [4, 5], '', 6, **NP); e(p, 6, 'photog', 8, play=4); e(p, [7, 8], 'photo', 8)
e(p, 9, 'jenny', 10, play=9); e(p, 10, 'hikers', 10, play=9); e(p, [11, 12], 'hikers', 12)
e(p, [13, 14], 'sun', 15); e(p, 15, '', 15, **NP)
e(p, 16, 'club3', 16); e(p, 17, 'watcher', 18, play=17); e(p, 18, 'birds', 18); e(p, 19, 'photog', 20, play=19); e(p, 20, 'camera', 20)
e(p, 21, '', 22, **NP); e(p, 22, 'plants', 23, play=22); e(p, 23, 'plants', 23); e(p, 24, '', 25, **NP); e(p, 25, 'insects', 25)
e(p, 26, 'club3', 26); e(p, 27, '', 28, **NP); e(p, 28, 'parks', 30, **NP); e(p, [29, 30], 'parks', 30)
e(p, 31, 'watcher', 32, play=31); e(p, 32, 'wildlife', 32); e(p, 33, 'wildlife', 36, ground='nose'); e(p, 34, 'wildlife', 36, ground='nose'); e(p, [35, 36], 'nose', 36)
e(p, 37, 'jenny', 38, **NP); e(p, 38, 'jenny', 38); e(p, 39, '', 40, **NP); e(p, [41, 42, 43], '', 43, **NP)
E[p]['pins'] = {'jenny': 'Jenny', 'photo': 'photos', 'plants': 'plants', 'insects': 'insects', 'birds': 'birds', 'sun': 'Sunday', 'parks': 'nature parks', 'wildlife': 'wildlife'}
E[p]['pick'] = ['jenny', 'photo', 'birds', 'plants', 'insects', 'parks', 'wildlife', 'sun']
WHY = {
    'p1': [([0], 'Do：助动词，帮着把句子变成问句。'), ([1, 6], 'you：读广告的人，就是我们；Ma Xiaohui 转过来面向我们问。'), ([2], 'love 喜爱：状态，没有可演的过程。'), ([3, 4], 'Chinese food：这时只看到蒸笼、炒锅冒着热气；一道道菜在后面读到菜名时才摆上来。'),
           ([5], 'Can：情态动词，问你会不会。'), ([14], 'to：不定式符号。'), ([16, 17, 18, 19], 'your favourite Chinese food：菜名在下一句，读到哪道摆哪道。'), ([26], 'You name it! 里的 you：泛指读的人。'), ([30], 'can：情态动词，后面跟原形 cook。'),
           ([49], 'at：发邮件到这个地址（地址照真人念法读）。'), ([51, 52, 53], 'for more information：想了解更多就写邮件。')],
    'p2': [([0], 'Do：助动词，帮着把句子变成问句。'), ([1], 'you：读广告的人，就是我们；Bill 转过来面向我们问。'), ([9, 10], 'more than：不只是；后面一句说读书社还做什么。'), ([19], 'and 连起三件事。'), ([24], 'can：情态动词，后面两个动作都用原形。'), ([28], 'and 连起 can 后面的两个动作。'), ([40], 'and 连起两个动作。'),
           ([48], 'at：发邮件到这个地址（地址照真人念法读）。'), ([50, 51, 52], 'for more information：想了解更多就写邮件。')],
    'p3': [([0], 'Do：助动词，帮着把句子变成问句。'), ([1, 5], 'you：读广告的人，就是我们；Jenny 转过来面向我们问。'), ([2], 'love 喜爱：状态，没有可演的过程。'), ([4], 'Can：情态动词，问你会不会。'), ([15], 'afternoon 下午：光变暖、偏金，画面里没有单独指它的东西。'),
           ([21, 24], 'and 连起并列的部分。'), ([27], 'also 也：还做另一件事。'), ([39], 'at：发邮件到这个地址（地址照真人念法读）。'), ([41, 42, 43], 'for more information：想了解更多就写邮件。')],
}
for pk, rules in WHY.items():
    for idx, reason in rules:
        for i in idx: E[pk]['words'][str(i)]['card'] = reason
for pk in P:
    want = {str(i) for i in range(len(W[pk]['words']))} - {str(ADDR[pk])}
    assert set(E[pk]['words']) == want, (pk, want ^ set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1b（照课本：给 1a 的三个人选社团，改成配对；1a 三人的原话照课本）、1c（表格改成选词填空，空照课本的五列，答案照课文）；1d、2a、2b 开放，不放
EX = {'ideas': [], 'tf': [],
      'notes': ['Cooking Club · Learn to cook Chinese food in Room 303', 'Book Club · More than reading: act, talk and make friends', 'Nature Club · Hike, watch birds and discover wildlife'],
      'more': [
        {'type': 'match', 'no': '1b', 'q': 'Read the ads. Choose a suitable club for each student in 1a and tell your reasons.', 'zh': '读三则广告，给 1a 里的三个学生各选一个合适的社团（理由可以和同学说一说）。',
         'pairs': [['Alice: I’m good at telling stories. I often act out stories with my brother at home.', 'Book Club', 'p2'],
                   ['Lin Hui: I’m interested in nature. I love hiking, and I can read maps.', 'Nature Club', 'p3'],
                   ['Jack: I can’t cook, but I love great food. I want to cook for my family.', 'Cooking Club', 'p1']]},
        {'type': 'cloze', 'no': '1c', 'q': 'Read again and complete the table below.', 'zh': '再读一遍，填表（Club / What to do / Where to meet / go / When to meet / Who to write to）。',
         'items': [['Cooking Club · What to do: learn to ___ Chinese food', 'cook', 'p1'], ['Cooking Club · Where to meet: ___', 'Room 303', 'p1'], ['Cooking Club · When to meet: ___ on Wednesdays', '4:30 p.m.', 'p1'], ['Cooking Club · Who to write to: ___', 'Ma Xiaohui', 'p1'],
                   ['Book Club · What to do: act out stories, ___ about books and make new friends', 'talk', 'p2'], ['Book Club · Where to meet: the ___', 'library', 'p2'], ['Book Club · When to meet: on ___ after school', 'Tuesdays', 'p2'], ['Book Club · Who to write to: ___', 'Bill', 'p2'],
                   ['Nature Club · What to do: go hiking, watch ___, take photos, collect plants and insects', 'birds', 'p3'], ['Nature Club · Where to go: ___ parks', 'nature', 'p3'], ['Nature Club · When to meet: every ___ afternoon', 'Sunday', 'p3'], ['Nature Club · Who to write to: ___', 'Jenny', 'p3']],
         'extra': ['photos', 'reading']}],
      'no': {}, 'ex': '课本 1b、1c · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
