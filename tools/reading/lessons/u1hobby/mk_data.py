"""u1hobby 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u1hobby/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：动词不定式。to 本身标“不定式”，to 后面的动词标整个不定式短语的成分：目的状语（to pass the time、to remember …）、宾语补足语（help us to calm down、allows people to find …）、
宾语（likes to be creative、prefer to collect …）、定语（a great way to help people、a good way to learn about …）、真正的主语（It gives me … to see …、it’s interesting to see …）、真正的宾语（finds it fun to make …）。
策略框：think、believe 引出的是看法（opinion），词卡写明。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(D, '..', '..', '..', '..'))          # 仓库根目录（paras_def.py 从这里找 wordcards.json）
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'nposs': ('noun', 'Noun (Possessive) · 名词所有格'),
      'nattr': ('noun', 'Noun · 名词（作定语）'), 'prop': ('noun', 'Proper Noun · 专有名词'), 'person': ('noun', 'Proper Noun · 专有名词（人名）'), 'lang': ('noun', 'Proper Noun · 专有名词（语言）'),
      'vpast': ('verb', 'Verb (Past Tense) · 动词过去式'), 'v': ('verb', 'Verb · 动词原形'), 'vinf': ('verb', 'Verb · 动词原形（不定式）'), 'ving': ('verb', 'Verb (-ing Form) · 动词 -ing 形式'),
      'ger': ('verb', 'Gerund · 动名词'), 'vpres3': ('verb', 'Verb (Present Tense, Third Person Singular) · 动词第三人称单数（一般现在时）'), 'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'),
      'linkpast': ('verb', 'Linking Verb (Past Tense) · 系动词过去式'), 'linkpres': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'link': ('verb', 'Linking Verb · 系动词原形'),
      'linkinf': ('verb', 'Linking Verb · 系动词原形（不定式）'), 'bethere': ('verb', 'Verb (Present Tense) · be 动词（there be 存在句）'),
      'auxdo': ('aux', 'Auxiliary Verb · 助动词'), 'auxneg': ('aux', 'Auxiliary Verb · 助动词（does not 的缩写）'), 'modal': ('aux', 'Modal Verb · 情态动词'),
      'adj': ('adj', 'Adjective · 形容词'), 'adv': ('adv', 'Adverb · 副词'), 'advneg': ('adv', 'Adverb · 副词（表否定）'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'rel': ('pron', 'Relative Pronoun · 关系代词'),
      'whp': ('pron', 'Wh-word · 疑问代词'), 'formal': ('pron', 'Pronoun · 代词（形式主语）'), 'formalo': ('pron', 'Pronoun · 代词（形式宾语）'), 'itp': ('pron', 'Pronoun · 代词'), 'there': ('adv', 'There be · 引导词'),
      'subjaux': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（I am 的缩写）'), 'subjbe': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（they are 的缩写）'), 'fsbe': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（it is 的缩写）'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'dem': ('det', 'Demonstrative Determiner · 指示限定词'), 'quant': ('det', 'Quantifier · 数量限定词'),
      'such': ('det', 'Predeterminer · 前置限定词'), 'num': ('num', 'Numeral · 数词'), 'ord': ('num', 'Ordinal Numeral · 序数词'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）'), 'sub': ('conj', 'Subordinating Conjunction · 从属连词'),
      'part': ('part', 'Infinitive Marker · 不定式符号'), 'prt': ('part', 'Particle · 小品词')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语', 'ta': 'time adverbial · 时间状语', 'pla': 'place adverbial · 地点状语',
     'pua': 'purpose adverbial · 目的状语', 'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词', 'aux': 'auxiliary verb · 助动词', 'mv': 'modal verb · 情态动词', 'pr': 'preposition · 介词',
     'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'iw': 'introductory word · 引导词',
     'fs': 'formal subject · 形式主语', 'rs': 'real subject · 真正的主语', 'fo': 'formal object · 形式宾语', 'ro': 'real object · 真正的宾语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语',
     'ocl': 'object clause · 宾语从句', 'rcl': 'relative clause · 定语从句', 'avcl': 'adverbial clause · 状语从句', 'prt': 'particle · 小品词', 'ie': 'independent element · 独立成分',
     'ref': 'referent · 指代对象', 'ant': 'antecedent · 先行词', 'ds': 'direct speech · 直接引语'}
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
def name(p, i0, i1, ipa, mean, head, se, lk):
    for i in range(i0, i1 + 1): c(p, i, 'person', ipa, mean, se, lk, grp=list(range(i0, i1 + 1)), head=head)
HELP = 'help sb (to) do sth 帮助某人做某事'
OPIN = '看法（opinion）的标志词：think、believe 后面说的是说话人的看法，不一定是事实'
# ── 第 1 段
p = 'p1'
WSO = 'When work or school is over'
c(p, 0, 'sub', '/wen/', '当……的时候', '连词', [(5, 'avcl', WSO, 'avcl'), (9, 'p')])
c(p, 1, 'nu', '/wɜːk/', '工作', '主语', [(2, 'cj'), (3, 's'), (4, 'lv')], 'work is over 下班了')
c(p, 2, 'conj', '/ɔː/', '或者', '连词', [(1, 's'), (3, 's')], wb='A or B 作主语时，谓语和离它近的 B 一致：school is')
c(p, 3, 'nu', '/skuːl/', '上学；学校的课', '主语', [(4, 'lv'), (5, 'pv')], 'school is over 放学了')
c(p, 4, 'linkpres', '/ɪz/', '是（系动词）', '系动词', [(3, 's', 'work or school', 's'), (5, 'pv')])
c(p, 5, 'adj', '/ˈəʊvə/', '结束的', '表语', [(4, 'lv'), (3, 's', 'work or school', 's')], 'be over 结束')
c(p, 6, 'whp', '/wɒt/', '什么', '宾语', [(9, 'p'), (7, 'aux')], '特殊疑问句：what 是 do 的宾语，放在句首')
c(p, 7, 'auxdo', '/duː/', '（助动词，帮助构成疑问句）', '助动词', [(9, 'p'), (8, 's')])
c(p, 8, 'subj', '/juː/', '你（作者在问读者）', '主语', [(7, 'aux'), (9, 'p')])
c(p, 9, 'v', '/duː/', '做', '谓语', [(8, 's'), (6, 'o'), (13, 'pua', 'to pass the time', 'pua')])
c(p, 10, 'part', '/tə/', '（不定式符号，表目的）', '不定式', [(13, 'pua', 'to pass the time', 'pua'), (9, 'p')])
c(p, 11, 'vinf', '/pɑːs/', '消磨；打发（时间）', '目的状语', [(10, 'inf'), (13, 'o', 'the time', 'o'), (9, 'p')], 'pass the time 打发时间；消遣')
c(p, 12, 'the', '/ðə/', '（特指）', '冠词', [(13, 'o')])
c(p, 13, 'nu', '/taɪm/', '时间', '宾语', [(11, 'pua'), (12, 'art')], 'pass the time 打发时间；消遣')
c(p, 14, 'auxdo', '/duː/', '（助动词，构成一般疑问句）', '助动词', [(16, 'p'), (15, 's')])
c(p, 15, 'subj', '/juː/', '你（作者在问读者）', '主语', [(14, 'aux'), (16, 'p')])
c(p, 16, 'v', '/spend/', '花（时间）', '谓语', [(15, 's'), (17, 'o'), (20, 'ad', 'on your hobbies', 'ad')], 'spend time on sth 在某事上花时间')
c(p, 17, 'nu', '/taɪm/', '时间', '宾语', [(16, 'p')], 'spend time on sth 在某事上花时间')
c(p, 18, 'prep', '/ɒn/', '在……上', '介词', [(20, 'po', 'your hobbies', 'po'), (16, 'p')], 'spend time on sth 在某事上花时间')
c(p, 19, 'poss', '/jɔː/', '你的', '限定词', [(20, 'po')])
c(p, 20, 'np', '/ˈhɒbiz/', '爱好', '介词宾语', [(18, 'pr'), (19, 'det')], wb='hobby → hobbies（辅音字母 + y：变 y 为 i 加 -es）')
RLM = 'Reading or listening to music'
c(p, 21, 'ger', '/ˈriːdɪŋ/', '读书；阅读', '主语', [(22, 'cj'), (23, 's'), (27, 'p', 'can help', 'p')], '动名词（动词 -ing 形式）可以作主语')
c(p, 22, 'conj', '/ɔː/', '或者', '连词', [(21, 's'), (23, 's')])
c(p, 23, 'ger', '/ˈlɪsənɪŋ/', '听', '主语', [(24, 'pr'), (25, 'po'), (27, 'p', 'can help', 'p')], 'listen to … 听……')
c(p, 24, 'prep', '/tə/', '（listen to 听）', '介词', [(25, 'po'), (23, 's')], 'listen to music 听音乐')
c(p, 25, 'nu', '/ˈmjuːzɪk/', '音乐', '介词宾语', [(24, 'pr')], 'listen to music 听音乐')
c(p, 26, 'modal', '/kən/', '能；可以', '情态动词', [(27, 'p'), (21, 's', RLM, 's')])
c(p, 27, 'v', '/help/', '帮助', '谓语', [(26, 'mv'), (28, 'o'), (31, 'oc', 'to calm down', 'oc')], HELP)
c(p, 28, 'obj', '/əs/', '我们（宾格）', '宾语', [(27, 'p'), (31, 'oc', 'to calm down', 'oc')], 'help us to calm down：us 是宾语，to calm down 说 us 会怎样')
c(p, 29, 'part', '/tə/', '（不定式符号）', '不定式', [(31, 'oc', 'to calm down', 'oc'), (28, 'o')], HELP)
c(p, 30, 'vinf', '/kɑːm/', '平静下来（calm down）', '宾语补足语', [(29, 'inf'), (31, 'prt'), (28, 'o')], 'calm down 平静下来；放松下来')
c(p, 31, 'prt', '/daʊn/', '（calm down 平静下来）', '小品词', [(30, 'oc')], 'calm down 平静下来；放松下来')
c(p, 32, 'prep', '/ˈɑːftə/', '在……之后', '介词', [(35, 'po', 'a busy day', 'po'), (30, 'oc')])
c(p, 33, 'a', '/ə/', '一（天）', '冠词', [(35, 'po')])
c(p, 34, 'adj', '/ˈbɪzi/', '忙碌的', '定语', [(35, 'po')], 'a busy day 忙碌的一天')
c(p, 35, 'n', '/deɪ/', '一天；白天', '介词宾语', [(32, 'pr'), (34, 'at')])
c(p, 36, 'adj', '/ˈfɪzɪkl/', '身体的；体力的', '定语', [(37, 's')], 'physical hobbies 活动身体的爱好')
c(p, 37, 'np', '/ˈhɒbiz/', '爱好', '主语', [(36, 'at'), (40, 'at', 'such as playing tennis or doing yoga', 'at'), (46, 'p', 'can help', 'p')])
SAS = 'such as playing tennis or doing yoga'
c(p, 38, 'prep', '/sʌtʃ/', '（such as 例如，像……这样的）', '介词', [(39, 'pr'), (40, 'at', SAS, 'at'), (37, 's')], 'such as … 例如（举出几样）')
c(p, 39, 'prep', '/əz/', '（such as 例如）', '介词', [(38, 'pr'), (40, 'po')], 'such as … 例如（举出几样）')
c(p, 40, 'ger', '/ˈpleɪɪŋ/', '打（球）', '介词宾语', [(39, 'pr'), (41, 'o'), (42, 'cj')], 'play tennis 打网球')
c(p, 41, 'nu', '/ˈtenɪs/', '网球', '宾语', [(40, 'po')], 'play tennis 打网球（球类前不加 the）')
c(p, 42, 'conj', '/ɔː/', '或者', '连词', [(40, 'po'), (43, 'po')])
c(p, 43, 'ger', '/ˈduːɪŋ/', '做', '介词宾语', [(42, 'cj'), (44, 'o')], 'do yoga 做瑜伽')
c(p, 44, 'nu', '/ˈjəʊɡə/', '瑜伽', '宾语', [(43, 'po')], 'do yoga 做瑜伽')
c(p, 45, 'modal', '/kən/', '能；可以', '情态动词', [(46, 'p'), (37, 's')])
c(p, 46, 'v', '/help/', '帮助', '谓语', [(45, 'mv'), (47, 'o'), (50, 'oc', 'to keep fit', 'oc')], HELP)
c(p, 47, 'obj', '/əs/', '我们（宾格）', '宾语', [(46, 'p'), (50, 'oc', 'to keep fit', 'oc')])
c(p, 48, 'part', '/tə/', '（不定式符号）', '不定式', [(50, 'oc', 'to keep fit', 'oc'), (47, 'o')], HELP)
c(p, 49, 'vinf', '/kiːp/', '保持', '宾语补足语', [(48, 'inf'), (50, 'pv'), (47, 'o')], 'keep fit 保持健康；健身')
c(p, 50, 'adj', '/fɪt/', '健康的；强健的', '表语', [(49, 'oc')], 'keep fit 保持健康；健身')
c(p, 51, 'conj', '/ənd/', '而且；还有', '连词', [(53, 's')])
c(p, 52, 'quant', '/sʌm/', '一些', '限定词', [(53, 's')])
c(p, 53, 'np', '/ˈhɒbiz/', '爱好', '主语', [(52, 'det'), (54, 'lv'), (55, 'pv')])
c(p, 54, 'linkpres', '/ɑː/', '是', '系动词', [(53, 's'), (55, 'pv')])
c(p, 55, 'adj', '/kriˈeɪtɪv/', '有创造性的；能创作的', '表语', [(54, 'lv')], wb='create（创造）→ creative（有创造性的）')
FE = 'for example 例如（后面举一个例子）'
c(p, 56, 'prep', '/fər/', '（for example 例如）', '介词', [(57, 'ie', 'For example', 'ie')], FE)
c(p, 57, 'n', '/ɪɡˈzɑːmpl/', '例子（for example 例如）', '介词宾语', [(56, 'pr')], FE)
c(p, 58, 'np', '/ˈpiːpl/', '人们', '主语', [(60, 'p')])
c(p, 59, 'adv', '/ˈsʌmtaɪmz/', '有时', '状语', [(60, 'p')])
c(p, 60, 'vpres', '/peɪnt/', '画（画）', '谓语', [(58, 's'), (61, 'o'), (63, 'pua', 'to remember', 'pua')], 'paint pictures 画画')
c(p, 61, 'np', '/ˈpɪktʃəz/', '画', '宾语', [(60, 'p')], 'paint pictures 画画')
c(p, 62, 'part', '/tə/', '（不定式符号，表目的）', '不定式', [(63, 'pua', 'to remember', 'pua'), (70, 'pua'), (60, 'p')], '后面的 or reduce stress 和 to remember 并列，共用这个 to')
c(p, 63, 'vinf', '/rɪˈmembə/', '记住', '目的状语', [(62, 'inf'), (66, 'o', 'a beautiful landscape', 'o'), (60, 'p')])
c(p, 64, 'a', '/ə/', '一（片、个）', '冠词', [(66, 'o')])
c(p, 65, 'adj', '/ˈbjuːtɪfl/', '美丽的', '定语', [(66, 'o'), (68, 'o')])
c(p, 66, 'n', '/ˈlændskeɪp/', '风景；景色', '宾语', [(63, 'pua'), (65, 'at'), (67, 'cj')], wb='land（陆地）+ -scape（景）→ landscape')
c(p, 67, 'conj', '/ɔː/', '或者', '连词', [(66, 'o'), (68, 'o')])
c(p, 68, 'n', '/ˈɒbdʒɪkt/', '物品；东西', '宾语', [(63, 'pua'), (67, 'cj')])
c(p, 69, 'conj', '/ɔː/', '或者（连接两个目的）', '连词', [(63, 'pua'), (70, 'pua')])
c(p, 70, 'vinf', '/rɪˈdjuːs/', '减轻；减少', '目的状语', [(69, 'cj'), (71, 'o'), (62, 'inf')], 'reduce stress 减轻压力（reduce 前面省略了 to）')
c(p, 71, 'nu', '/stres/', '压力', '宾语', [(70, 'pua')], 'reduce stress 减轻压力')
# ── 第 2 段
p = 'p2'
name(p, 0, 1, '/ˈluːkə ˈbruːnəʊ/', 'Luca Bruno（人名，意大利少年）', 'Luca Bruno', '主语', [(2, 'p')])
c(p, 2, 'vpres3', '/laɪks/', '喜欢', '谓语', [(0, 's', 'Luca Bruno', 's'), (5, 'o', 'to be creative', 'o')], 'like to do sth 喜欢做某事')
c(p, 3, 'part', '/tə/', '（不定式符号）', '不定式', [(5, 'o', 'to be creative', 'o'), (2, 'p')], 'like to do sth 喜欢做某事')
c(p, 4, 'linkinf', '/bi/', '是；成为', '宾语', [(3, 'inf'), (5, 'pv'), (2, 'p')], 'to be creative 整体作 likes 的宾语')
c(p, 5, 'adj', '/kriˈeɪtɪv/', '有创造性的；能创作的', '表语', [(4, 'o')], wb='create（创造）→ creative（有创造性的）')
c(p, 6, 'prep', '/ɪn/', '在……里', '介词', [(9, 'ta', 'in his free time', 'ta'), (2, 'p')], "in one’s free time 在某人的空闲时间")
c(p, 7, 'poss', '/hɪz/', '他的', '限定词', [(9, 'po')])
c(p, 8, 'adj', '/friː/', '空闲的', '定语', [(9, 'po')], 'free time 空闲时间')
c(p, 9, 'nu', '/taɪm/', '时间', '介词宾语', [(6, 'pr'), (8, 'at')], 'free time 空闲时间')
c(p, 10, 'but', '/bʌt/', '但是', '连词', [(13, 'p')])
c(p, 11, 'subj', '/hiː/', '他（Luca）', '主语', [(12, 'aux'), (13, 'p')])
c(p, 12, 'auxneg', '/ˈdʌznt/', '不（does not 的缩写）', '助动词', [(13, 'p'), (16, 'p')])
c(p, 13, 'v', '/meɪk/', '创作；做', '谓语', [(12, 'aux'), (14, 'o')], 'make art 搞艺术创作')
c(p, 14, 'nu', '/ɑːt/', '艺术（作品）', '宾语', [(13, 'p')], 'make art 搞艺术创作')
c(p, 15, 'conj', '/ɔː/', '或（用在否定句里：也不）', '连词', [(13, 'p'), (16, 'p')])
c(p, 16, 'v', '/raɪt/', '写', '谓语', [(12, 'aux'), (17, 'o')], 'write stories 写故事')
c(p, 17, 'np', '/ˈstɔːriz/', '故事', '宾语', [(16, 'p')], wb='story → stories')
c(p, 18, 'adv', '/ɪnˈsted/', '而是；反而（不做前面那些，改做后面这件）', '状语', [(22, 'p')])
c(p, 19, 'dem', '/ðɪs/', '这个', '限定词', [(21, 's')])
c(p, 20, 'adj', '/ɪˈtæliən/', '意大利的', '定语', [(21, 's')], wb='Italy（意大利）→ Italian（意大利的；意大利语）')
c(p, 21, 'n', '/ˈtiːneɪdʒə/', '青少年（指 Luca）', '主语', [(19, 'det'), (20, 'at'), (22, 'p')], wb='teen + -ager → teenager（十几岁的少年）')
FIND = 'find it + 形容词 + to do sth 觉得做某事……（it 是形式宾语，指后面的 to do）'
MPA = 'to make mobile phone apps'
c(p, 22, 'vpres3', '/faɪndz/', '觉得；发现', '谓语', [(21, 's'), (23, 'fo'), (24, 'oc'), (29, 'ro', MPA, 'ro')], FIND)
c(p, 23, 'formalo', '/ɪt/', '（形式宾语，本身不译；指后面的 to make …）', '形式宾语', [(22, 'p'), (29, 'ro', MPA, 'ro')], FIND)
c(p, 24, 'adj', '/fʌn/', '有趣的', '宾语补足语', [(23, 'fo'), (22, 'p')], FIND)
c(p, 25, 'part', '/tə/', '（不定式符号）', '不定式', [(29, 'ro', MPA, 'ro'), (23, 'fo')], FIND)
c(p, 26, 'vinf', '/meɪk/', '制作', '真正的宾语', [(25, 'inf'), (29, 'o', 'mobile phone apps', 'o'), (23, 'fo')], FIND)
c(p, 27, 'adj', '/ˈməʊbaɪl/', '移动的', '定语', [(29, 'o')], 'mobile phone 手机')
c(p, 28, 'nattr', '/fəʊn/', '电话（mobile phone 手机）', '定语', [(29, 'o')], 'mobile phone 手机')
c(p, 29, 'np', '/æps/', '应用程序；app', '宾语', [(26, 'ro'), (28, 'at')], wb='app 是 application（应用程序）的简写')
c(p, 30, 'subj', '/hiː/', '他（Luca）', '主语', [(31, 'p')])
c(p, 31, 'vpres3', '/θɪŋks/', '认为', '谓语', [(30, 's'), (33, 'ocl', 'apps can be a great way', 'ocl')], 'He thinks that … 他认为……：' + OPIN)
c(p, 32, 'sub', '/ðət/', '（引出宾语从句：他认为的内容）', '连词', [(31, 'p'), (33, 's')])
c(p, 33, 'np', '/æps/', '应用程序；app', '主语', [(34, 'mv'), (35, 'lv'), (38, 'pv', 'a great way', 'pv')])
c(p, 34, 'modal', '/kən/', '能；可以', '情态动词', [(35, 'lv'), (33, 's')])
c(p, 35, 'link', '/bi/', '是', '系动词', [(33, 's'), (38, 'pv', 'a great way', 'pv')])
c(p, 36, 'a', '/ə/', '一（个）', '冠词', [(38, 'pv')])
c(p, 37, 'adj', '/ɡreɪt/', '很好的', '定语', [(38, 'pv')])
c(p, 38, 'n', '/weɪ/', '方法；途径', '表语', [(37, 'at'), (41, 'at', 'to help people', 'at')], 'a way to do sth 做某事的方法（不定式作定语，放在 way 后面）')
c(p, 39, 'part', '/tə/', '（不定式符号）', '不定式', [(41, 'at', 'to help people', 'at'), (38, 'pv')], 'a way to do sth 做某事的方法')
c(p, 40, 'vinf', '/help/', '帮助', '定语', [(39, 'inf'), (41, 'o'), (38, 'pv')], 'a way to do sth 做某事的方法')
c(p, 41, 'np', '/ˈpiːpl/', '人们', '宾语', [(40, 'at')])
c(p, 42, 'subj', '/hiː/', '他（Luca）', '主语', [(43, 'p')])
c(p, 43, 'vpast', '/ˈstɑːtɪd/', '开始', '谓语', [(42, 's'), (44, 'o'), (48, 'avcl', 'when he was ten', 'avcl')], 'start doing sth 开始做某事')
c(p, 44, 'ger', '/ˈprəʊɡræmɪŋ/', '编程', '宾语', [(43, 'p')], 'start doing sth 开始做某事', 'program（编程）→ programming（编程）→ programmer（程序员）')
c(p, 45, 'sub', '/wen/', '当……的时候', '连词', [(48, 'avcl', 'when he was ten', 'avcl'), (43, 'p')])
c(p, 46, 'subj', '/hiː/', '他（Luca）', '主语', [(47, 'lv')])
c(p, 47, 'linkpast', '/wɒz/', '是（系动词）', '系动词', [(46, 's'), (48, 'pv')])
c(p, 48, 'num', '/ten/', '十（岁）', '表语', [(47, 'lv')], 'when he was ten 他十岁的时候')
AFT = 'after he read about famous businessmen'
c(p, 49, 'sub', '/ˈɑːftə/', '在……之后', '连词', [(51, 'avcl', AFT, 'avcl'), (43, 'p')], 'after 引出先发生的事：先读到那些人，后开始编程')
c(p, 50, 'subj', '/hiː/', '他（Luca）', '主语', [(51, 'p')])
c(p, 51, 'vpast', '/red/', '读到', '谓语', [(50, 's'), (52, 'pr'), (54, 'po', 'famous businessmen', 'po')], 'read about … 读到有关……的内容', 'read 的过去式拼写不变，读音变成 /red/')
c(p, 52, 'prep', '/əˈbaʊt/', '关于', '介词', [(54, 'po', 'famous businessmen', 'po'), (51, 'p')], 'read about … 读到有关……的内容')
c(p, 53, 'adj', '/ˈfeɪməs/', '著名的', '定语', [(54, 'po')])
c(p, 54, 'np', '/ˈbɪznəsmen/', '商人；企业家', '介词宾语', [(53, 'at'), (55, 'rcl', 'who started out as programmers', 'rcl')], wb='business（生意）+ man → businessman，复数 businessmen')
SOA = 'start out as … 起初是……；以……起步'
c(p, 55, 'rel', '/huː/', '（引出定语从句，指 businessmen）', '主语', [(54, 'ant'), (56, 'p')], 'who 引导的定语从句说明是哪些商人：起初是程序员的那些')
c(p, 56, 'vpast', '/ˈstɑːtɪd/', '起初是（start out as）', '谓语', [(55, 's'), (57, 'prt'), (59, 'po')], SOA)
c(p, 57, 'prt', '/aʊt/', '（start out as 起初是）', '小品词', [(56, 'p')], SOA)
c(p, 58, 'prep', '/əz/', '作为', '介词', [(59, 'po'), (56, 'p')], SOA)
c(p, 59, 'np', '/ˈprəʊɡræməz/', '程序员', '介词宾语', [(58, 'pr')], wb='program（编程）+ -er → programmer（程序员）')
c(p, 60, 'poss', '/hɪz/', '他的（Luca 的）', '限定词', [(62, 's')])
c(p, 61, 'adj', '/ˈleɪtɪst/', '最新的', '定语', [(62, 's')], wb='late → later → latest（最新的）')
c(p, 62, 'n', '/æp/', '应用程序；app', '主语', [(61, 'at'), (63, 'p')])
ALW = 'allow sb to do sth 让某人能够做某事'
c(p, 63, 'vpres3', '/əˈlaʊz/', '允许；使……能够', '谓语', [(62, 's'), (64, 'o'), (69, 'oc', 'to find', 'oc')], ALW)
c(p, 64, 'np', '/ˈpiːpl/', '人们', '宾语', [(63, 'p'), (67, 'at', 'around the world', 'at'), (69, 'oc', 'to find', 'oc')], ALW)
c(p, 65, 'prep', '/əˈraʊnd/', '在……各处', '介词', [(67, 'po', 'the world', 'po'), (64, 'o')], 'around the world 世界各地')
c(p, 66, 'the', '/ðə/', '（特指）', '冠词', [(67, 'po')])
c(p, 67, 'n', '/wɜːld/', '世界', '介词宾语', [(65, 'pr')], 'around the world 世界各地')
c(p, 68, 'part', '/tə/', '（不定式符号）', '不定式', [(69, 'oc', 'to find', 'oc'), (64, 'o')], ALW)
c(p, 69, 'vinf', '/faɪnd/', '找到', '宾语补足语', [(68, 'inf'), (71, 'o', 'study partners', 'o'), (64, 'o')], ALW)
c(p, 70, 'nattr', '/ˈstʌdi/', '学习（作定语）', '定语', [(71, 'o')], 'study partner 学伴；一起学习的伙伴')
c(p, 71, 'np', '/ˈpɑːtnəz/', '伙伴', '宾语', [(69, 'oc'), (70, 'at'), (74, 'at', 'for learning Italian', 'at')], 'study partner 学伴；一起学习的伙伴')
c(p, 72, 'prep', '/fə/', '为了（说明是一起学什么的伙伴）', '介词', [(73, 'po'), (71, 'o')])
c(p, 73, 'ger', '/ˈlɜːnɪŋ/', '学习', '介词宾语', [(72, 'pr'), (74, 'o')])
c(p, 74, 'lang', '/ɪˈtæliən/', '意大利语', '宾语', [(73, 'po')], wb='Italy（意大利）→ Italian（意大利语；意大利的）')
c(p, 75, 'subj', '/ðeɪ/', '他们（用这个 app 的人）', '主语', [(76, 'mv'), (77, 'p')])
c(p, 76, 'modal', '/kən/', '能；可以', '情态动词', [(77, 'p'), (80, 'p')])
c(p, 77, 'v', '/lɜːn/', '学', '谓语', [(75, 's'), (78, 'o'), (79, 'cj')])
c(p, 78, 'lang', '/ɪˈtæliən/', '意大利语', '宾语', [(77, 'p')])
c(p, 79, 'conj', '/ənd/', '并且', '连词', [(77, 'p'), (80, 'p')])
c(p, 80, 'v', '/meɪk/', '交（朋友）', '谓语', [(76, 'mv'), (81, 'o')], 'make friends 交朋友')
c(p, 81, 'np', '/frendz/', '朋友', '宾语', [(80, 'p')], 'make friends 交朋友')
AST = 'at the same time 同时'
c(p, 82, 'prep', '/ət/', '在', '介词', [(85, 'ad', 'at the same time', 'ad'), (77, 'p')], AST)
c(p, 83, 'the', '/ðə/', '（特指）', '冠词', [(85, 'po')])
c(p, 84, 'adj', '/seɪm/', '同一的；相同的', '定语', [(85, 'po')], AST)
c(p, 85, 'nu', '/taɪm/', '时间', '介词宾语', [(82, 'pr'), (84, 'at')], AST)
ITG = 'It gives me … to do sth：做这件事给我……（It 是形式主语，指后面的 to see …）'
SEE = 'to see people using the app'
c(p, 86, 'formal', '/ɪt/', '（形式主语，本身不译；指后面的 to see …）', '形式主语', [(87, 'p'), (95, 'rs', SEE, 'rs')], ITG)
c(p, 87, 'vpres3', '/ɡɪvz/', '给', '谓语', [(86, 'fs'), (88, 'io'), (91, 'do', 'such a sense of achievement', 'do')], 'give sb sth 给某人某物')
c(p, 88, 'obj', '/miː/', '我（Luca 说自己）', '间接宾语', [(87, 'p')], 'give sb sth 给某人某物')
c(p, 89, 'such', '/sʌtʃ/', '这样（强烈）的', '限定词', [(91, 'do')], 'such a + 名词：这样一种……（强调程度）')
c(p, 90, 'a', '/ə/', '一（种）', '冠词', [(91, 'do')])
c(p, 91, 'n', '/sens/', '感觉', '直接宾语', [(87, 'p'), (93, 'at', 'of achievement', 'at')], 'a sense of achievement 成就感')
c(p, 92, 'prep', '/əv/', '……的', '介词', [(93, 'po'), (91, 'do')], 'a sense of achievement 成就感')
c(p, 93, 'nu', '/əˈtʃiːvmənt/', '成就；成就感', '介词宾语', [(92, 'pr')], 'a sense of achievement 成就感', 'achieve（实现）+ -ment → achievement（成就）')
c(p, 94, 'part', '/tə/', '（不定式符号）', '不定式', [(95, 'rs', SEE, 'rs'), (86, 'fs')], ITG)
c(p, 95, 'vinf', '/siː/', '看到', '真正的主语', [(94, 'inf'), (96, 'o'), (97, 'oc', 'using the app', 'oc'), (86, 'fs')], 'see sb doing sth 看到某人正在做某事')
c(p, 96, 'np', '/ˈpiːpl/', '人们', '宾语', [(95, 'rs'), (97, 'oc', 'using the app', 'oc')], 'see sb doing sth 看到某人正在做某事')
c(p, 97, 'ving', '/ˈjuːzɪŋ/', '正在使用', '宾语补足语', [(96, 'o'), (99, 'o', 'the app', 'o')], 'see sb doing sth 看到某人正在做某事')
c(p, 98, 'the', '/ðə/', '（特指：他做的那个）', '冠词', [(99, 'o')])
c(p, 99, 'n', '/æp/', '应用程序；app', '宾语', [(97, 'oc')])
c(p, 100, 'vpres3', '/sez/', '说', '谓语', [(101, 's')], '“…,” says Luca. 引语放在前面时，常把 says 放在人名前面')
name(p, 101, 101, '/ˈluːkə/', 'Luca（Luca Bruno）', 'Luca', '主语', [(100, 'p')])
c(p, 102, 'subj', '/aɪ/', '我（Luca 说自己）', '主语', [(103, 'p')])
c(p, 103, 'vpres', '/bɪˈliːv/', '相信；认为', '谓语', [(102, 's'), (105, 'ocl', 'I’m helping people', 'ocl')], 'I believe … 我相信……：' + OPIN)
c(p, 104, 'subjaux', '/aɪm/', '我正在（I am 的缩写）', '主语＋助动词', [(105, 'p')], 'am helping：现在进行时，正在帮助')
c(p, 105, 'ving', '/ˈhelpɪŋ/', '帮助', '谓语', [(104, 'aux'), (106, 'o'), (111, 'oc', 'to learn Italian', 'oc')], HELP)
c(p, 106, 'np', '/ˈpiːpl/', '人们', '宾语', [(105, 'p'), (109, 'at', 'around the world', 'at'), (111, 'oc', 'to learn Italian', 'oc')], HELP)
c(p, 107, 'prep', '/əˈraʊnd/', '在……各处', '介词', [(109, 'po', 'the world', 'po'), (106, 'o')], 'around the world 世界各地')
c(p, 108, 'the', '/ðə/', '（特指）', '冠词', [(109, 'po')])
c(p, 109, 'n', '/wɜːld/', '世界', '介词宾语', [(107, 'pr')], 'around the world 世界各地')
c(p, 110, 'part', '/tə/', '（不定式符号）', '不定式', [(111, 'oc', 'to learn Italian', 'oc'), (106, 'o')], HELP)
c(p, 111, 'vinf', '/lɜːn/', '学', '宾语补足语', [(110, 'inf'), (112, 'o'), (106, 'o')], HELP)
c(p, 112, 'lang', '/ɪˈtæliən/', '意大利语', '宾语', [(111, 'oc')])
# ── 第 3 段
p = 'p3'
PRF = 'prefer (not) to do sth 更愿意（不）做某事'
c(p, 0, 'quant', '/sʌm/', '有些', '限定词', [(1, 's')])
c(p, 1, 'np', '/ˈpiːpl/', '人', '主语', [(0, 'det'), (2, 'p')])
c(p, 2, 'vpres', '/prɪˈfɜː/', '更喜欢；宁愿', '谓语', [(1, 's'), (5, 'o', 'not to make things', 'o')], PRF)
c(p, 3, 'advneg', '/nɒt/', '不', '状语', [(5, 'o')], '不定式的否定：not 放在 to 前面（not to do）')
c(p, 4, 'part', '/tə/', '（不定式符号）', '不定式', [(5, 'o', 'not to make things', 'o'), (2, 'p')], PRF)
c(p, 5, 'vinf', '/meɪk/', '做；制作', '宾语', [(4, 'inf'), (3, 'ad'), (6, 'o'), (2, 'p')], PRF)
c(p, 6, 'np', '/θɪŋz/', '东西', '宾语', [(5, 'o')])
c(p, 7, 'subj', '/ðeɪ/', '他们（这些人）', '主语', [(8, 'p'), (1, 'ref')])
c(p, 8, 'vpres', '/prɪˈfɜː/', '更喜欢；宁愿', '谓语', [(7, 's'), (10, 'o', 'to collect them', 'o')], PRF)
c(p, 9, 'part', '/tə/', '（不定式符号）', '不定式', [(10, 'o', 'to collect them', 'o'), (8, 'p')], PRF)
c(p, 10, 'vinf', '/kəˈlekt/', '收集', '宾语', [(9, 'inf'), (11, 'o'), (8, 'p')], wb='collect → collection（收藏）→ collector（收藏者）')
c(p, 11, 'obj', '/ðəm/', '它们（指东西）', '宾语', [(10, 'o'), (6, 'ref')])
c(p, 12, 'prep', '/ɪn/', '在', '介词', [(13, 'pla', 'In India', 'pla'), (17, 'p')])
c(p, 13, 'prop', '/ˈɪndiə/', '印度', '介词宾语', [(12, 'pr')])
name(p, 14, 15, '/ˈmaɪə ˈbɑːdəl/', 'Maya Badal（人名，印度少女）', 'Maya Badal', '主语', [(17, 'p')])
c(p, 16, 'auxneg', '/ˈdʌznt/', '不（does not 的缩写）', '助动词', [(17, 'p')])
c(p, 17, 'v', '/kəˈlekt/', '收集', '谓语', [(14, 's', 'Maya Badal', 's'), (16, 'aux'), (18, 'o'), (20, 'o')])
c(p, 18, 'np', '/kɔɪnz/', '硬币', '宾语', [(17, 'p'), (19, 'cj')])
c(p, 19, 'conj', '/ɔː/', '或（用在否定句里：也不）', '连词', [(18, 'o'), (20, 'o')])
c(p, 20, 'np', '/stæmps/', '邮票', '宾语', [(17, 'p')])
c(p, 21, 'adv', '/ɪnˈsted/', '而是（不收硬币、邮票，改收这个）', '状语', [(25, 'p')])
c(p, 22, 'dem', '/ðɪs/', '这个', '限定词', [(24, 's')])
c(p, 23, 'adj', '/ˈtiːneɪdʒ/', '十几岁的；青少年的', '定语', [(24, 's')], wb='teenage（形容词）→ teenager（名词，青少年）')
c(p, 24, 'n', '/ɡɜːl/', '女孩（指 Maya）', '主语', [(22, 'det'), (23, 'at'), (25, 'p')])
c(p, 25, 'vpres3', '/kəˈlekts/', '收集', '谓语', [(24, 's'), (26, 'o')], 'collect postcards 收集明信片')
c(p, 26, 'np', '/ˈpəʊstkɑːdz/', '明信片', '宾语', [(25, 'p')], wb='post（邮寄）+ card（卡片）→ postcard')
c(p, 27, 'subj', '/aɪ/', '我（Maya 说自己）', '主语', [(28, 'p')])
c(p, 28, 'vpres', '/nəʊ/', '知道', '谓语', [(27, 's'), (30, 'ocl', 'some people think', 'ocl')])
c(p, 29, 'quant', '/sʌm/', '有些', '限定词', [(30, 's')])
c(p, 30, 'np', '/ˈpiːpl/', '人', '主语', [(29, 'det'), (31, 'p')])
c(p, 31, 'vpres', '/θɪŋk/', '认为', '谓语', [(30, 's'), (35, 'ocl', 'postcards are rather old-fashioned', 'ocl')], 'some people think … 有些人认为……：这是别人的看法（opinion）')
c(p, 32, 'np', '/ˈpəʊstkɑːdz/', '明信片', '主语', [(33, 'lv'), (35, 'pv')])
c(p, 33, 'linkpres', '/ɑː/', '是', '系动词', [(32, 's'), (35, 'pv')])
c(p, 34, 'adv', '/ˈrɑːðə/', '相当；颇', '状语', [(35, 'pv')])
c(p, 35, 'adj', '/ˌəʊld ˈfæʃnd/', '过时的；老式的', '表语', [(33, 'lv'), (34, 'ad')], wb='old（旧的）+ fashioned（……式样的）→ old-fashioned')
c(p, 36, 'but', '/bət/', '但是（别人这么看，我却那么看）', '连词', [(28, 'p'), (38, 'p')])
c(p, 37, 'subj', '/aɪ/', '我（Maya）', '主语', [(38, 'p')])
c(p, 38, 'vpres', '/θɪŋk/', '认为', '谓语', [(37, 's'), (42, 'ocl', 'they’re a good way', 'ocl')], 'I think … 我认为……：' + OPIN)
c(p, 39, 'subjbe', '/ðeə/', '它们是（they are 的缩写，指明信片）', '主语＋系动词', [(42, 'pv'), (32, 'ref')])
c(p, 40, 'a', '/ə/', '一（个）', '冠词', [(42, 'pv')])
c(p, 41, 'adj', '/ɡʊd/', '好的', '定语', [(42, 'pv')])
LAP = 'to learn about different places'
c(p, 42, 'n', '/weɪ/', '方法；途径', '表语', [(41, 'at'), (47, 'at', LAP, 'at')], 'a good way to do sth 做某事的好办法（不定式作定语，放在 way 后面）')
c(p, 43, 'part', '/tə/', '（不定式符号）', '不定式', [(47, 'at', LAP, 'at'), (42, 'pv')], 'a good way to do sth 做某事的好办法')
c(p, 44, 'vinf', '/lɜːn/', '了解；学习', '定语', [(43, 'inf'), (45, 'pr'), (42, 'pv')], 'learn about … 了解……')
c(p, 45, 'prep', '/əˈbaʊt/', '关于', '介词', [(47, 'po', 'different places', 'po'), (44, 'at')], 'learn about … 了解……')
c(p, 46, 'adj', '/ˈdɪfrənt/', '不同的', '定语', [(47, 'po')])
c(p, 47, 'np', '/ˈpleɪsɪz/', '地方', '介词宾语', [(45, 'pr'), (46, 'at')])
name(p, 48, 48, '/ˈmaɪə/', 'Maya（Maya Badal）', 'Maya', '主语', [(49, 'p')])
c(p, 49, 'vpres3', '/sez/', '说', '谓语', [(48, 's')])
c(p, 50, 'subj', '/aɪ/', '我（Maya）', '主语', [(51, 'p')])
c(p, 51, 'vpres', '/θɪŋk/', '认为', '谓语', [(50, 's'), (53, 'ocl', 'it’s interesting', 'ocl')], 'I think … 我认为……：' + OPIN)
ITS = 'it’s + 形容词 + to do sth：做某事是……的（it 是形式主语，指后面的 to see …）'
SEE3 = 'to see the beautiful buildings'
c(p, 52, 'fsbe', '/ɪts/', '（它）是（it is 的缩写；it 是形式主语）', '形式主语＋系动词', [(53, 'pv'), (55, 'rs', SEE3, 'rs')], ITS)
c(p, 53, 'adj', '/ˈɪntrəstɪŋ/', '有趣的', '表语', [(52, 'fs')], ITS)
c(p, 54, 'part', '/tə/', '（不定式符号）', '不定式', [(55, 'rs', SEE3, 'rs'), (52, 'fs')], ITS)
c(p, 55, 'vinf', '/siː/', '看', '真正的主语', [(54, 'inf'), (58, 'o', 'the beautiful buildings', 'o'), (60, 'o'), (52, 'fs')], ITS)
c(p, 56, 'the', '/ðə/', '（特指）', '冠词', [(58, 'o')])
c(p, 57, 'adj', '/ˈbjuːtɪfl/', '美丽的', '定语', [(58, 'o'), (60, 'o')])
c(p, 58, 'np', '/ˈbɪldɪŋz/', '建筑', '宾语', [(55, 'rs'), (57, 'at'), (59, 'cj')], wb='build（建造）→ building（建筑）')
c(p, 59, 'conj', '/ənd/', '和', '连词', [(58, 'o'), (60, 'o')])
c(p, 60, 'np', '/ˈlændskeɪps/', '风景；景色', '宾语', [(59, 'cj'), (63, 'at', 'in foreign countries', 'at')])
c(p, 61, 'prep', '/ɪn/', '在', '介词', [(63, 'po', 'foreign countries', 'po'), (60, 'o')])
c(p, 62, 'adj', '/ˈfɒrən/', '外国的', '定语', [(63, 'po')], 'foreign countries 外国')
c(p, 63, 'np', '/ˈkʌntriz/', '国家', '介词宾语', [(61, 'pr'), (62, 'at')], wb='country → countries')
c(p, 64, 'nposs', '/ˈmaɪəz/', 'Maya 的', '定语', [(66, 's')], "名词所有格：Maya + ’s")
c(p, 65, 'ord', '/fɜːst/', '第一（张）', '定语', [(66, 's')])
c(p, 66, 'n', '/ˈpəʊstkɑːd/', '明信片', '主语', [(64, 'at'), (65, 'at'), (67, 'p')])
c(p, 67, 'vpres3', '/ʃəʊz/', '（上面）画着；展示', '谓语', [(66, 's'), (70, 'o', 'the Mogao Caves', 'o')])
c(p, 68, 'the', '/ðə/', '（特指）', '冠词', [(70, 'o')])
for i in (69, 70): c(p, i, 'prop', 'Mògāo（拼音）/keɪvz/', '莫高窟（在甘肃敦煌鸣沙山的崖壁上）', '宾语', [(67, 'p'), (72, 'at', 'in Dunhuang', 'at')], grp=[69, 70], head='Mogao Caves')
c(p, 71, 'prep', '/ɪn/', '在', '介词', [(72, 'po'), (70, 'o')])
c(p, 72, 'prop', 'Dūnhuáng（拼音）', '敦煌（甘肃省的城市）', '介词宾语', [(71, 'pr')])
c(p, 73, 'poss', '/hɜː/', '她的（Maya 的）', '限定词', [(74, 's')])
c(p, 74, 'n', '/dæd/', '爸爸', '主语', [(73, 'det'), (75, 'p')])
c(p, 75, 'vpast', '/sent/', '寄', '谓语', [(74, 's'), (76, 'o'), (78, 'po', 'to her', 'po')], 'send sth to sb 把某物寄给某人', 'send → sent → sent')
c(p, 76, 'itp', '/ɪt/', '它（指那张明信片）', '宾语', [(75, 'p'), (66, 'ref')])
c(p, 77, 'prep', '/tə/', '给', '介词', [(78, 'po'), (75, 'p')], 'send sth to sb 把某物寄给某人')
c(p, 78, 'obj', '/hɜː/', '她（Maya）', '介词宾语', [(77, 'pr')])
c(p, 79, 'sub', '/wen/', '当……的时候', '连词', [(82, 'avcl', 'when she was five', 'avcl'), (75, 'p')])
c(p, 80, 'subj', '/ʃiː/', '她（Maya）', '主语', [(81, 'lv')])
c(p, 81, 'linkpast', '/wɒz/', '是（系动词）', '系动词', [(80, 's'), (82, 'pv')])
c(p, 82, 'num', '/faɪv/', '五（岁）', '表语', [(81, 'lv')], 'when she was five 她五岁的时候')
c(p, 83, 'conj', '/ənd/', '并且', '连词', [(75, 'p'), (85, 'p')])
c(p, 84, 'subj', '/ʃiː/', '她（Maya）', '主语', [(85, 'p')])
SOT = 'so … that … 如此……以至于……（so 后面是原因，that 后面是结果）'
c(p, 85, 'vpast', '/laɪkt/', '喜欢', '谓语', [(84, 's'), (86, 'o'), (88, 'ad', 'so much', 'ad')])
c(p, 86, 'itp', '/ɪt/', '它（那张明信片）', '宾语', [(85, 'p')])
c(p, 87, 'adv', '/səʊ/', '如此；那么', '状语', [(88, 'ad'), (89, 'cj')], SOT)
c(p, 88, 'adv', '/mʌtʃ/', '非常', '状语', [(87, 'ad'), (85, 'p')], SOT)
c(p, 89, 'sub', '/ðət/', '（so … that 引出结果）', '连词', [(87, 'ad'), (91, 'p')], SOT)
c(p, 90, 'subj', '/ʃiː/', '她（Maya）', '主语', [(91, 'p')])
PUT = 'put sth up 把某物挂起来、贴起来（宾语是代词 it 时放在 put 和 up 中间）'
c(p, 91, 'vpast', '/pʊt/', '张贴；挂（put up）', '谓语', [(90, 's'), (92, 'o'), (93, 'prt'), (97, 'pla', 'on her bedroom wall', 'pla')], PUT, 'put → put → put')
c(p, 92, 'itp', '/ɪt/', '它（那张明信片）', '宾语', [(91, 'p')], PUT)
c(p, 93, 'prt', '/ʌp/', '（put up 张贴）', '小品词', [(91, 'p')], PUT)
c(p, 94, 'prep', '/ɒn/', '在……上', '介词', [(97, 'po', 'her bedroom wall', 'po'), (91, 'p')])
c(p, 95, 'poss', '/hɜː/', '她的', '限定词', [(97, 'po')])
c(p, 96, 'nattr', '/ˈbedruːm/', '卧室（作定语）', '定语', [(97, 'po')], wb='bed（床）+ room（房间）→ bedroom')
c(p, 97, 'n', '/wɔːl/', '墙', '介词宾语', [(94, 'pr'), (96, 'at')])
OOH = 'over one hundred postcards'
c(p, 98, 'adv', '/naʊ/', '现在', '时间状语', [(100, 'p')])
c(p, 99, 'there', '/ðeə/', '（there be 存在句的引导词）', '引导词', [(100, 'p'), (104, 's', OOH, 's')], 'there are … 有……')
c(p, 100, 'bethere', '/ɑː/', '有（there are）', '谓语', [(99, 'iw'), (104, 's', OOH, 's')], 'there are … 有……')
c(p, 101, 'adv', '/ˈəʊvə/', '超过；多于', '定语', [(103, 'at'), (104, 's')], 'over + 数字：……多')
c(p, 102, 'num', '/wʌn/', '一（百）', '定语', [(104, 's')])
c(p, 103, 'num', '/ˈhʌndrəd/', '百', '定语', [(102, 'at'), (104, 's')], wb='one hundred：前面有具体数字时，hundred 不加 -s')
c(p, 104, 'np', '/ˈpəʊstkɑːdz/', '明信片', '主语', [(99, 'iw'), (100, 'p'), (107, 'at', 'from thirty-two countries', 'at')])
c(p, 105, 'prep', '/frəm/', '来自', '介词', [(107, 'po', 'thirty-two countries', 'po'), (104, 's')])
c(p, 106, 'num', '/ˌθɜːti ˈtuː/', '三十二', '定语', [(107, 'po')])
c(p, 107, 'np', '/ˈkʌntriz/', '国家', '介词宾语', [(105, 'pr'), (106, 'at')])
c(p, 108, 'prep', '/ɒn/', '在……上', '介词', [(110, 'pla', 'on Maya’s walls', 'pla'), (100, 'p')])
c(p, 109, 'nposs', '/ˈmaɪəz/', 'Maya 的', '定语', [(110, 'po')], "名词所有格：Maya + ’s")
c(p, 110, 'np', '/wɔːlz/', '墙（复数：卧室的几面墙）', '介词宾语', [(108, 'pr'), (109, 'at')])
DRM = 'dream of doing sth 梦想做某事'
c(p, 111, 'subj', '/ʃiː/', '她（Maya）', '主语', [(112, 'p')])
c(p, 112, 'vpres3', '/driːmz/', '梦想', '谓语', [(111, 's'), (113, 'pr'), (114, 'po')], DRM)
c(p, 113, 'prep', '/əv/', '（dream of 梦想）', '介词', [(114, 'po'), (112, 'p')], DRM)
c(p, 114, 'ger', '/ˈtrævəlɪŋ/', '旅行；去（某地）', '介词宾语', [(113, 'pr'), (117, 'ad', 'to these places', 'ad')], DRM, 'travel → travelling（英式拼写双写 l）')
c(p, 115, 'prep', '/tə/', '到', '介词', [(117, 'po', 'these places', 'po'), (114, 'po')])
c(p, 116, 'dem', '/ðiːz/', '这些（明信片上的）', '限定词', [(117, 'po')])
c(p, 117, 'np', '/ˈpleɪsɪz/', '地方', '介词宾语', [(115, 'pr'), (116, 'det')])
c(p, 118, 'prep', '/ɪn/', '在', '介词', [(120, 'ta', 'in the future', 'ta'), (112, 'p')], 'in the future 将来')
c(p, 119, 'the', '/ðə/', '（特指）', '冠词', [(120, 'po')])
c(p, 120, 'nu', '/ˈfjuːtʃə/', '将来', '介词宾语', [(118, 'pr')], 'in the future 将来')
# 检查：每个词都有卡，显示文字和原文对得上
import re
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
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'part.': 'part'}
CARDS = {pk: {k: {'pos': PM[v[2]], 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
exec(open(os.path.join(D, 'mk_ent.py')).read())
