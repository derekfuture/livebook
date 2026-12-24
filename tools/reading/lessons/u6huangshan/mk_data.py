"""u6huangshan 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：现在进行时（am / is / are + 动词 -ing：说话这会儿正在发生）和一般现在时（状态、经常）。动词卡的词性行写清是哪一种时态。七年级：词卡写到够用就停。
书后词汇表（印刷 46–47 页，PDF 第 110–111 页）里黑体、要会用的（ArnoPro-Smbd）：cloud、magical、rock、rest、area、although、still、experience、through、glad、grey、fog、ground、wet、tiring、seem（印刷 46 页）；description、mountain（印刷 47 页，课文里没有）。
不是黑体的：mount、peak、sunlight，以及 feel like、rest area、make progress、in high spirits、because of、at the top（短语在词汇表里都不加黑）；专有名词 Mount Huangshan 黄山、Bright Peak 光明顶。
事实（写进卡里的）：黄山在安徽，以奇松、怪石、云海出名；光明顶是黄山第二高峰，海拔约 1860 米（黄山风景区官方介绍：最高峰莲花峰 1864.8 米，光明顶 1860 米），顶上平而宽，是看云海、日出的好地方。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun (Countable) · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'name': ('noun', 'Proper Noun · 专有名词'),
      'ger': ('noun', 'Gerund · 动名词（作名词用）'),
      'v3': ('verb', 'Linking Verb (Present Tense, Third Person Singular) · 系动词三单（一般现在时）'), 'vlink': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'vbase': ('verb', 'Verb · 动词原形（跟在情态动词、助动词或 to 后面）'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'),
      'ving': ('verb', 'Verb (-ing form, Present Continuous) · 动词 -ing 形式（现在进行时：正在……）'),
      'be': ('verb', 'Linking Verb (Present Tense) · 系动词 be（一般现在时）'), 'bebase': ('verb', 'Linking Verb · 系动词 be 的原形（跟在 to 后面）'), 'aux': ('aux', 'Auxiliary Verb · 助动词 be（和 -ing 一起构成现在进行时）'),
      'have': ('verb', 'Verb (Present Tense) · 动词（have to 不得不）'),
      'cont_be': ('pron', 'Pronoun + be · 代词＋be 的缩写'), 'cont_aux': ('pron', 'Pronoun + be · 代词＋be 的缩写（be 帮着构成现在进行时）'),
      'dont': ('aux', 'Auxiliary Verb · 助动词（don’t = do not）'), 'cant': ('aux', 'Modal Verb · 情态动词（can’t = cannot）'),
      'adj': ('adj', 'Adjective · 形容词'), 'adv': ('adv', 'Adverb · 副词'), 'advp': ('adv', 'Adverb of Place · 地点副词'), 'advt': ('adv', 'Adverb of Time · 时间副词'), 'advd': ('adv', 'Adverb of Degree · 程度副词'), 'advn': ('adv', 'Adverb · 否定副词'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'it': ('pron', 'Pronoun · 代词（it 作形式主语）'), 'indef': ('pron', 'Indefinite Pronoun · 不定代词'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'quant': ('det', 'Quantifier · 数量限定词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'dem': ('det', 'Demonstrative Determiner · 指示限定词'),
      'there': ('pron', 'Introductory Word · 引导词（there be 有）'),
      'and': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）'), 'so': ('conj', 'Coordinating Conjunction · 并列连词（表结果）'), 'although': ('conj', 'Subordinating Conjunction · 从属连词（引出让步状语从句）'),
      'part': ('part', 'Infinitive Marker · 不定式符号')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'pa': 'place adverbial · 地点状语', 'ma': 'manner adverbial · 方式状语', 'ra': 'reason adverbial · 原因状语',
     'lv': 'linking verb · 系动词', 'mv': 'modal verb · 情态动词', 'av': 'auxiliary verb · 助动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语',
     'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'ref': 'referent · 指代对象', 'ap': 'appositive · 同位语',
     'fs': 'formal subject · 形式主语', 'rs': 'real subject · 真正的主语', 'acl': 'adverbial clause · 状语从句', 'ocl': 'object clause · 宾语从句', 'mcl': 'main clause · 主句', 'intro': 'introductory word · 引导词',
     'sl': 'subject + linking verb · 主语＋系动词', 'sa': 'subject + auxiliary verb · 主语＋助动词'}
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
PROG = 'am / is / are + 动词 -ing：现在进行时，说话这会儿正在做'
WEARE = 'we’re = we are（我们在／我们正在）'
IM = 'I’m = I am'
HS = dict(ipa='/maʊnt ˌhwɑːŋˈʃɑːn/', head='Mount Huangshan')
BP = dict(ipa='/braɪt piːk/', head='Bright Peak')
HSCH = 'Mount Huangshan 黄山（在安徽，以奇松、怪石、云海出名；Mount 用在山名前：Mount Tai 泰山）'
BPCH = 'Bright Peak 光明顶（黄山第二高峰，海拔约 1860 米，顶上平而宽，看云海的好地方）'
SPIRITS = 'in high spirits 情绪高涨；兴高采烈'
p = 'p1'          # ── Helen 7:22，山道上
c(p, 0, 'cont_be', '我们在（we are 的缩写）', '主语＋系动词', [(1, 'pa'), (4, 'pa', 'at Mount Huangshan', 'pa')], WEARE + '；We’re here. 我们到这儿了。')
c(p, 1, 'advp', '在这里', '地点状语', [(0, 'sl')], 'be here 在这里')
c(p, 2, 'prep', '在', '介词', [(4, 'po', 'Mount Huangshan', 'po'), (0, 'sl')], 'at + 地点：在某处（be at Mount Huangshan 在黄山）')
for i in (3, 4): c(p, i, 'name', '黄山', '介词宾语', [(2, 'pr'), (0, 'sl')], HSCH, grp=[3, 4], **HS)
c(p, 5, 'the', '（特指眼前的云）', '冠词', [(6, 's')])
c(p, 6, 'np', '云（复数）', '主语', [(5, 'art'), (7, 'lv'), (8, 'pv')], 'cloud 云 → clouds（加 -s）；眼前一大片翻滚的云海')
c(p, 7, 'vlink', '看起来（look + 形容词）', '系动词', [(6, 's'), (8, 'pv')], 'look + 形容词：看起来……（一般现在时，说眼前的样子）')
c(p, 8, 'adj', '令人惊奇的；美极了', '表语', [(7, 'lv'), (6, 's')], 'look amazing 看起来美极了', 'amaze（使惊奇）+ -ing → amazing 令人惊奇的')
c(p, 9, 'subj', '它（指这里：黄山）', '主语', [(10, 'lv'), (4, 'ref', 'Mount Huangshan', 'ref')])
c(p, 10, 'v3', '感觉（feel like 感觉像）', '系动词', [(9, 's'), (14, 'pv', 'like a magical place', 'pv')], 'feel like + 名词：感觉像……（主语是 it，用 feels）')
c(p, 11, 'prep', '像', '介词', [(14, 'po', 'a magical place', 'po'), (10, 'lv')], 'feel like … 感觉像……')
c(p, 12, 'a', '一个', '冠词', [(14, 'po')])
c(p, 13, 'adj', '神奇的；有魔力的', '定语', [(14, 'po')], 'a magical place 一个神奇的地方', 'magic（魔法）+ -al → magical 神奇的')
c(p, 14, 'n', '地方', '介词宾语', [(11, 'pr'), (13, 'at')], 'a magical place 神奇的地方')
c(p, 15, 'the', '（特指这里的）', '冠词', [(16, 's')])
c(p, 16, 'np', '树（复数）', '主语', [(15, 'art'), (17, 'cj'), (18, 's'), (19, 'lv')], 'trees and rocks 树和石头（黄山的奇松和怪石）', 'tree → trees（加 -s）')
c(p, 17, 'and', '和', '连词', [(16, 's'), (18, 's')], 'A and B 作主语，谓语用复数 look')
c(p, 18, 'np', '岩石（复数）', '主语', [(16, 's'), (19, 'lv')], 'trees and rocks 树和石头', 'rock → rocks（加 -s）')
c(p, 19, 'vlink', '看起来（look like 看起来像）', '系动词', [(16, 's', 'trees and rocks', 's'), (25, 'pv', 'like a part of a painting', 'pv')], 'look like + 名词：看起来像……（主语复数，用 look）')
c(p, 20, 'prep', '像', '介词', [(22, 'po', 'a part', 'po'), (19, 'lv')], 'look like … 看起来像……')
c(p, 21, 'a', '一个', '冠词', [(22, 'po')])
c(p, 22, 'n', '部分', '介词宾语', [(20, 'pr'), (25, 'at', 'of a painting', 'at')], 'a part of … ……的一部分')
c(p, 23, 'prep', '……的', '介词', [(25, 'po', 'a painting', 'po'), (22, 'po')], 'a part of a painting 一幅画的一部分')
c(p, 24, 'a', '一幅', '冠词', [(25, 'po')])
c(p, 25, 'n', '画；绘画', '介词宾语', [(23, 'pr'), (22, 'po')], 'a part of a painting 画里的一部分（像中国山水画）', 'paint（画）+ -ing → painting 画')
p = 'p2'          # ── Helen 9:18，休息区
c(p, 0, 'cont_be', '我们在（we are 的缩写）', '主语＋系动词', [(4, 'pa', 'at a rest area', 'pa'), (5, 'ta')], WEARE)
c(p, 1, 'prep', '在', '介词', [(4, 'po', 'a rest area', 'po'), (0, 'sl')], 'at a rest area 在休息区')
c(p, 2, 'a', '一个', '冠词', [(4, 'po')])
c(p, 3, 'n', '休息（rest area 休息区）', '定语', [(4, 'po', 'rest area', 'po')], 'rest area 休息区（登山路上给人歇脚的地方）')
c(p, 4, 'n', '场地；区域（rest area 休息区）', '介词宾语', [(1, 'pr'), (3, 'at'), (4, 'po', 'rest area', 'po')], 'rest area 休息区')
c(p, 5, 'advt', '现在', '时间状语', [(0, 'sl')], 'now 现在（常和现在进行时一起用）')
c(p, 6, 'ger', '爬山（动名词，像名词一样作主语）', '主语', [(7, 'lv'), (8, 'pv')], 'Climbing is hard. 爬山很费劲。', 'climb（爬）+ -ing → climbing 爬山')
c(p, 7, 'be', '是', '系动词', [(6, 's'), (8, 'pv')], '一般现在时：说状态（爬山很费劲）；动名词作主语，用 is')
c(p, 8, 'adj', '费力的；艰难的', '表语', [(7, 'lv')], 'Climbing is hard. 爬山很费劲。')
c(p, 9, 'but', '但是', '连词', [(8, 'pv'), (11, 'p')], 'but 转折：很累，但是……')
c(p, 10, 'cont_aux', '我们（we are 的缩写；are 帮着构成进行时）', '主语＋助动词', [(11, 'p')], WEARE + '；' + PROG)
c(p, 11, 'ving', '取得（正在取得）', '谓语', [(10, 'sa'), (13, 'o', 'good progress', 'o')], 'make progress 取得进展；we’re making good progress 我们正进展顺利', 'make → making（去 e 加 -ing）')
c(p, 12, 'adj', '好的', '定语', [(13, 'o')], 'make good progress 进展顺利')
c(p, 13, 'nu', '进展；进步', '宾语', [(11, 'p'), (12, 'at')], 'make progress 取得进展（progress 不可数，不说 a progress）')
c(p, 14, 'although', '虽然；尽管', '连词', [(18, 'acl', 'Although the weather is bad', 'acl'), (22, 'lv')], 'although 引出让步：天不好（从句），人们照样兴致很高（主句）；不和 but 连用')
c(p, 15, 'the', '（特指今天的天气）', '冠词', [(16, 's')])
c(p, 16, 'nu', '天气', '主语', [(15, 'art'), (17, 'lv'), (18, 'pv')], 'the weather is bad 天气不好')
c(p, 17, 'be', '是', '系动词', [(16, 's'), (18, 'pv')], '一般现在时：说状态（the weather is bad 天气不好）')
c(p, 18, 'adj', '坏的；不好的', '表语', [(17, 'lv'), (16, 's')], 'the weather is bad 天气不好（有雾、湿）')
c(p, 19, 'quant', '许多', '限定词', [(20, 's')], 'many people 许多人')
c(p, 20, 'np', '人；人们（people 本身就是复数）', '主语', [(19, 'det'), (21, 'at'), (22, 'lv')], 'many people here 这里的许多人', 'person 一个人 → people 人们')
c(p, 21, 'advp', '在这里（修饰 people：这里的）', '定语', [(20, 's')], 'people here 这里的人（副词放在名词后面作定语）')
c(p, 22, 'be', '是', '系动词', [(20, 's'), (26, 'pv', 'in high spirits', 'pv')], '一般现在时：说状态；主语 many people 是复数，用 are')
c(p, 23, 'adv', '仍然；还', '状语', [(22, 'lv'), (26, 'pv', 'in high spirits', 'pv')], 'still 仍然：天不好，可人还是……（放在 be 动词后面）')
c(p, 24, 'prep', '（in high spirits 情绪高涨）', '表语', [(26, 'pv', 'in high spirits', 'pv')], SPIRITS)
c(p, 25, 'adj', '高的（in high spirits 情绪高涨）', '表语', [(26, 'pv', 'in high spirits', 'pv')], SPIRITS)
c(p, 26, 'np', '情绪（in high spirits 情绪高涨）', '表语', [(22, 'lv'), (26, 'pv', 'in high spirits', 'pv')], SPIRITS + '（这个短语里 spirits 用复数）')
c(p, 27, 'subj', '我（Helen）', '主语', [(29, 'p')])
c(p, 28, 'dont', '不（don’t = do not）', '助动词', [(29, 'p')], 'I don’t think … 我觉得……不……（英语把“不”放在 think 前面）')
c(p, 29, 'vpres', '认为；觉得', '谓语', [(27, 's'), (28, 'av'), (34, 'ocl', 'my brother Peter is enjoying', 'ocl')], 'I don’t think + 句子：我觉得……不……（think 是想法，不用进行时）')
c(p, 30, 'poss', '我的', '限定词', [(31, 's')], 'my brother 我的兄弟')
c(p, 31, 'n', '兄弟（这里是 Peter：哥哥或弟弟，课文没说）', '主语', [(30, 'det'), (32, 'ap'), (34, 'p')], 'my brother Peter 我的兄弟 Peter')
c(p, 32, 'name', '彼得（人名）', '同位语', [(31, 's')], 'my brother Peter：Peter 就是 my brother（同位语）')
c(p, 33, 'aux', '（is 帮着构成进行时）', '助动词', [(34, 'p')], PROG + '（主语 Peter 是单数，用 is）')
c(p, 34, 'ving', '享受；喜欢（正在）', '谓语', [(31, 's'), (33, 'av'), (36, 'o', 'the experience', 'o')], 'enjoy the experience 喜欢这次经历；is enjoying 正在享受', 'enjoy + -ing → enjoying')
c(p, 35, 'the', '（特指这次爬山）', '冠词', [(36, 'o')])
c(p, 36, 'n', '经历', '宾语', [(34, 'p'), (35, 'art')], 'enjoy the experience 喜欢这次经历（这里指这次爬黄山）')
c(p, 37, 'advd', '很', '状语', [(38, 'ad', 'very much', 'ad')], 'very much 非常（放在句末修饰动词 enjoy）')
c(p, 38, 'advd', '（very much 非常）', '状语', [(37, 'ad', 'very much', 'ad'), (34, 'p')], 'not … very much 不太……')
c(p, 39, 'so', '所以', '连词', [(29, 'p'), (41, 'p')], 'so 引出结果：他不开心，所以我在给他打气')
c(p, 40, 'cont_aux', '我（I am 的缩写；am 帮着构成进行时）', '主语＋助动词', [(41, 'p')], IM + '；' + PROG)
c(p, 41, 'ving', '鼓励（正在）', '谓语', [(40, 'sa'), (42, 'o')], 'encourage sb 鼓励某人；I’m encouraging him 我正在给他打气', 'encourage → encouraging（去 e 加 -ing）')
c(p, 42, 'obj', '他（Peter）', '宾语', [(41, 'p'), (32, 'ref')], 'encourage him（him 是宾格，作宾语）')
p = 'p3'          # ── Helen 10:36，光明顶
c(p, 0, 'the', '（世上只有一个太阳，用 the）', '冠词', [(1, 's')], 'the sun 太阳（独一无二的东西前用 the）')
c(p, 1, 'n', '太阳', '主语', [(0, 'art'), (3, 'p')], 'the sun 太阳')
c(p, 2, 'aux', '（is 帮着构成进行时）', '助动词', [(3, 'p')], PROG + '（主语 the sun 是单数，用 is）')
c(p, 3, 'ving', '照耀（正在）', '谓语', [(1, 's'), (2, 'av'), (6, 'ad', 'through the clouds', 'ad')], 'shine through the clouds 穿过云层照下来', 'shine → shining（去 e 加 -ing）')
c(p, 4, 'prep', '穿过', '介词', [(6, 'po', 'the clouds', 'po'), (3, 'p')], 'through 穿过（从一边到另一边，光从云缝里透下来）')
c(p, 5, 'the', '（特指天上那片云）', '冠词', [(6, 'po')])
c(p, 6, 'np', '云（复数）', '介词宾语', [(4, 'pr'), (5, 'art')], 'through the clouds 穿过云层')
c(p, 7, 'cont_be', '这是（it is 的缩写）', '主语＋系动词', [(10, 'pv', 'a lovely sight', 'pv'), (3, 'ref', 'The sun is shining through the clouds', 'ref')], 'It’s = It is；it 指前面说的景象：阳光穿过云照下来')
c(p, 8, 'a', '一个', '冠词', [(10, 'pv')])
c(p, 9, 'adj', '美丽的；可爱的', '定语', [(10, 'pv')], 'a lovely sight 美丽的景象', 'love（爱）+ -ly → lovely 可爱的（形容词，不是副词）')
c(p, 10, 'n', '景象；风景', '表语', [(7, 'sl'), (9, 'at')], 'a lovely sight 美景')
c(p, 11, 'cont_be', '我（I am 的缩写）', '主语＋系动词', [(13, 'pv')], IM)
c(p, 12, 'advd', '这么；非常', '状语', [(13, 'pv')], 'so glad 真高兴')
c(p, 13, 'adj', '高兴的', '表语', [(11, 'sl'), (12, 'ad'), (18, 'ocl', 'we’re here at Bright Peak', 'ocl')], 'be glad (that) … 很高兴……')
c(p, 14, 'cont_be', '我们在（we are 的缩写）', '主语＋系动词', [(15, 'pa'), (18, 'pa', 'at Bright Peak', 'pa')], WEARE + '；前面省略了 that')
c(p, 15, 'advp', '在这里', '地点状语', [(14, 'sl')], 'be here 在这里')
c(p, 16, 'prep', '在', '介词', [(18, 'po', 'Bright Peak', 'po'), (14, 'sl')], 'at Bright Peak 在光明顶')
for i in (17, 18): c(p, i, 'name', '光明顶', '介词宾语', [(16, 'pr'), (14, 'sl')], BPCH, grp=[17, 18], **BP)
p = 'p4'          # ── Peter 6:35，同一条山道，大雾
c(p, 0, 'advt', '今天', '时间状语', [(2, 'p')], 'today 今天（5 月 1 日）')
c(p, 1, 'cont_aux', '我（I am 的缩写；am 帮着构成进行时）', '主语＋助动词', [(2, 'p')], IM + '；' + PROG)
c(p, 2, 'ving', '游览；参观（正在）', '谓语', [(1, 'sa'), (4, 'o', 'Mount Huangshan', 'o'), (7, 'ad', 'with my family', 'ad')], 'visit + 地方：游览某地；I’m visiting 我正在游览', 'visit + -ing → visiting')
for i in (3, 4): c(p, i, 'name', '黄山', '宾语', [(2, 'p')], HSCH, grp=[3, 4], **HS)
c(p, 5, 'prep', '和……一起', '介词', [(7, 'po', 'my family', 'po'), (2, 'p')], 'with my family 和家人一起')
c(p, 6, 'poss', '我的', '限定词', [(7, 'po')])
c(p, 7, 'n', '家人；家庭', '介词宾语', [(5, 'pr'), (6, 'det')], 'with my family 和我的家人（爸爸、妈妈和 Helen）')
c(p, 8, 'cont_aux', '我（I am 的缩写；am 帮着构成进行时）', '主语＋助动词', [(11, 'p')], IM + '；否定：I’m not + 动词 -ing')
c(p, 9, 'advn', '不', '状语', [(11, 'p')], 'not 放在 am 后面：I’m not enjoying 我并不喜欢')
c(p, 10, 'adv', '真正地；确实', '状语', [(11, 'p')], 'not really 不太；并不怎么')
c(p, 11, 'ving', '享受；喜欢（正在）', '谓语', [(8, 'sa'), (9, 'ad'), (13, 'o', 'the experience', 'o')], 'enjoy the experience 喜欢这次经历；I’m not really enjoying 我并不怎么喜欢', 'enjoy + -ing → enjoying')
c(p, 12, 'the', '（特指这次爬山）', '冠词', [(13, 'o')])
c(p, 13, 'n', '经历', '宾语', [(11, 'p'), (12, 'art')], 'enjoy the experience 喜欢这次经历')
c(p, 14, 'indef', '一切；所有东西', '主语', [(15, 'lv'), (16, 'pv')], 'everything 作主语，谓语用单数（looks）')
c(p, 15, 'v3', '看起来（look + 形容词）', '系动词', [(14, 's'), (16, 'pv')], 'look + 形容词：看起来……（一般现在时，说眼前的样子）')
c(p, 16, 'adj', '灰色的', '表语', [(15, 'lv')], 'look grey 看起来灰蒙蒙的（英式拼写 grey，美式 gray）')
c(p, 17, 'and', '而且', '连词', [(16, 'pv'), (20, 'p')], 'and 连起两个分句：一切都是灰的，而且看不远')
c(p, 18, 'subj', '你（泛指：任何人）', '主语', [(19, 'mv'), (20, 'p')], 'you 在这里泛指“人”，不是指读者')
c(p, 19, 'cant', '不能（can’t = cannot）', '情态动词', [(20, 'p')], 'can’t + 动词原形：不能……')
c(p, 20, 'vbase', '看见', '谓语', [(18, 's'), (19, 'mv'), (21, 'o'), (26, 'ra', 'because of the heavy fog', 'ra')], 'can’t see much 看不到多少东西；看不远')
c(p, 21, 'indef', '许多（not much：没多少）', '宾语', [(20, 'p')], 'can’t see much 看不到多少东西')
c(p, 22, 'prep', '（because of 因为）', '原因状语', [(26, 'ra', 'because of the heavy fog', 'ra')], 'because of + 名词：因为……（because 后面接句子，because of 后面接名词）')
c(p, 23, 'prep', '（because of 因为）', '原因状语', [(22, 'ra', 'because of', 'ra'), (26, 'po', 'the heavy fog', 'po')], 'because of the heavy fog 因为大雾')
c(p, 24, 'the', '（特指今天的雾）', '冠词', [(26, 'po')])
c(p, 25, 'adj', '浓的；大的', '定语', [(26, 'po')], 'heavy fog 浓雾；大雾（不说 big fog）')
c(p, 26, 'nu', '雾', '介词宾语', [(23, 'pr'), (25, 'at')], 'heavy fog 大雾（fog 不可数）')
c(p, 27, 'the', '（特指脚下的地面）', '冠词', [(28, 's')])
c(p, 28, 'n', '地面', '主语', [(27, 'art'), (29, 'lv'), (31, 'pv')], 'the ground 地面（这里是脚下的石阶）')
c(p, 29, 'be', '是', '系动词', [(28, 's'), (31, 'pv')], '一般现在时：说状态（the ground is wet 地面是湿的）')
c(p, 30, 'advd', '很', '状语', [(31, 'pv')], 'very wet 很湿')
c(p, 31, 'adj', '湿的', '表语', [(29, 'lv'), (30, 'ad')], 'very wet 很湿')
c(p, 32, 'so', '所以', '连词', [(31, 'pv'), (34, 'p')], 'so 引出结果：地太湿，所以只好慢慢爬')
c(p, 33, 'subj', '我们（一家人）', '主语', [(34, 'p')])
c(p, 34, 'have', '（have to 不得不）', '情态动词', [(35, 'mv', 'have to', 'mv'), (33, 's'), (36, 'p')], 'have to + 动词原形：不得不……（外面的情况逼着这样做）')
c(p, 35, 'part', '（have to 不得不）', '情态动词', [(34, 'mv', 'have to', 'mv'), (36, 'p')], 'have to do 不得不做')
c(p, 36, 'vbase', '爬；攀登', '谓语', [(33, 's'), (35, 'mv', 'have to', 'mv'), (37, 'ma')], 'climb slowly 慢慢爬；have to climb 不得不爬')
c(p, 37, 'adv', '慢慢地', '方式状语', [(36, 'p')], 'slow（慢的）+ -ly → slowly 慢慢地', 'slow + -ly → slowly（形容词变副词）')
p = 'p5'          # ── Peter 9:15，休息区
c(p, 0, 'ger', '爬山（动名词，像名词一样作主语）', '主语', [(1, 'lv'), (2, 'pv')], 'Climbing is tiring! 爬山真累人！', 'climb + -ing → climbing')
c(p, 1, 'be', '是', '系动词', [(0, 's'), (2, 'pv')], '一般现在时：说状态（爬山真累人）')
c(p, 2, 'adj', '令人疲倦的；累人的', '表语', [(1, 'lv')], 'tiring 让人累的（说事情）；tired 累的（说人的感觉）', 'tire（使疲倦）+ -ing → tiring')
c(p, 3, 'poss', '我的（Peter 的）', '限定词', [(4, 's')], 'my shoes 我的鞋')
c(p, 4, 'np', '鞋（复数）', '主语', [(3, 'det'), (5, 'lv'), (9, 'pv', 'wet and dirty', 'pv')], 'shoe → shoes（一双鞋用复数）')
c(p, 5, 'be', '是', '系动词', [(4, 's'), (9, 'pv', 'wet and dirty', 'pv')], '一般现在时：说状态；shoes 是复数，用 are')
c(p, 6, 'adv', '完全；全都', '状语', [(9, 'pv', 'wet and dirty', 'pv')], 'all wet 全湿了（all 加强语气）')
c(p, 7, 'adj', '湿的', '表语', [(5, 'lv'), (8, 'cj'), (9, 'pv')], 'wet and dirty 又湿又脏')
c(p, 8, 'and', '和；又', '连词', [(7, 'pv'), (9, 'pv')])
c(p, 9, 'adj', '脏的', '表语', [(5, 'lv'), (7, 'pv')], 'wet and dirty 又湿又脏', 'dirt（泥土）+ -y → dirty 脏的')
c(p, 10, 'adv', '也', '状语', [(5, 'lv')], 'too 也（放在句末）：爬得累，鞋也湿脏了')
c(p, 11, 'there', '（there are 有）', '引导词', [(12, 'p'), (15, 's', 'many other tourists', 's')], 'there are + 复数名词 + 地点：某处有……')
c(p, 12, 'be', '（there are 有）', '谓语', [(11, 'intro'), (15, 's', 'many other tourists', 's')], 'there are（后面的 tourists 是复数，用 are）')
c(p, 13, 'quant', '许多', '限定词', [(15, 's')], 'many other tourists 许多别的游客')
c(p, 14, 'adj', '其他的；别的', '定语', [(15, 's')], 'other + 复数名词：别的……')
c(p, 15, 'np', '游客（复数）', '主语', [(11, 'intro'), (13, 'det'), (14, 'at'), (19, 'pa', 'at this rest area', 'pa')], 'tourist 游客 → tourists', 'tour（旅游）+ -ist（人）→ tourist 游客')
c(p, 16, 'prep', '在', '介词', [(19, 'po', 'this rest area', 'po'), (15, 's')], 'at this rest area 在这个休息区')
c(p, 17, 'dem', '这个', '限定词', [(19, 'po')], 'this rest area 这个休息区（就是 Helen 说的那个）')
c(p, 18, 'n', '休息（rest area 休息区）', '定语', [(19, 'po', 'rest area', 'po')], 'rest area 休息区')
c(p, 19, 'n', '场地；区域（rest area 休息区）', '介词宾语', [(16, 'pr'), (18, 'at'), (19, 'po', 'rest area', 'po')], 'rest area 休息区')
c(p, 20, 'but', '但是', '连词', [(15, 's'), (23, 'p')], 'but 转折：人很多，可是……')
c(p, 21, 'subj', '他们（那些游客）', '主语', [(23, 'lv'), (15, 'ref')])
c(p, 22, 'dont', '不（don’t = do not）', '助动词', [(23, 'lv')], 'don’t + 动词原形')
c(p, 23, 'vbase', '似乎；好像', '系动词', [(21, 's'), (22, 'av'), (24, 'pv')], 'seem + 形容词：看起来好像……；don’t seem tired 看上去不累')
c(p, 24, 'adj', '累的', '表语', [(23, 'lv'), (26, 'ad', 'at all', 'ad')], 'tired 累的（说人的感觉）；tiring 累人的（说事情）')
c(p, 25, 'prep', '（not … at all 一点也不）', '状语', [(26, 'ad', 'at all', 'ad')], 'not … at all 一点也不……')
c(p, 26, 'indef', '（not … at all 一点也不）', '状语', [(25, 'ad', 'at all', 'ad'), (24, 'pv')], 'don’t seem tired at all 看上去一点也不累')
c(p, 27, 'adv', '反而；相反', '状语', [(29, 'p'), (31, 'p')], 'Instead 相反：不是累，而是……（放在句首，后面加逗号）')
c(p, 28, 'cont_aux', '他们（they are 的缩写；are 帮着构成进行时）', '主语＋助动词', [(29, 'p'), (31, 'p')], 'they’re = they are；' + PROG)
c(p, 29, 'ving', '说话；聊天（正在）', '谓语', [(28, 'sa'), (30, 'cj'), (31, 'p')], 'talking and laughing 又说又笑', 'talk + -ing → talking')
c(p, 30, 'and', '和；又', '连词', [(29, 'p'), (31, 'p')], 'they’re talking and laughing：两个 -ing 共用 they’re')
c(p, 31, 'ving', '笑（正在）', '谓语', [(28, 'sa'), (29, 'p')], 'talking and laughing 又说又笑', 'laugh + -ing → laughing')
c(p, 32, 'poss', '我的（Peter 的）', '限定词', [(33, 's')])
c(p, 33, 'n', '姐妹（这里是 Helen：姐姐或妹妹，课文没说）', '主语', [(32, 'det'), (34, 'ap'), (35, 'lv')], 'my sister Helen 我的姐妹 Helen')
c(p, 34, 'name', '海伦（人名）', '同位语', [(33, 's')], 'my sister Helen：Helen 就是 my sister（同位语）')
c(p, 35, 'be', '是', '系动词', [(33, 's'), (39, 'pv', 'in high spirits', 'pv')], '一般现在时：说状态（Helen 现在兴致很高）')
c(p, 36, 'adv', '也', '状语', [(35, 'lv')], 'also 也（放在 be 动词后面）：游客兴致高，Helen 也是')
c(p, 37, 'prep', '（in high spirits 情绪高涨）', '表语', [(39, 'pv', 'in high spirits', 'pv')], SPIRITS)
c(p, 38, 'adj', '高的（in high spirits 情绪高涨）', '表语', [(39, 'pv', 'in high spirits', 'pv')], SPIRITS)
c(p, 39, 'np', '情绪（in high spirits 情绪高涨）', '表语', [(35, 'lv'), (39, 'pv', 'in high spirits', 'pv')], SPIRITS)
p = 'p6'          # ── Peter 10:40，光明顶
c(p, 0, 'cont_be', '我们在（we are 的缩写）', '主语＋系动词', [(1, 'pa'), (4, 'pa', 'at Bright Peak', 'pa')], WEARE)
c(p, 1, 'advp', '在这里', '地点状语', [(0, 'sl')], 'be here 在这里')
c(p, 2, 'prep', '在', '介词', [(4, 'po', 'Bright Peak', 'po'), (0, 'sl')], 'at Bright Peak 在光明顶')
for i in (3, 4): c(p, i, 'name', '光明顶', '介词宾语', [(2, 'pr'), (0, 'sl')], BPCH, grp=[3, 4], **BP)
for i in (5, 6): c(p, i, 'name', '黄山', '主语', [(7, 'lv'), (8, 'pv')], HSCH, grp=[5, 6], **HS)
c(p, 7, 'be', '是', '系动词', [(6, 's', 'Mount Huangshan', 's'), (8, 'pv')], '一般现在时：说状态（黄山在阳光里的样子）')
c(p, 8, 'adj', '美丽的', '表语', [(7, 'lv'), (11, 'ad', 'in the sunlight', 'ad')], 'be beautiful in the sunlight 在阳光里很美', 'beauty（美）+ -ful → beautiful')
c(p, 9, 'prep', '在……里', '介词', [(11, 'po', 'the sunlight', 'po'), (8, 'pv')], 'in the sunlight 在阳光里')
c(p, 10, 'the', '（特指此刻的阳光）', '冠词', [(11, 'po')])
c(p, 11, 'nu', '阳光', '介词宾语', [(9, 'pr'), (10, 'art')], 'in the sunlight 在阳光下（sunlight 不可数）', 'sun（太阳）+ light（光）→ sunlight 阳光')
c(p, 12, 'cont_be', '我（I am 的缩写）', '主语＋系动词', [(13, 'pv'), (15, 'pv')], IM)
c(p, 13, 'adj', '累的', '表语', [(12, 'sl'), (14, 'cj'), (15, 'pv')], 'tired and hungry 又累又饿')
c(p, 14, 'and', '和；又', '连词', [(13, 'pv'), (15, 'pv')])
c(p, 15, 'adj', '饿的', '表语', [(12, 'sl'), (13, 'pv')], 'tired and hungry 又累又饿', 'hunger（饥饿）→ hungry 饿的')
c(p, 16, 'but', '但是', '连词', [(15, 'pv'), (18, 'lv')], 'but 转折：又累又饿，但是……')
c(p, 17, 'it', '（形式主语，真正的主语是 to be at the top）', '形式主语', [(18, 'lv'), (24, 'rs', 'to be at the top', 'rs')], 'It feels good to do …：做……感觉真好（it 先占住主语的位置）')
c(p, 18, 'v3', '感觉', '系动词', [(17, 'fs'), (19, 'pv')], 'feel + 形容词：感觉……（主语 it 是单数，用 feels）')
c(p, 19, 'adj', '好的', '表语', [(18, 'lv'), (24, 'rs', 'to be at the top', 'rs')], 'feel good 感觉好')
c(p, 20, 'part', '（不定式符号）', '不定式', [(24, 'rs', 'to be at the top', 'rs')], 'It feels good to + 动词原形')
c(p, 21, 'bebase', '在', '系动词', [(20, 'inf'), (24, 'pa', 'at the top', 'pa'), (17, 'fs')], 'be at the top 在山顶')
c(p, 22, 'prep', '在', '介词', [(24, 'po', 'the top', 'po'), (21, 'lv')], 'at the top 在顶上')
c(p, 23, 'the', '（特指这座山的顶）', '冠词', [(24, 'po')])
c(p, 24, 'n', '顶部；山顶', '介词宾语', [(22, 'pr'), (23, 'art')], 'at the top 在顶上（这里是光明顶的顶上）')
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
