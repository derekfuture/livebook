"""u4memory 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u4memory/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 35 页）：宾语从句（what、which、how、why 引导，陈述语序）。课文里：understand how memory works、make sure what you learn enters …、review what you learn、see which ones work best for you。
书后词汇表（PDF 第 119 页 Vocabulary in Each Unit，课文在印刷 36–37 页）在 PDF 上核对过字体：
  黑体、要会用：passage、likely、discuss、organize、view、effective（36 页），anxiety（37 页；1c 里的 address、account 也是黑体）；
  不是黑体：boost、to start with、short-term、long-term、technique、wear out、image、graph、engine、fuel（36 页），password（37 页）。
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
     'rea': 'reason adverbial · 原因状语', 'ma': 'manner adverbial · 方式状语', 'pua': 'purpose adverbial · 目的状语', 'oc': 'object complement · 宾语补足语', 'sc': 'subject complement · 主语补足语', 'lv': 'linking verb · 系动词',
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
PL.update({'will': ('aux', 'Auxiliary Verb · 助动词 will（一般将来时）'), 'doaux': ('aux', 'Auxiliary Verb · 助动词 do（构成疑问句）'), 'ord': ('num', 'Ordinal Numeral · 序数词'),
           'theadv': ('adv', 'Adverb · 副词（the + 比较级，……越……越）'), 'advcmp': ('adv', 'Adverb (Comparative) · 副词比较级'), 'advsup': ('adv', 'Adverb (Superlative) · 副词最高级'),
           'detcmp': ('det', 'Determiner (Comparative) · 限定词（much 的比较级）'), 'beenaux': ('aux', 'Auxiliary Verb · 助动词 been（现在完成时的被动语态）'),
           'there': ('adv', 'Introductory there · 引导词 there（there be 句型）'), 'bepres': ('verb', 'Verb (Present Tense) · be 动词（there be：有）'), 'nattr2': ('noun', 'Noun · 名词（作定语）'), 'than': ('conj', 'Subordinating Conjunction · 从属连词（引导比较状语从句）')})
S.update({'ante': 'antecedent · 先行词', 'intro': 'introductory word · 引导词', 'qw': 'question word · 疑问词'}); ZH = {k: v.split(' · ')[1] for k, v in S.items()}
PL.update({'wouldm': ('aux', 'Modal Verb · 情态动词 would（would like 想要）'), 'lets': ('verb', 'Verb + Pronoun · Let us 的缩写'), 'shouldm': ('aux', 'Modal Verb · 情态动词'),
           'nposs2': ('noun', 'Noun · 名词'), 'npl': ('noun', 'Noun (Plural) · 可数名词复数'), 'advlink': ('adv', 'Adverb · 副词（连接上文）'), 'neg': ('adv', 'Adverb · 副词（表否定）'),
           'pp2': ('verb', 'Verb (Past Participle) · 动词过去分词（被动语态）'), 'ppadj': ('adj', 'Adjective · 形容词（过去分词作定语）'), 'beinf': ('verb', 'Auxiliary Verb · 助动词 be（原形，构成被动语态）'),
           'vimp2': ('verb', 'Verb · 动词原形（祈使句，单独成句）'), 'detq': ('det', 'Determiner · 限定词'), 'pronone': ('pron', 'Pronoun · 代词（ones 指代前面的名词复数）'),
           'pron': ('pron', 'Pronoun · 代词'), 'whdet': ('det', 'Wh-word · 疑问限定词（引导宾语从句）')})
S.update({'iw': 'independent element · 独立成分', 'ro': 'real object · 真正的宾语', 'pob': 'predicate + object · 谓语＋宾语'}); ZH = {k: v.split(' · ')[1] for k, v in S.items()}
BOLD = '词汇表黑体词，要会用'
VOC36 = '书后词汇表（印刷 36 页）'
WYL = 'Would you like to do sth? 你想做某事吗？'
IMP = 'improve your memory 提高你的记忆力'
TSW = 'to start with 首先（' + VOC36 + '）'
ITIMP = 'It is important to do sth 做某事很重要（it 是形式主语）'
HMW = 'understand how memory works 了解记忆是怎样运作的'
KINDS = 'two main kinds of … ……的两种主要类型'
STM = 'short-term memory 短时记忆'
LTM = 'long-term memory 长时记忆'
HELP = 'help sb do sth 帮助某人做某事'
SHORT = 'for a short time 在短时间里'
PN = 'phone numbers 电话号码'
CALL = 'make a phone call 打电话'
ABIL = 'the ability to do sth 做某事的能力'
DYL = 'for days, years, or even a lifetime 几天、几年，甚至一辈子'
RQ = 'the real question 真正的问题'
MS = 'make sure + 宾语从句 确保……'
ENTER = 'enter your long-term memory 进入你的长时记忆'
TECH = 'memory techniques 记忆技巧（technique ' + VOC36 + '）'
LEAD = 'lead a healthy life 过健康的生活'
BYDO = 'by doing sth 通过做某事'
RES = 'see great results 看到很好的效果'
LOOK = 'take a look 看一看'
PAY = 'pay attention 注意；专心'
FAIL = 'fail to do sth 没能做成某事'
TRYDO = 'try doing sth 试着做某事'
NOTES = 'take notes 记笔记'
WD = 'write down 写下；记下'
KP = 'key points 要点'
AFTER = 'after all 毕竟；别忘了'
EASY = 'it is easier to do A than B 做 A 比做 B 容易'
PASS = 'every word in a passage 一段文字里的每个词'
UIL = 'use it or lose it 不用就会忘（用进废退）'
MORE = 'the more …, the more … 越……，就越……'
WEAR = 'wear out 使疲乏（' + VOC36 + '）'
FORM = 'for 40 minutes 学 40 分钟'
BREAK = 'take a break 休息一下'
REV = 'review information 复习学过的内容'
DISC = 'discuss sth with sb 和某人讨论某事'
TEACH = 'teach others 教别人'
MUSE = 'make use of 利用'
CIM = 'create images 制作图像（image ' + VOC36 + '）'
TGM = 'tables, graphs, and mind maps 表格、图表和思维导图（graph ' + VOC36 + '）'
ORG = 'organize information 整理信息'
STORY = 'create a story with information 用信息编一个故事'
VIEW = 'view it in your mind 在脑子里看它'
FILM = 'like a film 像一部电影'
INADD = 'in addition 另外；此外'
FE = 'for example 例如'
REC = 'recorded information 录下来的信息'
EFF = 'be very effective 非常有效'
LAST = 'last but not least 最后但同样重要的是'
BOOST = 'boost your memory 增强你的记忆力（boost ' + VOC36 + '）'
STAY = 'stay healthy 保持健康'
SLEEP = 'sleep well 睡好'
ORGM = 'organize your memories 整理你的记忆'
MAKEH = 'make it harder for sth to do … 让某事更难做到……（it 是形式宾语）'
NEWI = 'new information 新的信息'
EAT = 'eat well 吃好'
FUEL = 'like an engine needs fuel 就像发动机需要燃料（engine、fuel ' + VOC36 + '）'
FD = 'food and drink 食物和饮料'
HWORK = 'help your brain work 帮助你的大脑工作'
MB = 'much better 好得多'
ACT = 'a healthy and active body 健康、爱活动的身体'
BOTH = 'both A and B A 和 B 都'
RED = 'reduce stress and anxiety 减轻压力和焦虑'
FOUND = 'can be found in … 能在……里找到（被动语态）'
BO = 'in books or online 在书里或网上'
TRYM = 'try different methods 试试不同的方法'
SEEW = 'see which … 看看哪个……（宾语从句）'
WBF = 'work best for you 对你最有效'
SURE = 'be sure to do sth 一定会做某事'
THING = 'things 在这里指要记住的东西'

# ── 第 1 段
p = 'p1'
HMWS = 'how memory works'
c(p, 0, 'wouldm', '/wʊd/', '想要（would like）', '情态动词', [(1, 's'), (2, 'p')], WYL, '一般疑问句：Would 放在主语 you 前面')
c(p, 1, 'subj', '/juː/', '你', '主语', [(2, 'p'), (0, 'mv')], wb='文章直接问读者：你')
c(p, 2, 'v', '/laɪk/', '想要（would like）', '谓语', [(1, 's'), (0, 'mv'), (4, 'o', 'to improve', 'o')], WYL)
c(p, 3, 'part', '/tə/', '（不定式符号）', '不定式', [(4, 'o', 'to improve', 'o')])
c(p, 4, 'vinf', '/ɪmˈpruːv/', '提高；改进', '宾语', [(3, 'inf'), (6, 'o', 'your memory', 'o'), (2, 'p')], IMP)
c(p, 5, 'poss', '/jɔː/', '你的', '限定词', [(6, 'o')])
c(p, 6, 'nu', '/ˈmeməri/', '记忆力；记忆', '宾语', [(4, 'o'), (5, 'det')], IMP)
c(p, 7, 'part', '/tə/', '（to start with 首先）', '不定式', [(9, 'iw', 'To start with', 'iw')], TSW)
c(p, 8, 'vinf', '/stɑːt/', '开始（to start with 首先）', '独立成分', [(9, 'iw', 'To start with', 'iw')], TSW, '整个短语放在句首，说明下面先讲什么')
c(p, 9, 'prep', '/wɪð/', '（to start with 首先）', '介词', [(9, 'iw', 'To start with', 'iw')], TSW)
c(p, 10, 'itp', '/ɪt/', '（形式主语，不译）', '形式主语', [(14, 'rs', 'to understand', 'rs'), (11, 'lv')], ITIMP, '真正的主语是后面的 to understand how memory works')
c(p, 11, 'linkpres3', '/ɪz/', '是', '系动词', [(10, 'fs'), (12, 'pv')])
c(p, 12, 'adj', '/ɪmˈpɔːtnt/', '重要的', '表语', [(11, 'lv'), (10, 'fs')], ITIMP)
c(p, 13, 'part', '/tə/', '（不定式符号）', '不定式', [(14, 'rs', 'to understand', 'rs')])
c(p, 14, 'vinf', '/ˌʌndəˈstænd/', '理解；了解', '真正的主语', [(13, 'inf'), (17, 'ocl', HMWS, 'ocl'), (10, 'fs')], HMW)
c(p, 15, 'howcl', '/haʊ/', '怎样', '方式状语', [(17, 'ocl', HMWS, 'ocl'), (17, 'p')], HMW, 'how 引导宾语从句（understand 的宾语），在从句里作方式状语；从句用陈述语序 how + 主语 + 谓语')
c(p, 16, 'nu', '/ˈmeməri/', '记忆', '主语', [(17, 'p'), (15, 'qw')], HMW)
c(p, 17, 'pres3', '/wɜːks/', '运作；起作用', '谓语', [(16, 's'), (15, 'qw'), (14, 'rs')], HMW, '宾语从句是陈述语序：how memory works，不是 how does memory work')

# ── 第 2 段
p = 'p2'
c(p, 0, 'there', '/ðeə/', '（there be 有）', '引导词', [(1, 'p')], wb='there be 句型：There are … 有……')
c(p, 1, 'bepres', '/ɑː/', '有', '谓语', [(0, 'intro'), (4, 's', 'two main kinds', 's')], wb='主语 kinds 是复数，所以用 are')
c(p, 2, 'num', '/tuː/', '两（个）', '定语', [(4, 's')], KINDS)
c(p, 3, 'adj', '/meɪn/', '主要的', '定语', [(4, 's')], KINDS)
c(p, 4, 'np', '/kaɪndz/', '种类', '主语', [(1, 'p'), (2, 'at'), (6, 'at', 'of memory', 'at')], KINDS)
c(p, 5, 'prep', '/əv/', '……的', '介词', [(6, 'po'), (4, 's')], KINDS)
c(p, 6, 'nu', '/ˈmeməri/', '记忆', '介词宾语', [(5, 'pr')], KINDS, '冒号后面说出是哪两种')
c(p, 7, 'adj', '/ˌʃɔːt ˈtɜːm/', '短期的', '定语', [(8, 'ap', 'short-term memory', 'ap')], STM, VOC36 + '；short（短的）+ term（期限）')
c(p, 8, 'nu', '/ˈmeməri/', '记忆', '同位语', [(7, 'at'), (6, 'ref', 'memory', 'ref')], STM, '冒号后的 short-term memory and long-term memory 是 two main kinds 的同位语，说明是哪两种')
c(p, 9, 'conj', '/ənd/', '和', '连词', [(8, 'ap'), (11, 'ap')])
c(p, 10, 'adj', '/ˌlɒŋ ˈtɜːm/', '长期的', '定语', [(11, 'ap', 'long-term memory', 'ap')], LTM, VOC36 + '；long（长的）+ term（期限）')
c(p, 11, 'nu', '/ˈmeməri/', '记忆', '同位语', [(10, 'at'), (6, 'ref', 'memory', 'ref')], LTM)
c(p, 12, 'adj', '/ˌʃɔːt ˈtɜːm/', '短期的', '定语', [(13, 's', 'Short-term memory', 's')], STM)
c(p, 13, 'nu', '/ˈmeməri/', '记忆', '主语', [(14, 'p'), (12, 'at')], STM)
c(p, 14, 'pres3', '/helps/', '帮助', '谓语', [(13, 's'), (15, 'o'), (16, 'oc', 'remember things', 'oc')], HELP, 'help 后面的动词用原形（不带 to）：helps you remember')
c(p, 15, 'obj', '/juː/', '你（泛指每个人）', '宾语', [(14, 'p'), (16, 'oc')])
c(p, 16, 'vbare', '/rɪˈmembə/', '记住', '宾语补足语', [(14, 'p'), (17, 'o')], HELP)
c(p, 17, 'np', '/θɪŋz/', '事情；东西', '宾语', [(16, 'oc'), (22, 'rcl', 'that you may only need', 'rcl')], wb=THING + '；后面 that 引导的定语从句说明是哪些东西')
c(p, 18, 'rel', '/ðət/', '（引导定语从句，在从句里作 need 的宾语）', '宾语', [(17, 'ante'), (22, 'p')], wb='that 引导定语从句，修饰 things，在从句里作 need 的宾语')
c(p, 19, 'subj', '/juː/', '你', '主语', [(22, 'p', 'may only need', 'p')])
c(p, 20, 'modal', '/meɪ/', '可能', '情态动词', [(22, 'p', 'may only need', 'p')], wb='may 表示可能')
c(p, 21, 'adv', '/ˈəʊnli/', '只；仅仅', '状语', [(22, 'p')])
c(p, 22, 'vbare', '/niːd/', '需要', '谓语', [(19, 's'), (20, 'mv'), (18, 'o'), (26, 'ta', 'for a short time', 'ta')], SHORT)
c(p, 23, 'prep', '/fə/', '（表示持续多久）', '介词', [(26, 'po', 'a short time', 'po'), (22, 'p')], SHORT)
c(p, 24, 'a', '/ə/', '一段', '冠词', [(26, 'po')])
c(p, 25, 'adj', '/ʃɔːt/', '短的', '定语', [(26, 'po')], SHORT)
c(p, 26, 'n', '/taɪm/', '时间', '介词宾语', [(23, 'pr'), (25, 'at')], SHORT)
c(p, 27, 'prep', '/laɪk/', '像；例如', '介词', [(29, 'po', 'phone numbers', 'po'), (17, 'o')], wb='like 在这里举例子：比如……')
c(p, 28, 'nattr', '/fəʊn/', '电话（的）', '定语', [(29, 'po')], PN)
c(p, 29, 'np', '/ˈnʌmbəz/', '号码', '介词宾语', [(27, 'pr'), (28, 'at'), (32, 'avcl', 'when you need', 'avcl')], PN)
c(p, 30, 'sub', '/wen/', '当……的时候', '连词', [(32, 'p'), (29, 'po')], wb='when 引导的从句说明什么时候需要这些号码')
c(p, 31, 'subj', '/juː/', '你', '主语', [(32, 'p')])
c(p, 32, 'vpres', '/niːd/', '需要', '谓语', [(31, 's'), (34, 'o', 'to make', 'o')])
c(p, 33, 'part', '/tə/', '（不定式符号）', '不定式', [(34, 'o', 'to make', 'o')])
c(p, 34, 'vinf', '/meɪk/', '打（电话）', '宾语', [(33, 'inf'), (37, 'o', 'a phone call', 'o'), (32, 'p')], CALL)
c(p, 35, 'a', '/ə/', '一个', '冠词', [(37, 'o')])
c(p, 36, 'nattr', '/fəʊn/', '电话', '定语', [(37, 'o')], CALL)
c(p, 37, 'n', '/kɔːl/', '（打一次）电话', '宾语', [(34, 'o'), (36, 'at')], CALL)
c(p, 38, 'adj', '/ˌlɒŋ ˈtɜːm/', '长期的', '定语', [(39, 's', 'Long-term memory', 's')], LTM)
c(p, 39, 'nu', '/ˈmeməri/', '记忆', '主语', [(40, 'lv'), (38, 'at')], LTM)
c(p, 40, 'linkpres3', '/ɪz/', '是', '系动词', [(39, 's'), (42, 'pv', 'the ability', 'pv')])
c(p, 41, 'the', '/ði/', '（特指）', '冠词', [(42, 'pv')], wb='the 在元音开头的词前读 /ði/')
c(p, 42, 'n', '/əˈbɪləti/', '能力', '表语', [(40, 'lv'), (44, 'at', 'to remember things', 'at')], ABIL)
c(p, 43, 'part', '/tə/', '（不定式符号）', '不定式', [(44, 'at', 'to remember', 'at')])
c(p, 44, 'vinf', '/rɪˈmembə/', '记住', '定语', [(43, 'inf'), (45, 'o'), (42, 'pv')], ABIL, 'to remember … 放在 ability 后面作定语：记住东西的能力')
c(p, 45, 'np', '/θɪŋz/', '事情；东西', '宾语', [(44, 'at')], wb=THING)
c(p, 46, 'prep', '/fə/', '（表示持续多久）', '介词', [(47, 'po'), (48, 'po'), (52, 'po')], DYL)
c(p, 47, 'np', '/deɪz/', '几天', '介词宾语', [(46, 'pr'), (48, 'po'), (52, 'po')], DYL)
c(p, 48, 'np', '/jɪəz/', '几年', '介词宾语', [(46, 'pr'), (47, 'po'), (52, 'po')], DYL)
c(p, 49, 'conj', '/ɔː/', '或者', '连词', [(48, 'po'), (52, 'po')])
c(p, 50, 'adv', '/ˈiːvn/', '甚至', '状语', [(52, 'po', 'a lifetime', 'po')], DYL)
c(p, 51, 'a', '/ə/', '一（辈子）', '冠词', [(52, 'po')])
c(p, 52, 'n', '/ˈlaɪftaɪm/', '一生；一辈子', '介词宾语', [(46, 'pr'), (50, 'ad')], DYL, 'life（生命）+ time（时间）')
c(p, 53, 'advlink', '/səʊ/', '所以；那么', '状语', [(57, 'lv')], wb='So 承接上文：知道了两种记忆，那么真正的问题是……')
c(p, 54, 'the', '/ðə/', '（特指）', '冠词', [(56, 's')])
c(p, 55, 'adj', '/rɪəl/', '真正的', '定语', [(56, 's')], RQ)
c(p, 56, 'n', '/ˈkwestʃən/', '问题', '主语', [(57, 'lv'), (55, 'at')], RQ)
c(p, 57, 'linkpres3', '/ɪz/', '是', '系动词', [(56, 's'), (62, 'pv', 'How do you make sure', 'pv')], wb='冒号后面的问句就是表语：真正的问题是什么')
c(p, 58, 'whadv', '/haʊ/', '怎样', '方式状语', [(61, 'p'), (59, 'aux')], MS, '特殊疑问句：How + 助动词 do + 主语 + 谓语')
c(p, 59, 'doaux', '/duː/', '（助动词，构成疑问句）', '助动词', [(61, 'p'), (60, 's')])
c(p, 60, 'subj', '/juː/', '你', '主语', [(61, 'p'), (59, 'aux')])
c(p, 61, 'v', '/meɪk/', '（make sure 确保）', '谓语', [(60, 's'), (62, 'p', 'make sure', 'p'), (66, 'ocl', 'what you learn enters', 'ocl')], MS, 'make sure 作一个整体当谓语，后面接宾语从句')
c(p, 62, 'adj', '/ʃʊə/', '（make sure 确保）', '谓语', [(62, 'p', 'make sure', 'p'), (66, 'ocl', 'what you learn enters', 'ocl')], MS, 'make sure 后面直接接宾语从句：make sure what you learn enters …')
c(p, 63, 'whpron', '/wɒt/', '……的东西', '主语', [(66, 'ocl', 'what you learn enters', 'ocl'), (66, 'p'), (65, 'p')], wb='what 引导宾语从句（make sure 的宾语）；what you learn（你学到的东西）在从句里作主语，what 本身又是 learn 的宾语')
c(p, 64, 'subj', '/juː/', '你', '主语', [(65, 'p'), (63, 'qw')])
c(p, 65, 'vpres', '/lɜːn/', '学；学到', '谓语', [(64, 's'), (63, 'o')], wb='what you learn：你学到的东西')
c(p, 66, 'pres3', '/ˈentəz/', '进入', '谓语', [(63, 's', 'what you learn', 's'), (69, 'o', 'long-term memory', 'o')], ENTER, '从句的主语 what you learn 看作单数，所以 enters 加 -s；宾语从句用陈述语序')
c(p, 67, 'poss', '/jɔː/', '你的', '限定词', [(69, 'o')])
c(p, 68, 'adj', '/ˌlɒŋ ˈtɜːm/', '长期的', '定语', [(69, 'o')], LTM)
c(p, 69, 'nu', '/ˈmeməri/', '记忆', '宾语', [(66, 'p'), (68, 'at')], ENTER)
c(p, 70, 'prep', '/baɪ/', '通过', '介词', [(71, 'po'), (83, 'p')], BYDO, 'By using … and leading … 说明怎样做到（方式状语）')
c(p, 71, 'ger', '/ˈjuːzɪŋ/', '使用', '介词宾语', [(70, 'pr'), (75, 'o', 'memory techniques', 'o')], BYDO)
c(p, 72, 'detq', '/səm/', '一些', '限定词', [(75, 'o')])
c(p, 73, 'adj', '/ˈklevə/', '聪明的；巧妙的', '定语', [(75, 'o')], TECH)
c(p, 74, 'nattr', '/ˈmeməri/', '记忆（的）', '定语', [(75, 'o')], TECH)
c(p, 75, 'np', '/tekˈniːks/', '技巧；方法', '宾语', [(71, 'po'), (73, 'at'), (74, 'at')], TECH)
c(p, 76, 'conj', '/ənd/', '和', '连词', [(71, 'po'), (77, 'po')])
c(p, 77, 'ger', '/ˈliːdɪŋ/', '过（某种生活）', '介词宾语', [(70, 'pr'), (80, 'o', 'a healthy life', 'o')], LEAD)
c(p, 78, 'a', '/ə/', '一种', '冠词', [(80, 'o')])
c(p, 79, 'adj', '/ˈhelθi/', '健康的', '定语', [(80, 'o')], LEAD)
c(p, 80, 'n', '/laɪf/', '生活', '宾语', [(77, 'po'), (79, 'at')], LEAD)
c(p, 81, 'subj', '/juː/', '你', '主语', [(83, 'p', 'will see', 'p')])
c(p, 82, 'will', '/wɪl/', '将会', '助动词', [(83, 'p', 'will see', 'p')])
c(p, 83, 'v', '/siː/', '看到', '谓语', [(81, 's'), (82, 'aux'), (86, 'o', 'great results', 'o')], RES)
c(p, 84, 'detq', '/səm/', '一些', '限定词', [(86, 'o')])
c(p, 85, 'adj', '/ɡreɪt/', '很好的', '定语', [(86, 'o')], RES)
c(p, 86, 'np', '/rɪˈzʌlts/', '效果；结果', '宾语', [(83, 'p'), (85, 'at')], RES)
c(p, 87, 'lets', '/lets/', '让我们（let us）', '谓语＋宾语', [(88, 'oc', 'take a look', 'oc')], LOOK, '祈使句：Let’s + 动词原形 = 我们来……吧')
c(p, 88, 'vbare', '/teɪk/', '（take a look 看一看）', '宾语补足语', [(87, 'pob'), (90, 'o', 'a look', 'o')], LOOK)
c(p, 89, 'a', '/ə/', '一（下）', '冠词', [(90, 'o')])
c(p, 90, 'n', '/lʊk/', '看', '宾语', [(88, 'oc')], LOOK, 'look 在这里是名词：take a look 看一看')

# ── 第 3 段
p = 'p3'
c(p, 0, 'ord', '/fɜːst/', '第一', '状语', [(1, 'p')], wb='文章组织：First、Second、A third way、Last but not least 依次说四条方法')
c(p, 1, 'vimp', '/peɪ/', '（pay attention 注意）', '谓语', [(2, 'o')], PAY, '祈使句：省略了主语 you')
c(p, 2, 'nu', '/əˈtenʃn/', '注意；专心', '宾语', [(1, 'p')], PAY)
c(p, 3, 'conjadv', '/haʊˈevə/', '然而；可是', '状语', [(6, 'p', 'might fail', 'p')], wb='However 和前一句对比：专心了，也可能记不全')
c(p, 4, 'subj', '/juː/', '你', '主语', [(6, 'p', 'might fail', 'p')])
c(p, 5, 'modal', '/maɪt/', '可能', '情态动词', [(6, 'p', 'might fail', 'p')], wb='might 表示可能（语气比 may 弱一点）')
c(p, 6, 'vbare', '/feɪl/', '没能；失败', '谓语', [(4, 's'), (5, 'mv'), (8, 'o', 'to remember', 'o')], FAIL)
c(p, 7, 'part', '/tə/', '（不定式符号）', '不定式', [(8, 'o', 'to remember', 'o')])
c(p, 8, 'vinf', '/rɪˈmembə/', '记住', '宾语', [(7, 'inf'), (11, 'o', 'all the details', 'o'), (6, 'p')], FAIL)
c(p, 9, 'detq', '/ɔːl/', '所有的', '限定词', [(11, 'o')])
c(p, 10, 'the', '/ðə/', '（特指）', '冠词', [(11, 'o')])
c(p, 11, 'np', '/ˈdiːteɪlz/', '细节', '宾语', [(8, 'o'), (9, 'det')])
c(p, 12, 'advlink', '/səʊ/', '所以', '状语', [(13, 'p')], wb='So 引出结果：既然记不全，就……')
c(p, 13, 'vimp', '/traɪ/', '试着', '谓语', [(14, 'o', 'taking notes', 'o')], TRYDO, '祈使句；try doing 试着做（试试看），try to do 是努力做')
c(p, 14, 'ger', '/ˈteɪkɪŋ/', '（take notes 记笔记）', '宾语', [(13, 'p'), (15, 'o')], NOTES)
c(p, 15, 'np', '/nəʊts/', '笔记', '宾语', [(14, 'o')], NOTES)
c(p, 16, 'prep', '/baɪ/', '通过', '介词', [(17, 'po'), (14, 'o')], BYDO, 'by writing down … 说明怎样记笔记（方式状语）')
c(p, 17, 'ger', '/ˈraɪtɪŋ/', '写', '介词宾语', [(16, 'pr'), (18, 'prt'), (20, 'o', 'key points', 'o')], WD)
c(p, 18, 'prt', '/daʊn/', '（write down 写下）', '小品词', [(17, 'po')], WD)
c(p, 19, 'adj', '/kiː/', '关键的；主要的', '定语', [(20, 'o')], KP)
c(p, 20, 'np', '/pɔɪnts/', '要点', '宾语', [(17, 'po'), (19, 'at')], KP)
c(p, 21, 'prep', '/ˈɑːftə/', '（after all 毕竟）', '状语', [(22, 'ad', 'After all', 'ad')], AFTER)
c(p, 22, 'pron', '/ɔːl/', '（after all 毕竟）', '状语', [(22, 'ad', 'After all', 'ad')], AFTER, 'After all 提醒读者一个道理，说明上一句为什么有用')
c(p, 23, 'itp', '/ɪt/', '（形式主语，不译）', '形式主语', [(27, 'rs', 'to remember a summary', 'rs'), (24, 'lv')], EASY, '真正的主语是 to remember a summary')
c(p, 24, 'linkpres3', '/ɪz/', '是', '系动词', [(23, 'fs'), (25, 'pv')])
c(p, 25, 'adjcmp', '/ˈiːziə/', '更容易的', '表语', [(24, 'lv'), (30, 'cj')], EASY, 'easy 的比较级：easy → easier；后面用 than 比较')
c(p, 26, 'part', '/tə/', '（不定式符号）', '不定式', [(27, 'rs', 'to remember', 'rs')])
c(p, 27, 'vinf', '/rɪˈmembə/', '记住', '真正的主语', [(26, 'inf'), (29, 'o', 'a summary', 'o'), (23, 'fs')], EASY)
c(p, 28, 'a', '/ə/', '一份', '冠词', [(29, 'o')])
c(p, 29, 'n', '/ˈsʌməri/', '摘要；概括', '宾语', [(27, 'rs'), (32, 'o', 'every word', 'o')], EASY, 'a summary（一份摘要）和 every word（每个词）对比')
c(p, 30, 'than', '/ðən/', '比', '连词', [(25, 'pv'), (32, 'o', 'every word', 'o')], EASY, 'than 后面省略了 to remember：than (to remember) every word …')
c(p, 31, 'detq', '/ˈevri/', '每一个', '限定词', [(32, 'o')], PASS, 'every 后面接单数名词')
c(p, 32, 'n', '/wɜːd/', '词', '宾语', [(30, 'cj'), (31, 'det'), (35, 'at', 'in a passage', 'at')], PASS, '和 a summary 一样，是省略的 remember 的宾语')
c(p, 33, 'prep', '/ɪn/', '在……里', '介词', [(35, 'po', 'a passage', 'po'), (32, 'o')], PASS)
c(p, 34, 'a', '/ə/', '一段', '冠词', [(35, 'po')])
c(p, 35, 'n', '/ˈpæsɪdʒ/', '（文章的）一段', '介词宾语', [(33, 'pr')], PASS, BOLD + '（印刷 36 页）；passage 也有“走廊”的意思')

# ── 第 4 段
p = 'p4'
OC4 = 'what you learn'
c(p, 0, 'ord', '/ˈsekənd/', '第二', '状语', [(1, 'p')], wb='文章组织：第二条方法')
c(p, 1, 'vimp', '/juːz/', '使用', '谓语', [(2, 'o')], UIL, '祈使句：省略了主语 you')
c(p, 2, 'itp', '/ɪt/', '它（指学到的东西）', '宾语', [(1, 'p')], UIL)
c(p, 3, 'conj', '/ɔː/', '否则', '连词', [(1, 'p'), (4, 'p')], UIL, '祈使句 + or：……，否则就……')
c(p, 4, 'vimp', '/luːz/', '失去', '谓语', [(5, 'o'), (3, 'cj')], UIL)
c(p, 5, 'itp', '/ɪt/', '它（指学到的东西）', '宾语', [(4, 'p')], UIL)
c(p, 6, 'theadv', '/ðə/', '（the + 比较级，越……）', '状语', [(7, 'ad', 'The more', 'ad'), (13, 'ad', 'the more', 'ad')], MORE, 'the more …, the more … 越……，就越……')
c(p, 7, 'advcmp', '/mɔː/', '更多地', '状语', [(9, 'p'), (6, 'ad')], MORE, 'much 的比较级，修饰 review：复习得越多')
c(p, 8, 'subj', '/juː/', '你', '主语', [(9, 'p')])
c(p, 9, 'vpres', '/rɪˈvjuː/', '复习', '谓语', [(8, 's'), (12, 'ocl', OC4, 'ocl')], wb='re-（再）+ view（看）：再看一遍')
c(p, 10, 'whpron', '/wɒt/', '……的东西', '宾语', [(12, 'ocl', OC4, 'ocl'), (12, 'p')], wb='what 引导宾语从句（review 的宾语），在从句里作 learn 的宾语：你学到的东西')
c(p, 11, 'subj', '/juː/', '你', '主语', [(12, 'p'), (10, 'qw')])
c(p, 12, 'vpres', '/lɜːn/', '学；学到', '谓语', [(11, 's'), (10, 'o')], wb='宾语从句用陈述语序：what + 主语 + 谓语')
c(p, 13, 'theadv', '/ðə/', '（the + 比较级，就越……）', '状语', [(14, 'ad', 'the more likely', 'ad'), (6, 'ad', 'The more', 'ad')], MORE)
c(p, 14, 'advcmp', '/mɔː/', '更', '状语', [(15, 'ad'), (13, 'ad')], MORE, 'more likely：更有可能')
c(p, 15, 'adv', '/ˈlaɪkli/', '很可能', '状语', [(18, 'p', 'will remember', 'p'), (14, 'ad')], MORE, BOLD + '（印刷 36 页）；likely 也可作形容词“可能的”')
c(p, 16, 'subj', '/juː/', '你', '主语', [(18, 'p', 'will remember', 'p')])
c(p, 17, 'will', '/wɪl/', '将会', '助动词', [(18, 'p', 'will remember', 'p')])
c(p, 18, 'v', '/rɪˈmembə/', '记住', '谓语', [(16, 's'), (17, 'aux'), (19, 'o')])
c(p, 19, 'itp', '/ɪt/', '它（指你学到的东西）', '宾语', [(18, 'p'), (10, 'ref', 'what', 'ref')])
c(p, 20, 'conjadv', '/haʊˈevə/', '然而；可是', '状语', [(24, 'p', 'should not wear out', 'p')], wb='However 转折：要多复习，但也不能把大脑累坏')
c(p, 21, 'subj', '/juː/', '你', '主语', [(24, 'p', 'should not wear out', 'p')])
c(p, 22, 'shouldm', '/ʃʊd/', '应该', '情态动词', [(24, 'p', 'should not wear out', 'p')])
c(p, 23, 'neg', '/nɒt/', '不', '状语', [(24, 'p')], wb='should not 不应该')
c(p, 24, 'vbare', '/weə/', '（wear out 使疲乏）', '谓语', [(21, 's'), (22, 'mv'), (25, 'prt'), (27, 'o', 'your brain', 'o')], WEAR)
c(p, 25, 'prt', '/aʊt/', '（wear out 使疲乏）', '小品词', [(24, 'p')], WEAR)
c(p, 26, 'poss', '/jɔː/', '你的', '限定词', [(27, 'o')])
c(p, 27, 'n', '/breɪn/', '大脑', '宾语', [(24, 'p')], WEAR)
c(p, 28, 'vimp', '/traɪ/', '试着', '谓语', [(29, 'o')], TRYDO, '祈使句：省略了主语 you')
c(p, 29, 'ger', '/ˈstʌdiɪŋ/', '学习', '宾语', [(28, 'p'), (32, 'ta', 'for 40 minutes', 'ta')], FORM)
c(p, 30, 'prep', '/fə/', '（表示持续多久）', '介词', [(32, 'po', '40 minutes', 'po'), (29, 'o')], FORM)
c(p, 31, 'num', '/ˈfɔːti/', '四十', '定语', [(32, 'po')], FORM, '读作 forty')
c(p, 32, 'np', '/ˈmɪnɪts/', '分钟', '介词宾语', [(30, 'pr'), (31, 'at')], FORM)
c(p, 33, 'conj', '/ənd/', '然后；和', '连词', [(28, 'p'), (35, 'p')])
c(p, 34, 'adv', '/ðen/', '然后', '状语', [(35, 'p')])
c(p, 35, 'vimp', '/teɪk/', '（take a break 休息一下）', '谓语', [(37, 'o', 'a break', 'o'), (33, 'cj')], BREAK)
c(p, 36, 'a', '/ə/', '一（次）', '冠词', [(37, 'o')])
c(p, 37, 'n', '/breɪk/', '休息', '宾语', [(35, 'p')], BREAK)
c(p, 38, 'subj', '/juː/', '你', '主语', [(41, 'p', 'can also review', 'p')])
c(p, 39, 'modal', '/kən/', '能；可以', '情态动词', [(41, 'p')])
c(p, 40, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(41, 'p')])
c(p, 41, 'vbare', '/rɪˈvjuː/', '复习', '谓语', [(38, 's'), (39, 'mv'), (42, 'o'), (44, 'ma', 'by discussing it', 'ma')], REV)
c(p, 42, 'nu', '/ˌɪnfəˈmeɪʃn/', '信息；学过的内容', '宾语', [(41, 'p')], REV, 'information 不可数，不加 -s')
c(p, 43, 'prep', '/baɪ/', '通过', '介词', [(44, 'po'), (41, 'p')], BYDO)
c(p, 44, 'ger', '/dɪˈskʌsɪŋ/', '讨论', '介词宾语', [(43, 'pr'), (45, 'o'), (47, 'ad', 'with others', 'ad')], DISC, BOLD + '（印刷 36 页）')
c(p, 45, 'itp', '/ɪt/', '它（指学过的内容）', '宾语', [(44, 'po'), (42, 'ref', 'information', 'ref')])
c(p, 46, 'prep', '/wɪð/', '和；跟', '介词', [(47, 'po'), (44, 'po')], DISC)
c(p, 47, 'pron', '/ˈʌðəz/', '别人', '介词宾语', [(46, 'pr')], DISC)
c(p, 48, 'conj', '/ɔː/', '或者', '连词', [(43, 'pr'), (49, 'pr')])
c(p, 49, 'prep', '/baɪ/', '通过', '介词', [(50, 'po'), (41, 'p')], BYDO)
c(p, 50, 'ger', '/ˈtiːtʃɪŋ/', '教', '介词宾语', [(49, 'pr'), (51, 'o')], TEACH)
c(p, 51, 'pron', '/ˈʌðəz/', '别人', '宾语', [(50, 'po')], TEACH)

# ── 第 5 段
p = 'p5'
c(p, 0, 'a', '/ə/', '一（种）', '冠词', [(2, 's', 'A third way', 's')])
c(p, 1, 'ord', '/θɜːd/', '第三', '定语', [(2, 's')], wb='文章组织：第三条方法')
c(p, 2, 'n', '/weɪ/', '方法', '主语', [(3, 'lv'), (1, 'at')])
c(p, 3, 'linkpres3', '/ɪz/', '是', '系动词', [(2, 's'), (5, 'pv', 'to make use of', 'pv')])
c(p, 4, 'part', '/tə/', '（不定式符号）', '不定式', [(5, 'pv', 'to make use of', 'pv')])
c(p, 5, 'vinf', '/meɪk/', '（make use of 利用）', '表语', [(4, 'inf'), (6, 'o'), (9, 'po', 'your senses', 'po')], MUSE, 'to make use of … 不定式作表语，说明方法是什么')
c(p, 6, 'nu', '/juːs/', '用处；利用', '宾语', [(5, 'pv'), (7, 'pr')], MUSE, 'use 在这里是名词，读 /juːs/（动词读 /juːz/）')
c(p, 7, 'prep', '/əv/', '（make use of 利用）', '介词', [(9, 'po', 'your senses', 'po')], MUSE)
c(p, 8, 'poss', '/jɔː/', '你的', '限定词', [(9, 'po')])
c(p, 9, 'np', '/ˈsensɪz/', '感官（视觉、听觉等）', '介词宾语', [(7, 'pr')], MUSE)
c(p, 10, 'vimp', '/kriˈeɪt/', '创造；制作', '谓语', [(11, 'o'), (13, 'ma', 'by using', 'ma')], CIM, '祈使句：省略了主语 you')
c(p, 11, 'np', '/ˈɪmɪdʒɪz/', '图像', '宾语', [(10, 'p')], CIM)
c(p, 12, 'prep', '/baɪ/', '通过', '介词', [(13, 'po'), (10, 'p')], BYDO)
c(p, 13, 'ger', '/ˈjuːzɪŋ/', '使用', '介词宾语', [(12, 'pr'), (14, 'o'), (15, 'o'), (18, 'o', 'mind maps', 'o')], TGM)
c(p, 14, 'np', '/ˈteɪblz/', '表格', '宾语', [(13, 'po'), (15, 'o'), (18, 'o')], TGM)
c(p, 15, 'np', '/ɡrɑːfs/', '图表', '宾语', [(13, 'po'), (14, 'o'), (18, 'o')], TGM, VOC36)
c(p, 16, 'conj', '/ənd/', '和', '连词', [(15, 'o'), (18, 'o')])
c(p, 17, 'nattr', '/maɪnd/', '思维（的）', '定语', [(18, 'o')], TGM, 'mind map 思维导图')
c(p, 18, 'np', '/mæps/', '图；导图', '宾语', [(13, 'po'), (17, 'at'), (20, 'pua', 'to organize information', 'pua')], TGM)
c(p, 19, 'part', '/tə/', '（不定式符号）', '不定式', [(20, 'pua', 'to organize', 'pua')])
c(p, 20, 'vinf', '/ˈɔːɡənaɪz/', '整理；组织', '目的状语', [(19, 'inf'), (21, 'o'), (10, 'p')], ORG, BOLD + '（印刷 36 页；英国拼法 organise）；to organize … 说明做这些图是为了什么')
c(p, 21, 'nu', '/ˌɪnfəˈmeɪʃn/', '信息', '宾语', [(20, 'pua')], ORG)
c(p, 22, 'subj', '/juː/', '你', '主语', [(25, 'p', 'can also create', 'p')])
c(p, 23, 'modal', '/kən/', '能；可以', '情态动词', [(25, 'p')])
c(p, 24, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(25, 'p')])
c(p, 25, 'vbare', '/kriˈeɪt/', '创造；编', '谓语', [(22, 's'), (23, 'mv'), (27, 'o', 'a story', 'o')], STORY)
c(p, 26, 'a', '/ə/', '一个', '冠词', [(27, 'o')])
c(p, 27, 'n', '/ˈstɔːri/', '故事', '宾语', [(25, 'p'), (29, 'at', 'with information', 'at')], STORY)
c(p, 28, 'prep', '/wɪð/', '用；带有', '介词', [(29, 'po'), (27, 'o')], STORY)
c(p, 29, 'nu', '/ˌɪnfəˈmeɪʃn/', '信息', '介词宾语', [(28, 'pr')], STORY)
c(p, 30, 'conj', '/ənd/', '并且', '连词', [(25, 'p'), (31, 'p')])
c(p, 31, 'vbare', '/vjuː/', '看；观看', '谓语', [(22, 's'), (32, 'o'), (35, 'pa', 'in your mind', 'pa')], VIEW, BOLD + '（印刷 36 页）；view 也可作名词“观点”')
c(p, 32, 'itp', '/ɪt/', '它（指这个故事）', '宾语', [(31, 'p'), (27, 'ref', 'story', 'ref')])
c(p, 33, 'prep', '/ɪn/', '在……里', '介词', [(35, 'po', 'your mind', 'po'), (31, 'p')], VIEW)
c(p, 34, 'poss', '/jɔː/', '你的', '限定词', [(35, 'po')])
c(p, 35, 'n', '/maɪnd/', '头脑；脑海', '介词宾语', [(33, 'pr')], VIEW)
c(p, 36, 'prep', '/laɪk/', '像', '介词', [(38, 'po', 'a film', 'po'), (31, 'p')], FILM)
c(p, 37, 'a', '/ə/', '一部', '冠词', [(38, 'po')])
c(p, 38, 'n', '/fɪlm/', '电影', '介词宾语', [(36, 'pr')], FILM, '英国英语说 film，美国英语常说 movie')
c(p, 39, 'prep', '/ɪn/', '（in addition 另外）', '状语', [(40, 'ad', 'In addition', 'ad')], INADD)
c(p, 40, 'nu', '/əˈdɪʃn/', '（in addition 另外）', '状语', [(40, 'ad', 'In addition', 'ad')], INADD, 'In addition 接着前面再说一点')
c(p, 41, 'vimp', '/meɪk/', '（make use of 利用）', '谓语', [(42, 'o'), (46, 'po', 'your other senses', 'po')], MUSE, '祈使句：省略了主语 you')
c(p, 42, 'nu', '/juːs/', '用处；利用', '宾语', [(41, 'p')], MUSE)
c(p, 43, 'prep', '/əv/', '（make use of 利用）', '介词', [(46, 'po', 'your other senses', 'po')], MUSE)
c(p, 44, 'poss', '/jɔː/', '你的', '限定词', [(46, 'po')])
c(p, 45, 'adj', '/ˈʌðə/', '其他的', '定语', [(46, 'po')], wb='other senses：看以外的感官，比如听')
c(p, 46, 'np', '/ˈsensɪz/', '感官', '介词宾语', [(43, 'pr'), (45, 'at')], MUSE)
c(p, 47, 'prep', '/fə/', '（for example 例如）', '独立成分', [(48, 'iw', 'For example', 'iw')], FE)
c(p, 48, 'n', '/ɪɡˈzɑːmpl/', '（for example 例如）', '独立成分', [(48, 'iw', 'For example', 'iw')], FE)
c(p, 49, 'ger', '/ˈlɪsənɪŋ/', '听', '主语', [(53, 'p', 'can be', 'p'), (52, 'po', 'recorded information', 'po')], 'listen to sth 听某物', '动名词作主语：listening to recorded information 听录下来的信息')
c(p, 50, 'prep', '/tə/', '（listen to 听）', '介词', [(52, 'po', 'recorded information', 'po'), (49, 's')], 'listen to sth 听某物')
c(p, 51, 'ppadj', '/rɪˈkɔːdɪd/', '录下来的', '定语', [(52, 'po')], REC, 'record 的过去分词作定语：被录下来的')
c(p, 52, 'nu', '/ˌɪnfəˈmeɪʃn/', '信息', '介词宾语', [(50, 'pr'), (51, 'at')], REC)
c(p, 53, 'modal', '/kən/', '能；可以', '情态动词', [(54, 'lv')])
c(p, 54, 'link', '/bi/', '是', '系动词', [(49, 's'), (53, 'mv'), (56, 'pv')])
c(p, 55, 'adv', '/ˈveri/', '非常', '状语', [(56, 'pv')])
c(p, 56, 'adj', '/ɪˈfektɪv/', '有效的', '表语', [(54, 'lv'), (55, 'ad')], EFF, BOLD + '（印刷 36 页）；effect（效果）+ -ive')

# ── 第 6 段
p = 'p6'
c(p, 0, 'adj', '/lɑːst/', '最后的', '独立成分', [(3, 'iw', 'Last but not least', 'iw')], LAST, '最后一条方法，但同样重要')
c(p, 1, 'but', '/bət/', '但是', '独立成分', [(3, 'iw', 'Last but not least', 'iw')], LAST)
c(p, 2, 'neg', '/nɒt/', '不', '独立成分', [(3, 'iw', 'Last but not least', 'iw')], LAST)
c(p, 3, 'adjsup', '/liːst/', '最不（重要）的', '独立成分', [(3, 'iw', 'Last but not least', 'iw')], LAST, 'little 的最高级；not least 意思是“同样重要”')
c(p, 4, 'vimp', '/buːst/', '增强；促进', '谓语', [(6, 'o', 'your memory', 'o'), (8, 'ma', 'by staying healthy', 'ma')], BOOST, '祈使句：省略了主语 you')
c(p, 5, 'poss', '/jɔː/', '你的', '限定词', [(6, 'o')])
c(p, 6, 'nu', '/ˈmeməri/', '记忆力', '宾语', [(4, 'p')], BOOST)
c(p, 7, 'prep', '/baɪ/', '通过', '介词', [(8, 'po'), (4, 'p')], BYDO)
c(p, 8, 'ger', '/ˈsteɪɪŋ/', '保持', '介词宾语', [(7, 'pr'), (9, 'pv')], STAY, 'stay 在这里是系动词：保持（某种状态）')
c(p, 9, 'adj', '/ˈhelθi/', '健康的', '表语', [(8, 'po')], STAY)
c(p, 10, 'vimp2', '/sliːp/', '睡觉', '谓语', [(11, 'ad')], SLEEP, '祈使句：省略了主语 you；圆点后面是第一个小标题')
c(p, 11, 'adv', '/wel/', '好', '状语', [(10, 'p')], SLEEP)
c(p, 12, 'sub', '/waɪl/', '当……的时候', '连词', [(14, 'p'), (17, 'p')], wb='while 引导时间状语从句：在……期间')
c(p, 13, 'subj', '/juː/', '你', '主语', [(14, 'p')])
c(p, 14, 'vpres', '/sliːp/', '睡觉', '谓语', [(13, 's'), (12, 'cj')])
c(p, 15, 'poss', '/jɔː/', '你的', '限定词', [(16, 's')])
c(p, 16, 'n', '/breɪn/', '大脑', '主语', [(17, 'p'), (15, 'det')])
c(p, 17, 'pres3', '/ˈɔːɡənaɪzɪz/', '整理；组织', '谓语', [(16, 's'), (19, 'o', 'your memories', 'o')], ORGM, BOLD + '（organize，印刷 36 页）')
c(p, 18, 'poss', '/jɔː/', '你的', '限定词', [(19, 'o')])
c(p, 19, 'np', '/ˈmeməriz/', '记忆（记住的东西）', '宾语', [(17, 'p')], ORGM, 'memory 表示“记住的一件件事”时可数，复数 memories')
c(p, 20, 'adj', '/bæd/', '不好的', '定语', [(21, 's')], wb='bad sleep 睡得不好')
c(p, 21, 'nu', '/sliːp/', '睡眠', '主语', [(22, 'p'), (20, 'at')], wb='sleep 在这里是名词')
c(p, 22, 'pres3', '/meɪks/', '使', '谓语', [(21, 's'), (23, 'fo'), (24, 'oc')], MAKEH)
c(p, 23, 'itp', '/ɪt/', '（形式宾语，不译）', '形式宾语', [(22, 'p'), (29, 'ro', 'to enter', 'ro')], MAKEH, '真正的宾语是后面的 for new information to enter your long-term memory')
c(p, 24, 'adjcmp', '/ˈhɑːdə/', '更难的', '宾语补足语', [(23, 'fo'), (22, 'p')], MAKEH, 'hard 的比较级')
c(p, 25, 'prep', '/fə/', '（for sth to do 让某事做……）', '介词', [(27, 'po', 'new information', 'po'), (29, 'ro')], MAKEH, 'for + 名词 + to do：引出不定式动作的执行者')
c(p, 26, 'adj', '/njuː/', '新的', '定语', [(27, 'po')], NEWI)
c(p, 27, 'nu', '/ˌɪnfəˈmeɪʃn/', '信息', '介词宾语', [(25, 'pr'), (26, 'at')], NEWI)
c(p, 28, 'part', '/tə/', '（不定式符号）', '不定式', [(29, 'ro', 'to enter', 'ro')])
c(p, 29, 'vinf', '/ˈentə/', '进入', '真正的宾语', [(28, 'inf'), (32, 'o', 'long-term memory', 'o'), (23, 'fo')], ENTER, 'it 指的就是 for new information to enter your long-term memory 这件事')
c(p, 30, 'poss', '/jɔː/', '你的', '限定词', [(32, 'o')])
c(p, 31, 'adj', '/ˌlɒŋ ˈtɜːm/', '长期的', '定语', [(32, 'o')], LTM)
c(p, 32, 'nu', '/ˈmeməri/', '记忆', '宾语', [(29, 'ro'), (31, 'at')], ENTER)
c(p, 33, 'vimp2', '/iːt/', '吃', '谓语', [(34, 'ad')], EAT, '祈使句：第二个小标题')
c(p, 34, 'adv', '/wel/', '好', '状语', [(33, 'p')], EAT)
c(p, 35, 'poss', '/jɔː/', '你的', '限定词', [(36, 's')])
c(p, 36, 'n', '/breɪn/', '大脑', '主语', [(37, 'p'), (35, 'det')])
c(p, 37, 'pres3', '/niːdz/', '需要', '谓语', [(36, 's'), (38, 'o')], FUEL)
c(p, 38, 'nu', '/fuːd/', '食物', '宾语', [(37, 'p')], FUEL)
c(p, 39, 'sub', '/laɪk/', '像……一样', '连词', [(42, 'p'), (37, 'p')], FUEL, 'like 在这里引导从句（像 as 一样），作比较：大脑需要食物，就像发动机需要燃料')
c(p, 40, 'a', '/ən/', '一个', '冠词', [(41, 's')], wb='engine 以元音开头，用 an')
c(p, 41, 'n', '/ˈendʒɪn/', '发动机', '主语', [(42, 'p'), (36, 'ref', 'brain', 'ref')], FUEL, VOC36 + '；用发动机比大脑')
c(p, 42, 'pres3', '/niːdz/', '需要', '谓语', [(41, 's'), (43, 'o'), (39, 'cj')], FUEL)
c(p, 43, 'nu', '/ˈfjuːəl/', '燃料', '宾语', [(42, 'p'), (38, 'ref', 'food', 'ref')], FUEL, VOC36 + '；用燃料比食物')
c(p, 44, 'adj', '/ˈhelθi/', '健康的', '定语', [(45, 's', 'Healthy food', 's'), (47, 's')], FD)
c(p, 45, 'nu', '/fuːd/', '食物', '主语', [(49, 'p', 'will help', 'p'), (44, 'at')], FD)
c(p, 46, 'conj', '/ənd/', '和', '连词', [(45, 's'), (47, 's')])
c(p, 47, 'nu', '/drɪŋk/', '饮料', '主语', [(49, 'p', 'will help', 'p'), (44, 'at')], FD, 'drink 在这里是名词')
c(p, 48, 'will', '/wɪl/', '将会', '助动词', [(49, 'p', 'will help', 'p')])
c(p, 49, 'v', '/help/', '帮助', '谓语', [(45, 's'), (47, 's'), (51, 'o', 'your brain', 'o'), (52, 'oc')], HWORK, 'help 后面的动词用原形：help your brain work')
c(p, 50, 'poss', '/jɔː/', '你的', '限定词', [(51, 'o')])
c(p, 51, 'n', '/breɪn/', '大脑', '宾语', [(49, 'p'), (52, 'oc')], HWORK)
c(p, 52, 'vbare', '/wɜːk/', '工作；运转', '宾语补足语', [(49, 'p'), (51, 'o'), (54, 'ad', 'much better', 'ad')], HWORK)
c(p, 53, 'adv', '/mʌtʃ/', '……得多', '状语', [(54, 'ad')], MB, 'much 修饰比较级：好得多')
c(p, 54, 'advcmp', '/ˈbetə/', '更好地', '状语', [(52, 'oc'), (53, 'ad')], MB, 'well 的比较级')
c(p, 55, 'vimp2', '/ˈeksəsaɪz/', '锻炼', '谓语', [], wb='祈使句：第三个小标题（这一条在课本第 37 页上）')
c(p, 56, 'a', '/ə/', '一个', '冠词', [(60, 's', 'A healthy and active body', 's')])
c(p, 57, 'adj', '/ˈhelθi/', '健康的', '定语', [(60, 's')], ACT)
c(p, 58, 'conj', '/ənd/', '和', '连词', [(57, 'at'), (59, 'at')])
c(p, 59, 'adj', '/ˈæktɪv/', '活跃的；爱活动的', '定语', [(60, 's')], ACT)
c(p, 60, 'n', '/ˈbɒdi/', '身体', '主语', [(61, 'p'), (57, 'at'), (59, 'at')], ACT)
c(p, 61, 'pres3', '/buːsts/', '增强；促进', '谓语', [(60, 's'), (64, 'o', 'your memory', 'o'), (67, 'o', 'your mind', 'o')], BOTH, 'boost ' + VOC36)
c(p, 62, 'conj', '/bəʊθ/', '（both … and … 两个都）', '连词', [(64, 'o'), (65, 'cj'), (67, 'o')], BOTH)
c(p, 63, 'poss', '/jɔː/', '你的', '限定词', [(64, 'o')])
c(p, 64, 'nu', '/ˈmeməri/', '记忆力', '宾语', [(61, 'p'), (62, 'cj')], BOTH)
c(p, 65, 'conj', '/ənd/', '和', '连词', [(62, 'cj'), (64, 'o'), (67, 'o')], BOTH)
c(p, 66, 'poss', '/jɔː/', '你的', '限定词', [(67, 'o')])
c(p, 67, 'n', '/maɪnd/', '头脑；精神', '宾语', [(61, 'p'), (65, 'cj')], BOTH)
c(p, 68, 'nu', '/ˈeksəsaɪz/', '锻炼', '主语', [(71, 'p', 'can also reduce', 'p')], wb='exercise 在这里是名词')
c(p, 69, 'modal', '/kən/', '能；可以', '情态动词', [(71, 'p')])
c(p, 70, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(71, 'p')])
c(p, 71, 'vbare', '/rɪˈdjuːs/', '减轻；减少', '谓语', [(68, 's'), (69, 'mv'), (72, 'o'), (74, 'o')], RED)
c(p, 72, 'nu', '/stres/', '压力', '宾语', [(71, 'p'), (74, 'o')], RED)
c(p, 73, 'conj', '/ənd/', '和', '连词', [(72, 'o'), (74, 'o')])
c(p, 74, 'nu', '/æŋˈzaɪəti/', '焦虑；担心', '宾语', [(71, 'p'), (72, 'o')], RED, BOLD + '（印刷 37 页）')

# ── 第 7 段
p = 'p7'
c(p, 0, 'adj', '/ˈmeni/', '许多', '定语', [(3, 's', 'memory techniques', 's')], wb='many more … 还有许多更多的……')
c(p, 1, 'detcmp', '/mɔː/', '更多的', '定语', [(3, 's')], wb='many more 修饰可数名词复数')
c(p, 2, 'nattr', '/ˈmeməri/', '记忆（的）', '定语', [(3, 's')], TECH)
c(p, 3, 'np', '/tekˈniːks/', '技巧；方法', '主语', [(6, 'p', 'can be found', 'p'), (2, 'at')], TECH)
c(p, 4, 'modal', '/kən/', '能；可以', '情态动词', [(6, 'p', 'can be found', 'p')])
c(p, 5, 'beinf', '/bi/', '（被）', '助动词', [(6, 'p', 'can be found', 'p')], FOUND, '情态动词 + be + 过去分词：被动语态')
c(p, 6, 'pp2', '/faʊnd/', '找到（被找到）', '谓语', [(3, 's'), (8, 'pa', 'in books', 'pa'), (10, 'pa')], FOUND, 'find 的过去分词；技巧是“被找到”的')
c(p, 7, 'prep', '/ɪn/', '在……里', '介词', [(8, 'po'), (6, 'p')], BO)
c(p, 8, 'np', '/bʊks/', '书', '介词宾语', [(7, 'pr'), (10, 'pa')], BO)
c(p, 9, 'conj', '/ɔː/', '或者', '连词', [(8, 'pa'), (10, 'pa')])
c(p, 10, 'adv', '/ˌɒnˈlaɪn/', '在网上', '地点状语', [(6, 'p'), (8, 'pa')], BO)
c(p, 11, 'vimp', '/traɪ/', '试；尝试', '谓语', [(14, 'o', 'different methods', 'o'), (16, 'pua', 'to see', 'pua')], TRYM, '祈使句：省略了主语 you')
c(p, 12, 'detq', '/səm/', '一些', '限定词', [(14, 'o')])
c(p, 13, 'adj', '/ˈdɪfrənt/', '不同的', '定语', [(14, 'o')], TRYM)
c(p, 14, 'np', '/ˈmeθədz/', '方法', '宾语', [(11, 'p'), (13, 'at')], TRYM)
c(p, 15, 'part', '/tə/', '（不定式符号）', '不定式', [(16, 'pua', 'to see', 'pua')])
c(p, 16, 'vinf', '/siː/', '看看；弄清', '目的状语', [(15, 'inf'), (19, 'ocl', 'which ones work', 'ocl'), (11, 'p')], SEEW, 'to see … 说明试的目的')
c(p, 17, 'whdet', '/wɪtʃ/', '哪些', '定语', [(18, 's'), (19, 'ocl', 'which ones work', 'ocl')], SEEW, 'which 引导宾语从句（see 的宾语），在从句里修饰 ones；从句用陈述语序')
c(p, 18, 'pronone', '/wʌnz/', '（指 methods）方法', '主语', [(19, 'p'), (14, 'ref', 'methods', 'ref')], wb='ones 代替前面说过的 methods，不重复名词')
c(p, 19, 'vpres', '/wɜːk/', '起作用；有效', '谓语', [(18, 's'), (20, 'ad'), (22, 'ad', 'for you', 'ad')], WBF)
c(p, 20, 'advsup', '/best/', '最好地', '状语', [(19, 'p')], WBF, 'well 的最高级')
c(p, 21, 'prep', '/fə/', '对……来说', '介词', [(22, 'po'), (19, 'p')], WBF)
c(p, 22, 'obj', '/juː/', '你', '介词宾语', [(21, 'pr')], WBF)
c(p, 23, 'subj', '/juː/', '你', '主语', [(24, 'lv')])
c(p, 24, 'linkpres', '/ɑː/', '是', '系动词', [(23, 's'), (25, 'pv')], SURE)
c(p, 25, 'adj', '/ʃʊə/', '一定的；确定的', '表语', [(24, 'lv'), (27, 'ad', 'to improve', 'ad')], SURE)
c(p, 26, 'part', '/tə/', '（不定式符号）', '不定式', [(27, 'ad', 'to improve', 'ad')])
c(p, 27, 'vinf', '/ɪmˈpruːv/', '提高', '状语', [(26, 'inf'), (29, 'o', 'your memory', 'o'), (25, 'pv')], SURE, 'be sure to do：一定会……；to improve 补充说明 sure')
c(p, 28, 'poss', '/jɔː/', '你的', '限定词', [(29, 'o')])
c(p, 29, 'nu', '/ˈmeməri/', '记忆力', '宾语', [(27, 'ad')], IMP)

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
