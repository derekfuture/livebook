"""u2family 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 31 页）：一般现在时（主语是第三人称单数时动词加 -s：plays、likes、reads）；名词所有格 -’s（dad’s parents；复数 -s 结尾只加 ’：grandparents’）。
七年级：词卡写到够用就停。
书后词汇表（Vocabulary in Each Unit，印刷 107–108 页，PDF 第 115–116 页）里黑体、要会用的（字体 Bold）：hat、handsome、knee（印刷 32 页）；
前面几页出现过、也是黑体的：really（p.29）、chess（p.30）、tennis（p.24）、same（p.22）、funny 等。不是黑体的：grandparent、grandchild（含复数 grandchildren）、at night；
人名地名：Lily、Ireland、Fred、Sam、Jane、Jack、Sarah、Oscar、Lucy（音标照词汇表）。
事实：爱尔兰是欧洲西部的岛国，首都都柏林；乡间多绿色牧场和干砌石墙（dry stone wall），课文只写 from Ireland，画面里的绿地、石墙、白墙小屋是示意。
课文里的关系：Jack 和 Sarah 是爸爸 Fred 的父母（They’re my dad’s parents），所以是 Lily 的爷爷奶奶；Lucy 也是他们的孙辈，是爸爸的兄弟或姐妹的孩子（课文没说是哪一个），所以叫堂（表）姐妹；
狗是爷爷奶奶养的（They have a dog）。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun (Countable) · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'npi': ('noun', 'Noun (Plural) · 可数名词复数（不规则变化）'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'name': ('noun', 'Proper Noun · 专有名词'),
      'poss_n': ('noun', 'Noun (Possessive) · 名词所有格'),
      'be': ('verb', 'Linking Verb (Present Tense) · 系动词 be（一般现在时）'), 'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'),
      'vpres3': ('verb', 'Verb (Present Tense, Third Person Singular) · 动词三单（一般现在时）'),
      'im': ('pron', 'Pronoun + be · I am 的缩写'), 'hes': ('pron', 'Pronoun + be · he is 的缩写'), 'shes': ('pron', 'Pronoun + be · she is 的缩写'), 'theyre': ('pron', 'Pronoun + be · they are 的缩写'),
      'heres': ('adv', 'Adverb + be · here is 的缩写'),
      'adj': ('adj', 'Adjective · 形容词'), 'advd': ('adv', 'Adverb of Degree · 程度副词'), 'advf': ('adv', 'Adverb of Frequency · 频度副词'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'dem': ('pron', 'Demonstrative Pronoun · 指示代词'),
      'one': ('pron', 'Pronoun · 代词（one 代替一个人或东西，不用再说一遍名词）'), 'indef': ('pron', 'Indefinite Pronoun · 不定代词'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'),
      'num': ('num', 'Numeral · 数词'), 'interj': ('interj', 'Interjection · 感叹词'),
      'and': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'lv': 'linking verb · 系动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语',
     'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'ref': 'referent · 指代对象', 'ap': 'appositive · 同位语',
     'ocl': 'object clause · 宾语从句', 'sl': 'subject + linking verb · 主语＋系动词', 'al': 'adverbial + linking verb · 状语＋系动词', 'gr': 'greeting · 问候语'}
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
PRES3 = '一般现在时：主语是第三人称单数（he、she），动词加 -s'
p = 'p1'          # ── Hi, I’m Lily from Ireland.
c(p, 0, 'interj', '你好；嗨（打招呼）', '问候语', [], 'Hi! 打招呼（比 Hello 更随便）')
c(p, 1, 'im', '我是（I am 的缩写）', '主语＋系动词', [(2, 'pv'), (4, 'at', 'from Ireland', 'at')], 'I’m = I am；I’m Lily. 我是 Lily。')
c(p, 2, 'name', '莉莉（人名）', '表语', [(1, 'sl'), (4, 'at', 'from Ireland', 'at')], 'Lily from Ireland 来自爱尔兰的 Lily')
c(p, 3, 'prep', '来自', '介词', [(4, 'po'), (2, 'pv')], 'from + 地方：来自某地')
c(p, 4, 'name', '爱尔兰', '介词宾语', [(3, 'pr'), (2, 'pv')], 'Ireland 爱尔兰（欧洲西部的岛国，首都都柏林）')
c(p, 5, 'subj', '我（Lily）', '主语', [(6, 'p')])
c(p, 6, 'vpres', '爱', '谓语', [(5, 's'), (9, 'o', 'my big family', 'o')], 'love + 人：爱……（一般现在时：一直都是这样）')
c(p, 7, 'poss', '我的', '限定词', [(9, 'o')])
c(p, 8, 'adj', '大的（人多的）', '定语', [(9, 'o')], 'a big family 大家庭（家里人多）')
c(p, 9, 'n', '家；家庭', '宾语', [(6, 'p'), (7, 'det'), (8, 'at')], 'my big family 我的大家庭')
c(p, 10, 'heres', '这就是（here is 的缩写）', '状语＋系动词', [(12, 's', 'a photo', 's')], 'Here’s … = Here is …：拿出东西给人看时说（真正的主语 a photo 在后面）')
c(p, 11, 'a', '一（张）', '冠词', [(12, 's')])
c(p, 12, 'n', '照片', '主语', [(10, 'al'), (14, 'at', 'of us', 'at')], 'a photo of us 我们的一张照片', 'photo 是 photograph 的简写')
c(p, 13, 'prep', '……的', '介词', [(14, 'po'), (12, 's')], 'a photo of + 人：……的照片')
c(p, 14, 'obj', '我们（宾格：Lily 一家人）', '介词宾语', [(13, 'pr')], 'we 我们 → us（放在介词后面用宾格）')
c(p, 15, 'im', '我是（I am 的缩写）', '主语＋系动词', [(17, 'pv', 'the one', 'pv')], 'I’m = I am')
c(p, 16, 'the', '（特指照片里那一个）', '冠词', [(17, 'pv')])
c(p, 17, 'one', '那一个（人）', '表语', [(15, 'sl'), (21, 'at', 'with the pink hat', 'at')], 'the one with … 带着……的那一个（one 代替人，不用再说 girl）')
c(p, 18, 'prep', '带着；有', '介词', [(21, 'po', 'the pink hat', 'po'), (17, 'pv')], 'with the pink hat 戴着粉色帽子的（with 表示“带有”）')
c(p, 19, 'the', '（特指那一顶）', '冠词', [(21, 'po')])
c(p, 20, 'adj', '粉红色的', '定语', [(21, 'po')], 'the pink hat 粉色的帽子')
c(p, 21, 'n', '帽子', '介词宾语', [(18, 'pr'), (20, 'at')], 'with the pink hat 戴粉色帽子的')
p = 'p2'          # ── 照片里一个一个介绍
c(p, 0, 'dem', '这（个人）', '主语', [(1, 'lv'), (3, 'pv', 'my dad', 'pv')], 'This is … 这是……（介绍一个人）')
c(p, 1, 'be', '是', '系动词', [(0, 's'), (3, 'pv')], '主语 this 是单数，用 is')
c(p, 2, 'poss', '我的', '限定词', [(3, 'pv')])
c(p, 3, 'n', '爸爸', '表语', [(1, 'lv'), (2, 'det'), (4, 'ap')], 'my dad 我的爸爸（dad 是口语，比 father 亲切）')
c(p, 4, 'name', '弗雷德（人名，Lily 的爸爸）', '同位语', [(3, 'pv')], 'my dad, Fred：Fred 就是 my dad（同位语）')
c(p, 5, 'hes', '他是（he is 的缩写）', '主语＋系动词', [(7, 'pv'), (4, 'ref', 'Fred', 'ref')], 'He’s = He is；he 指爸爸 Fred')
c(p, 6, 'advd', '很；非常', '状语', [(7, 'pv')], 'very handsome 很英俊')
c(p, 7, 'adj', '英俊的', '表语', [(5, 'sl'), (6, 'ad')], 'handsome 英俊的（多用来说男子）')
c(p, 8, 'subj', '他（爸爸 Fred）', '主语', [(10, 'p'), (4, 'ref', 'Fred', 'ref')])
c(p, 9, 'advf', '经常', '状语', [(10, 'p')], 'often 经常：一般现在时里说“多久一次”，放在实义动词前面（He often plays …）')
c(p, 10, 'vpres3', '打（球）', '谓语', [(8, 's'), (9, 'ad'), (11, 'o'), (13, 'ad', 'with me', 'ad')], 'play tennis 打网球（球类运动前面不加 the）', 'play → plays（' + PRES3 + '）')
c(p, 11, 'nu', '网球（运动）', '宾语', [(10, 'p')], 'play tennis 打网球')
c(p, 12, 'prep', '和……一起', '介词', [(13, 'po'), (10, 'p')], 'with me 和我一起')
c(p, 13, 'obj', '我（宾格：Lily）', '介词宾语', [(12, 'pr')], 'I → me（放在介词后面用宾格）')
c(p, 14, 'poss', '我的', '限定词', [(16, 's')])
c(p, 15, 'adj', '小的（little brother 弟弟）', '定语', [(16, 's')], 'little brother 弟弟（little sister 妹妹）')
c(p, 16, 'n', '兄弟（little brother 弟弟）', '主语', [(14, 'det'), (15, 'at'), (17, 'ap'), (18, 'lv')], 'my little brother 我的弟弟')
c(p, 17, 'name', '萨姆（人名，Lily 的弟弟）', '同位语', [(16, 's')], 'my little brother, Sam：Sam 就是我的弟弟（同位语）')
c(p, 18, 'be', '在', '系动词', [(16, 's'), (21, 'pv', 'on his knee', 'pv')], 'be on … 在……上面')
c(p, 19, 'prep', '在……上', '介词', [(21, 'po', 'his knee', 'po'), (18, 'lv')], 'on his knee 在他的膝盖上（on 表示在上面、贴着）')
c(p, 20, 'poss', '他的（爸爸的）', '限定词', [(21, 'po'), (4, 'ref', 'Fred', 'ref')])
c(p, 21, 'n', '膝；膝盖', '介词宾语', [(19, 'pr'), (20, 'det')], 'on his knee 在他膝上（knee 开头的 k 不发音）')
c(p, 22, 'name', '萨姆（Lily 的弟弟）', '主语', [(23, 'lv'), (24, 'pv')])
c(p, 23, 'be', '是', '系动词', [(22, 's'), (24, 'pv')])
c(p, 24, 'num', '七（岁）', '表语', [(23, 'lv'), (22, 's')], 'Sam is seven. Sam 七岁（说年龄，后面的 years old 可以不说）')
c(p, 25, 'and', '而且', '连词', [(24, 'pv'), (28, 'p')], 'and 连接两个分句')
c(p, 26, 'subj', '他（Sam）', '主语', [(28, 'p'), (22, 'ref', 'Sam', 'ref')])
c(p, 27, 'advd', '非常；确实', '状语', [(28, 'p')], 'really likes 真的很喜欢（really 放在动词前面，加强语气）')
c(p, 28, 'vpres3', '喜欢', '谓语', [(26, 's'), (27, 'ad'), (29, 'o')], 'like + 东西：喜欢……', 'like → likes（' + PRES3 + '）')
c(p, 29, 'nu', '国际象棋', '宾语', [(28, 'p')], 'chess 国际象棋（中国象棋是 Chinese chess）')
c(p, 30, 'dem', '这（个人）', '主语', [(31, 'lv'), (33, 'pv', 'my mum', 'pv')], 'This is … 这是……（介绍一个人）')
c(p, 31, 'be', '是', '系动词', [(30, 's'), (33, 'pv')])
c(p, 32, 'poss', '我的', '限定词', [(33, 'pv')])
c(p, 33, 'n', '妈妈', '表语', [(31, 'lv'), (32, 'det'), (34, 'ap')], 'mum 妈妈（英式说法；美式说 mom）')
c(p, 34, 'name', '简（人名，Lily 的妈妈）', '同位语', [(33, 'pv')], 'my mum, Jane：Jane 就是我妈妈（同位语）')
c(p, 35, 'shes', '她是（she is 的缩写）', '主语＋系动词', [(36, 'pv'), (38, 'pv'), (34, 'ref', 'Jane', 'ref')], 'She’s = She is；she 指妈妈 Jane')
c(p, 36, 'adj', '美丽的', '表语', [(35, 'sl'), (37, 'cj'), (38, 'pv')], 'beautiful and kind 又美丽又和蔼', 'beauty（美）+ -ful → beautiful')
c(p, 37, 'and', '和；又', '连词', [(36, 'pv'), (38, 'pv')], 'A and B：连接两个形容词')
c(p, 38, 'adj', '和蔼的；善良的', '表语', [(35, 'sl'), (36, 'pv')], 'kind 和蔼的、善良的（待人好）')
c(p, 39, 'subj', '她（妈妈 Jane）', '主语', [(41, 'p'), (34, 'ref', 'Jane', 'ref')])
c(p, 40, 'advf', '总是', '状语', [(41, 'p')], 'always 总是（每一次都这样）：一般现在时里说“多久一次”，放在实义动词前面')
c(p, 41, 'vpres3', '读书；阅读', '谓语', [(39, 's'), (40, 'ad'), (43, 'ad', 'with me', 'ad'), (45, 'ta', 'at night', 'ta')], 'read with me 和我一起读书', 'read → reads（' + PRES3 + '）')
c(p, 42, 'prep', '和……一起', '介词', [(43, 'po'), (41, 'p')], 'with me 和我一起')
c(p, 43, 'obj', '我（宾格：Lily）', '介词宾语', [(42, 'pr')], 'I → me（放在介词后面用宾格）')
c(p, 44, 'prep', '在（at night 在夜里）', '介词', [(45, 'po'), (41, 'p')], 'at night 在夜里')
c(p, 45, 'n', '夜晚', '介词宾语', [(44, 'pr'), (45, 'ta', 'at night', 'ta')], 'at night 在夜里（night 前面不加 the）')
c(p, 46, 'dem', '这些（人）', '主语', [(47, 'lv'), (49, 'pv', 'my grandparents', 'pv')], 'These are … 这些是……（介绍两个以上的人）；these 是 this 的复数')
c(p, 47, 'be', '是', '系动词', [(46, 's'), (49, 'pv')], '主语 these 是复数，用 are')
c(p, 48, 'poss', '我的', '限定词', [(49, 'pv')])
c(p, 49, 'np', '祖父母（这里是爷爷奶奶）', '表语', [(47, 'lv'), (48, 'det'), (52, 'ap', 'Jack and Sarah', 'ap')], 'grandparents 祖父母或外祖父母；这里是爸爸的父母：爷爷奶奶', 'grand + parents → grandparents（父母的父母）')
c(p, 50, 'name', '杰克（人名，爷爷）', '同位语', [(49, 'pv'), (51, 'cj'), (52, 'ap')], 'Jack and Sarah 就是 my grandparents（同位语）')
c(p, 51, 'and', '和', '连词', [(50, 'ap'), (52, 'ap')])
c(p, 52, 'name', '萨拉（人名，奶奶）', '同位语', [(49, 'pv'), (50, 'ap')], 'Jack and Sarah 就是 my grandparents（同位语）')
c(p, 53, 'theyre', '他们是（they are 的缩写）', '主语＋系动词', [(56, 'pv', 'my dad’s parents', 'pv'), (49, 'ref', 'grandparents', 'ref')], 'They’re = They are；they 指爷爷奶奶')
c(p, 54, 'poss', '我的', '限定词', [(55, 'at')], 'my dad’s parents：my 修饰 dad（我的爸爸）')
c(p, 55, 'poss_n', '爸爸的', '定语', [(54, 'det'), (56, 'pv')], 'dad’s parents 爸爸的父母（名词 + ’s 表示“……的”）', 'dad + ’s → dad’s（读 /dædz/）')
c(p, 56, 'np', '父母', '表语', [(53, 'sl'), (55, 'at')], 'my dad’s parents 我爸爸的父母，也就是我的爷爷奶奶')
c(p, 57, 'subj', '他们（爷爷奶奶）', '主语', [(58, 'p'), (49, 'ref', 'grandparents', 'ref')])
c(p, 58, 'vpres', '有；养', '谓语', [(57, 's'), (60, 'o', 'a dog', 'o')], 'have a dog 养了一只狗（主语 they 是复数，用 have）')
c(p, 59, 'a', '一（只）', '冠词', [(60, 'o')])
c(p, 60, 'n', '狗', '宾语', [(58, 'p'), (59, 'art')], 'have a dog 养狗')
c(p, 61, 'poss', '它的（指那只狗）', '限定词', [(62, 's'), (60, 'ref', 'dog', 'ref')], 'His name 它的名字：说自家的宠物，公的常用 his、母的用 her')
c(p, 62, 'n', '名字', '主语', [(61, 'det'), (63, 'lv'), (64, 'pv')], 'His name is … 它的名字叫……')
c(p, 63, 'be', '是', '系动词', [(62, 's'), (64, 'pv')])
c(p, 64, 'name', '奥斯卡（狗的名字）', '表语', [(63, 'lv'), (62, 's')])
p = 'p3'          # ── 三个孙辈和那句玩笑
c(p, 0, 'poss', '我的', '限定词', [(1, 's')])
c(p, 1, 'np', '祖父母（这里是爷爷奶奶）', '主语', [(0, 'det'), (2, 'p')], 'my grandparents 我的爷爷奶奶')
c(p, 2, 'vpres', '有', '谓语', [(1, 's'), (4, 'o', 'three grandchildren', 'o')], 'have three grandchildren 有三个孙辈（主语复数，用 have）')
c(p, 3, 'num', '三（个）', '定语', [(4, 'o')])
c(p, 4, 'npi', '孙辈（孙子、孙女……）', '宾语', [(2, 'p'), (3, 'at'), (10, 'ap', 'Sam, my cousin Lucy, and me', 'ap')], 'grandchild 孙辈 → grandchildren（不规则复数，像 child → children）', 'grand + child → grandchild')
c(p, 5, 'name', '萨姆（Lily 的弟弟）', '同位语', [(4, 'o')], '冒号后面列出是哪三个孙辈')
c(p, 6, 'poss', '我的', '限定词', [(7, 'ap')])
c(p, 7, 'n', '堂（表）兄弟姐妹', '同位语', [(6, 'det'), (8, 'ap')], 'my cousin Lucy 我的堂（表）姐妹 Lucy（爸爸的兄弟姐妹的孩子，英语都叫 cousin）')
c(p, 8, 'name', '露西（人名）', '同位语', [(7, 'ap')], 'my cousin Lucy：Lucy 就是我的 cousin')
c(p, 9, 'and', '和', '连词', [(8, 'ap'), (10, 'ap')], 'A, B, and C：列三个，最后两个之间用 and')
c(p, 10, 'obj', '我（宾格：Lily）', '同位语', [(4, 'o')], '和 grandchildren 一起作宾语的一部分，用宾格 me')
c(p, 11, 'subj', '他们（爷爷奶奶）', '主语', [(13, 'p'), (1, 'ref', 'grandparents', 'ref')])
c(p, 12, 'advf', '经常', '状语', [(13, 'p')], 'often 经常：一般现在时里说“多久一次”，放在实义动词前面（They often say …）')
c(p, 13, 'vpres', '说', '谓语', [(11, 's'), (12, 'ad'), (17, 'ocl', 'I’m their favourite grandchild', 'ocl')], 'say + 句子：说……（后面的句子就是说的内容）')
c(p, 14, 'im', '我是（I am 的缩写）', '主语＋系动词', [(17, 'pv', 'their favourite grandchild', 'pv'), (13, 'p')], 'say I’m …：前面省略了 that')
c(p, 15, 'poss', '他们的（爷爷奶奶的）', '限定词', [(17, 'pv')])
c(p, 16, 'adj', '最喜爱的', '定语', [(17, 'pv')], 'favourite 最喜爱的（英式拼写；美式写 favorite）')
c(p, 17, 'n', '孙辈；孙子（女）', '表语', [(14, 'sl'), (15, 'det'), (16, 'at')], 'their favourite grandchild 他们最喜欢的孙辈')
c(p, 18, 'but', '但是', '连词', [(13, 'p'), (20, 'p')], 'but 转折：他们这么说，但是……')
c(p, 19, 'subj', '我（Lily）', '主语', [(20, 'p')])
c(p, 20, 'vpres', '认为；觉得', '谓语', [(19, 's'), (25, 'ocl', 'they say the same thing', 'ocl')], 'I think + 句子：我觉得……（前面省略了 that）')
c(p, 21, 'subj', '他们（爷爷奶奶）', '主语', [(22, 'p'), (1, 'ref', 'grandparents', 'ref')])
c(p, 22, 'vpres', '说', '谓语', [(21, 's'), (25, 'o', 'the same thing', 'o'), (29, 'ad', 'to all of us', 'ad')], 'say the same thing to … 对……说同样的话')
c(p, 23, 'the', '（the same 和 the 连用）', '冠词', [(25, 'o')])
c(p, 24, 'adj', '相同的', '定语', [(25, 'o')], 'the same thing 同样的话（same 前面要加 the）')
c(p, 25, 'n', '事情；话', '宾语', [(22, 'p'), (24, 'at')], 'the same thing 同样的事；同样的话')
c(p, 26, 'prep', '对；向', '介词', [(29, 'po', 'all of us', 'po'), (22, 'p')], 'say … to sb 对某人说……')
c(p, 27, 'indef', '全部；所有', '介词宾语', [(26, 'pr'), (29, 'at', 'of us', 'at')], 'all of us 我们所有人（这里是三个孙辈）')
c(p, 28, 'prep', '……中的', '介词', [(29, 'po'), (27, 'po')], 'all of us 我们所有人')
c(p, 29, 'obj', '我们（宾格）', '介词宾语', [(28, 'pr')], 'we → us（放在介词后面用宾格）')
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
