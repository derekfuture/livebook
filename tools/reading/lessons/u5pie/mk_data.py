"""u5pie 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 45 页）：感叹句（What + 名词…!、How + 形容词/副词…!）；表顺序的副词（First, Then, Next, After that, Finally）说过程。八年级上册：拆句、词块写到位。
书后词汇表（印刷 117 页，PDF 第 125 页）Unit 5 里这篇课文的词：pie、sweetness、college、host、hostess、mixture、least、secret 是黑体（要会用）；
memory、visible、along with、pumpkin、warm up、cinnamon、fill … with、recipe、cream、crust、at least 不加黑；ingredient（不加黑）、instruction（黑体）在印刷 44 页。
事实（写进卡里的）：南瓜派、肉桂、感恩节（美国，11 月第四个星期四）、the US。出处见 词表.md。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'nposs': ('noun', 'Noun (Possessive) · 名词所有格'),
      'ger': ('noun', 'Gerund · 动名词'), 'prop': ('noun', 'Proper Noun · 专有名词'),
      'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'demo': ('pron', 'Demonstrative Pronoun · 指示代词'), 'rel': ('pron', 'Conjunctive Pronoun · 连接代词（引导名词性从句）'),
      'indef': ('pron', 'Indefinite Pronoun · 不定代词'), 'recip': ('pron', 'Reciprocal Pronoun · 相互代词（each other）'), 'its': ('pron', 'Pronoun + be · it is 的缩写'),
      'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'quant': ('det', 'Quantifier · 数量限定词'),
      'excl': ('det', 'Exclamatory Word · 感叹词（What + 名词 …!）'), 'num': ('num', 'Number · 数词'), 'ord': ('num', 'Ordinal Number · 序数词'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'vpast': ('verb', 'Verb (Past Tense) · 动词（一般过去时）'), 'vpp': ('verb', 'Past Participle · 过去分词'),
      'vinf': ('verb', 'Verb · 动词原形（跟在 to 后面）'), 'vimp': ('verb', 'Verb (Imperative) · 动词原形（祈使句）'), 'vlet': ('verb', 'Verb · 动词原形（let sth do 里不带 to）'),
      'link': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'linkpast': ('verb', 'Linking Verb (Past Tense) · 系动词（一般过去时）'),
      'adj': ('adj', 'Adjective · 形容词'), 'adjc': ('adj', 'Adjective (Comparative) · 形容词比较级'), 'ving': ('adj', 'Present Participle · 现在分词（作定语）'),
      'adv': ('adv', 'Adverb · 副词'), 'advf': ('adv', 'Adverb of Frequency · 频度副词'), 'seq': ('adv', 'Adverb of Sequence · 表顺序的副词'), 'relad': ('adv', 'Relative Adverb · 关系副词'),
      'whadv': ('adv', 'Adverb · 连接副词（how to do 里的 how）'), 'advsup': ('adv', 'Adverb (Superlative) · 副词最高级'),
      'prep': ('prep', 'Preposition · 介词'), 'cprep': ('prep', 'Phrasal Preposition · 短语介词（thanks to）'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'sconj': ('conj', 'Subordinating Conjunction · 从属连词'), 'every': ('conj', 'Conjunction · 连词（every time 每次……的时候）'),
      'part': ('part', 'Infinitive Marker · 不定式符号'), 'ptl': ('part', 'Particle · 小品词（warm up 里的 up）')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'pa': 'place adverbial · 地点状语', 'ra': 'reason adverbial · 原因状语', 'oc': 'object complement · 宾语补足语', 'ap': 'appositive · 同位语', 'lv': 'linking verb · 系动词',
     'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'ref': 'referent · 指代对象',
     'slv': 'subject + linking verb · 主语＋系动词', 'rc': 'relative clause · 定语从句', 'acl': 'adverbial clause · 状语从句', 'pvcl': 'predicative clause · 表语从句', 'ptl': 'particle · 小品词', 'ind': 'independent element · 独立成分',
     'ds': 'direct speech · 直接引语', 'ant': 'antecedent · 先行词', 'sc': 'subject complement · 主语补足语'}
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
GM = '奶奶（grandmother 指父亲或母亲的妈妈，画面里画成奶奶）'
EVERY = 'every time + 句子：每次……的时候（every time 在这里像连词一样引出从句）'
TH2 = 'thanks to sb/sth 多亏了……；由于……'
PIE = 'pie 派：一层酥皮里装上馅烤出来的点心；pumpkin pie 南瓜派，橙色的南瓜馅'
SEQ = '表顺序的副词：First → Then → Next → After that → Finally（一步一步说做法）'
IMP = '祈使句：动词原形开头，告诉别人怎么做（食谱、说明里常这样写）'
# ── 第 1 段
p = 'p1'
VIS = 'made visible'; SHARE = 'for me to share my love with others'; EVT = 'Every time I sit at the table'; AFT = 'after cooking for my family'; SUBJ = 'The smells and the food’s taste'; WM = 'What wonderful memories'
c(p, 0, 'ger', '/ˈkʊkɪŋ/', '做饭', '主语', [(1, 'lv'), (4, 'pv', 'love made visible', 'pv')], 'cook（做饭）+ -ing → cooking 做饭这件事（动名词作主语）')
c(p, 1, 'link', '/ɪz/', '是', '系动词', [(0, 's'), (2, 'pv')])
c(p, 2, 'nu', '/lʌv/', '爱', '表语', [(1, 'lv'), (4, 'at', VIS, 'at')], 'love made visible 变得看得见的爱（made visible 从后面修饰 love）')
c(p, 3, 'vpp', '/meɪd/', '使……（变得）', '定语', [(2, 'pv'), (4, 'at', VIS, 'at')], 'make sth visible 使某物看得见；made visible 是过去分词短语，放在 love 后面作定语', 'make → made → made')
c(p, 4, 'adj', '/ˈvɪzəbl/', '看得见的', '主语补足语', [(3, 'at'), (4, 'at', VIS, 'at')], 'love made visible = love that is made visible：visible 补充说明被“变得”怎样的 love，作主语补足语；made visible 整组作 love 的定语', 'vis（看）+ -ible（能……的）→ visible 看得见的')
c(p, 5, 'demo', '/ðæt/', '那（指上一句那句话）', '主语', [(6, 'lv'), (4, 'ref', 'Cooking is love made visible', 'ref')])
WHAT = 'what my grandmother always told me'
c(p, 6, 'link', '/ɪz/', '是', '系动词', [(5, 's'), (12, 'pvcl', WHAT, 'pvcl')])
c(p, 7, 'rel', '/wɒt/', '……的话（所……的）', '直接宾语', [(12, 'pvcl', WHAT, 'pvcl'), (11, 'p')], 'what 引导表语从句：what my grandmother always told me 奶奶总对我说的话（what 在从句里作 told 的直接宾语）')
c(p, 8, 'poss', '/maɪ/', '我的', '限定词', [(9, 's')])
c(p, 9, 'n', '/ˈɡrænmʌðə/', '奶奶', '主语', [(8, 'det'), (11, 'p')], GM)
c(p, 10, 'advf', '/ˈɔːlweɪz/', '总是', '状语', [(11, 'p')], 'always 放在实义动词前面：always told 总是说')
c(p, 11, 'vpast', '/təʊld/', '告诉；对……说', '谓语', [(9, 's'), (12, 'io'), (7, 'do')], 'tell sb sth 告诉某人某事', 'tell → told → told')
c(p, 12, 'obj', '/miː/', '我', '间接宾语', [(11, 'p')])
c(p, 13, 'cprep', '/θæŋks/', '多亏；由于', '介词', [(14, 'pr'), (15, 'ra', 'Thanks to her', 'ra')], TH2)
c(p, 14, 'cprep', '/tə/', '（thanks to 多亏了）', '介词', [(15, 'po'), (15, 'ra', 'Thanks to her', 'ra')], TH2)
c(p, 15, 'obj', '/hɜː/', '她（奶奶）', '介词宾语', [(14, 'pr'), (9, 'ref', 'grandmother', 'ref')])
c(p, 16, 'subj', '/aɪ/', '我', '主语', [(17, 'p')])
c(p, 17, 'vpres', '/lʌv/', '热爱；很喜欢', '谓语', [(16, 's'), (18, 'o')], 'love doing sth 热爱做某事')
c(p, 18, 'ger', '/ˈkʊkɪŋ/', '做饭', '宾语', [(17, 'p')])
c(p, 19, 'its', '/ɪts/', '它是（It 指做饭）', '主语＋系动词', [(22, 'pv', 'a great way', 'pv'), (18, 'ref', 'cooking', 'ref')], 'It’s = It is；It 指前面说的 cooking')
c(p, 20, 'a', '/ə/', '一（种）', '冠词', [(22, 'pv')])
c(p, 21, 'adj', '/ɡreɪt/', '很好的', '定语', [(22, 'pv')])
c(p, 22, 'n', '/weɪ/', '方式；方法', '表语', [(19, 'slv'), (21, 'at'), (30, 'at', SHARE, 'at')], 'a way (for sb) to do sth （某人）做某事的方式')
c(p, 23, 'prep', '/fə/', '（for me 由我来……）', '介词', [(24, 'po'), (30, 'at', SHARE, 'at')], 'for sb to do sth：for me 说明是谁来 share')
c(p, 24, 'obj', '/miː/', '我', '介词宾语', [(23, 'pr')])
c(p, 25, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(26, 'at'), (30, 'at', SHARE, 'at')])
c(p, 26, 'vinf', '/ʃeə/', '分享', '定语', [(25, 'inf'), (28, 'o'), (29, 'pr'), (30, 'at', SHARE, 'at')], 'share sth with sb 和某人分享某物；to share … 修饰 way')
c(p, 27, 'poss', '/maɪ/', '我的', '限定词', [(28, 'o')])
c(p, 28, 'nu', '/lʌv/', '爱', '宾语', [(27, 'det'), (26, 'at')], 'share my love with others 把我的爱分享给别人')
c(p, 29, 'prep', '/wɪð/', '和；给', '介词', [(30, 'po'), (26, 'at')], 'share … with … 和……分享……')
c(p, 30, 'indef', '/ˈʌðəz/', '别人', '介词宾语', [(29, 'pr')], 'others = other people 别人（这里是我的家人）')
c(p, 31, 'every', '/ˈevri/', '每次（……的时候）', '连词', [(32, 'cj'), (37, 'acl', EVT, 'acl')], EVERY)
c(p, 32, 'every', '/taɪm/', '（every time 每次……的时候）', '连词', [(31, 'cj'), (37, 'acl', EVT, 'acl')], EVERY)
c(p, 33, 'subj', '/aɪ/', '我', '主语', [(34, 'p'), (37, 'acl', EVT, 'acl')])
c(p, 34, 'vpres', '/sɪt/', '坐', '谓语', [(33, 's'), (37, 'pa', 'at the table', 'pa')], 'sit at the table 坐在饭桌边（坐下来吃饭）')
c(p, 35, 'prep', '/ət/', '在……旁边', '介词', [(37, 'po'), (37, 'pa', 'at the table', 'pa')], 'at the table 在饭桌边')
c(p, 36, 'the', '/ðə/', '（定冠词）', '冠词', [(37, 'po')])
c(p, 37, 'n', '/ˈteɪbl/', '饭桌', '介词宾语', [(35, 'pr'), (36, 'art')])
c(p, 38, 'prep', '/ˈɑːftə/', '在……以后', '介词', [(39, 'po'), (42, 'ta', AFT, 'ta')], 'after + 动名词：做完……以后（先做饭，再坐下）')
c(p, 39, 'ger', '/ˈkʊkɪŋ/', '做饭', '介词宾语', [(38, 'pr'), (42, 'ta', AFT, 'ta')], 'cook for sb 给某人做饭')
c(p, 40, 'prep', '/fə/', '为；给', '介词', [(42, 'po'), (39, 'po')], 'cook for my family 给家人做饭')
c(p, 41, 'poss', '/maɪ/', '我的', '限定词', [(42, 'po')])
c(p, 42, 'n', '/ˈfæməli/', '家人', '介词宾语', [(40, 'pr'), (41, 'det')])
c(p, 43, 'subj', '/wiː/', '我们（我和家人）', '主语', [(44, 'p')])
c(p, 44, 'vpres', '/kriˈeɪt/', '创造；留下', '谓语', [(43, 's'), (45, 'o')], 'create memories 创造回忆（一起留下美好的回忆）')
c(p, 45, 'np', '/ˈmeməriz/', '回忆', '宾语', [(44, 'p')], wb='memory → memories（y 变 i 加 -es）')
c(p, 46, 'the', '/ðə/', '（定冠词）', '冠词', [(47, 's')])
c(p, 47, 'np', '/smelz/', '气味（饭菜的香味）', '主语', [(46, 'art'), (48, 'cj'), (56, 'p')], 'the smells 饭菜的各种香味（用复数）')
c(p, 48, 'conj', '/ənd/', '和', '连词', [(47, 's'), (51, 's')])
c(p, 49, 'the', '/ðə/', '（定冠词）', '冠词', [(51, 's')])
c(p, 50, 'nposs', '/fuːdz/', '食物的', '定语', [(51, 's')], 'the food’s taste 饭菜的味道（food’s 是名词所有格）')
c(p, 51, 'n', '/teɪst/', '味道', '主语', [(50, 'at'), (48, 'cj'), (56, 'p')])
ALW = 'along with our conversations'
c(p, 52, 'prep', '/əˈlɒŋ/', '（along with 连同）', '介词', [(53, 'pr'), (55, 'ad', ALW, 'ad')], 'A along with B：A 连同 B 一起（谓语看前面的 A）')
c(p, 53, 'prep', '/wɪð/', '（along with 连同）', '介词', [(55, 'po'), (55, 'ad', ALW, 'ad')], 'along with sth 连同……；和……一起')
c(p, 54, 'poss', '/ˈaʊə/', '我们的', '限定词', [(55, 'po')])
c(p, 55, 'np', '/ˌkɒnvəˈseɪʃnz/', '谈话；聊天', '介词宾语', [(53, 'pr'), (54, 'det')], wb='conversation → conversations（加 -s）')
c(p, 56, 'vpres', '/kəˈnekt/', '把……连在一起', '谓语', [(51, 's', SUBJ, 's'), (57, 'o'), (58, 'pr')], 'connect A to B 把 A 和 B 连起来；connect us to each other 把我们彼此连在一起')
c(p, 57, 'obj', '/ʌs/', '我们', '宾语', [(56, 'p')])
c(p, 58, 'prep', '/tə/', '和……（连起来）', '介词', [(60, 'po', 'each other', 'po'), (56, 'p')], 'connect … to … 把……和……连起来')
c(p, 59, 'recip', '/iːtʃ/', '（each other 彼此）', '介词宾语', [(58, 'pr'), (60, 'po', 'each other', 'po')], 'each other 互相；彼此')
c(p, 60, 'recip', '/ˈʌðə/', '（each other 彼此）', '介词宾语', [(58, 'pr'), (60, 'po', 'each other', 'po')], 'each other 互相；彼此')
c(p, 61, 'excl', '/wɒt/', '多么', '定语', [(63, 'o', WM, 'o'), (65, 'p')], '感叹句：What + (形容词) + 名词 + 主语 + 谓语！memories 是复数，前面不加 a')
c(p, 62, 'adj', '/ˈwʌndəfl/', '美好的', '定语', [(63, 'o')], wb='wonder（惊奇）+ -ful（充满……的）→ wonderful')
c(p, 63, 'np', '/ˈmeməriz/', '回忆', '宾语', [(61, 'at'), (62, 'at'), (65, 'p')], '宾语提到句首成了感叹句：I have wonderful memories. → What wonderful memories I have!')
c(p, 64, 'subj', '/aɪ/', '我', '主语', [(65, 'p')])
c(p, 65, 'vpres', '/hæv/', '有', '谓语', [(64, 's'), (63, 'o', WM, 'o')])
# ── 第 2 段
p = 'p2'
ONE = 'One of my favourite memories'; GPIE = 'my grandmother’s pumpkin pie'; LONG = 'to warm up and enjoy a taste of the changing seasons'; WHEN = 'when the smell of cinnamon filled the room with sweetness'
c(p, 0, 'indef', '/wʌn/', '其中一个', '主语', [(4, 's', ONE, 's'), (5, 'lv')], 'one of + 复数名词：……中的一个（主语是 one，谓语用 is）')
c(p, 1, 'prep', '/əv/', '……中的', '介词', [(4, 'po'), (4, 's', ONE, 's')], 'one of … ……之一')
c(p, 2, 'poss', '/maɪ/', '我的', '限定词', [(4, 'po')])
c(p, 3, 'adj', '/ˈfeɪvərɪt/', '最喜欢的', '定语', [(4, 'po')], wb='英式拼作 favourite，美式拼作 favorite')
c(p, 4, 'np', '/ˈmeməriz/', '回忆', '介词宾语', [(1, 'pr'), (3, 'at')], wb='memory → memories（y 变 i 加 -es）')
c(p, 5, 'link', '/ɪz/', '是', '系动词', [(4, 's', ONE, 's'), (9, 'pv', GPIE, 'pv')])
c(p, 6, 'poss', '/maɪ/', '我的', '限定词', [(7, 'at')])
c(p, 7, 'nposs', '/ˈɡrænmʌðəz/', '奶奶的', '定语', [(9, 'pv')], 'grandmother’s = grandmother + ’s（名词所有格：奶奶的）')
c(p, 8, 'n', '/ˈpʌmpkɪn/', '南瓜', '定语', [(9, 'pv')], 'pumpkin pie 南瓜派（pumpkin 说是什么馅的派）')
c(p, 9, 'n', '/paɪ/', '派；馅饼', '表语', [(5, 'lv'), (8, 'at'), (7, 'at')], PIE)
c(p, 10, 'subj', '/ʃiː/', '她（奶奶）', '主语', [(12, 'p')])
c(p, 11, 'advf', '/ˈɔːlweɪz/', '总是', '状语', [(12, 'p')])
c(p, 12, 'vpast', '/meɪd/', '做', '谓语', [(10, 's'), (13, 'o')], 'make a pie 做派', 'make → made')
c(p, 13, 'obj', '/ɪt/', '它（南瓜派）', '宾语', [(12, 'p'), (9, 'ref', 'pumpkin pie', 'ref')])
c(p, 14, 'prep', '/ɪn/', '在（某个季节）', '介词', [(15, 'po'), (15, 'ta', 'in autumn', 'ta')], 'in + 季节：in autumn 在秋天')
c(p, 15, 'nu', '/ˈɔːtəm/', '秋天', '介词宾语', [(14, 'pr'), (20, 'rc', 'when the weather got colder', 'rc')], 'autumn 秋天（英式；美式常说 fall）')
c(p, 16, 'relad', '/wen/', '（那时）', '状语', [(15, 'ant'), (20, 'rc', 'when the weather got colder', 'rc')], 'when 引导定语从句，补充说明 autumn：秋天，那时天气变冷了（when 在从句里作时间状语）')
c(p, 17, 'the', '/ðə/', '（定冠词）', '冠词', [(18, 's')])
c(p, 18, 'nu', '/ˈweðə/', '天气', '主语', [(19, 'lv')])
c(p, 19, 'linkpast', '/ɡɒt/', '变得', '系动词', [(18, 's'), (20, 'pv')], 'get + 形容词：变得……（get colder 变得更冷）', 'get → got')
c(p, 20, 'adjc', '/ˈkəʊldə/', '更冷的', '表语', [(19, 'lv')], wb='cold → colder（比较级）')
c(p, 21, 'poss', '/hɜː/', '她的（奶奶的）', '限定词', [(23, 's')])
c(p, 22, 'adj', '/ˈfrendli/', '温馨的；亲切的', '定语', [(23, 's')], 'friendly 本义是友好的；说一个地方时指让人觉得亲切、温暖的', 'friend（朋友）+ -ly → friendly（形容词）')
c(p, 23, 'n', '/ˈkɪtʃɪn/', '厨房', '主语', [(21, 'det'), (22, 'at'), (24, 'lv')])
c(p, 24, 'linkpast', '/wəz/', '是', '系动词', [(23, 's'), (27, 'pv', 'the perfect place', 'pv')])
c(p, 25, 'the', '/ðə/', '（定冠词）', '冠词', [(27, 'pv')])
c(p, 26, 'adj', '/ˈpɜːfɪkt/', '再合适不过的；完美的', '定语', [(27, 'pv')])
c(p, 27, 'n', '/pleɪs/', '地方', '表语', [(24, 'lv'), (26, 'at'), (38, 'at', LONG, 'at')], 'the perfect place to do sth 做某事最好的地方')
c(p, 28, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(29, 'at'), (38, 'at', LONG, 'at')])
c(p, 29, 'vinf', '/wɔːm/', '（warm up 暖和起来）', '定语', [(30, 'ptl'), (38, 'at', LONG, 'at')], 'warm up 变暖和；暖和起来')
c(p, 30, 'ptl', '/ʌp/', '（warm up 暖和起来）', '小品词', [(29, 'at')], 'warm up 变暖和；暖和起来')
c(p, 31, 'conj', '/ənd/', '并且', '连词', [(29, 'at'), (32, 'at')], 'and 连起两件事：warm up 和 enjoy …')
c(p, 32, 'vinf', '/ɪnˈdʒɔɪ/', '享受；品尝', '定语', [(34, 'o'), (38, 'at', LONG, 'at')], 'enjoy a taste of … 尝一尝……的味道')
c(p, 33, 'a', '/ə/', '一（口）', '冠词', [(34, 'o')])
c(p, 34, 'n', '/teɪst/', '（尝一口的）味道', '宾语', [(32, 'at'), (38, 'at', 'of the changing seasons', 'at')], 'a taste of sth 尝一尝……的味道')
c(p, 35, 'prep', '/əv/', '……的', '介词', [(38, 'po'), (34, 'o')])
c(p, 36, 'the', '/ðə/', '（定冠词）', '冠词', [(38, 'po')])
c(p, 37, 'ving', '/ˈtʃeɪndʒɪŋ/', '变化着的', '定语', [(38, 'po')], 'the changing seasons 变换着的季节（四季更替）', 'change → changing（现在分词作定语，表示正在变）')
c(p, 38, 'np', '/ˈsiːznz/', '季节', '介词宾语', [(35, 'pr'), (37, 'at')], wb='season → seasons（加 -s）')
c(p, 39, 'subj', '/aɪ/', '我', '主语', [(41, 'p')])
c(p, 40, 'adv', '/stɪl/', '仍然；还', '状语', [(41, 'p')])
c(p, 41, 'vpres', '/rɪˈmembə/', '记得', '谓语', [(39, 's'), (43, 'o', 'the days', 'o')])
c(p, 42, 'the', '/ðə/', '（定冠词）', '冠词', [(43, 'o')])
c(p, 43, 'np', '/deɪz/', '日子', '宾语', [(41, 'p'), (53, 'rc', WHEN, 'rc')], 'the days when … ……的那些日子（when 引导定语从句修饰 days）')
c(p, 44, 'relad', '/wen/', '（那些日子里）', '状语', [(43, 'ant'), (53, 'rc', WHEN, 'rc')], 'when 引导定语从句，修饰 the days；when 在从句里作时间状语')
c(p, 45, 'the', '/ðə/', '（定冠词）', '冠词', [(46, 's')])
c(p, 46, 'n', '/smel/', '气味', '主语', [(45, 'art'), (48, 'at', 'of cinnamon', 'at'), (49, 'p')], 'the smell of sth ……的气味')
c(p, 47, 'prep', '/əv/', '……的', '介词', [(48, 'po'), (48, 'at', 'of cinnamon', 'at')])
c(p, 48, 'nu', '/ˈsɪnəmən/', '肉桂（香料）', '介词宾语', [(47, 'pr')], 'cinnamon 肉桂：卷起来的棕色树皮，也磨成粉，做点心用，有甜甜的香味')
c(p, 49, 'vpast', '/fɪld/', '使充满', '谓语', [(46, 's'), (51, 'o'), (52, 'pr')], 'fill … with … 用……充满……', 'fill → filled（加 -ed）')
c(p, 50, 'the', '/ðə/', '（定冠词）', '冠词', [(51, 'o')])
c(p, 51, 'n', '/ruːm/', '屋子（这里指厨房）', '宾语', [(49, 'p'), (50, 'art')])
c(p, 52, 'prep', '/wɪð/', '用', '介词', [(53, 'po'), (49, 'p')], 'fill … with … 用……充满……')
c(p, 53, 'nu', '/ˈswiːtnəs/', '香甜；甜美', '介词宾语', [(52, 'pr')], wb='sweet（甜的）+ -ness → sweetness（名词）')
EVT2 = 'every time I smell cinnamon'
c(p, 54, 'adv', '/naʊ/', '现在', '时间状语', [(61, 'p')])
c(p, 55, 'every', '/ˈevri/', '每次（……的时候）', '连词', [(56, 'cj'), (59, 'acl', EVT2, 'acl')], EVERY)
c(p, 56, 'every', '/taɪm/', '（every time 每次……的时候）', '连词', [(55, 'cj'), (59, 'acl', EVT2, 'acl')], EVERY)
c(p, 57, 'subj', '/aɪ/', '我', '主语', [(58, 'p'), (59, 'acl', EVT2, 'acl')])
c(p, 58, 'vpres', '/smel/', '闻到', '谓语', [(57, 's'), (59, 'o')], 'smell 作动词：闻到（前面 the smell 是名词：气味）')
c(p, 59, 'nu', '/ˈsɪnəmən/', '肉桂（的香味）', '宾语', [(58, 'p')])
c(p, 60, 'subj', '/aɪ/', '我', '主语', [(61, 'p')])
c(p, 61, 'vpres', '/θɪŋk/', '（think of 想起）', '谓语', [(60, 's'), (62, 'pr')], 'think of 想起；想到')
c(p, 62, 'prep', '/əv/', '（think of 想起）', '介词', [(66, 'po', GPIE, 'po'), (61, 'p')], 'think of 想起；想到')
c(p, 63, 'poss', '/maɪ/', '我的', '限定词', [(64, 'at')])
c(p, 64, 'nposs', '/ˈɡrænmʌðəz/', '奶奶的', '定语', [(66, 'po')], 'grandmother’s = grandmother + ’s（名词所有格：奶奶的）')
c(p, 65, 'n', '/ˈpʌmpkɪn/', '南瓜', '定语', [(66, 'po')])
c(p, 66, 'n', '/paɪ/', '派', '介词宾语', [(62, 'pr'), (65, 'at'), (64, 'at')], PIE)
# ── 第 3 段
p = 'p3'
WHEN3 = 'When she was a college student in the US'; HOW1 = 'how to make a pumpkin pie'; HOW2 = 'how to make it'
c(p, 0, 'poss', '/maɪ/', '我的', '限定词', [(1, 's')])
c(p, 1, 'n', '/ˈɡrænmʌðə/', '奶奶', '主语', [(0, 'det'), (2, 'p')], GM)
c(p, 2, 'vpast', '/təʊld/', '讲；告诉', '谓语', [(1, 's'), (3, 'o'), (4, 'pr')], 'tell sb about sth 给某人讲……的事', 'tell → told')
c(p, 3, 'obj', '/miː/', '我', '宾语', [(2, 'p')])
c(p, 4, 'prep', '/əˈbaʊt/', '关于', '介词', [(8, 'po', 'her first pumpkin pie', 'po'), (2, 'p')])
c(p, 5, 'poss', '/hɜː/', '她的', '限定词', [(8, 'po')])
c(p, 6, 'ord', '/fɜːst/', '第一个', '定语', [(8, 'po')], 'her first pumpkin pie 她做的第一个南瓜派')
c(p, 7, 'n', '/ˈpʌmpkɪn/', '南瓜', '定语', [(8, 'po')])
c(p, 8, 'n', '/paɪ/', '派', '介词宾语', [(4, 'pr'), (6, 'at'), (7, 'at')], PIE)
c(p, 9, 'sconj', '/wen/', '当……的时候', '连词', [(17, 'acl', WHEN3, 'acl'), (19, 'p')], 'when + 句子：……的时候（引导时间状语从句）')
c(p, 10, 'subj', '/ʃiː/', '她（奶奶）', '主语', [(11, 'lv'), (17, 'acl', WHEN3, 'acl')])
c(p, 11, 'linkpast', '/wɒz/', '是', '系动词', [(10, 's'), (14, 'pv', 'a college student', 'pv')])
c(p, 12, 'a', '/ə/', '一（名）', '冠词', [(14, 'pv')])
c(p, 13, 'n', '/ˈkɒlɪdʒ/', '大学；学院', '定语', [(14, 'pv')], 'a college student 大学生')
c(p, 14, 'n', '/ˈstjuːdnt/', '学生', '表语', [(11, 'lv'), (13, 'at'), (17, 'at', 'in the US', 'at')])
c(p, 15, 'prep', '/ɪn/', '在（某个国家）', '介词', [(17, 'po'), (17, 'at', 'in the US', 'at')])
c(p, 16, 'the', '/ðə/', '（the US 美国）', '冠词', [(17, 'po')], 'the US = the United States 美国（前面要加 the）')
c(p, 17, 'prop', '/ˌjuː ˈes/', '美国', '介词宾语', [(15, 'pr'), (16, 'art')], 'the US = the United States 美国（字母一个个读：U-S）')
c(p, 18, 'subj', '/ʃiː/', '她（奶奶）', '主语', [(19, 'p')])
c(p, 19, 'vpast', '/steɪd/', '暂住；住', '谓语', [(18, 's'), (23, 'ad', 'with a host family', 'ad')], 'stay with sb 和某人住在一起；寄住在某人家', 'stay → stayed（加 -ed）')
c(p, 20, 'prep', '/wɪð/', '和……（住）', '介词', [(23, 'po', 'a host family', 'po'), (19, 'p')])
c(p, 21, 'a', '/ə/', '一（个）', '冠词', [(23, 'po')])
c(p, 22, 'n', '/həʊst/', '主人；东道主', '定语', [(23, 'po')], 'host family 寄宿家庭（接待外地、外国学生住在自己家里的人家）')
c(p, 23, 'n', '/ˈfæməli/', '家庭', '介词宾语', [(20, 'pr'), (22, 'at')])
c(p, 24, 'num', '/wʌn/', '（某）一', '定语', [(25, 'ta', 'One year', 'ta')], 'one year 有一年（前面不用 in）')
c(p, 25, 'n', '/jɪə/', '年', '时间状语', [(24, 'at'), (25, 'ta', 'One year', 'ta')])
c(p, 26, 'prep', '/əˈraʊnd/', '在……前后', '介词', [(27, 'po'), (27, 'ta', 'around Thanksgiving', 'ta')], 'around + 时间：……前后；……左右')
c(p, 27, 'prop', '/ˌθæŋksˈɡɪvɪŋ/', '感恩节', '介词宾语', [(26, 'pr')], 'Thanksgiving 感恩节：美国在 11 月的第四个星期四，一家人团聚，吃烤火鸡、南瓜派', 'thanks（感谢）+ giving（给予）')
c(p, 28, 'the', '/ðə/', '（定冠词）', '冠词', [(29, 's')])
c(p, 29, 'n', '/ˈhəʊstəs/', '女主人', '主语', [(28, 'art'), (30, 'p')], 'the hostess 寄宿家庭的女主人', 'host（主人）+ -ess（表示女性）→ hostess 女主人')
c(p, 30, 'vpast', '/tɔːt/', '教', '谓语', [(29, 's'), (31, 'io'), (37, 'do', HOW1, 'do')], 'teach sb how to do sth 教某人怎样做某事', 'teach → taught → taught')
c(p, 31, 'obj', '/hɜː/', '她（年轻时的奶奶）', '间接宾语', [(30, 'p')])
c(p, 32, 'whadv', '/haʊ/', '怎样', '直接宾语', [(37, 'do', HOW1, 'do'), (30, 'p')], 'how to do sth 怎样做某事（整个短语作 taught 的直接宾语）')
c(p, 33, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(34, 'do'), (37, 'do', HOW1, 'do')])
c(p, 34, 'vinf', '/meɪk/', '做', '直接宾语', [(33, 'inf'), (37, 'o'), (37, 'do', HOW1, 'do')], 'make a pumpkin pie 做一个南瓜派')
c(p, 35, 'a', '/ə/', '一（个）', '冠词', [(37, 'o')])
c(p, 36, 'n', '/ˈpʌmpkɪn/', '南瓜', '定语', [(37, 'o')])
c(p, 37, 'n', '/paɪ/', '派', '宾语', [(34, 'do'), (35, 'art'), (36, 'at')], 'make 的宾语：做什么——做南瓜派')
c(p, 38, 'quant', '/ˈmeni/', '很多', '定语', [(40, 'ta', 'Many years later', 'ta')])
c(p, 39, 'np', '/jɪəz/', '年', '时间状语', [(38, 'at'), (40, 'ta', 'Many years later', 'ta')])
c(p, 40, 'adv', '/ˈleɪtə/', '以后', '时间状语', [(40, 'ta', 'Many years later', 'ta')], '一段时间 + later：……以后（many years later 很多年以后）')
c(p, 41, 'subj', '/ʃiː/', '她（奶奶）', '主语', [(42, 'p')])
c(p, 42, 'vpast', '/tɔːt/', '教', '谓语', [(41, 's'), (43, 'io'), (47, 'do', HOW2, 'do')], 'teach sb how to do sth 教某人怎样做某事', 'teach → taught → taught')
c(p, 43, 'obj', '/miː/', '我', '间接宾语', [(42, 'p')])
c(p, 44, 'whadv', '/haʊ/', '怎样', '直接宾语', [(47, 'do', HOW2, 'do'), (42, 'p')], 'how to do sth 怎样做某事')
c(p, 45, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(46, 'do'), (47, 'do', HOW2, 'do')])
c(p, 46, 'vinf', '/meɪk/', '做', '直接宾语', [(45, 'inf'), (47, 'o'), (47, 'do', HOW2, 'do')])
c(p, 47, 'obj', '/ɪt/', '它（南瓜派）', '宾语', [(46, 'do'), (37, 'ref', 'pumpkin pie', 'ref')])
c(p, 48, 'adv', '/tuː/', '也', '状语', [(42, 'p')], 'too 放在句末：也（女主人教了她，她也教了我）')
# ── 第 4 段（食谱）
p = 'p4'
ING = 'eggs sugar cinnamon salt pumpkin cream pie crust'; ADD = 'the sugar cinnamon salt pumpkin and cream'
c(p, 0, 'np', '/ɪnˈɡriːdiənts/', '食材；原料', '独立成分', [(8, 'ap', ING, 'ap')], '食谱的小标题：Ingredients（食材）后面用冒号列出要用的东西', 'ingredient → ingredients（加 -s）')
for i, (pos, ipa, zh, ch) in {1: ('np', '/eɡz/', '鸡蛋', None), 2: ('nu', '/ˈʃʊɡə/', '糖', None), 3: ('nu', '/ˈsɪnəmən/', '肉桂（粉）', 'cinnamon 肉桂：卷起来的棕色树皮，做派时用磨成粉的肉桂'), 4: ('nu', '/sɔːlt/', '盐', None), 5: ('nu', '/ˈpʌmpkɪn/', '南瓜（泥）', '做南瓜派用的是煮熟、捣成泥的南瓜'), 6: ('nu', '/kriːm/', '奶油', None)}.items():
    c(p, i, pos, ipa, zh, '同位语', [(0, 'ind'), (8, 'ap', ING, 'ap')], ch)
c(p, 7, 'n', '/paɪ/', '派', '定语', [(8, 'ap')], 'pie crust 派皮')
c(p, 8, 'n', '/krʌst/', '酥皮；（派的）皮', '同位语', [(7, 'at'), (0, 'ind')], 'pie crust 派皮：装馅的那层酥皮，烤好后边上一圈金黄')
c(p, 9, 'np', '/ɪnˈstrʌkʃnz/', '（做法）说明；步骤', '独立成分', [], '食谱的小标题：Instructions（做法）后面一步一步写怎么做', 'instruct（指导）+ -ion → instruction；做法说明用复数 instructions')
c(p, 10, 'seq', '/fɜːst/', '首先', '状语', [(11, 'p')], SEQ)
c(p, 11, 'vimp', '/mɪks/', '搅拌；混合', '谓语', [(13, 'o', 'the eggs', 'o')], IMP)
c(p, 12, 'the', '/ðə/', '（定冠词）', '冠词', [(13, 'o')])
c(p, 13, 'np', '/eɡz/', '鸡蛋', '宾语', [(11, 'p'), (12, 'art')])
c(p, 14, 'seq', '/ðen/', '然后', '状语', [(15, 'p')], SEQ)
c(p, 15, 'vimp', '/æd/', '加；放进', '谓语', [(22, 'o', ADD, 'o')], 'add sth (to sth) 把……加进（……里）；' + IMP)
c(p, 16, 'the', '/ðə/', '（定冠词）', '冠词', [(22, 'o', ADD, 'o')])
for i, (pos, ipa, zh) in {17: ('nu', '/ˈʃʊɡə/', '糖'), 18: ('nu', '/ˈsɪnəmən/', '肉桂（粉）'), 19: ('nu', '/sɔːlt/', '盐'), 20: ('nu', '/ˈpʌmpkɪn/', '南瓜（泥）'), 22: ('nu', '/kriːm/', '奶油')}.items():
    c(p, i, pos, ipa, zh, '宾语', [(15, 'p'), (22, 'o', ADD, 'o')])
c(p, 21, 'conj', '/ənd/', '和', '连词', [(20, 'o'), (22, 'o')], '一串东西：A, B, C, and D（最后一项前面加 and）')
c(p, 23, 'seq', '/nekst/', '接下来', '状语', [(24, 'p')], SEQ)
c(p, 24, 'vimp', '/pɔː/', '倒', '谓语', [(26, 'o', 'the mixture', 'o'), (27, 'pr')], 'pour … into … 把……倒进……；' + IMP)
c(p, 25, 'the', '/ðə/', '（定冠词）', '冠词', [(26, 'o')])
c(p, 26, 'n', '/ˈmɪkstʃə/', '混合物（拌好的馅）', '宾语', [(24, 'p'), (25, 'art')], 'the mixture 前两步拌在一起的馅', 'mix（混合）+ -ture → mixture 混合物')
c(p, 27, 'prep', '/ˈɪntə/', '到……里面', '介词', [(30, 'po', 'the pie crust', 'po'), (24, 'p')], 'into 表示从外面进到里面')
c(p, 28, 'the', '/ðə/', '（定冠词）', '冠词', [(30, 'po')])
c(p, 29, 'n', '/paɪ/', '派', '定语', [(30, 'po')], 'pie crust 派皮')
c(p, 30, 'n', '/krʌst/', '酥皮；（派的）皮', '介词宾语', [(27, 'pr'), (29, 'at')])
c(p, 31, 'prep', '/ˈɑːftə/', '在……之后', '介词', [(32, 'po'), (32, 'ta', 'After that', 'ta')], 'after that 在那之后（接着前一步）；' + SEQ)
c(p, 32, 'demo', '/ðæt/', '那（前一步）', '介词宾语', [(31, 'pr'), (32, 'ta', 'After that', 'ta')])
c(p, 33, 'vimp', '/pleɪs/', '放；放置', '谓语', [(35, 'o', 'the pie', 'o'), (38, 'pa', 'in the oven', 'pa')], 'place 作动词：（小心地）放；' + IMP)
c(p, 34, 'the', '/ðə/', '（定冠词）', '冠词', [(35, 'o')])
c(p, 35, 'n', '/paɪ/', '派', '宾语', [(33, 'p'), (34, 'art')])
c(p, 36, 'prep', '/ɪn/', '在……里', '介词', [(38, 'po'), (38, 'pa', 'in the oven', 'pa')])
c(p, 37, 'the', '/ðə/', '（定冠词）', '冠词', [(38, 'po')])
c(p, 38, 'n', '/ˈʌvn/', '烤箱', '介词宾语', [(36, 'pr'), (37, 'art')])
c(p, 39, 'conj', '/ənd/', '然后；并且', '连词', [(33, 'p'), (40, 'p')], 'and 连起两个动作：place … and cook …')
FOR = 'for 40 to 50 minutes'
c(p, 40, 'vimp', '/kʊk/', '烤；加热做熟', '谓语', [(39, 'cj'), (45, 'ta', FOR, 'ta')], 'cook 把食物做熟；这里指在烤箱里烤')
c(p, 41, 'prep', '/fə/', '（持续）……', '介词', [(45, 'po', '40 to 50 minutes', 'po'), (45, 'ta', FOR, 'ta')], 'for + 一段时间：持续多久')
c(p, 42, 'num', '/ˈfɔːti/', '四十', '定语', [(45, 'po')], '40 to 50 minutes 40 到 50 分钟（读作 forty to fifty）')
c(p, 43, 'prep', '/tə/', '到', '介词', [(42, 'at'), (44, 'at')], 'A to B：从 A 到 B（说一个范围）')
c(p, 44, 'num', '/ˈfɪfti/', '五十', '定语', [(45, 'po')])
c(p, 45, 'np', '/ˈmɪnɪts/', '分钟', '介词宾语', [(41, 'pr'), (42, 'at'), (44, 'at')], wb='minute → minutes（加 -s）')
c(p, 46, 'seq', '/ˈfaɪnəli/', '最后', '状语', [(47, 'p')], SEQ, 'final（最后的）+ -ly → finally')
c(p, 47, 'vimp', '/let/', '让', '谓语', [(49, 'o'), (50, 'oc')], 'let sth do 让……（怎样）（do 前面不带 to）；' + IMP)
c(p, 48, 'the', '/ðə/', '（定冠词）', '冠词', [(49, 'o')])
c(p, 49, 'n', '/paɪ/', '派', '宾语', [(47, 'p'), (48, 'art')])
c(p, 50, 'vlet', '/kuːl/', '变凉；冷却', '宾语补足语', [(47, 'p'), (49, 'o')], 'let the pie cool 让派放凉（cool 在这里是动词）')
c(p, 51, 'prep', '/fə/', '（持续）……', '介词', [(55, 'po', 'an hour', 'po'), (55, 'ta', 'for at least an hour', 'ta')], 'for + 一段时间：持续多久')
c(p, 52, 'prep', '/ət/', '（at least 至少）', '状语', [(53, 'ad'), (53, 'ad', 'at least', 'ad')], 'at least 至少')
c(p, 53, 'advsup', '/liːst/', '（at least 至少）', '状语', [(52, 'ad'), (53, 'ad', 'at least', 'ad')], 'at least 至少', 'little → less → least（最少）')
c(p, 54, 'a', '/ən/', '一（个）', '冠词', [(55, 'po')], 'hour 的 h 不发音，开头是元音 /aʊ/，前面用 an')
c(p, 55, 'n', '/ˈaʊə/', '小时', '介词宾语', [(51, 'pr'), (54, 'art')])
c(p, 56, 'prep', '/bɪˈfɔː/', '在……之前', '介词', [(57, 'po'), (57, 'ta', 'before serving', 'ta')], 'before + 动名词：在……之前')
c(p, 57, 'ger', '/ˈsɜːvɪŋ/', '（把饭菜）端上桌', '介词宾语', [(56, 'pr')], 'serve 上菜；端上桌（serving 是动名词）')
# ── 第 5 段（下一页）
p = 'p5'
HOWF = 'how to make food from other cultures'; QUOTE = 'It’s my way of making friends from around the world'; TRY = 'to try new food and new recipes from other countries and cultures'
c(p, 0, 'poss', '/maɪ/', '我的', '限定词', [(1, 's')])
c(p, 1, 'n', '/ˈɡrænmʌðə/', '奶奶', '主语', [(0, 'det'), (2, 'p')], GM)
c(p, 2, 'vpast', '/lʌvd/', '热爱；很喜欢', '谓语', [(1, 's'), (3, 'o')], 'love doing sth 喜欢做某事', 'love → loved')
c(p, 3, 'ger', '/ˈlɜːnɪŋ/', '学', '宾语', [(2, 'p'), (10, 'o', HOWF, 'o')], 'learn how to do sth 学怎样做某事')
c(p, 4, 'whadv', '/haʊ/', '怎样', '宾语', [(10, 'o', HOWF, 'o')], 'how to do sth 怎样做某事')
c(p, 5, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(6, 'o'), (10, 'o', HOWF, 'o')])
c(p, 6, 'vinf', '/meɪk/', '做', '宾语', [(5, 'inf'), (7, 'o'), (10, 'o', HOWF, 'o')])
c(p, 7, 'nu', '/fuːd/', '食物；饭菜', '宾语', [(6, 'o'), (10, 'at', 'from other cultures', 'at')])
c(p, 8, 'prep', '/frəm/', '来自', '介词', [(10, 'po', 'other cultures', 'po'), (10, 'at', 'from other cultures', 'at')])
c(p, 9, 'adj', '/ˈʌðə/', '别的；其他的', '定语', [(10, 'po')])
c(p, 10, 'np', '/ˈkʌltʃəz/', '文化（不同国家、民族的生活方式）', '介词宾语', [(8, 'pr'), (9, 'at')], 'food from other cultures 别的文化（别的国家、民族）的饭菜', 'culture → cultures（加 -s）')
c(p, 11, 'its', '/ɪts/', '它是（It 指学做别国的菜）', '主语＋系动词', [(13, 'pv', 'my way', 'pv'), (20, 'ds', QUOTE, 'ds')], 'It’s = It is；引号里是奶奶说的话（直接引语）')
c(p, 12, 'poss', '/maɪ/', '我的（奶奶自己说的“我”）', '限定词', [(13, 'pv')])
c(p, 13, 'n', '/weɪ/', '方式；办法', '表语', [(11, 'slv'), (20, 'at', 'of making friends from around the world', 'at')], 'one’s way of doing sth 某人做某事的方式')
c(p, 14, 'prep', '/əv/', '……的', '介词', [(15, 'po'), (20, 'at', 'of making friends from around the world', 'at')])
c(p, 15, 'ger', '/ˈmeɪkɪŋ/', '（make friends 交朋友）', '介词宾语', [(14, 'pr'), (16, 'o')], 'make friends 交朋友')
c(p, 16, 'np', '/frendz/', '朋友', '宾语', [(15, 'po'), (20, 'at', 'from around the world', 'at')], 'make friends 交朋友')
c(p, 17, 'prep', '/frəm/', '来自', '介词', [(20, 'po', 'around the world', 'po'), (20, 'at', 'from around the world', 'at')], 'from around the world 来自世界各地')
c(p, 18, 'prep', '/əˈraʊnd/', '遍及；在……各处', '介词', [(20, 'po'), (17, 'pr')], 'around the world 世界各地')
c(p, 19, 'the', '/ðə/', '（定冠词）', '冠词', [(20, 'po')])
c(p, 20, 'n', '/wɜːld/', '世界', '介词宾语', [(18, 'pr'), (19, 'art')])
c(p, 21, 'subj', '/ʃiː/', '她（奶奶）', '主语', [(22, 'p')])
c(p, 22, 'vpast', '/sed/', '说', '谓语', [(21, 's'), (20, 'ds', QUOTE, 'ds')], 'say → said')
c(p, 23, 'n', '/ˈɡrænmʌðə/', '奶奶', '主语', [(24, 'p')], 'Grandmother 大写：当称呼用，像名字一样')
c(p, 24, 'vpast', '/tɔːt/', '教', '谓语', [(23, 's'), (25, 'io'), (29, 'do', 'the secret to cooking', 'do')], 'teach sb sth 教某人某事', 'teach → taught → taught')
c(p, 25, 'obj', '/miː/', '我', '间接宾语', [(24, 'p')])
c(p, 26, 'the', '/ðə/', '（定冠词）', '冠词', [(27, 'do')])
c(p, 27, 'n', '/ˈsiːkrət/', '诀窍；秘诀', '直接宾语', [(24, 'p'), (29, 'at', 'to cooking', 'at'), (32, 'ap', 'Cook with love', 'ap')], 'the secret to sth ……的诀窍（介词用 to）；冒号后面就是这个诀窍')
c(p, 28, 'prep', '/tə/', '（……的诀窍）', '介词', [(29, 'po'), (27, 'do')], 'the secret to sth ……的诀窍')
c(p, 29, 'ger', '/ˈkʊkɪŋ/', '做饭', '介词宾语', [(28, 'pr')])
c(p, 30, 'vimp', '/kʊk/', '做饭', '谓语', [(32, 'ap', 'Cook with love', 'ap'), (27, 'do')], 'Cook with love. 用心（带着爱）做饭（祈使句，整句是 secret 的同位语）')
c(p, 31, 'prep', '/wɪð/', '带着；用', '介词', [(32, 'po'), (30, 'p')], 'with love 带着爱')
c(p, 32, 'nu', '/lʌv/', '爱', '介词宾语', [(31, 'pr')])
c(p, 33, 'cprep', '/θæŋks/', '多亏；由于', '介词', [(34, 'pr'), (36, 'ra', 'Thanks to my grandmother', 'ra')], TH2)
c(p, 34, 'cprep', '/tə/', '（thanks to 多亏了）', '介词', [(36, 'po'), (36, 'ra', 'Thanks to my grandmother', 'ra')], TH2)
c(p, 35, 'poss', '/maɪ/', '我的', '限定词', [(36, 'po')])
c(p, 36, 'n', '/ˈɡrænmʌðə/', '奶奶', '介词宾语', [(34, 'pr'), (35, 'det')])
c(p, 37, 'subj', '/aɪ/', '我', '主语', [(38, 'p')])
c(p, 38, 'vpres', '/lʌv/', '热爱；很喜欢', '谓语', [(37, 's'), (50, 'o', TRY, 'o')], 'love to do sth 喜欢做某事')
c(p, 39, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(40, 'o'), (50, 'o', TRY, 'o')])
c(p, 40, 'vinf', '/traɪ/', '尝试；尝', '宾语', [(39, 'inf'), (42, 'o'), (45, 'o'), (50, 'o', TRY, 'o')], 'try new food 尝新的食物；try new recipes 试做新的菜')
c(p, 41, 'adj', '/njuː/', '新的', '定语', [(42, 'o')])
c(p, 42, 'nu', '/fuːd/', '食物', '宾语', [(40, 'o'), (41, 'at')])
c(p, 43, 'conj', '/ənd/', '和', '连词', [(42, 'o'), (45, 'o')])
c(p, 44, 'adj', '/njuː/', '新的', '定语', [(45, 'o')])
c(p, 45, 'np', '/ˈresəpiz/', '菜谱；食谱', '宾语', [(40, 'o'), (44, 'at'), (50, 'at', 'from other countries and cultures', 'at')], 'recipe 菜谱：写明用什么食材、怎么一步步做', 'recipe → recipes（加 -s）')
c(p, 46, 'prep', '/frəm/', '来自', '介词', [(50, 'po', 'other countries and cultures', 'po'), (50, 'at', 'from other countries and cultures', 'at')])
c(p, 47, 'adj', '/ˈʌðə/', '别的；其他的', '定语', [(48, 'po')])
c(p, 48, 'np', '/ˈkʌntriz/', '国家', '介词宾语', [(46, 'pr'), (47, 'at')], wb='country → countries（y 变 i 加 -es）')
c(p, 49, 'conj', '/ənd/', '和', '连词', [(48, 'po'), (50, 'po')])
c(p, 50, 'np', '/ˈkʌltʃəz/', '文化（不同国家、民族的生活方式）', '介词宾语', [(46, 'pr')], wb='culture → cultures（加 -s）')
# 检查：每个词都有卡，词头和原文对得上，显示文字和原文对得上
cl = lambda s: ''.join(ch for ch in s if ch not in '.,!?;:“”"')
for pk in P:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
        for r in d['lk']:
            assert 0 <= r[0] < len(ws), (pk, i, r)
            if len(r) > 2:
                txt = r[2].split(); j = r[0]; ok = any(' '.join(cl(w) for w in ws[a:a + len(txt)]) == r[2] for a in range(max(0, j - len(txt) + 1), j + 1))
                assert ok, (pk, i, r)
json.dump(WC, open(os.path.join(D, 'wordcards.json'), 'w'), ensure_ascii=False, indent=1)
# ── 旧格式词卡（按 note key）：paras_def 的 note 从 wordcards 生成，这里重读一次
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'modal': 'verb', 'part.': 'part', 'interj.': 'interj'}
CARDS = {pk: {k: {'pos': PM.get(v[2], 'noun'), 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
exec(open(os.path.join(D, 'mk_ent.py')).read())
