"""u1railway 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u1railway/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 5 页）：一般过去时、现在完成时、used to 对比着说变化。课文里：2017 年通车、1901 年建成、以前要 10 个小时（一般过去时）↔ has already cut、have benefited、have taken place、have become、has been、has made（现在完成时：变化的结果留到现在）↔ used to take … but now it takes（以前常常、现在不了）。
书后词汇表（PDF 第 115 页 Vocabulary in Each Unit，课文在印刷 6 页）在 PDF 上核对过字体：
  黑体、要会用：capital、complete、convenient、business、ease（6 页），government（3 页），railway（4 页）；
  不是黑体：link、port、Kenyan、with ease、lorry（6 页），rough（2 页），track（5 页）；专有名词：Mombasa /mɒmˈbæsə/ 蒙巴萨（肯尼亚城市，PDF 第 116 页，印刷 6 页）。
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
     'rea': 'reason adverbial · 原因状语', 'ma': 'manner adverbial · 方式状语', 'pua': 'purpose adverbial · 目的状语', 'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词',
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
BOLD = '词汇表黑体词，要会用'
MOMB = '蒙巴萨（肯尼亚东南海边的城市，肯尼亚最大的港口）'
MOMWB = '专有名词，首字母大写；书后词汇表专有名词（印刷 6 页）'
NAIR = '内罗毕（肯尼亚的首都）'
NAIWB = '专有名词，首字母大写'
TAKE = 'It takes / took + 时间 + to do sth 做某事花（了）多少时间（it 是形式主语，to do 是真正的主语）'
TAKE2 = 'It takes … to do sth 做某事需要……（需要的可以是时间、车辆等；it 是形式主语，to do 是真正的主语）'
LINKS = 'transport links 交通线路（公路、铁路这类把两地连起来的路）'
BETW = 'between A and B 在 A 和 B 之间'
CUT = 'cut sth to … 把……缩短到……'
PP = '现在完成时 have / has + 过去分词：从过去到现在已经发生了、结果留到现在'
BEN = 'benefit (a lot) from … 从……中受益（很多）'
TP = 'take place 发生（指变化、事情发生，不用被动）'
OVER = 'over the last few years 在过去的几年里（常和现在完成时连用）'
EXP = 'experience of doing sth 做某事的经历、体验'
ABLE = 'be able to do sth 能够做某事'
ONT = 'on time 准时'
DEAL = 'make a deal / make business deals 做成生意；达成交易'
EASE = 'with ease 轻而易举地；不费力地（书后词汇表，印刷 6 页）'
MADE = 'make sth + 形容词 使某事变得……'
USED = 'used to do sth 过去常常做某事（现在不这样了）'
HUND = 'hundreds of … 成百上千的……；好几百……'
RES = 'as a result 结果；因此'
FAR = 'be far away from … 离……很远'
EACH = 'each other 互相；彼此'
TOG = 'work together 一起工作；合作'
BW = 'build a better world 建设更美好的世界'

# ── 第 1 段
p = 'p1'
c(p, 0, 'prep', '/ɪn/', '在（某一年）', '介词', [(1, 'po'), (9, 'p')], 'in + 年份 在某年')
c(p, 1, 'num', '/ˌtwenti ˌsevənˈtiːn/', '2017 年', '介词宾语', [(0, 'pr')], wb='年份读作 twenty seventeen')
c(p, 2, 'the', '/ðə/', '（特指）', '冠词', [(7, 's')])
c(p, 3, 'adj', '/njuː/', '新的', '定语', [(7, 's')], 'the new railway 新铁路')
c(p, 4, 'cadj', '/ˌfɔː ˈhʌndrəd ənd ˌeɪti ˈkɪləmiːtə/', '480 公里长的', '定语', [(7, 's')], wb='数词 + 连字符 + 名词单数构成复合形容词：480-kilometre（kilometre 不加 s）；读作 four hundred and eighty kilometre')
name(p, 5, 6, 'prop', '/mɒmˈbæsə naɪˈrəʊbi/', '蒙巴萨—内罗毕（铁路两头的两座城市）', 'Mombasa–Nairobi', '定语', [(7, 's')], wb='两个地名用短横线连起来，说明这条铁路从哪儿到哪儿；中文叫“蒙内铁路”')
c(p, 7, 'n', '/ˈreɪlweɪ/', '铁路', '主语', [(8, 'aux'), (9, 'p', 'was opened', 'p'), (3, 'at'), (4, 'at')], wb=BOLD + '（印刷 4 页）')
c(p, 8, 'auxbe', '/wəz/', '（构成被动语态）', '助动词', [(9, 'p', 'was opened', 'p')], wb='was + 过去分词：一般过去时的被动语态')
c(p, 9, 'pp', '/ˈəʊpənd/', '开通；启用', '谓语', [(7, 's'), (8, 'aux'), (1, 'ta', '2017', 'ta')], wb='was opened 被开通（铁路是被开通的，所以用被动）')
c(p, 10, 'prep', '/bɪˈfɔː/', '在……以前', '介词', [(11, 'po'), (25, 'p')], 'before then 在那以前')
c(p, 11, 'adv', '/ðen/', '那时（指 2017 年）', '介词宾语', [(10, 'pr')], 'before then 在那以前', 'then 指上一句说的 2017 年')
c(p, 12, 'the', '/ðə/', '（特指）', '冠词', [(15, 's')])
c(p, 13, 'adj', '/ˈəʊnli/', '唯一的', '定语', [(15, 's')], 'the only … 唯一的……')
c(p, 14, 'nattr', '/ˈtrænspɔːt/', '交通的；运输的', '定语', [(15, 's')], LINKS)
c(p, 15, 'np', '/lɪŋks/', '线路；通道', '主语', [(14, 'at'), (13, 'at'), (25, 'p'), (27, 'pv', 'rough roads', 'pv')], LINKS, 'link 书后词汇表（印刷 6 页）：交通路线；联系')
c(p, 16, 'prep', '/bɪˈtwiːn/', '在……之间', '介词', [(17, 'po'), (22, 'po')], BETW)
c(p, 17, 'prop', '/mɒmˈbæsə/', MOMB, '介词宾语', [(16, 'pr'), (20, 'ap', 'Kenya’s main port', 'ap')], BETW, MOMWB)
c(p, 18, 'nposs', '/ˈkenjəz/', '肯尼亚的', '定语', [(20, 'ap')], wb='Kenya 肯尼亚（东非国家）+ ’s')
c(p, 19, 'adj', '/meɪn/', '主要的', '定语', [(20, 'ap')], 'main port 主要港口')
c(p, 20, 'n', '/pɔːt/', '港口', '同位语', [(17, 'po'), (18, 'at'), (19, 'at')], wb='Kenya’s main port 是同位语，说明 Mombasa 是什么地方；port 书后词汇表（印刷 6 页）')
c(p, 21, 'conj', '/ənd/', '和', '连词', [(17, 'po'), (22, 'po')], BETW)
c(p, 22, 'prop', '/naɪˈrəʊbi/', NAIR, '介词宾语', [(16, 'pr'), (24, 'ap', 'Kenya’s capital', 'ap')], BETW, NAIWB)
c(p, 23, 'nposs', '/ˈkenjəz/', '肯尼亚的', '定语', [(24, 'ap')])
c(p, 24, 'n', '/ˈkæpɪtl/', '首都', '同位语', [(22, 'po'), (23, 'at')], wb='Kenya’s capital 是同位语，说明 Nairobi 是什么地方；' + BOLD)
c(p, 25, 'linkpast', '/wə/', '是', '系动词', [(15, 's'), (27, 'pv', 'rough roads', 'pv'), (32, 'pv', 'an old railway line', 'pv')])
c(p, 26, 'adj', '/rʌf/', '崎岖不平的；坑坑洼洼的', '定语', [(27, 'pv')], 'rough roads 坑洼不平的路', 'rough 书后词汇表（印刷 2 页）')
c(p, 27, 'np', '/rəʊdz/', '道路', '表语', [(25, 'lv'), (26, 'at')], 'rough roads 坑洼不平的路')
c(p, 28, 'conj', '/ənd/', '和', '连词', [(27, 'pv'), (32, 'pv')])
c(p, 29, 'a', '/ən/', '一条', '冠词', [(32, 'pv')])
c(p, 30, 'adj', '/əʊld/', '老的；旧的', '定语', [(32, 'pv')], 'an old railway line 一条老铁路线')
c(p, 31, 'nattr', '/ˈreɪlweɪ/', '铁路的', '定语', [(32, 'pv')], 'railway line 铁路线')
c(p, 32, 'n', '/laɪn/', '线路', '表语', [(25, 'lv'), (30, 'at'), (31, 'at'), (33, 'at', 'completed in 1901', 'at')], 'railway line 铁路线')
c(p, 33, 'pp', '/kəmˈpliːtɪd/', '建成的；完工的', '定语', [(32, 'pv'), (35, 'po', 'in 1901', 'pp')], 'complete 完成；建成', 'completed in 1901 是过去分词短语，放在 line 后面作定语：1901 年建成的（铁路线）；complete ' + BOLD)
c(p, 34, 'prep', '/ɪn/', '在（某一年）', '介词', [(35, 'po'), (33, 'at')])
c(p, 35, 'num', '/ˌnaɪntiːn əʊ ˈwʌn/', '1901 年', '介词宾语', [(34, 'pr')], wb='年份读作 nineteen oh one')
c(p, 36, 'the', '/ðə/', '（特指）', '冠词', [(38, 's')])
c(p, 37, 'adj', '/əʊld/', '老的；旧的', '定语', [(38, 's')], 'the old trains 老火车')
c(p, 38, 'np', '/treɪnz/', '火车', '主语', [(39, 'lv'), (41, 'pv'), (37, 'at')])
c(p, 39, 'linkpast', '/wə/', '是', '系动词', [(38, 's'), (41, 'pv')])
c(p, 40, 'adv', '/ˈveri/', '很', '状语', [(41, 'pv')])
c(p, 41, 'adj', '/sləʊ/', '慢的', '表语', [(39, 'lv'), (40, 'ad'), (38, 's')])
c(p, 42, 'itp', '/ɪt/', '（形式主语，指后面的 to get …）', '形式主语', [(43, 'p'), (47, 'rs', 'to get', 'rs')], TAKE)
c(p, 43, 'vpast', '/tʊk/', '花费（时间）', '谓语', [(42, 'fs'), (45, 'o', '10 hours', 'o'), (47, 'rs', 'to get', 'rs')], TAKE, 'take → took → taken')
c(p, 44, 'num', '/ten/', '十', '定语', [(45, 'o')], wb='读作 ten')
c(p, 45, 'np', '/ˈaʊəz/', '小时', '宾语', [(43, 'p'), (44, 'at')], TAKE)
c(p, 46, 'part', '/tə/', '（不定式符号）', '不定式', [(47, 'rs', 'to get', 'rs')])
c(p, 47, 'vinf', '/ɡet/', '到达', '真正的主语', [(46, 'inf'), (42, 'fs'), (49, 'po', 'to Nairobi', 'pp'), (51, 'po', 'from Mombasa', 'pp'), (53, 'po', 'by train', 'ma')], 'get to … 到达……')
c(p, 48, 'prep', '/tə/', '到', '介词', [(49, 'po'), (47, 'rs')], 'get to … 到达……')
c(p, 49, 'prop', '/naɪˈrəʊbi/', NAIR, '介词宾语', [(48, 'pr')], wb=NAIWB)
c(p, 50, 'prep', '/frəm/', '从', '介词', [(51, 'po'), (47, 'rs')], 'from A to B 从 A 到 B')
c(p, 51, 'prop', '/mɒmˈbæsə/', MOMB, '介词宾语', [(50, 'pr')], wb=MOMWB)
c(p, 52, 'prep', '/baɪ/', '乘（交通工具）', '介词', [(53, 'po'), (47, 'rs')], 'by train 坐火车', 'by + 交通工具，中间不加冠词')
c(p, 53, 'n', '/treɪn/', '火车', '介词宾语', [(52, 'pr')], 'by train 坐火车')

# ── 第 2 段
p = 'p2'
c(p, 0, 'conjadv', '/haʊˈevə/', '然而；不过', '状语', [(10, 'p', 'has already cut', 'p')], wb='however 后面用逗号隔开，表示和前面说的（以前要 10 个小时）对比')
c(p, 1, 'the', '/ðə/', '（特指）', '冠词', [(3, 's')])
c(p, 2, 'adj', '/njuː/', '新的', '定语', [(3, 's')], 'the new railway 新铁路')
c(p, 3, 'n', '/ˈreɪlweɪ/', '铁路', '主语', [(10, 'p', 'has already cut', 'p'), (4, 'at', 'built with China’s help', 'at')], wb=BOLD)
c(p, 4, 'pp', '/bɪlt/', '修建的', '定语', [(3, 's'), (7, 'po', 'with China’s help', 'pp')], 'be built with sb’s help 在某人的帮助下建成', 'built with China’s help 是过去分词短语作后置定语，插在主语和谓语中间，用逗号隔开：（这条）在中国的帮助下修建的（铁路）；build → built → built')
c(p, 5, 'prep', '/wɪð/', '在（……帮助）下', '介词', [(7, 'po', 'China’s help', 'po'), (4, 'at')], 'with sb’s help 在某人的帮助下')
c(p, 6, 'nposs', '/ˈtʃaɪnəz/', '中国的', '定语', [(7, 'po')], 'with China’s help 在中国的帮助下')
c(p, 7, 'nu', '/help/', '帮助', '介词宾语', [(5, 'pr'), (6, 'at')], 'with China’s help 在中国的帮助下')
c(p, 8, 'hasaux', '/həz/', '（构成现在完成时）', '助动词', [(10, 'p', 'has already cut', 'p')], wb=PP)
c(p, 9, 'adv', '/ɔːlˈredi/', '已经', '状语', [(10, 'p')], wb='already 常和现在完成时连用，放在 has 和过去分词中间')
c(p, 10, 'pp', '/kʌt/', '缩短；减少', '谓语', [(3, 's'), (8, 'aux'), (13, 'o', 'the travel time', 'o'), (23, 'ad', 'to about five to six hours', 'ad')], CUT, 'cut → cut → cut（三个形式一样）；has cut 现在完成时：时间已经缩短了，现在就是这样')
c(p, 11, 'the', '/ðə/', '（特指）', '冠词', [(13, 'o')])
c(p, 12, 'nattr', '/ˈtrævl/', '旅行的；路上的', '定语', [(13, 'o')], 'travel time 路上花的时间')
c(p, 13, 'n', '/taɪm/', '时间', '宾语', [(10, 'p'), (12, 'at'), (17, 'at', 'between Mombasa and Nairobi', 'at')], 'travel time 路上花的时间')
c(p, 14, 'prep', '/bɪˈtwiːn/', '在……之间', '介词', [(15, 'po'), (17, 'po'), (13, 'o')], BETW)
c(p, 15, 'prop', '/mɒmˈbæsə/', MOMB, '介词宾语', [(14, 'pr')], BETW, MOMWB)
c(p, 16, 'conj', '/ənd/', '和', '连词', [(15, 'po'), (17, 'po')], BETW)
c(p, 17, 'prop', '/naɪˈrəʊbi/', NAIR, '介词宾语', [(14, 'pr')], BETW, NAIWB)
c(p, 18, 'prep', '/tə/', '到（缩短到）', '介词', [(23, 'po', 'about five to six hours', 'po'), (10, 'p')], CUT)
c(p, 19, 'adv', '/əˈbaʊt/', '大约', '状语', [(23, 'po')])
c(p, 20, 'num', '/faɪv/', '五', '定语', [(23, 'po')], 'five to six 五到六')
c(p, 21, 'prep', '/tə/', '到（几到几）', '介词', [(20, 'at'), (22, 'at')], 'five to six 五到六（这里的 to 表示数字的范围）')
c(p, 22, 'num', '/sɪks/', '六', '定语', [(23, 'po')], 'five to six 五到六')
c(p, 23, 'np', '/ˈaʊəz/', '小时', '介词宾语', [(18, 'pr'), (20, 'at'), (22, 'at')])
c(p, 24, 'prep', '/fə/', '对……来说', '介词', [(25, 'po'), (10, 'p')], 'for passengers 对乘客来说')
c(p, 25, 'np', '/ˈpæsɪndʒəz/', '乘客；旅客', '介词宾语', [(24, 'pr')], wb='passenger 的复数')
c(p, 26, 'adv', '/naʊ/', '现在', '时间状语', [(32, 'p')], wb='Now 和上一段的 then（2017 年以前）对比')
c(p, 27, 'indef', '/mɔː/', '多于', '定语', [(31, 's', 'more than two million people', 's')], 'more than … 多于……；……以上')
c(p, 28, 'prep', '/ðən/', '比', '定语', [(31, 's', 'more than two million people', 's')], 'more than … 多于……；……以上', 'more than 两个词合起来修饰后面的数字，相当于“超过”')
c(p, 29, 'num', '/tuː/', '二', '定语', [(31, 's')], 'two million 两百万', 'two million 读作 two million，million 前面有具体数字时不加 s')
c(p, 30, 'num', '/ˈmɪljən/', '百万', '定语', [(31, 's')], 'two million 两百万')
c(p, 31, 'np', '/ˈpiːpl/', '人', '主语', [(32, 'p'), (30, 'at')], wb='people 本身就是复数')
c(p, 32, 'vpres', '/juːz/', '使用；乘坐', '谓语', [(31, 's'), (33, 'o'), (35, 'ta', 'every year', 'ta')], wb='一般现在时：每年都是这样（经常发生的事）')
c(p, 33, 'itp', '/ɪt/', '它（指新铁路）', '宾语', [(32, 'p'), (3, 'ref')])
c(p, 34, 'detd', '/ˈevri/', '每一', '限定词', [(35, 'ta')], 'every year 每年')
c(p, 35, 'n', '/jɪə/', '年', '时间状语', [(32, 'p'), (34, 'det')], 'every year 每年')

# ── 第 3 段
p = 'p3'
GW = 'A government worker'
c(p, 0, 'adj', '/ˈləʊkl/', '当地的；本地的', '定语', [(1, 's')], 'local people 当地人')
c(p, 1, 'np', '/ˈkenjənz/', '肯尼亚人', '主语', [(0, 'at'), (3, 'p', 'have benefited', 'p')], wb='Kenyan 肯尼亚人（书后词汇表，印刷 6 页），复数加 s；也可作形容词“肯尼亚的”')
c(p, 2, 'haveaux', '/həv/', '（构成现在完成时）', '助动词', [(3, 'p', 'have benefited', 'p')], wb=PP)
c(p, 3, 'pp', '/ˈbenɪfɪtɪd/', '受益；得到好处', '谓语', [(1, 's'), (2, 'aux'), (5, 'ad', 'a lot', 'ad'), (9, 'po', 'from the new railway', 'pp')], BEN, 'benefit → benefited（过去分词）；have benefited 现在完成时：好处已经得到了，到现在还在')
c(p, 4, 'a', '/ə/', '（a lot 很多）', '冠词', [(5, 'ad', 'a lot', 'ad')], 'a lot 很多；非常')
c(p, 5, 'n', '/lɒt/', '很多', '状语', [(3, 'p')], 'a lot 很多；非常', 'a lot 放在动词后面作状语，说明受益的程度')
c(p, 6, 'prep', '/frəm/', '从', '介词', [(9, 'po', 'the new railway', 'po'), (3, 'p')], BEN)
c(p, 7, 'the', '/ðə/', '（特指）', '冠词', [(9, 'po')])
c(p, 8, 'adj', '/njuː/', '新的', '定语', [(9, 'po')])
c(p, 9, 'n', '/ˈreɪlweɪ/', '铁路', '介词宾语', [(6, 'pr'), (8, 'at')], BEN, BOLD)
c(p, 10, 'a', '/ə/', '一位', '冠词', [(12, 's', GW, 's')])
c(p, 11, 'nattr', '/ˈɡʌvənmənt/', '政府的', '定语', [(12, 's')], 'government worker 政府职员；公务员', BOLD + '（印刷 3 页）')
c(p, 12, 'n', '/ˈwɜːkə/', '工作人员；职员', '主语', [(11, 'at'), (13, 'p')], 'government worker 政府职员；公务员')
c(p, 13, 'vpast', '/sed/', '说', '谓语', [(12, 's', GW, 's')], wb='A … said, “…” 后面引号里是他的原话（直接引语）；say → said → said')
c(p, 14, 'im', '/aɪm/', '我是', '主语＋系动词', [(16, 'pv'), (12, 'spk', GW, 'spk')], 'be happy with … 对……满意', 'I’m = I am；这个 I 是那位政府职员')
c(p, 15, 'adv', '/ˈveri/', '很', '状语', [(16, 'pv')])
c(p, 16, 'adjp', '/ˈhæpi/', '满意的；高兴的', '表语', [(14, 's'), (15, 'ad'), (20, 'po', 'with the new railway', 'pp')], 'be happy with … 对……满意')
c(p, 17, 'prep', '/wɪð/', '对（……满意）', '介词', [(20, 'po', 'the new railway', 'po'), (16, 'pv')], 'be happy with … 对……满意')
c(p, 18, 'the', '/ðə/', '（特指）', '冠词', [(20, 'po')])
c(p, 19, 'adj', '/njuː/', '新的', '定语', [(20, 'po')])
c(p, 20, 'n', '/ˈreɪlweɪ/', '铁路', '介词宾语', [(17, 'pr'), (21, 'at', 'built by our Chinese friends', 'at')], wb=BOLD)
c(p, 21, 'pp', '/bɪlt/', '修建的', '定语', [(20, 'po'), (25, 'po', 'by our Chinese friends', 'pp')], 'be built by sb 由某人修建', 'built by our Chinese friends 过去分词短语作后置定语：由我们的中国朋友修建的（铁路）')
c(p, 22, 'prep', '/baɪ/', '由；被', '介词', [(25, 'po', 'our Chinese friends', 'po'), (21, 'at')], 'be built by sb 由某人修建')
c(p, 23, 'poss', '/ˈaʊə/', '我们的', '限定词', [(25, 'po')])
c(p, 24, 'adj', '/ˌtʃaɪˈniːz/', '中国的', '定语', [(25, 'po')], 'Chinese friends 中国朋友')
c(p, 25, 'np', '/frendz/', '朋友', '介词宾语', [(22, 'pr'), (24, 'at'), (23, 'det')], 'Chinese friends 中国朋友')
c(p, 26, 'detd', '/ˈmeni/', '许多', '定语', [(27, 's')], 'many changes 许多变化')
c(p, 27, 'np', '/ˈtʃeɪndʒɪz/', '变化', '主语', [(26, 'at'), (29, 'p', 'have taken place', 'p')], 'many changes 许多变化', 'change 作名词“变化”，复数加 s；单元标题 The Changing World')
c(p, 28, 'haveaux', '/həv/', '（构成现在完成时）', '助动词', [(29, 'p', 'have taken place', 'p')], TP, PP)
c(p, 29, 'pp', '/ˈteɪkən/', '（take place 发生）', '谓语', [(27, 's'), (28, 'aux'), (30, 'p', 'taken place', 'p'), (33, 'pa', 'in the town', 'pa'), (38, 'ta', 'over the last few years', 'ta')], TP, 'take → took → taken；have taken place 现在完成时：变化已经发生了，结果就是现在镇上的样子')
c(p, 30, 'n', '/pleɪs/', '（take place 发生）', '谓语', [(29, 'p', 'taken place', 'p')], TP)
c(p, 31, 'prep', '/ɪn/', '在……里', '介词', [(33, 'po', 'the town', 'po'), (29, 'p')], 'in the town 在镇上')
c(p, 32, 'the', '/ðə/', '（特指）', '冠词', [(33, 'po')])
c(p, 33, 'n', '/taʊn/', '镇；城镇', '介词宾语', [(31, 'pr')], 'in the town 在镇上')
c(p, 34, 'prep', '/ˈəʊvə/', '在……期间', '介词', [(38, 'po', 'the last few years', 'po'), (29, 'p')], OVER)
c(p, 35, 'the', '/ðə/', '（特指）', '冠词', [(38, 'po')], OVER)
c(p, 36, 'adj', '/lɑːst/', '最近过去的', '定语', [(38, 'po')], OVER)
c(p, 37, 'detd', '/fjuː/', '几个', '定语', [(38, 'po')], 'a few / the last few 几个', 'few 前面有 the last，意思是“最近这几个”，不是“很少”')
c(p, 38, 'np', '/jɪəz/', '年', '介词宾语', [(34, 'pr'), (36, 'at'), (37, 'at')], OVER)
c(p, 39, 'conj', '/ənd/', '而且', '连词', [(29, 'p'), (46, 'p')], wb='and 连接两个分句：镇上有了许多变化，而且这里的人富起来了')
c(p, 40, 'the', '/ðə/', '（特指）', '冠词', [(41, 's')])
c(p, 41, 'np', '/ˈpiːpl/', '人', '主语', [(46, 'p', 'have become', 'p'), (43, 'at', 'who live here', 'rcl')], 'the people who live here 住在这里的人')
c(p, 42, 'rel', '/huː/', '（引导定语从句，指 people）', '主语', [(41, 'ref'), (43, 'p')], 'the people who … ……的人', 'who live here 是定语从句，修饰 people；who 在从句里作主语')
c(p, 43, 'vpres', '/lɪv/', '住；生活', '谓语', [(42, 's'), (44, 'pa')], 'live here 住在这里')
c(p, 44, 'adv', '/hɪə/', '这里（这个镇上）', '地点状语', [(43, 'p')])
c(p, 45, 'haveaux', '/həv/', '（构成现在完成时）', '助动词', [(46, 'p', 'have become', 'p')], wb=PP)
c(p, 46, 'pp', '/bɪˈkʌm/', '变得', '谓语', [(41, 's'), (45, 'aux'), (47, 'pv')], 'become rich 富起来', 'become → became → become（原形和过去分词一样）；have become 现在完成时：已经富起来了，现在就是富的')
c(p, 47, 'adjp', '/rɪtʃ/', '富有的', '表语', [(46, 'p'), (41, 's')], 'become rich 富起来')
BM = 'A businessman'
c(p, 48, 'a', '/ə/', '一位', '冠词', [(49, 's')])
c(p, 49, 'n', '/ˈbɪznəsmən/', '商人', '主语', [(50, 'p')], wb='business 生意 + man 人；复数 businessmen')
c(p, 50, 'vpast', '/sed/', '说', '谓语', [(49, 's', BM, 's')], wb='引号里是他的原话（直接引语）')
c(p, 51, 'poss', '/maɪ/', '我的', '限定词', [(52, 's'), (49, 'spk')], wb='这个 my 是那位商人')
c(p, 52, 'n', '/ɪkˈspɪəriəns/', '经历；体验', '主语', [(51, 'det'), (60, 'p', 'has been', 'p'), (56, 'po', 'of using the train', 'pp')], EXP, '可数名词“经历”；不可数时是“经验”')
c(p, 53, 'prep', '/əv/', '（……的）', '介词', [(54, 'po', 'using the train', 'po'), (52, 's')], EXP)
c(p, 54, 'ger', '/ˈjuːzɪŋ/', '使用；乘坐', '介词宾语', [(53, 'pr'), (56, 'o')], EXP, '介词 of 后面用动名词')
c(p, 55, 'the', '/ðə/', '（特指）', '冠词', [(56, 'o')])
c(p, 56, 'n', '/treɪn/', '火车', '宾语', [(54, 'po'), (55, 'art')])
c(p, 57, 'prep', '/sɪns/', '自从', '介词', [(58, 'po'), (60, 'p', 'has been', 'p')], 'since + 过去的时间点 自从……（以来），常和现在完成时连用')
c(p, 58, 'num', '/ˌtwenti ˌsevənˈtiːn/', '2017 年', '介词宾语', [(57, 'pr')], wb='年份读作 twenty seventeen；since 2017：从通车那年一直到现在')
c(p, 59, 'hasaux', '/həz/', '（构成现在完成时）', '助动词', [(60, 'p', 'has been', 'p')], wb=PP)
c(p, 60, 'beenpp', '/biːn/', '一直是', '系动词', [(52, 's'), (59, 'aux'), (61, 'pv'), (58, 'ta', 'since 2017', 'ta')], wb='has been 现在完成时：从 2017 年到现在一直都（很好）；be → was / were → been')
c(p, 61, 'adjp', '/ɡʊd/', '好的', '表语', [(60, 'lv'), (52, 's')])
c(p, 62, 'itp', '/ɪt/', '它（坐这趟火车这件事）', '主语', [(63, 'lv'), (65, 'pv'), (54, 'ref')])
c(p, 63, 'linkpres3', '/ɪz/', '是', '系动词', [(62, 's'), (65, 'pv')])
c(p, 64, 'adv', '/ˈveri/', '很', '状语', [(65, 'pv')])
c(p, 65, 'adjp', '/kənˈviːniənt/', '方便的', '表语', [(63, 'lv'), (64, 'ad'), (62, 's')], wb=BOLD)
c(p, 66, 'conj', '/ənd/', '而且', '连词', [(65, 'pv'), (68, 'p')])
c(p, 67, 'doesnt', '/ˈdʌznt/', '不', '助动词', [(68, 'p')], wb='doesn’t = does not；主语是 it（第三人称单数），否定用 doesn’t')
c(p, 68, 'v', '/kɒst/', '花费（钱）', '谓语', [(62, 's'), (67, 'aux'), (70, 'o', 'much money', 'o')], 'cost (much) money 花（很多）钱', 'cost 的主语是东西：It costs … 这东西花多少钱')
c(p, 69, 'detd', '/mʌtʃ/', '许多（不可数）', '定语', [(70, 'o')], 'not … much money 不怎么花钱', 'much 修饰不可数名词，多用在否定句')
c(p, 70, 'nu', '/ˈmʌni/', '钱', '宾语', [(68, 'p'), (69, 'at')])
c(p, 71, 'subj', '/aɪ/', '我（那位商人）', '主语', [(72, 'lv'), (73, 'pv')])
c(p, 72, 'linkpres', '/æm/', '是', '系动词', [(71, 's'), (73, 'pv')], ABLE)
c(p, 73, 'adjp', '/ˈeɪbl/', '能够', '表语', [(72, 'lv'), (75, 'o', 'to get', 'o')], ABLE, 'am able to 和 can 意思接近')
c(p, 74, 'part', '/tə/', '（不定式符号）', '不定式', [(75, 'o', 'to get', 'o')], ABLE)
c(p, 75, 'vinf', '/ɡet/', '到达', '宾语', [(74, 'inf'), (73, 'pv'), (77, 'po', 'to places', 'pp'), (79, 'ad', 'on time', 'ad')], 'get to … 到达……')
c(p, 76, 'prep', '/tə/', '到', '介词', [(77, 'po'), (75, 'o')], 'get to … 到达……')
c(p, 77, 'np', '/ˈpleɪsɪz/', '地方', '介词宾语', [(76, 'pr')])
c(p, 78, 'prep', '/ɒn/', '（on time 准时）', '介词', [(79, 'ad', 'on time', 'ad')], ONT)
c(p, 79, 'n', '/taɪm/', '准时（on time）', '状语', [(75, 'o')], ONT)
c(p, 80, 'conj', '/ənd/', '并且', '连词', [(75, 'o'), (81, 'o')], wb='and 连接 get 和 make，两个都跟在 able to 后面')
c(p, 81, 'vinf', '/meɪk/', '做成（生意）', '宾语', [(73, 'pv'), (83, 'o', 'business deals', 'o'), (85, 'ma', 'with ease', 'ma')], DEAL, 'make 前面省略了 to：I am able to … and (to) make …')
c(p, 82, 'nattr', '/ˈbɪznəs/', '生意的', '定语', [(83, 'o')], 'business deal 生意；交易', BOLD)
c(p, 83, 'np', '/diːlz/', '交易', '宾语', [(81, 'o'), (82, 'at')], DEAL)
c(p, 84, 'prep', '/wɪð/', '（with ease 轻而易举地）', '介词', [(85, 'ma', 'with ease', 'ma')], EASE)
c(p, 85, 'nu', '/iːz/', '容易；不费力', '方式状语', [(84, 'pr'), (81, 'o')], EASE, 'ease ' + BOLD)
c(p, 86, 'the', '/ðə/', '（特指）', '冠词', [(87, 's')])
c(p, 87, 'n', '/ˈreɪlweɪ/', '铁路', '主语', [(90, 'p', 'has also made', 'p')], wb=BOLD)
c(p, 88, 'hasaux', '/həz/', '（构成现在完成时）', '助动词', [(90, 'p', 'has also made', 'p')], wb=PP)
c(p, 89, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(90, 'p')], wb='also 放在 has 和过去分词中间')
c(p, 90, 'pp', '/meɪd/', '使（变得）', '谓语', [(87, 's'), (88, 'aux'), (92, 'o', 'the transport of food', 'o'), (95, 'oc')], MADE, 'make → made → made；make + 宾语 + 宾语补足语（形容词）')
c(p, 91, 'the', '/ðə/', '（特指）', '冠词', [(92, 'o')])
c(p, 92, 'nu', '/ˈtrænspɔːt/', '运输', '宾语', [(90, 'p'), (94, 'at', 'of food', 'pp'), (95, 'oc')], 'the transport of food 食物的运输')
c(p, 93, 'prep', '/əv/', '（……的）', '介词', [(94, 'po'), (92, 'o')], 'the transport of food 食物的运输')
c(p, 94, 'nu', '/fuːd/', '食物', '介词宾语', [(93, 'pr')])
c(p, 95, 'adjcmp', '/ˈiːziə/', '更容易的', '宾语补足语', [(90, 'p'), (92, 'o')], MADE, 'easy 的比较级（y → ier）：和以前比，更容易了')
c(p, 96, 'itp', '/ɪt/', '（形式主语，指后面的 to carry …）', '形式主语', [(97, 'p', 'used to take', 'p'), (104, 'rs', 'to carry food', 'rs')], TAKE2)
c(p, 97, 'used', '/juːst/', '过去常常（used to）', '谓语', [(98, 'p', 'used to take', 'p'), (102, 'o', 'hundreds of lorries', 'o')], USED, 'used to 读 /ˈjuːst tə/；以前是这样，现在不这样了（和后面的 now 对比）')
c(p, 98, 'to_used', '/tə/', '（used to 过去常常）', '谓语', [(97, 'p', 'used to take', 'p')], USED)
c(p, 99, 'v', '/teɪk/', '需要；花费', '谓语', [(96, 'fs'), (97, 'p', 'used to take', 'p'), (102, 'o', 'hundreds of lorries', 'o'), (104, 'rs', 'to carry food', 'rs')], TAKE2, 'used to 后面跟动词原形')
c(p, 100, 'nnum', '/ˈhʌndrədz/', '成百上千（的）', '定语', [(102, 'o', 'hundreds of lorries', 'o')], HUND, 'hundred 前面没有具体数字时，用 hundreds of 表示“好几百”')
c(p, 101, 'prep', '/əv/', '（hundreds of）', '介词', [(100, 'at'), (102, 'o')], HUND)
c(p, 102, 'np', '/ˈlɒriz/', '卡车', '宾语', [(99, 'p'), (100, 'at')], HUND, 'lorry 卡车（英式英语；美式说 truck；书后词汇表，印刷 6 页），复数 y → ies')
c(p, 103, 'part', '/tə/', '（不定式符号）', '不定式', [(104, 'rs', 'to carry food', 'rs')])
c(p, 104, 'vinf', '/ˈkæri/', '运送；搬运', '真正的主语', [(103, 'inf'), (96, 'fs'), (105, 'o'), (109, 'pa', 'between the two cities', 'pa')], 'carry food 运送食物')
c(p, 105, 'nu', '/fuːd/', '食物', '宾语', [(104, 'rs')])
c(p, 106, 'prep', '/bɪˈtwiːn/', '在……之间', '介词', [(109, 'po', 'the two cities', 'po'), (104, 'rs')], 'between the two cities 在两座城市之间')
c(p, 107, 'the', '/ðə/', '（特指）', '冠词', [(109, 'po')])
c(p, 108, 'num', '/tuː/', '两（个）', '定语', [(109, 'po')])
c(p, 109, 'np', '/ˈsɪtiz/', '城市', '介词宾语', [(106, 'pr'), (108, 'at')], wb='the two cities 指蒙巴萨和内罗毕；city 复数 y → ies')
c(p, 110, 'but', '/bət/', '但是', '连词', [(99, 'p'), (113, 'p')], wb='but 连接以前和现在：used to take … but now it takes …')
c(p, 111, 'adv', '/naʊ/', '现在', '时间状语', [(113, 'p')], wb='now 和前面的 used to 对比')
c(p, 112, 'itp', '/ɪt/', '（形式主语，后面省略了 to carry food …）', '形式主语', [(113, 'p')], TAKE2)
c(p, 113, 'pres3', '/teɪks/', '需要；花费', '谓语', [(112, 'fs'), (118, 'o', 'only two or three trains', 'o')], TAKE2, '一般现在时：现在就是这样')
c(p, 114, 'adv', '/ˈəʊnli/', '只；仅仅', '状语', [(118, 'o')])
c(p, 115, 'num', '/tuː/', '二', '定语', [(118, 'o')], 'two or three 两三个')
c(p, 116, 'conj', '/ɔː/', '或者', '连词', [(115, 'at'), (117, 'at')], 'two or three 两三个')
c(p, 117, 'num', '/θriː/', '三', '定语', [(118, 'o')], 'two or three 两三个')
c(p, 118, 'np', '/treɪnz/', '列车；火车', '宾语', [(113, 'p'), (115, 'at'), (117, 'at')])
c(p, 119, 'vpast', '/sed/', '说', '谓语', [(122, 's', 'a supermarket manager', 's')], wb='said a supermarket manager：引语放在前面时，“谁说的”可以倒装，谓语 said 放在主语前面')
c(p, 120, 'a', '/ə/', '一位', '冠词', [(122, 's')])
c(p, 121, 'nattr', '/ˈsuːpəmɑːkɪt/', '超市的', '定语', [(122, 's')], 'supermarket manager 超市经理')
c(p, 122, 'n', '/ˈmænɪdʒə/', '经理', '主语', [(119, 'p'), (121, 'at')], 'supermarket manager 超市经理', BOLD)
c(p, 123, 'prep', '/æz/', '（as a result 结果）', '介词', [(125, 'ad', 'As a result', 'ad')], RES)
c(p, 124, 'a', '/ə/', '（as a result 结果）', '冠词', [(125, 'ad', 'As a result', 'ad')], RES)
c(p, 125, 'n', '/rɪˈzʌlt/', '结果', '状语', [(128, 'p')], RES, 'As a result 放在句首，用逗号隔开，说前面那件事带来的结果')
c(p, 126, 'np', '/ˈpiːpl/', '人们', '主语', [(128, 'p')])
c(p, 127, 'adv', '/naʊ/', '现在', '时间状语', [(128, 'p')])
c(p, 128, 'vpres', '/hæv/', '有', '谓语', [(126, 's'), (131, 'o', 'more fresh food', 'o')])
c(p, 129, 'indef', '/mɔː/', '更多的', '定语', [(131, 'o')], 'more food 更多的食物', 'much / many 的比较级')
c(p, 130, 'adj', '/freʃ/', '新鲜的', '定语', [(131, 'o')], 'fresh food 新鲜食物')
c(p, 131, 'nu', '/fuːd/', '食物', '宾语', [(128, 'p'), (129, 'at'), (130, 'at'), (133, 'at', 'to eat', 'at')], 'fresh food 新鲜食物')
c(p, 132, 'part', '/tə/', '（不定式符号）', '不定式', [(133, 'at', 'to eat', 'at')])
c(p, 133, 'vinf', '/iːt/', '吃', '定语', [(132, 'inf'), (131, 'o')], 'food to eat 吃的东西', 'to eat 不定式放在 food 后面作定语：可以吃的（食物）')

# ── 第 4 段
p = 'p4'
CK = 'China and Kenya'
c(p, 0, 'sub', '/ɔːlˈðəʊ/', '虽然；尽管', '连词', [(4, 'p'), (12, 'p')], 'although … 虽然……', 'although 引导让步状语从句；中文说“虽然……但是……”，英语里有 although 就不再用 but')
c(p, 1, 'prop', '/ˈtʃaɪnə/', '中国', '主语', [(3, 's', CK, 's'), (4, 'p')])
c(p, 2, 'conj', '/ənd/', '和', '连词', [(1, 's'), (3, 's')])
c(p, 3, 'prop', '/ˈkenjə/', '肯尼亚（东非国家，首都内罗毕）', '主语', [(1, 's', CK, 's'), (4, 'p')])
c(p, 4, 'linkpres', '/ə/', '是', '系动词', [(3, 's', CK, 's'), (6, 'pv', 'far away', 'pv')], FAR)
c(p, 5, 'adv', '/fɑː/', '远', '表语', [(4, 'lv'), (9, 'po', 'from each other', 'pp')], FAR)
c(p, 6, 'adv', '/əˈweɪ/', '在远处', '表语', [(4, 'lv')], FAR, 'far away 两个词一起作表语：离得很远')
c(p, 7, 'prep', '/frəm/', '离', '介词', [(9, 'po', 'each other', 'po'), (6, 'pv')], FAR)
c(p, 8, 'recip', '/iːtʃ/', '互相', '介词宾语', [(9, 'po', 'each other', 'po'), (7, 'pr')], EACH)
c(p, 9, 'recip', '/ˈʌðə/', '彼此', '介词宾语', [(8, 'po', 'each other', 'po'), (7, 'pr')], EACH)
c(p, 10, 'the', '/ðə/', '（特指）', '冠词', [(11, 's')])
c(p, 11, 'n', '/ˈreɪlweɪ/', '铁路', '主语', [(12, 'p'), (10, 'art')], wb=BOLD)
c(p, 12, 'pres3', '/ʃəʊz/', '表明；说明', '谓语', [(11, 's'), (13, 'ocl', 'how different countries can work together', 'ocl')], 'show how … 表明怎样……', 'show 后面接 how 引导的宾语从句（从句用陈述语序：how + 主语 + 谓语）')
c(p, 13, 'howcl', '/haʊ/', '怎样；如何', '状语', [(12, 'p'), (17, 'p', 'can work', 'p')], 'show how … 表明怎样……', 'how 引导宾语从句，在从句里作方式状语')
c(p, 14, 'adj', '/ˈdɪfrənt/', '不同的', '定语', [(15, 's')], 'different countries 不同的国家')
c(p, 15, 'np', '/ˈkʌntriz/', '国家', '主语', [(14, 'at'), (17, 'p', 'can work', 'p')], wb='country 复数 y → ies')
c(p, 16, 'modal', '/kən/', '能；能够', '情态动词', [(17, 'p')])
c(p, 17, 'v', '/wɜːk/', '工作；合作', '谓语', [(15, 's'), (16, 'mv'), (18, 'ad'), (20, 'pua', 'to build', 'pua')], TOG)
c(p, 18, 'adv', '/təˈɡeðə/', '一起', '状语', [(17, 'p')], TOG)
c(p, 19, 'part', '/tə/', '（不定式符号）', '不定式', [(20, 'pua', 'to build', 'pua')])
c(p, 20, 'vinf', '/bɪld/', '建设；建造', '目的状语', [(19, 'inf'), (17, 'p'), (23, 'o', 'a better world', 'o')], BW, 'to build … 不定式作目的状语：一起合作，为的是建设……')
c(p, 21, 'a', '/ə/', '一个', '冠词', [(23, 'o')])
c(p, 22, 'adjcmp', '/ˈbetə/', '更好的', '定语', [(23, 'o')], BW, 'good 的比较级（不规则：good → better → best）')
c(p, 23, 'n', '/wɜːld/', '世界', '宾语', [(20, 'pua'), (22, 'at')], BW)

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
